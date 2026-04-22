"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { DashboardNav } from "@/components/dashboard-nav"
import { createClient } from "@/utils/supabase/client"
import { createMvpBookingWithPayment, getMvpRoomById, getMyProfile, getProfileDisplayName, type MvpRoomRow } from "@/services/supabase-api"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Bus, Copy, ExternalLink, MapPin, Phone, ShieldCheck, Star } from "lucide-react"

const unimateUpiId = process.env.NEXT_PUBLIC_UNIMATE_UPI_ID || "6396950805@slc"

function buildUpiLink({
  amount,
  roomTitle,
}: {
  amount: number
  roomTitle: string
}) {
  const params = new URLSearchParams({
    pa: unimateUpiId,
    pn: "UniMate",
    tn: `Room booking for ${roomTitle}`,
    am: String(amount),
    cu: "INR",
  })

  return `upi://pay?${params.toString()}`
}

export default function RoomDetailsPage() {
  const params = useParams()
  const roomId = String(params.id)
  const [room, setRoom] = useState<MvpRoomRow | null>(null)
  const [loading, setLoading] = useState(true)
  const [showContact, setShowContact] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [bookingForm, setBookingForm] = useState({
    guestName: "",
    guestPhone: "",
    checkIn: "",
    stayMonths: "1",
    utr: "",
  })

  useEffect(() => {
    let active = true
    async function loadRoomAndProfile() {
      try {
        const supabase = createClient()
        const [row, authResult] = await Promise.all([
          getMvpRoomById(supabase, roomId),
          supabase.auth.getUser(),
        ])
        if (!active) return

        setRoom(row)

        const user = authResult.data.user
        if (user) {
          const profile = await getMyProfile(supabase, user.id).catch(() => null)
          if (!active) return
          setBookingForm((prev) => ({
            ...prev,
            guestName: getProfileDisplayName(profile, user.user_metadata),
            guestPhone: profile?.phone || "",
          }))
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    loadRoomAndProfile()
    return () => {
      active = false
    }
  }, [roomId])

  const stayMonths = Math.max(1, Number(bookingForm.stayMonths) || 1)
  const totalPayable = useMemo(() => {
    if (!room) return 0
    return room.deposit + room.rent_monthly
  }, [room])
  const upiLink = useMemo(() => (room ? buildUpiLink({ amount: totalPayable, roomTitle: room.title }) : ""), [room, totalPayable])

  const copyUpiId = async () => {
    try {
      await navigator.clipboard.writeText(unimateUpiId)
      setStatus("UPI ID copied.")
    } catch {
      setStatus("Could not copy the UPI ID automatically.")
    }
  }

  const submitBooking = async () => {
    if (!room) return
    if (!bookingForm.guestName || !bookingForm.guestPhone || !bookingForm.checkIn || !bookingForm.utr) {
      setStatus("Fill guest details, check-in date, and UTR before submitting.")
      return
    }

    setSubmitting(true)
    setStatus(null)
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setStatus("Please log in before booking.")
        setSubmitting(false)
        return
      }

      await createMvpBookingWithPayment(supabase, {
        roomId: room.id,
        studentId: user.id,
        guestName: bookingForm.guestName,
        guestEmail: user.email,
        guestPhone: bookingForm.guestPhone,
        checkIn: bookingForm.checkIn,
        stayMonths,
        totalAmount: totalPayable,
        amountPaid: totalPayable,
        upiId: unimateUpiId,
        upiLink,
        utr: bookingForm.utr.trim(),
      })

      setStatus("Payment submitted. Your booking is now pending team verification.")
      setBookingForm((prev) => ({ ...prev, utr: "" }))
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not submit payment right now."
      setStatus(message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardNav />
        <main className="lg:pl-64 p-6">
          <Card className="h-96 animate-pulse bg-muted/40" />
        </main>
      </div>
    )
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardNav />
        <main className="lg:pl-64 p-6">
          <Card>
            <CardContent className="py-12 text-center">Room not found.</CardContent>
          </Card>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav />
      <main className="lg:pl-64">
        <div className="p-6">
          <div className="mb-6">
            <Link href="/dashboard/rooms">
              <Button variant="ghost" className="px-0 text-muted-foreground">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to rooms
              </Button>
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <img src={room.image_url} alt={room.title} className="aspect-video w-full rounded-2xl object-cover shadow-sm" />

              <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="mb-4 flex items-start justify-between gap-4">
                  <div>
                    <Badge variant="outline" className="mb-3">{room.room_type}</Badge>
                    <h1 className="font-serif text-3xl font-bold">{room.title}</h1>
                    <p className="mt-2 flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      {room.locality}, {room.city}
                    </p>
                    {room.college_name && <p className="mt-1 text-sm text-muted-foreground">Best for {room.college_name}</p>}
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold">Rs {room.rent_monthly.toLocaleString("en-IN")}</p>
                    <p className="text-sm text-muted-foreground">per month</p>
                  </div>
                </div>

                <div className="mb-5 flex flex-wrap gap-2">
                  <Badge>{room.available_from ? `Available ${new Date(room.available_from).toLocaleDateString()}` : "Available now"}</Badge>
                  <Badge variant="secondary">Deposit Rs {room.deposit.toLocaleString("en-IN")}</Badge>
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    {Number(room.rating)} ({room.review_count})
                  </Badge>
                </div>

                <p className="leading-7 text-muted-foreground">{room.description}</p>
              </div>

              <Card className="border-border bg-card shadow-sm">
                <CardHeader>
                  <CardTitle className="font-serif text-xl">Amenities</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  {room.amenities.map((amenity) => (
                    <Badge key={amenity} variant="secondary">{amenity}</Badge>
                  ))}
                </CardContent>
              </Card>

              <Card className="border-border bg-card shadow-sm">
                <CardHeader>
                  <CardTitle className="font-serif text-xl">Transport nearby</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {room.transport_options.map((item) => (
                    <div key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Bus className="h-4 w-4 text-primary" />
                      {item}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="border-border bg-card shadow-sm">
                <CardHeader>
                  <CardTitle className="font-serif text-xl">Nearby</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {room.nearby_places.map((item) => (
                    <div key={item} className="rounded-lg bg-muted/40 p-3 text-sm text-muted-foreground">
                      {item}
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="border-border bg-card shadow-sm">
                <CardHeader>
                  <CardTitle className="font-serif text-xl">Book and Pay</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-xl border border-border bg-muted/30 p-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">First month rent</span>
                      <span className="font-medium">Rs {room.rent_monthly.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Security deposit</span>
                      <span className="font-medium">Rs {room.deposit.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t pt-3">
                      <span className="font-medium">Payable now</span>
                      <span className="text-lg font-semibold">Rs {totalPayable.toLocaleString("en-IN")}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input value={bookingForm.guestName} onChange={(event) => setBookingForm((prev) => ({ ...prev, guestName: event.target.value }))} />
                  </div>

                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input value={bookingForm.guestPhone} onChange={(event) => setBookingForm((prev) => ({ ...prev, guestPhone: event.target.value }))} />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Check-in date</Label>
                      <Input type="date" value={bookingForm.checkIn} onChange={(event) => setBookingForm((prev) => ({ ...prev, checkIn: event.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Stay (months)</Label>
                      <Input type="number" min={1} max={24} value={bookingForm.stayMonths} onChange={(event) => setBookingForm((prev) => ({ ...prev, stayMonths: event.target.value }))} />
                    </div>
                  </div>

                  <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm text-muted-foreground">Pay to UPI ID</p>
                        <p className="mt-1 font-semibold">{unimateUpiId}</p>
                      </div>
                      <Button variant="outline" className="bg-transparent" onClick={copyUpiId}>
                        <Copy className="mr-2 h-4 w-4" />
                        Copy
                      </Button>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <Button asChild>
                        <a href={upiLink}>
                          <ExternalLink className="mr-2 h-4 w-4" />
                          Open UPI App
                        </a>
                      </Button>
                      <Button variant="outline" className="bg-transparent" asChild>
                        <a href={upiLink} target="_blank" rel="noreferrer">
                          Try alternate open
                        </a>
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>UPI transaction reference (UTR)</Label>
                    <Input
                      value={bookingForm.utr}
                      onChange={(event) => setBookingForm((prev) => ({ ...prev, utr: event.target.value }))}
                      placeholder="Enter the UTR after payment"
                    />
                  </div>

                  <div className="rounded-lg bg-muted/40 p-3 text-sm text-muted-foreground">
                    <div className="flex items-start gap-2">
                      <ShieldCheck className="mt-0.5 h-4 w-4 text-primary" />
                      <p>After payment, submit the UTR here. The UniMate team verifies the payment manually and then confirms the booking.</p>
                    </div>
                  </div>

                  {status && <div className="rounded-lg border border-border bg-muted/30 p-3 text-sm text-muted-foreground">{status}</div>}

                  <Button className="w-full" onClick={submitBooking} disabled={submitting}>
                    {submitting ? "Submitting payment..." : "Submit Payment and Booking"}
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-border bg-card shadow-sm" id="book">
                <CardHeader>
                  <CardTitle className="font-serif text-xl">Contact host</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {!showContact ? (
                    <Button className="w-full" variant="outline" onClick={() => setShowContact(true)}>
                      <Phone className="mr-2 h-4 w-4" />
                      Reveal contact
                    </Button>
                  ) : (
                    <div className="rounded-lg bg-muted/40 p-4 text-sm">
                      <p className="text-muted-foreground">{room.contact_label || "Phone"}</p>
                      <p className="mt-1 text-lg font-medium">{room.contact_value || "Unavailable"}</p>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">MVP flow: pay through UPI, then the team verifies and coordinates the booking.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
