import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Home, MapPin, Phone, Star, TrendingUp, Users } from "lucide-react"
import Link from "next/link"
import { DashboardNav } from "@/components/dashboard-nav"
import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import { getMvpRooms, getProfileDisplayName } from "@/services/supabase-api"
import DashboardMapPanel from "@/components/dashboard-map-panel"

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) redirect("/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("username, first_name, last_name, college")
    .eq("id", user.id)
    .single()
  const rooms = await getMvpRooms(supabase).catch(() => [])

  const username = getProfileDisplayName(profile, user.user_metadata)
  const college = profile?.college || user.user_metadata?.college || "Delhi University"

  const mapRooms = rooms
    .filter((room) => room.latitude && room.longitude)
    .map((room) => ({
      id: room.id,
      title: room.title,
      locality: room.locality,
      city: room.city,
      collegeName: room.college_name || "North Campus",
      latitude: Number(room.latitude),
      longitude: Number(room.longitude),
      rentMonthly: room.rent_monthly,
    }))

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav />

      <main className="lg:pl-64">
        <div className="p-6">
          <div className="mb-8 rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-3xl font-bold text-foreground">Hello, {username}</h1>
                <p className="mt-2 text-muted-foreground">Northern India MVP recommendations around {college}.</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge className="bg-primary text-primary-foreground">Supabase live</Badge>
                <Avatar className="h-12 w-12 border">
                  <AvatarImage src="/college-student-profile.png" alt={username} />
                  <AvatarFallback>{username.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
              </div>
            </div>
          </div>

          <div className="mb-8 grid gap-6 md:grid-cols-3">
            <Link href="/dashboard/rooms">
              <Card className="border-border bg-card shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
                <CardHeader>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <Home className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="font-serif text-xl">Find a Room</CardTitle>
                  <CardDescription>Verified room data with commute, amenities, and contact-ready listings.</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{rooms.length} listed rooms</span>
                  <span className="font-medium text-primary">Browse</span>
                </CardContent>
              </Card>
            </Link>

            <Link href="/dashboard/roommates">
              <Card className="border-border bg-card shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
                <CardHeader>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="font-serif text-xl">Find a Roommate</CardTitle>
                  <CardDescription>Vector-ranked matches using interests, habits, budget, and bio similarity.</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Contact-first matching</span>
                  <span className="font-medium text-primary">Explore</span>
                </CardContent>
              </Card>
            </Link>

            <Card className="border-border bg-card shadow-sm">
              <CardHeader>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="font-serif text-xl">Quick Snapshot</CardTitle>
                <CardDescription>Minimal, useful, and current.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Top area</p>
                  <p className="font-medium">GTB Nagar</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Best rated</p>
                  <p className="font-medium">4.9 avg</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Contact mode</p>
                  <p className="font-medium">Phone direct</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Map view</p>
                  <p className="font-medium">Searchable</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="border-border bg-card shadow-sm">
              <CardHeader>
                <CardTitle className="font-serif text-xl">Recent Signals</CardTitle>
                <CardDescription>Temporary MVP activity feed.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl border border-border bg-muted/30 p-4">
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">New top roommate match</p>
                      <p className="text-sm text-muted-foreground">Rahul Bhatia near North Campus ranked highest.</p>
                    </div>
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-muted/30 p-4">
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Contact-first flow active</p>
                      <p className="text-sm text-muted-foreground">Students can now reveal direct contact instead of chat.</p>
                    </div>
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-muted/30 p-4">
                  <div className="flex items-center gap-3">
                    <Star className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">North-side listings refreshed</p>
                      <p className="text-sm text-muted-foreground">Delhi and Noida rooms are now the default MVP catalog.</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card shadow-sm">
              <CardHeader>
                <CardTitle className="font-serif text-xl">Searchable Map</CardTitle>
                <CardDescription>Dummy Google Maps-like flow using live room locations.</CardDescription>
              </CardHeader>
              <CardContent>
                <DashboardMapPanel rooms={mapRooms} />
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4 text-primary" />
                    {mapRooms.length} live markers
                  </span>
                  <Button variant="outline" className="bg-transparent" asChild>
                    <Link href="/dashboard/rooms">Open rooms</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
