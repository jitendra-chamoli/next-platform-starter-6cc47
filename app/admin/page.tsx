"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"

type ReviewAction = "approve" | "reject" | "request-edits"

export default function AdminPage() {
  const [status, setStatus] = useState<string | null>(null)
  const [note, setNote] = useState("")

  useEffect(() => {
    try {
      setStatus(localStorage.getItem("landlordAdminStatus"))
    } catch {}
  }, [])

  const setAdminStatus = (s: string) => {
    try {
      localStorage.setItem("landlordAdminStatus", s)
      setStatus(s)
    } catch {}
  }

  const act = (action: ReviewAction) => {
    if (action === "approve") setAdminStatus("approved")
    if (action === "reject") setAdminStatus("rejected")
    if (action === "request-edits") setAdminStatus("needs-edits")
    // In production, persist note + notify landlord via email/SMS/in-app notification
    setNote("")
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <h1 className="font-serif font-bold text-2xl">Admin Verification</h1>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="font-serif">Landlord Documents</CardTitle>
            <CardDescription>Review identity documents and listing media quality (simulated).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-sm">
                Current status: <Badge variant="outline">{status || "pending"}</Badge>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => act("approve")}>
                  Approve
                </Button>
                <Button size="sm" variant="destructive" onClick={() => act("reject")}>
                  Reject
                </Button>
                <Button size="sm" variant="outline" className="bg-transparent" onClick={() => act("request-edits")}>
                  Request Edits
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-sm">Admin note to landlord (optional)</div>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Describe issues with document clarity, missing pages, or photo quality requirements."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="font-serif">Property Details</CardTitle>
            <CardDescription>Ensure accurate property type, address, rent, and amenities (simulated).</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            No live data yet; integrate a database later to review specific landlord submissions.
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
