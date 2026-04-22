"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"
import { Edit, Plus, Trash2, Check, X, ChevronLeft, ChevronRight, LogOut } from "lucide-react"

type AmenityKeys = "wifi" | "furnished" | "laundry" | "kitchen" | "meals" | "parking" | "powerBackup" | "security"

type Property = {
  id: string
  title: string
  type: "PG" | "Flat"
  address: string
  description: string
  rent: number
  amenities: Record<AmenityKeys, boolean>
  images: string[] // data URLs or placeholder URLs
  verified: boolean
  bookingRequest?: {
    id: string
    studentName: string
    note?: string
    status: "Pending" | "Accepted" | "Rejected"
  }
}

type Booking = {
  id: string
  propertyId: string
  propertyTitle: string
  studentName: string
  date: string
  status: "Pending" | "Confirmed" | "Cancelled"
}

type DemoState = {
  properties: Property[]
  bookings: Booking[]
}

const DEMO_KEY = "demoLandlordState"

function readSessionState(): DemoState | null {
  try {
    const raw = sessionStorage.getItem(DEMO_KEY)
    if (!raw) return null
    return JSON.parse(raw) as DemoState
  } catch {
    return null
  }
}

function writeSessionState(state: DemoState) {
  try {
    sessionStorage.setItem(DEMO_KEY, JSON.stringify(state))
  } catch {}
}

function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`
}

function defaultPlaceholders(): string[] {
  return ["/bright-pg-room.jpg", "/study-table-and-chair.jpg", "/shared-living-space.jpg"]
}

function initialDemo(): DemoState {
  const p1Id = uid("prop")
  const p2Id = uid("prop")
  const p3Id = uid("prop")
  return {
    properties: [
      {
        id: p1Id,
        title: "Cozy PG near University",
        type: "PG",
        address: "12 College Road, Sector 4",
        description:
          "Clean, student-friendly PG just 5 minutes from campus. Meals and laundry available. Ideal for quiet study.",
        rent: 9000,
        amenities: {
          wifi: true,
          furnished: true,
          laundry: true,
          kitchen: false,
          meals: true,
          parking: false,
          powerBackup: true,
          security: true,
        },
        images: defaultPlaceholders(),
        verified: true,
        bookingRequest: {
          id: uid("book"),
          studentName: "Aarav Gupta",
          note: "Interested from October. Can I visit this weekend?",
          status: "Pending",
        },
      },
      {
        id: p2Id,
        title: "2BHK Student Flat",
        type: "Flat",
        address: "27 Park Street, Block B",
        description:
          "Spacious 2BHK for students. Shared kitchen, fast Wi-Fi, and study-friendly layout. Close to metro.",
        rent: 18000,
        amenities: {
          wifi: true,
          furnished: true,
          laundry: false,
          kitchen: true,
          meals: false,
          parking: true,
          powerBackup: true,
          security: true,
        },
        images: ["/2bhk-living-room.jpg", "/modular-kitchen.jpg", "/bedroom-with-wardrobe.jpg"],
        verified: true,
      },
      {
        id: p3Id,
        title: "Budget PG with Meals",
        type: "PG",
        address: "9 Market Lane, Old Town",
        description: "Affordable PG with homely meals and power backup. Community spaces and nightly security.",
        rent: 7000,
        amenities: {
          wifi: true,
          furnished: false,
          laundry: true,
          kitchen: false,
          meals: true,
          parking: false,
          powerBackup: true,
          security: true,
        },
        images: ["/pg-common-area.jpg", "/cozy-dining-nook.png", "/pg-bedspace.jpg"],
        verified: true,
      },
    ],
    bookings: [
      {
        id: uid("req"),
        propertyId: p2Id,
        propertyTitle: "2BHK Student Flat",
        studentName: "Neha Singh",
        date: "2025-10-14",
        status: "Pending",
      },
      {
        id: uid("req"),
        propertyId: p3Id,
        propertyTitle: "Budget PG with Meals",
        studentName: "Rahul Verma",
        date: "2025-10-16",
        status: "Pending",
      },
    ],
  }
}

export default function DemoLandlordDashboard() {
  const router = useRouter()
  const [state, setState] = useState<DemoState>(() => readSessionState() ?? initialDemo())

  // persist on change
  useEffect(() => {
    writeSessionState(state)
  }, [state])

  const verifiedAll = true // demo: documents verified

  const updateProperty = (id: string, updater: (p: Property) => Property) => {
    setState((s) => ({
      ...s,
      properties: s.properties.map((p) => (p.id === id ? updater(p) : p)),
    }))
  }

  const addListing = () => {
    const id = uid("prop")
    const newProp: Property = {
      id,
      title: "New Listing",
      type: "PG",
      address: "",
      description: "",
      rent: 8000,
      amenities: {
        wifi: true,
        furnished: false,
        laundry: false,
        kitchen: false,
        meals: false,
        parking: false,
        powerBackup: true,
        security: true,
      },
      images: defaultPlaceholders(),
      verified: true,
    }
    setState((s) => ({ ...s, properties: [newProp, ...s.properties] }))
  }

  const deleteListing = (id: string) => {
    setState((s) => ({
      ...s,
      properties: s.properties.filter((p) => p.id !== id),
      bookings: s.bookings.filter((b) => b.propertyId !== id),
    }))
  }

  const onLogout = () => {
    try {
      sessionStorage.removeItem(DEMO_KEY)
    } catch {}
    router.push("/landlord/login")
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="font-serif font-bold text-2xl">Landlord Demo Dashboard</h1>
            <Badge className="bg-green-600 text-green-50 hover:bg-green-600/90">Documents verified</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={addListing} className="bg-transparent">
              <Plus className="mr-2 h-4 w-4" />
              Add Listing
            </Button>
            <Button variant="destructive" onClick={onLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout (reset)
            </Button>
          </div>
        </div>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="font-serif">Overview</CardTitle>
            <CardDescription>All landlord features are interactive with demo data. No backend writes.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <div>
              <span className="font-medium text-foreground">{state.properties.length}</span> listings
            </div>
            <Separator orientation="vertical" className="h-5" />
            <div>
              <span className="font-medium text-foreground">
                {state.bookings.filter((b) => b.status === "Pending").length}
              </span>{" "}
              pending bookings
            </div>
            <Separator orientation="vertical" className="h-5" />
            <div>Verified status: {verifiedAll ? "Enabled" : "Disabled"}</div>
          </CardContent>
        </Card>

        <Tabs defaultValue="listings">
          <TabsList>
            <TabsTrigger value="listings">Listings</TabsTrigger>
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
          </TabsList>

          <TabsContent value="listings" className="space-y-6">
            {state.properties.map((prop) => (
              <PropertyEditor
                key={prop.id}
                prop={prop}
                onChange={(updater) => updateProperty(prop.id, updater)}
                onDelete={() => deleteListing(prop.id)}
                onCreateBooking={(req) => {
                  // also mirror to global bookings when Accepted
                  updateProperty(prop.id, (p) => ({
                    ...p,
                    bookingRequest: req,
                  }))
                }}
                onPushToBookings={(title) => {
                  const newB: Booking = {
                    id: uid("req"),
                    propertyId: prop.id,
                    propertyTitle: title,
                    studentName: "New Student",
                    date: new Date().toISOString().slice(0, 10),
                    status: "Pending",
                  }
                  setState((s) => ({ ...s, bookings: [newB, ...s.bookings] }))
                }}
                onUpdateBookingStatus={(status) => {
                  updateProperty(prop.id, (p) =>
                    p.bookingRequest ? { ...p, bookingRequest: { ...p.bookingRequest, status } } : p,
                  )
                }}
              />
            ))}
            {state.properties.length === 0 && (
              <Card className="border-dashed">
                <CardContent className="py-8 text-center text-muted-foreground">
                  No listings yet. Click “Add Listing” to create one.
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="bookings">
            <BookingsTable
              bookings={state.bookings}
              onConfirm={(id) =>
                setState((s) => ({
                  ...s,
                  bookings: s.bookings.map((b) => (b.id === id ? { ...b, status: "Confirmed" } : b)),
                }))
              }
              onCancel={(id) =>
                setState((s) => ({
                  ...s,
                  bookings: s.bookings.map((b) => (b.id === id ? { ...b, status: "Cancelled" } : b)),
                }))
              }
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function PropertyEditor({
  prop,
  onChange,
  onDelete,
  onCreateBooking,
  onPushToBookings,
  onUpdateBookingStatus,
}: {
  prop: Property
  onChange: (updater: (p: Property) => Property) => void
  onDelete: () => void
  onCreateBooking: (req: Property["bookingRequest"]) => void
  onPushToBookings: (title: string) => void
  onUpdateBookingStatus: (status: "Pending" | "Accepted" | "Rejected") => void
}) {
  const [editing, setEditing] = useState(false)

  const patch = <K extends keyof Property>(key: K, value: Property[K]) => {
    onChange((p) => ({ ...p, [key]: value }))
  }

  const toggleAmenity = (k: AmenityKeys) => {
    onChange((p) => ({ ...p, amenities: { ...p.amenities, [k]: !p.amenities[k] } }))
  }

  const movePhoto = (index: number, dir: -1 | 1) => {
    onChange((p) => {
      const imgs = [...p.images]
      const to = index + dir
      if (to < 0 || to >= imgs.length) return p
      const [m] = imgs.splice(index, 1)
      imgs.splice(to, 0, m)
      return { ...p, images: imgs }
    })
  }

  const removePhoto = (index: number) => {
    onChange((p) => {
      const imgs = [...p.images]
      imgs.splice(index, 1)
      return { ...p, images: imgs }
    })
  }

  const addPhotos = async (files: FileList | null) => {
    if (!files) return
    const okTypes = ["image/jpeg", "image/png", "image/webp"]
    const toDataURL = (file: File) =>
      new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = reject
        reader.readAsDataURL(file)
      })

    const adds: string[] = []
    for (let i = 0; i < files.length; i++) {
      const f = files[i]
      if (!okTypes.includes(f.type)) continue
      // convert to data URL for session persistence
      const data = await toDataURL(f)
      adds.push(data)
    }

    if (adds.length > 0) {
      onChange((p) => ({ ...p, images: [...p.images, ...adds] }))
    }
  }

  return (
    <Card className="border-border">
      <CardHeader className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="font-serif">{prop.title}</CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline">{prop.type}</Badge>
            {prop.verified && <Badge className="bg-green-600 text-green-50 hover:bg-green-600/90">Verified</Badge>}
            <Button variant="outline" onClick={() => setEditing((v) => !v)} className="bg-transparent">
              <Edit className="mr-2 h-4 w-4" />
              {editing ? "Close" : "Edit"}
            </Button>
            <Button variant="destructive" onClick={onDelete}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </div>
        </div>
        <CardDescription>Rent: ₹ {prop.rent.toLocaleString()}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Images gallery with add/edit/remove/reorder */}
        <div className="space-y-2">
          <Label>Photos</Label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {prop.images.map((src, idx) => (
              <div key={`${src}-${idx}`} className="relative border rounded-lg overflow-hidden bg-card">
                <img
                  src={src || "/placeholder.svg"}
                  alt={`Property photo ${idx + 1}`}
                  className="w-full h-28 object-cover"
                />
                <div className="absolute top-1 right-1 flex gap-1">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => movePhoto(idx, -1)}
                    aria-label="Move left"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => movePhoto(idx, +1)}
                    aria-label="Move right"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => removePhoto(idx)}
                    aria-label="Remove"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex">
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => addPhotos(e.target.files)}
              />
              <Button type="button" variant="outline" className="bg-transparent">
                Add photos
              </Button>
            </label>
            <Button
              type="button"
              variant="outline"
              className="bg-transparent"
              onClick={() => onChange((p) => ({ ...p, images: [...p.images, "/cozy-reading-nook.png"] }))}
            >
              Add placeholder
            </Button>
          </div>
        </div>

        {/* Edit details */}
        {editing && (
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor={`title-${prop.id}`}>Title</Label>
              <Input id={`title-${prop.id}`} value={prop.title} onChange={(e) => patch("title", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`type-${prop.id}`}>Type</Label>
              <select
                id={`type-${prop.id}`}
                className="h-9 w-full rounded-md border bg-transparent px-3 text-sm"
                value={prop.type}
                onChange={(e) => patch("type", e.target.value as Property["type"])}
              >
                <option value="PG">PG</option>
                <option value="Flat">Flat</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor={`rent-${prop.id}`}>Rent (₹)</Label>
              <Input
                id={`rent-${prop.id}`}
                type="number"
                min={0}
                value={prop.rent}
                onChange={(e) => patch("rent", Number(e.target.value || 0))}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor={`address-${prop.id}`}>Address</Label>
              <Input
                id={`address-${prop.id}`}
                value={prop.address}
                onChange={(e) => patch("address", e.target.value)}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor={`desc-${prop.id}`}>Description</Label>
              <Textarea
                id={`desc-${prop.id}`}
                rows={3}
                value={prop.description}
                onChange={(e) => patch("description", e.target.value)}
              />
            </div>

            {/* Amenities toggles */}
            <div className="md:col-span-2">
              <Label>Amenities</Label>
              <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-2">
                {(
                  [
                    ["wifi", "Wi‑Fi"],
                    ["furnished", "Furnished"],
                    ["laundry", "Laundry"],
                    ["kitchen", "Kitchen"],
                    ["meals", "Meals"],
                    ["parking", "Parking"],
                    ["powerBackup", "Power backup"],
                    ["security", "Security"],
                  ] as [AmenityKeys, string][]
                ).map(([k, label]) => (
                  <label key={k} className="flex items-center gap-2 text-sm">
                    <Checkbox checked={prop.amenities[k]} onCheckedChange={() => toggleAmenity(k)} />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Booking request visible on at least one property */}
        <div className="rounded-lg border p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="font-medium">Book Now</div>
            <div className="text-xs text-muted-foreground">
              Demo request is interactive. Accept/Reject updates status.
            </div>
          </div>
          {prop.bookingRequest ? (
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div className="space-y-1">
                <div className="text-sm">
                  <span className="font-medium">{prop.bookingRequest.studentName}</span>{" "}
                  <Badge variant="outline">{prop.bookingRequest.status}</Badge>
                </div>
                {prop.bookingRequest.note && (
                  <div className="text-xs text-muted-foreground">{prop.bookingRequest.note}</div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" className="bg-transparent" onClick={() => onUpdateBookingStatus("Accepted")}>
                  <Check className="mr-2 h-4 w-4" />
                  Accept
                </Button>
                <Button variant="destructive" onClick={() => onUpdateBookingStatus("Rejected")}>
                  <X className="mr-2 h-4 w-4" />
                  Reject
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">No pending request for this listing.</div>
              <Button
                variant="outline"
                className="bg-transparent"
                onClick={() =>
                  onCreateBooking({
                    id: uid("book"),
                    studentName: "Demo Student",
                    note: "Hello, can I schedule a visit?",
                    status: "Pending",
                  })
                }
              >
                Create demo request
              </Button>
            </div>
          )}
        </div>

        {/* Quick action to push a booking to global table */}
        <div className="flex items-center justify-end">
          <Button variant="outline" className="bg-transparent" onClick={() => onPushToBookings(prop.title)}>
            Push request to Bookings tab
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function BookingsTable({
  bookings,
  onConfirm,
  onCancel,
}: {
  bookings: Booking[]
  onConfirm: (id: string) => void
  onCancel: (id: string) => void
}) {
  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="font-serif">Bookings</CardTitle>
        <CardDescription>Review student booking requests and update their status.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Property</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bookings.map((b) => (
              <TableRow key={b.id}>
                <TableCell className="font-medium">{b.studentName}</TableCell>
                <TableCell>{b.propertyTitle}</TableCell>
                <TableCell>{b.date}</TableCell>
                <TableCell>
                  <Badge variant="outline">{b.status}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex items-center gap-2">
                    <Button variant="outline" className="bg-transparent" onClick={() => onConfirm(b.id)}>
                      <Check className="mr-2 h-4 w-4" />
                      Confirm
                    </Button>
                    <Button variant="destructive" onClick={() => onCancel(b.id)}>
                      <X className="mr-2 h-4 w-4" />
                      Cancel
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {bookings.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No bookings yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
