"use client"

import { useMemo, useState } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import DashboardMapWrapper from "@/components/ui/dashboard-map-wrapper"

type MapRoom = {
  id: string
  title: string
  locality: string
  city: string
  collegeName: string
  latitude: number
  longitude: number
  rentMonthly: number
}

export default function DashboardMapPanel({ rooms }: { rooms: MapRoom[] }) {
  const [query, setQuery] = useState("")

  const filtered = useMemo(() => {
    const normalized = query.toLowerCase().trim()
    if (!normalized) return rooms
    return rooms.filter((room) =>
      [room.title, room.locality, room.city, room.collegeName].some((value) => value.toLowerCase().includes(normalized)),
    )
  }, [query, rooms])

  const center = filtered[0] ? ([filtered[0].latitude, filtered[0].longitude] as [number, number]) : ([28.697805, 77.206483] as [number, number])

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search area, college, or room" className="pl-10" />
      </div>

      <div className="h-72 overflow-hidden rounded-xl border border-border/50">
        <DashboardMapWrapper
          center={center}
          zoom={13}
          locations={filtered.map((room) => ({
            id: room.id,
            position: [room.latitude, room.longitude] as [number, number],
            title: room.title,
            subtitle: `${room.locality}, ${room.city}`,
            price: `₹${room.rentMonthly.toLocaleString()}`,
          }))}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {filtered.slice(0, 4).map((room) => (
          <Badge key={room.id} variant="secondary">
            {room.locality} • {room.collegeName}
          </Badge>
        ))}
      </div>
    </div>
  )
}
