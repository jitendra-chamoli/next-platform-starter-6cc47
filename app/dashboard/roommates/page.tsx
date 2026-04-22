"use client"

import { useEffect, useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DashboardNav } from "@/components/dashboard-nav"
import { createClient } from "@/utils/supabase/client"
import { getMvpRoommates, getMyProfile, getProfileDisplayName, matchStudentProfiles, type StudentMatchRow } from "@/services/supabase-api"
import { buildStudentBioVector, buildStudentMatchVector, toPgVectorLiteral } from "@/utils/vector"
import { BookOpen, Coffee, Dumbbell, Gamepad2, GraduationCap, MapPin, Music, Palette, Phone, Search } from "lucide-react"

const interestOptions = [
  { id: "music", label: "Music", icon: Music },
  { id: "gaming", label: "Gaming", icon: Gamepad2 },
  { id: "fitness", label: "Fitness", icon: Dumbbell },
  { id: "art", label: "Art", icon: Palette },
  { id: "coffee", label: "Coffee", icon: Coffee },
  { id: "reading", label: "Reading", icon: BookOpen },
]

const habitOptions = [
  { id: "early-bird", label: "Early Bird" },
  { id: "night-owl", label: "Night Owl" },
  { id: "quiet-study", label: "Quiet Study" },
  { id: "group-study", label: "Group Study" },
  { id: "clean", label: "Clean" },
  { id: "social", label: "Social" },
]

type MatchCard = {
  id: string
  full_name: string
  age: number
  college: string
  course: string
  year_label: string
  city: string
  avatar_url: string
  bio: string
  budget_min: number
  budget_max: number
  interests: string[]
  hobbies: string[]
  habits: string[]
  contact_label: string | null
  contact_value: string | null
  final_score?: number
}

function toStudentMatchCard(row: StudentMatchRow): MatchCard {
  return {
    id: row.profile_id,
    full_name: getProfileDisplayName(
      {
        username: row.username,
        first_name: row.first_name,
        last_name: row.last_name,
      },
      null,
    ),
    age: 20,
    college: row.college ?? "College",
    course: "Student Profile",
    year_label: "Live profile",
    city: row.city ?? "City not set",
    avatar_url: row.avatar_url || "/college-student-profile.png",
    bio: row.bio ?? "Bio not added yet.",
    budget_min: row.budget_min ?? 0,
    budget_max: row.budget_max ?? 0,
    interests: row.interests ?? [],
    hobbies: row.hobbies ?? [],
    habits: row.study_habits ?? [],
    contact_label: "Contact",
    contact_value: "Available after connection",
    final_score: row.final_score ?? 0,
  }
}

export default function RoommatesPage() {
  const [query, setQuery] = useState("")
  const [college, setCollege] = useState("")
  const [interests, setInterests] = useState<string[]>([])
  const [habits, setHabits] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [revealedContacts, setRevealedContacts] = useState<string[]>([])
  const [matches, setMatches] = useState<MatchCard[]>([])

  useEffect(() => {
    let active = true

    async function loadMatches() {
      setLoading(true)
      setLoadError(null)
      try {
        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()

        const profile = user ? await getMyProfile(supabase, user.id).catch(() => null) : null
        const normalizedCollege = college === "all" ? "" : college
        const prefInterests = interests.length ? interests : profile?.student_preferences?.interests ?? ["music", "reading", "coffee"]
        const prefHabits = habits.length ? habits : profile?.student_preferences?.study_habits ?? ["quiet-study", "clean"]
        const bioSource = [profile?.bio ?? "", query].filter(Boolean).join(" ")
        const matchVector = toPgVectorLiteral(
          buildStudentMatchVector({
            college: normalizedCollege || profile?.college,
            city: profile?.city,
            interests: prefInterests,
            habits: prefHabits,
          }),
        )
        const bioVector = toPgVectorLiteral(buildStudentBioVector(bioSource))

        const studentRows =
          user && profile
            ? await matchStudentProfiles(supabase, {
                currentProfileId: user.id,
                matchVector,
                bioVector,
                college: normalizedCollege || profile.college,
                budgetMin: profile?.student_preferences?.budget_min ?? 10000,
                budgetMax: profile?.student_preferences?.budget_max ?? 18000,
                count: 12,
              })
            : []

        const rows =
          studentRows.length > 0
            ? studentRows.map(toStudentMatchCard)
            : await getMvpRoommates(supabase).catch(() => [])

        if (!active) return
        setMatches(rows as MatchCard[])
      } catch {
        if (active) setLoadError("Could not load vector-ranked roommates from Supabase.")
      } finally {
        if (active) setLoading(false)
      }
    }

    loadMatches()
    return () => {
      active = false
    }
  }, [college, habits, interests, query])

  const filtered = useMemo(() => {
    const normalized = query.toLowerCase().trim()
    return matches.filter((match) => {
      const matchesQuery =
        !normalized ||
        [match.full_name, match.college, match.course, match.city, match.bio].some((value) => value.toLowerCase().includes(normalized))
      const normalizedCollege = college === "all" ? "" : college
      const matchesCollege = !normalizedCollege || match.college.toLowerCase().includes(normalizedCollege)
      return matchesQuery && matchesCollege
    })
  }, [college, matches, query])

  const toggle = (item: string, list: string[], setter: (value: string[]) => void) => {
    setter(list.includes(item) ? list.filter((value) => value !== item) : [...list, item])
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav />
      <main className="lg:pl-64">
        <div className="p-6">
          <div className="mb-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h1 className="font-serif text-3xl font-bold text-foreground">Roommate Match</h1>
            <p className="mt-2 text-muted-foreground">Supabase vector matching across student bio, college, interests, habits, and budget.</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-4">
            <Card className="h-fit border-border bg-card shadow-sm lg:sticky lg:top-6">
              <CardContent className="space-y-6 p-5">
                <div className="space-y-2">
                  <Label>Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Bio, area, college" className="pl-10" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>College</Label>
                  <Select value={college} onValueChange={setCollege}>
                    <SelectTrigger>
                      <SelectValue placeholder="Any college" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Any college</SelectItem>
                      <SelectItem value="delhi university">Delhi University</SelectItem>
                      <SelectItem value="lady shri ram">Lady Shri Ram College</SelectItem>
                      <SelectItem value="iit delhi">IIT Delhi</SelectItem>
                      <SelectItem value="miranda house">Miranda House</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label>Interests</Label>
                  {interestOptions.map((interest) => (
                    <label key={interest.id} className="flex items-center gap-2 text-sm">
                      <Checkbox checked={interests.includes(interest.id)} onCheckedChange={() => toggle(interest.id, interests, setInterests)} />
                      <interest.icon className="h-4 w-4 text-muted-foreground" />
                      {interest.label}
                    </label>
                  ))}
                </div>

                <div className="space-y-3">
                  <Label>Habits</Label>
                  {habitOptions.map((habit) => (
                    <label key={habit.id} className="flex items-center gap-2 text-sm">
                      <Checkbox checked={habits.includes(habit.id)} onCheckedChange={() => toggle(habit.id, habits, setHabits)} />
                      {habit.label}
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="lg:col-span-3">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{loading ? "Loading matches..." : `${filtered.length} vector-ranked matches`}</p>
                <Badge className="bg-primary text-primary-foreground">Contact-first</Badge>
              </div>
              {loadError && <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">{loadError}</p>}

              <div className="grid gap-5 md:grid-cols-2">
                {loading
                  ? [1, 2, 3, 4].map((item) => <Card key={item} className="h-80 animate-pulse bg-muted/40" />)
                  : filtered.map((match) => (
                      <Card key={match.id} className="border-border bg-card shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl">
                        <CardContent className="space-y-5 p-5">
                          <div className="flex items-start gap-4">
                            <Avatar className="h-16 w-16 border">
                              <AvatarImage src={match.avatar_url} alt={match.full_name} />
                              <AvatarFallback>{match.full_name.slice(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <h2 className="font-serif text-xl font-semibold">{match.full_name}</h2>
                                  <p className="text-sm text-muted-foreground">{match.age} • {match.year_label}</p>
                                </div>
                                <Badge className="bg-blue-600 text-white">{Math.round((match.final_score ?? 0.75) * 100)}%</Badge>
                              </div>
                              <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                                <p className="flex items-center gap-1">
                                  <GraduationCap className="h-4 w-4" />
                                  {match.course}, {match.college}
                                </p>
                                <p className="flex items-center gap-1">
                                  <MapPin className="h-4 w-4" />
                                  {match.city}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div>
                            <div className="mb-2 flex items-center justify-between text-sm">
                              <span className="font-medium">Compatibility</span>
                              <span className="text-muted-foreground">₹{match.budget_min.toLocaleString()}-₹{match.budget_max.toLocaleString()}</span>
                            </div>
                            <Progress value={Math.round((match.final_score ?? 0.75) * 100)} className="h-2" />
                          </div>

                          <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{match.bio}</p>

                          <div className="flex flex-wrap gap-2">
                            {[...match.interests, ...match.hobbies.slice(0, 2), ...match.habits.slice(0, 2)].map((item) => (
                              <Badge key={item} variant="secondary" className="text-xs">
                                {item}
                              </Badge>
                            ))}
                          </div>

                          <div className="rounded-lg bg-muted/40 p-3 text-sm">
                            {revealedContacts.includes(match.id) ? (
                              <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">{match.contact_label || "Phone"}</span>
                                <span className="font-medium">{match.contact_value || "Unavailable"}</span>
                              </div>
                            ) : (
                              <Button className="w-full" onClick={() => setRevealedContacts((prev) => [...prev, match.id])}>
                                <Phone className="mr-2 h-4 w-4" />
                                Reveal contact
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
