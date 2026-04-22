"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { PhotoUploader } from "@/components/landlord/photo-uploader"
import { MapPin, Home, Shield } from "lucide-react"

const AMENITIES = [
  { id: "wifi", label: "WiFi" },
  { id: "parking", label: "Parking" },
  { id: "meals", label: "Meals Included" },
  { id: "ac", label: "Air Conditioning" },
  { id: "tv", label: "TV/Entertainment" },
  { id: "gym", label: "Gym Access" },
  { id: "laundry", label: "Laundry" },
]

export default function NewPropertyPage() {
  const router = useRouter()
  const [adminStatus, setAdminStatus] = useState<string | null>(null)
  const [verified, setVerified] = useState(false)
  const [photos, setPhotos] = useState<File[]>([])

  const [form, setForm] = useState({
    propertyType: "",
    title: "",
    address: "",
    city: "",
    state: "",
    pin: "",
    description: "",
    rent: "",
    deposit: "",
    amenities: [] as string[],
  })

  useEffect(() => {
    try {
      const v = localStorage.getItem("landlordVerified") === "true"
      setVerified(v)
      setAdminStatus(localStorage.getItem("landlordAdminStatus"))
    } catch {}
  }, [])

  useEffect(() => {
    if (!verified) {
      // Not verified; redirect to landlord login
      router.replace("/landlord/login")
    }
  }, [verified, router])

  const canSubmit = useMemo(() => {
    const descLen = form.description.trim().length
    const rentOk = Number(form.rent) > 0
    const minPhotos = photos.length >= 3 && photos.length <= 8
    return (
      ["PG", "Flat", "Hostel"].includes(form.propertyType) &&
      form.title.trim().length >= 6 &&
      form.address.trim().length >= 8 &&
      form.city.trim() &&
      form.state.trim() &&
      /^\d{5,6}$/.test(form.pin.trim()) &&
      descLen >= 50 &&
      descLen <= 1000 &&
      rentOk &&
      minPhotos
    )
  }, [form, photos])

  const toggleAmenity = (id: string) => {
    setForm((p) => {
      const has = p.amenities.includes(id)
      return { ...p, amenities: has ? p.amenities.filter((a) => a !== id) : [...p.amenities, id] }
    })
  }

  const onSubmit = async () => {
    // In production, upload photos to storage, save listing server-side, and set status to 'pending'
    try {
      localStorage.setItem("landlordAdminStatus", "pending")
    } catch {}
    alert("Property submitted for admin review (simulated).")
    router.push("/landlord/dashboard")
  }

  const mapsSearchUrl = useMemo(() => {
    const q = [form.address, form.city, form.state, form.pin].filter(Boolean).join(", ")
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`
  }, [form.address, form.city, form.state, form.pin])

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Home className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-serif font-bold text-xl">UniMate Landlord</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="flex items-center gap-1">
              <Shield className="w-3.5 h-3.5" />
              {adminStatus ? `Admin: ${adminStatus}` : "Admin: unknown"}
            </Badge>
            <Button asChild variant="outline" className="bg-transparent">
              <Link href="/landlord/dashboard">Dashboard</Link>
            </Button>
          </div>
        </div>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="font-serif">Add New Property</CardTitle>
            <CardDescription>
              Provide accurate details. Admin will verify identity, property details, and photo quality before
              publishing.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Property Type</Label>
                <Select value={form.propertyType} onValueChange={(v) => setForm((p) => ({ ...p, propertyType: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PG">PG</SelectItem>
                    <SelectItem value="Flat">Flat</SelectItem>
                    <SelectItem value="Hostel">Hostel</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  placeholder="e.g., Premium PG near IIT Bombay"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Address</Label>
              <Input
                placeholder="Street address"
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              />
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>City</Label>
                <Input value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>State</Label>
                <Input value={form.state} onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>PIN</Label>
                <Input value={form.pin} onChange={(e) => setForm((p) => ({ ...p, pin: e.target.value }))} />
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <MapPin className="w-4 h-4" />
              <Link href={mapsSearchUrl} target="_blank" className="text-secondary underline">
                Preview on Google Maps
              </Link>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                placeholder="Describe the property, surroundings, rules, etc."
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                rows={6}
              />
              <div className="text-xs text-muted-foreground">
                {form.description.trim().length} / 1000 (min 50, max 1000)
              </div>
            </div>

            <div className="space-y-3">
              <Label>Amenities</Label>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2">
                {AMENITIES.map((a) => (
                  <label key={a.id} className="flex items-center gap-2">
                    <Checkbox
                      checked={form.amenities.includes(a.id)}
                      onCheckedChange={() => toggleAmenity(a.id)}
                      id={`amenity-${a.id}`}
                    />
                    <span className="text-sm">{a.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <PhotoUploader onChange={setPhotos} />

            <Separator />

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Monthly Rent (₹)</Label>
                <Input
                  type="number"
                  min={0}
                  placeholder="e.g., 15000"
                  value={form.rent}
                  onChange={(e) => setForm((p) => ({ ...p, rent: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Advance / Deposit (₹) — optional</Label>
                <Input
                  type="number"
                  min={0}
                  placeholder="e.g., 30000"
                  value={form.deposit}
                  onChange={(e) => setForm((p) => ({ ...p, deposit: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <Button variant="outline" className="bg-transparent" asChild>
                <Link href="/landlord/dashboard">Cancel</Link>
              </Button>
              <Button
                disabled={!canSubmit}
                onClick={onSubmit}
                className="bg-secondary hover:bg-secondary/90 text-secondary-foreground"
              >
                Submit for Review
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">
              Note: Photos must be clear and web-optimized. Admin may request edits to details or photos before
              approval.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
