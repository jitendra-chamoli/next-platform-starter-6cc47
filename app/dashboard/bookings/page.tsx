"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { DashboardNav } from "@/components/dashboard-nav"
import { createClient } from "@/utils/supabase/client"
import { getMyMvpBookings, type MvpBookingRow } from "@/services/supabase-api"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AlertCircle, Calendar, CheckCircle, Clock, CreditCard, Eye, MapPin, Phone, ShieldCheck, XCircle } from "lucide-react"

const fallbackUpiId = process.env.NEXT_PUBLIC_UNIMATE_UPI_ID || "6396950805@slc"

function getStatusColor(status: string) {
  switch (status) {
    case "confirmed":
      return "bg-green-100 text-green-800 border-green-200"
    case "verification_pending":
      return "bg-amber-100 text-amber-800 border-amber-200"
    case "payment_pending":
      return "bg-slate-100 text-slate-800 border-slate-200"
    case "completed":
      return "bg-blue-100 text-blue-800 border-blue-200"
    case "cancelled":
      return "bg-red-100 text-red-800 border-red-200"
    default:
      return "bg-gray-100 text-gray-800 border-gray-200"
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case "confirmed":
      return <CheckCircle className="w-4 h-4" />
    case "verification_pending":
      return <ShieldCheck className="w-4 h-4" />
    case "payment_pending":
      return <AlertCircle className="w-4 h-4" />
    case "completed":
      return <CheckCircle className="w-4 h-4" />
    case "cancelled":
      return <XCircle className="w-4 h-4" />
    default:
      return <Clock className="w-4 h-4" />
  }
}

function addMonths(dateText: string, months: number) {
  const date = new Date(dateText)
  date.setMonth(date.getMonth() + months)
  return date
}

export default function BookingsPage() {
  const [activeTab, setActiveTab] = useState("current")
  const [bookings, setBookings] = useState<MvpBookingRow[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function loadBookings() {
      setLoading(true)
      setLoadError(null)
      try {
        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) {
          if (active) setBookings([])
          return
        }

        const rows = await getMyMvpBookings(supabase, user.id)
        if (!active) return
        setBookings(rows)
      } catch {
        if (active) setLoadError("Could not load bookings from Supabase yet.")
      } finally {
        if (active) setLoading(false)
      }
    }

    loadBookings()
    return () => {
      active = false
    }
  }, [])

  const currentBookings = useMemo(
    () => bookings.filter((booking) => !["completed", "cancelled"].includes(booking.status)),
    [bookings],
  )

  const pastBookings = useMemo(
    () => bookings.filter((booking) => ["completed", "cancelled"].includes(booking.status)),
    [bookings],
  )

  const totalSpent = bookings.reduce((sum, booking) => sum + booking.amount_paid, 0)

  const upcomingCheckIn = currentBookings[0]

  const BookingCard = ({ booking, isPast = false }: { booking: MvpBookingRow; isPast?: boolean }) => {
    const room = booking.mvp_rooms
    const payment = booking.mvp_payment_submissions?.[0]
    const totalAmount = booking.total_amount
    const paidAmount = booking.amount_paid
    const progress = totalAmount > 0 ? Math.min(100, Math.round((paidAmount / totalAmount) * 100)) : 0
    const checkout = addMonths(booking.check_in, booking.stay_months)

    return (
      <Card className="overflow-hidden border-border bg-card shadow-sm">
        <CardContent className="p-0">
          <div className="flex flex-col md:flex-row">
            <div className="relative h-52 w-full md:h-auto md:w-48">
              <Image
                src={room?.image_url || "/room-studio-modern.png"}
                alt={room?.title || "Booked room"}
                fill
                className="object-cover"
              />
            </div>

            <div className="flex-1 p-6">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-foreground">{room?.title || "Room booking"}</h3>
                  <div className="mt-1 flex items-center text-sm text-muted-foreground">
                    <MapPin className="mr-1 h-4 w-4" />
                    {room ? `${room.locality}, ${room.city}` : "Location coming soon"}
                  </div>
                  <div className="mt-2 flex items-center text-sm text-muted-foreground">
                    <Calendar className="mr-1 h-4 w-4" />
                    {new Date(booking.check_in).toLocaleDateString()} - {checkout.toLocaleDateString()}
                  </div>
                </div>

                <Badge className={`${getStatusColor(booking.status)} flex items-center gap-1`}>
                  {getStatusIcon(booking.status)}
                  <span className="capitalize">{booking.status.replaceAll("_", " ")}</span>
                </Badge>
              </div>

              <div className="mb-4 grid gap-3 md:grid-cols-3">
                <div className="rounded-lg bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground">Payment status</p>
                  <p className="mt-1 font-medium capitalize">{booking.payment_status}</p>
                </div>
                <div className="rounded-lg bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground">UTR</p>
                  <p className="mt-1 font-medium">{payment?.utr || "Pending"}</p>
                </div>
                <div className="rounded-lg bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground">Paid to UPI</p>
                  <p className="mt-1 font-medium">{payment?.upi_id || fallbackUpiId}</p>
                </div>
              </div>

              <div className="rounded-lg bg-muted p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">Payment progress</span>
                  <div className="flex items-center text-sm">
                    <CreditCard className="mr-1 h-4 w-4 text-muted-foreground" />
                    <span className="font-semibold text-foreground">
                      Rs {paidAmount.toLocaleString("en-IN")} / Rs {totalAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                <div className="mb-2 h-2 w-full rounded-full bg-background">
                  <div className="h-2 rounded-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
                </div>

                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Booked on {new Date(booking.created_at).toLocaleDateString()}</span>
                  {booking.status === "verification_pending" ? (
                    <span className="font-medium text-amber-700">Waiting for manual verification</span>
                  ) : booking.amount_paid < booking.total_amount ? (
                    <span className="font-medium text-orange-700">
                      Rs {(booking.total_amount - booking.amount_paid).toLocaleString("en-IN")} remaining
                    </span>
                  ) : (
                    <span className="font-medium text-green-700">Fully submitted</span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="outline" size="sm" className="bg-transparent" asChild>
                  <a href={`/dashboard/rooms/${booking.room_id}`}>
                    <Eye className="mr-2 h-4 w-4" />
                    View room
                  </a>
                </Button>
                <Button variant="outline" size="sm" className="bg-transparent">
                  <Phone className="mr-2 h-4 w-4" />
                  {room?.contact_value || "Contact owner"}
                </Button>
                {!isPast && booking.status === "verification_pending" && (
                  <Badge variant="secondary" className="px-3 py-2">
                    Team review in progress
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardNav />

      <main className="flex-1 p-4 lg:ml-64 lg:p-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <h1 className="mb-2 font-serif text-3xl font-bold text-foreground">My Bookings</h1>
            <p className="text-muted-foreground">Track room bookings, manual UPI payments, and team verification status.</p>
          </div>

          {loadError && (
            <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
              {loadError}
            </div>
          )}

          <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Active Bookings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{currentBookings.length}</div>
                <p className="mt-1 text-xs text-muted-foreground">Currently in payment or confirmation flow</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Submitted</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">Rs {totalSpent.toLocaleString("en-IN")}</div>
                <p className="mt-1 text-xs text-muted-foreground">Manual UPI submissions recorded on the platform</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Upcoming Check-in</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">
                  {upcomingCheckIn ? new Date(upcomingCheckIn.check_in).toLocaleDateString() : "--"}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {upcomingCheckIn?.mvp_rooms?.title || "Your next booking will appear here"}
                </p>
              </CardContent>
            </Card>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="current">Current Bookings</TabsTrigger>
              <TabsTrigger value="past">Booking History</TabsTrigger>
            </TabsList>

            <TabsContent value="current" className="space-y-6">
              {loading ? (
                [1, 2].map((item) => <Card key={item} className="h-72 animate-pulse bg-muted/40" />)
              ) : currentBookings.length > 0 ? (
                currentBookings.map((booking) => <BookingCard key={booking.id} booking={booking} />)
              ) : (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <Calendar className="mb-4 h-12 w-12 text-muted-foreground" />
                    <h3 className="mb-2 text-lg font-semibold text-foreground">No Current Bookings</h3>
                    <p className="mb-4 text-center text-muted-foreground">Once you pay through UPI and submit the UTR, the booking will appear here.</p>
                    <Button asChild>
                      <a href="/dashboard/rooms">Browse Rooms</a>
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="past" className="space-y-6">
              {loading ? (
                <Card className="h-72 animate-pulse bg-muted/40" />
              ) : pastBookings.length > 0 ? (
                pastBookings.map((booking) => <BookingCard key={booking.id} booking={booking} isPast />)
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle className="font-serif">No Booking History</CardTitle>
                    <CardDescription>Completed or cancelled bookings will appear here later.</CardDescription>
                  </CardHeader>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
