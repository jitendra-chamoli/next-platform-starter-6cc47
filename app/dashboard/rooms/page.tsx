"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Search,
  Filter,
  MapPin,
  Wifi,
  Car,
  Utensils,
  Snowflake,
  Tv,
  Dumbbell,
  Baseline as Washing,
  Heart,
  Star,
  Grid3X3,
  List,
  Bus,
} from "lucide-react"
import { DashboardNav } from "@/components/dashboard-nav"
import Link from "next/link"
import { createClient } from "@/utils/supabase/client"
import { getMvpRooms } from "@/services/supabase-api"

const roomTypes = [
  { id: "pg", label: "PG (Paying Guest)" },
  { id: "shared", label: "Shared Room" },
  { id: "single", label: "Single Room" },
  { id: "studio", label: "Studio" },
  { id: "1br", label: "1 Bedroom" },
  { id: "2br", label: "2+ Bedrooms" },
]

const amenities = [
  { id: "wifi", label: "WiFi", icon: Wifi },
  { id: "parking", label: "Parking", icon: Car },
  { id: "meals", label: "Meals Included", icon: Utensils },
  { id: "ac", label: "Air Conditioning", icon: Snowflake },
  { id: "tv", label: "TV/Entertainment", icon: Tv },
  { id: "gym", label: "Gym Access", icon: Dumbbell },
  { id: "laundry", label: "Laundry", icon: Washing },
]

const sampleRooms = [
  {
    id: 1,
    title: "Cozy PG Near DU North Campus",
    price: 15000,
    location: "GTB Nagar, Delhi",
    distance: "0.5 km from DU North Campus",
    image: "/room-studio-modern.png",
    description: "Managed PG with daily housekeeping, fast WiFi, and study-friendly common areas close to campus.",
    roomType: "PG",
    transport: ["Metro station 2 min walk", "E-rickshaw stand nearby", "Bus access via Ring Road"],
    nearby: ["DU North Campus 0.8 km", "Kamla Nagar 1.2 km"],
    amenities: ["wifi", "ac", "laundry"],
    rating: 4.8,
    reviews: 24,
    owner: { name: "Priya Sharma", avatar: "/owner-sarah.png" },
    available: "Available Now",
  },
  {
    id: 2,
    title: "Shared Room in Sector 14",
    price: 12000,
    location: "Sector 14, Chandigarh",
    distance: "2 km from Panjab University",
    image: "/room-shared-bright.png",
    description: "Furnished shared room in a student flat with kitchen access, laundry, and a lively neighborhood.",
    roomType: "Shared Room",
    transport: ["Bus stop 3 min walk", "Auto stand near main signal"],
    nearby: ["Panjab University 2.1 km", "Sector 15 Market 1.4 km"],
    amenities: ["wifi", "meals", "gym"],
    rating: 4.6,
    reviews: 18,
    owner: { name: "Verified Host", avatar: "/owner-mike.png" },
    available: "Available July 1",
  },
  {
    id: 3,
    title: "Modern 1BHK Near DU",
    price: 25000,
    location: "Hauz Khas, Delhi",
    distance: "1.5 km from Delhi University",
    image: "/room-1br-luxury.png",
    description: "Private 1BHK with secure entry, natural light, and a quick commute to Delhi University.",
    roomType: "1BHK",
    transport: ["Metro station 8 min walk", "E-rickshaw available all day"],
    nearby: ["DU North Campus 1.1 km", "Kamla Nagar Market 500 m"],
    amenities: ["wifi", "ac", "parking", "gym"],
    rating: 4.9,
    reviews: 31,
    owner: { name: "Sneha Reddy", avatar: "/owner-emma.png" },
    available: "Available Now",
  },
  {
    id: 4,
    title: "Affordable PG in Laxmi Nagar",
    price: 10000,
    location: "Laxmi Nagar, Delhi",
    distance: "3 km from Preet Vihar",
    image: "/room-shared-cozy.png",
    description: "Budget room in a calm residential lane with basic furniture, WiFi, and laundry access.",
    roomType: "PG",
    transport: ["Metro station 5 min walk", "Autos available at main road"],
    nearby: ["V3S Mall 2.4 km", "Food stalls 300 m"],
    amenities: ["wifi", "laundry"],
    rating: 4.3,
    reviews: 12,
    owner: { name: "Rahul Verma", avatar: "/owner-alex.png" },
    available: "Available Aug 15",
  },
  {
    id: 5,
    title: "Premium Studio in Civil Lines",
    price: 35000,
    location: "Civil Lines, Delhi",
    distance: "8 km from DU North Campus",
    image: "/room-studio-luxury.png",
    description: "Premium studio for students who prefer privacy, security, and access to cafes and gyms.",
    roomType: "Studio",
    transport: ["Civil Lines metro 10 min", "Rickshaw stand outside"],
    nearby: ["Majnu Ka Tila 1 km", "Cafes nearby"],
    amenities: ["wifi", "ac", "parking", "gym", "tv"],
    rating: 4.7,
    reviews: 28,
    owner: { name: "Ananya Singh", avatar: "/owner-david.png" },
    available: "Available Now",
  },
  {
    id: 6,
    title: "Single Room Near Chandigarh University",
    price: 8000,
    location: "Kharar, Punjab",
    distance: "1 km from Chandigarh University",
    image: "/room-single-bright.png",
    description: "Compact single room near Chandigarh University with reliable WiFi and easy public transport.",
    roomType: "Single Room",
    transport: ["Bus stand 9 min walk", "Auto depot nearby"],
    nearby: ["Chandigarh University 1 km", "VR Punjab Mall 3.5 km"],
    amenities: ["wifi", "meals", "laundry"],
    rating: 4.5,
    reviews: 16,
    owner: { name: "Kavya Nair", avatar: "/owner-lisa.png" },
    available: "Available June 1",
  },
]

export default function RoomsPage() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedLocation, setSelectedLocation] = useState("")
  const [selectedCollege, setSelectedCollege] = useState("")
  const [selectedRoomType, setSelectedRoomType] = useState("")
  const [sortBy, setSortBy] = useState("relevance")
  const [budgetRange, setBudgetRange] = useState([5000, 50000])
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([])
  const [savedRooms, setSavedRooms] = useState<string[]>([])
  const [rooms, setRooms] = useState(sampleRooms.map((room) => ({ ...room, id: String(room.id), collegeName: "" })))
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const loadRooms = async () => {
      setLoading(true)
      setLoadError(null)
      try {
        const supabase = createClient()
        const rows = await getMvpRooms(supabase)
        if (!active) return
        if (rows.length) {
          setRooms(
            rows.map((row) => ({
              id: row.id,
              title: row.title,
              price: row.rent_monthly,
              location: `${row.locality}, ${row.city}`,
              distance: row.address_line,
              image: row.image_url,
              description: row.description,
              roomType: row.room_type,
              transport: row.transport_options ?? [],
              nearby: row.nearby_places ?? [],
              amenities: row.amenities ?? [],
              collegeName: row.college_name ?? "",
              rating: Number(row.rating),
              reviews: row.review_count,
              owner: {
                name: "Verified Host",
                avatar: "/owner-sarah.png",
              },
              available: row.available_from ? `Available ${new Date(row.available_from).toLocaleDateString()}` : "Available Now",
            })),
          )
        }
      } catch {
        if (active) setLoadError("Live listings are unavailable, showing MVP sample rooms.")
      } finally {
        if (active) setLoading(false)
      }
    }
    loadRooms()
    return () => {
      active = false
    }
  }, [])

  const filteredRooms = rooms.filter((room) => {
    const matchesSearch =
      !searchQuery ||
      room.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      room.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      room.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesBudget = room.price >= budgetRange[0] && room.price <= budgetRange[1]
    const matchesLocation = !selectedLocation || room.location === selectedLocation
    const matchesCollege = !selectedCollege || room.collegeName === selectedCollege
    const matchesType = !selectedRoomType || room.roomType.toLowerCase().includes(selectedRoomType.replace("1br", "1").replace("2br", "2"))
    const matchesAmenities =
      selectedAmenities.length === 0 || selectedAmenities.every((amenity) => room.amenities.includes(amenity))
    return matchesSearch && matchesBudget && matchesLocation && matchesCollege && matchesType && matchesAmenities
  })

  const locationOptions = Array.from(new Set(rooms.map((room) => room.location))).sort()
  const collegeOptions = Array.from(new Set(rooms.map((room) => room.collegeName).filter(Boolean))).sort()

  const sortedRooms = [...filteredRooms].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return a.price - b.price
      case "price-high":
        return b.price - a.price
      case "rating":
        return b.rating - a.rating
      default:
        return b.rating * 10 + b.reviews - (a.rating * 10 + a.reviews)
    }
  })

  const toggleSaveRoom = (roomId: string) => {
    setSavedRooms((prev) => (prev.includes(roomId) ? prev.filter((id) => id !== roomId) : [...prev, roomId]))
  }

  const toggleAmenity = (amenityId: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenityId) ? prev.filter((id) => id !== amenityId) : [...prev, amenityId],
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav />

      <main className="lg:pl-64">
        <div className="p-6">
          {/* Header */}
          <div className="mb-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h1 className="font-serif font-bold text-3xl text-foreground mb-2">Find a Room</h1>
            <p className="text-muted-foreground">Verified student stays with clear rent, amenities, and commute options.</p>
          </div>

          <div className="grid lg:grid-cols-4 gap-6">
            {/* Filters Sidebar */}
            <div className="lg:col-span-1">
              <Card className="border-border sticky top-6">
                <CardHeader>
                  <CardTitle className="font-serif text-xl flex items-center space-x-2">
                    <Filter className="w-5 h-5" />
                    <span>Filters</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Search */}
                  <div className="space-y-2">
                    <Label>Search</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Search PGs and rooms..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  {/* Location */}
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select area" />
                      </SelectTrigger>
                      <SelectContent>
                        {locationOptions.map((location) => (
                          <SelectItem key={location} value={location}>
                            {location}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>College</Label>
                    <Select value={selectedCollege} onValueChange={setSelectedCollege}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select college" />
                      </SelectTrigger>
                      <SelectContent>
                        {collegeOptions.map((college) => (
                          <SelectItem key={college} value={college}>
                            {college}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Budget Range */}
                  <div className="space-y-3">
                    <Label>Budget Range (₹)</Label>
                    <div className="px-2">
                      <Slider
                        value={budgetRange}
                        onValueChange={setBudgetRange}
                        max={50000}
                        min={5000}
                        step={1000}
                        className="w-full"
                      />
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>₹{budgetRange[0].toLocaleString()}</span>
                      <span>₹{budgetRange[1].toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Room Type */}
                  <div className="space-y-3">
                    <Label>Room Type</Label>
                    <div className="space-y-2">
                      {roomTypes.map((type) => (
                        <div key={type.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={type.id}
                            checked={selectedRoomType === type.id}
                            onCheckedChange={(checked) => setSelectedRoomType(checked ? type.id : "")}
                          />
                          <Label htmlFor={type.id} className="text-sm">
                            {type.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Amenities */}
                  <div className="space-y-3">
                    <Label>Amenities</Label>
                    <div className="space-y-2">
                      {amenities.map((amenity) => (
                        <div key={amenity.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={amenity.id}
                            checked={selectedAmenities.includes(amenity.id)}
                            onCheckedChange={() => toggleAmenity(amenity.id)}
                          />
                          <Label htmlFor={amenity.id} className="text-sm flex items-center space-x-2">
                            <amenity.icon className="w-4 h-4" />
                            <span>{amenity.label}</span>
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Button
                    className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground"
                    onClick={() => {
                      setSearchQuery("")
                      setSelectedLocation("")
                      setSelectedCollege("")
                      setSelectedRoomType("")
                      setBudgetRange([5000, 50000])
                      setSelectedAmenities([])
                    }}
                  >
                    Reset Filters
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Results */}
            <div className="lg:col-span-3">
              {/* Results Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {loading ? "Loading rooms..." : `${filteredRooms.length} rooms from Supabase`}
                  </p>
                  {loadError && <p className="text-xs text-amber-600 mt-1">{loadError}</p>}
                </div>
                <div className="flex items-center space-x-2">
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="relevance">Most Relevant</SelectItem>
                      <SelectItem value="price-low">Price: Low to High</SelectItem>
                      <SelectItem value="price-high">Price: High to Low</SelectItem>
                      <SelectItem value="rating">Highest Rated</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="flex border border-border rounded-lg">
                    <Button
                      variant={viewMode === "grid" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setViewMode("grid")}
                      className="rounded-r-none"
                    >
                      <Grid3X3 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant={viewMode === "list" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setViewMode("list")}
                      className="rounded-l-none"
                    >
                      <List className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Room Listings */}
              <div className={viewMode === "grid" ? "grid md:grid-cols-2 gap-6" : "space-y-4"}>
                {loading
                  ? [1, 2, 3, 4].map((item) => (
                      <Card key={item} className="h-80 animate-pulse border-border bg-muted/40" />
                    ))
                  : sortedRooms.map((room) => (
                  <Card key={room.id} className="overflow-hidden border-border bg-card shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl group">
                    <div className={viewMode === "list" ? "flex" : ""}>
                      {/* Room Image */}
                      <div className={`relative ${viewMode === "list" ? "w-48 flex-shrink-0" : "aspect-video"}`}>
                        <img
                          src={room.image || "/placeholder.svg"}
                          alt={room.title}
                          className="w-full h-full object-cover rounded-t-lg"
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          className="absolute top-2 right-2 bg-background/80 hover:bg-background"
                          onClick={() => toggleSaveRoom(room.id)}
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              savedRooms.includes(room.id) ? "fill-secondary text-secondary" : "text-muted-foreground"
                            }`}
                          />
                        </Button>
                        <Badge className="absolute bottom-2 left-2 bg-accent text-accent-foreground">
                          {room.available}
                        </Badge>
                      </div>

                      {/* Room Details */}
                      <div className="flex-1">
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <Badge variant="outline" className="mb-2">{room.roomType}</Badge>
                              <CardTitle className="font-serif text-lg group-hover:text-secondary transition-colors">
                                {room.title}
                              </CardTitle>
                              <CardDescription className="flex items-center space-x-1 mt-1">
                                <MapPin className="w-4 h-4" />
                                <span>{room.location}</span>
                              </CardDescription>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-xl text-foreground">₹{room.price.toLocaleString()}</div>
                              <div className="text-sm text-muted-foreground">per month</div>
                            </div>
                          </div>
                        </CardHeader>

                        <CardContent className="space-y-3">
                          <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{room.description}</p>

                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">{room.distance}</span>
                            <div className="flex items-center space-x-1">
                              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                              <span className="font-medium">{room.rating}</span>
                              <span className="text-muted-foreground">({room.reviews})</span>
                            </div>
                          </div>

                          <div className="rounded-lg bg-muted/40 p-3">
                            <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                              <Bus className="h-4 w-4 text-primary" />
                              Transport nearby
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {room.transport.slice(0, 3).map((item) => (
                                <Badge key={item} variant="secondary" className="text-xs">
                                  {item}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          {/* Amenities */}
                          <div className="flex flex-wrap gap-2">
                            {room.amenities.slice(0, 3).map((amenityId) => {
                              const amenity = amenities.find((a) => a.id === amenityId)
                              return amenity ? (
                                <Badge key={amenityId} variant="outline" className="text-xs">
                                  <amenity.icon className="w-3 h-3 mr-1" />
                                  {amenity.label}
                                </Badge>
                              ) : null
                            })}
                            {room.amenities.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{room.amenities.length - 3} more
                              </Badge>
                            )}
                          </div>

                          {/* Owner */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <Avatar className="h-6 w-6">
                                <AvatarImage src={room.owner.avatar || "/placeholder.svg"} alt={room.owner.name} />
                                <AvatarFallback className="text-xs">
                                  {room.owner.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-sm text-muted-foreground">{room.owner.name}</span>
                            </div>
                            <div className="flex space-x-2">
                              <Link href={`/dashboard/rooms/${room.id}`}>
                                <Button
                                  size="sm"
                                  className="bg-secondary hover:bg-secondary/90 text-secondary-foreground"
                                >
                                  See Details
                                </Button>
                              </Link>
                              <Link href={`/dashboard/rooms/${room.id}#book`}>
                                <Button size="sm" variant="outline" className="bg-transparent">
                                  Book Now
                                </Button>
                              </Link>
                            </div>
                          </div>
                        </CardContent>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {!loading && filteredRooms.length === 0 && (
                <Card className="mt-6 border-border">
                  <CardContent className="py-10 text-center">
                    <h3 className="font-serif text-xl font-semibold mb-2">No results found</h3>
                    <p className="text-muted-foreground">Try changing the budget, amenities, or search text.</p>
                  </CardContent>
                </Card>
              )}

              {/* Pagination */}
              <div className="flex items-center justify-center space-x-2 mt-8">
                <Button variant="outline" disabled>
                  Previous
                </Button>
                <Button variant="default" size="sm">
                  1
                </Button>
                <Button variant="outline" size="sm">
                  2
                </Button>
                <Button variant="outline" size="sm">
                  3
                </Button>
                <Button variant="outline">Next</Button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
