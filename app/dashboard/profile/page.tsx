"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { DashboardNav } from "@/components/dashboard-nav"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Upload, LogOut, Star } from "lucide-react"
import { createClient } from "@/utils/supabase/client"
import { getMyProfile, getProfileDisplayName, upsertStudentProfile } from "@/services/supabase-api"
import { validatePhone, validateUploadFile } from "@/utils/validators"
import { buildStudentBioVector, buildStudentMatchVector, toPgVectorLiteral } from "@/utils/vector"

const interestOptions = ["music", "gaming", "fitness", "art", "coffee", "reading"]
const habitOptions = ["early-bird", "night-owl", "quiet-study", "group-study", "clean", "social"]

const bookingHistory = [
  { id: 1, property: "North Campus PG near DU", rating: 4.8, owner: "Verified Host", dates: "Jul 2026 - Oct 2026", amount: "₹16,500/month", image: "/room-studio-modern.png", status: "Active" },
  { id: 2, property: "Private room near Miranda House", rating: 4.7, owner: "Verified Host", dates: "Jan 2026 - Apr 2026", amount: "₹18,200/month", image: "/room-single-bright.png", status: "Completed" },
]

export default function ProfilePage() {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)
  const [status, setStatus] = useState<string | null>(null)
  const [form, setForm] = useState({
    username: "",
    email: "",
    phone: "",
    college: "",
    bio: "",
    budget: "",
    moveInDate: "",
    interests: [] as string[],
    studyHabits: [] as string[],
  })

  useEffect(() => {
    let active = true
    async function loadProfile() {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push("/login")
        return
      }
      setUserId(user.id)
      try {
        const profile = await getMyProfile(supabase, user.id)
        if (!active) return
        const displayName = getProfileDisplayName(profile, user.user_metadata)
        setForm({
          username: displayName === "Student" ? "" : displayName,
          email: profile.email || user.email || "",
          phone: profile.phone || "",
          college: profile.college || user.user_metadata?.college || "",
          bio: profile.bio || "",
          budget:
            profile.student_preferences?.budget_min && profile.student_preferences?.budget_max
              ? `₹${profile.student_preferences.budget_min}-${profile.student_preferences.budget_max}`
              : "",
          moveInDate: profile.student_preferences?.move_in_date || "",
          interests: profile.student_preferences?.interests || [],
          studyHabits: profile.student_preferences?.study_habits || [],
        })
      } catch {
        if (active) setStatus("Using temporary profile state until Supabase profile data is available.")
      }
    }
    loadProfile()
    return () => {
      active = false
    }
  }, [router])

  const parseBudget = (value: string) => {
    const values = value.match(/\d+/g)?.map(Number) ?? []
    return { min: values[0] ?? null, max: values[1] ?? values[0] ?? null }
  }

  const toggle = (item: string, list: string[], key: "interests" | "studyHabits") => {
    setForm((prev) => ({
      ...prev,
      [key]: list.includes(item) ? list.filter((value) => value !== item) : [...list, item],
    }))
  }

  const saveProfile = async () => {
    const phone = validatePhone(form.phone)
    if (!phone.ok) {
      setStatus(phone.message || "Enter a valid phone number.")
      return
    }
    if (!userId) return
    setSaving(true)
    setStatus(null)
    try {
      const supabase = createClient()
      const budget = parseBudget(form.budget)
      const matchVector = toPgVectorLiteral(
        buildStudentMatchVector({
          college: form.college,
          interests: form.interests,
          habits: form.studyHabits,
        }),
      )
      const bioVector = toPgVectorLiteral(buildStudentBioVector(form.bio))
      await upsertStudentProfile(supabase, userId, {
        username: form.username,
        phone: form.phone,
        college: form.college,
        bio: form.bio,
        budgetMin: budget.min,
        budgetMax: budget.max,
        interests: form.interests,
        studyHabits: form.studyHabits,
        moveInDate: form.moveInDate,
        seeking: "both",
        matchVector,
        bioVector,
      })
      setEditing(false)
      setStatus("Profile saved.")
    } catch {
      setStatus("Could not save profile yet.")
    } finally {
      setSaving(false)
    }
  }

  const uploadVerification = async (type: "student_id" | "aadhaar", file: File | null) => {
    if (!file || !userId) return
    const validation = validateUploadFile(file, ["image/jpeg", "image/png", "image/webp", "application/pdf"], 10 * 1024 * 1024)
    if (!validation.ok) {
      setStatus(validation.message || "Invalid file.")
      return
    }

    try {
      const supabase = createClient()
      const path = `${userId}/${type}-${Date.now()}-${file.name}`
      const { error: storageError } = await supabase.storage.from("verification-documents").upload(path, file, { upsert: true })
      if (storageError) throw storageError
      const { error: rowError } = await supabase.from("student_verifications").upsert({
        profile_id: userId,
        document_type: type,
        storage_path: path,
        status: "pending",
      })
      if (rowError) throw rowError
      setStatus("Verification uploaded and marked pending.")
    } catch {
      setStatus("Upload failed.")
    }
  }

  const logout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav />
      <main className="lg:pl-64">
        <div className="p-6">
          <div className="mb-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h1 className="font-serif text-3xl font-bold text-foreground">Profile</h1>
            <p className="mt-2 text-muted-foreground">Keep your student profile current. Everything else stays minimal.</p>
          </div>

          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="bookings">Bookings</TabsTrigger>
              <TabsTrigger value="account">Account</TabsTrigger>
            </TabsList>

            <TabsContent value="profile">
              <Card className="border-border bg-card shadow-sm">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="font-serif text-xl">Student Profile</CardTitle>
                      <CardDescription>Simple, editable, and used for matching.</CardDescription>
                    </div>
                    <Button onClick={editing ? saveProfile : () => setEditing(true)} disabled={saving}>
                      {saving ? "Saving..." : editing ? "Save" : "Edit"}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {status && <div className="rounded-lg border border-border bg-muted/40 p-3 text-sm text-muted-foreground">{status}</div>}

                  <div className="flex items-center gap-4">
                    <Avatar className="h-16 w-16 border">
                      <AvatarImage src="/college-student-profile.png" alt={form.username} />
                      <AvatarFallback>{form.username.slice(0, 2).toUpperCase() || "ST"}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{form.username || "Student"}</p>
                      <p className="text-sm text-muted-foreground">{form.college || "College not set"}</p>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Username</Label>
                      <Input value={form.username} disabled={!editing} onChange={(event) => setForm((prev) => ({ ...prev, username: event.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input value={form.email} disabled />
                    </div>
                    <div className="space-y-2">
                      <Label>Phone</Label>
                      <Input value={form.phone} disabled={!editing} onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>College</Label>
                      <Input value={form.college} disabled={!editing} onChange={(event) => setForm((prev) => ({ ...prev, college: event.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Budget</Label>
                      <Input value={form.budget} disabled={!editing} onChange={(event) => setForm((prev) => ({ ...prev, budget: event.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Move-in</Label>
                      <Input type="date" value={form.moveInDate} disabled={!editing} onChange={(event) => setForm((prev) => ({ ...prev, moveInDate: event.target.value }))} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Bio</Label>
                    <Textarea value={form.bio} disabled={!editing} rows={4} onChange={(event) => setForm((prev) => ({ ...prev, bio: event.target.value }))} />
                  </div>

                  <div className="space-y-3">
                    <Label>Interests</Label>
                    <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                      {interestOptions.map((interest) => (
                        <label key={interest} className="flex items-center gap-2 text-sm">
                          <Checkbox checked={form.interests.includes(interest)} onCheckedChange={() => toggle(interest, form.interests, "interests")} disabled={!editing} />
                          {interest}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label>Habits</Label>
                    <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                      {habitOptions.map((habit) => (
                        <label key={habit} className="flex items-center gap-2 text-sm">
                          <Checkbox checked={form.studyHabits.includes(habit)} onCheckedChange={() => toggle(habit, form.studyHabits, "studyHabits")} disabled={!editing} />
                          {habit}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-border p-4">
                    <h3 className="mb-3 font-medium">Verification</h3>
                    <div className="grid gap-3 md:grid-cols-2">
                      <label className="inline-flex">
                        <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(event) => uploadVerification("student_id", event.target.files?.[0] ?? null)} />
                        <Button type="button" variant="outline" className="w-full bg-transparent">
                          <Upload className="mr-2 h-4 w-4" />
                          Upload Student ID
                        </Button>
                      </label>
                      <label className="inline-flex">
                        <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(event) => uploadVerification("aadhaar", event.target.files?.[0] ?? null)} />
                        <Button type="button" variant="outline" className="w-full bg-transparent">
                          <Upload className="mr-2 h-4 w-4" />
                          Upload Aadhaar
                        </Button>
                      </label>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="bookings">
              <Card className="border-border bg-card shadow-sm">
                <CardHeader>
                  <CardTitle className="font-serif text-xl">Booking History</CardTitle>
                  <CardDescription>Minimal booking and rating view.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {bookingHistory.map((booking) => (
                    <div key={booking.id} className="flex items-center gap-4 rounded-xl border border-border p-4">
                      <img src={booking.image} alt={booking.property} className="h-16 w-16 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{booking.property}</p>
                        <p className="text-sm text-muted-foreground">{booking.owner} • {booking.dates}</p>
                        <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          {booking.rating}
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline">{booking.status}</Badge>
                        <p className="mt-1 text-sm font-medium">{booking.amount}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="account">
              <Card className="border-border bg-card shadow-sm">
                <CardHeader>
                  <CardTitle className="font-serif text-xl">Account</CardTitle>
                  <CardDescription>Only the essentials.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between rounded-xl border border-border p-4">
                    <div>
                      <p className="font-medium">Profile visibility</p>
                      <p className="text-sm text-muted-foreground">Visible to verified student matches.</p>
                    </div>
                    <Badge>Enabled</Badge>
                  </div>
                  <Button variant="outline" onClick={logout} className="text-red-600 hover:bg-red-50 hover:text-red-700">
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
