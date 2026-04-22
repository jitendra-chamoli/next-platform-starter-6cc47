"use client"

import dynamic from "next/dynamic"
import { MapPin } from "lucide-react"

const DashboardMap = dynamic(() => import("./dashboard-map"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 bg-primary/5 flex items-center justify-center h-full w-full rounded-xl">
      <div className="text-center">
        <MapPin className="w-12 h-12 text-primary mx-auto mb-2 drop-shadow-md animate-pulse" />
        <p className="text-muted-foreground font-medium">Map view loading...</p>
      </div>
    </div>
  ),
})

export default function DashboardMapWrapper(props: {
  center: [number, number]
  zoom?: number
  locations: { id: string; position: [number, number]; title: string; subtitle: string; price: string }[]
}) {
  return <DashboardMap {...props} />
}
