"use client"

import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet"
import "leaflet/dist/leaflet.css"
import L from "leaflet"

const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

type DashboardMapProps = {
  center: [number, number]
  zoom?: number
  locations: { id: string; position: [number, number]; title: string; subtitle: string; price: string }[]
}

export default function DashboardMap({ center, zoom = 13, locations }: DashboardMapProps) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl">
      <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} style={{ height: "100%", width: "100%", zIndex: 0 }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {locations.map((location) => (
          <Marker key={location.id} position={location.position} icon={icon}>
            <Popup>
              <div className="p-1">
                <h3 className="font-semibold">{location.title}</h3>
                <p className="text-xs text-muted-foreground">{location.subtitle}</p>
                <p className="font-bold text-primary">{location.price}/mo</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
