"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function LandlordDashboardPage() {
  const [status, setStatus] = useState<string | null>(null)

  useEffect(() => {
    try {
      setStatus(localStorage.getItem("landlordAdminStatus"))
    } catch {}
  }, [])

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-serif font-bold text-2xl">Landlord Dashboard</h1>
          <Button asChild>
            <Link href="/landlord/properties/new">Add Property</Link>
          </Button>
        </div>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="font-serif">Submission Status</CardTitle>
            <CardDescription>Track your document and property listing review status.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div>
              <div className="text-sm text-muted-foreground">Admin Review</div>
              <div className="mt-1">
                <Badge variant="outline">{status || "not-submitted"}</Badge>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="bg-transparent" asChild>
                <Link href="/admin">Contact Admin</Link>
              </Button>
              <Button asChild>
                <Link href="/landlord/properties/new">Submit Another Listing</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="font-serif">Your Listings</CardTitle>
            <CardDescription>Preview of listings you’ve submitted (mock data).</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            No live listings yet. Once approved, your properties will appear here.
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
