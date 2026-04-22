"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Home } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { Badge } from "@/components/ui/badge"

type Step = "register" | "documents" | "otp" | "done"

export default function LandlordLoginPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>("register")
  const [sendingOtp, setSendingOtp] = useState(false)
  const [otp, setOtp] = useState("")
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
  })

  const [docs, setDocs] = useState<{
    pan?: File | null
    aadhaar?: File | null
  }>({
    pan: null,
    aadhaar: null,
  })

  const canContinueRegister = useMemo(() => {
    return (
      form.fullName.trim().length >= 2 &&
      /^\+?\d{10,15}$/.test(form.phone.trim()) &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) &&
      form.address.trim().length >= 8
    )
  }, [form])

  const isValidDoc = (file: File | null | undefined) => {
    if (!file) return false
    const okTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"]
    const maxSize = 7 * 1024 * 1024 // 7MB
    return okTypes.includes(file.type) && file.size <= maxSize
  }

  const canContinueDocs = isValidDoc(docs.pan) && isValidDoc(docs.aadhaar)

  useEffect(() => {
    setError(null)
  }, [step])

  const onSendOtp = async () => {
    setSendingOtp(true)
    setError(null)
    // Simulated OTP send; In production integrate email/SMS provider
    await new Promise((r) => setTimeout(r, 800))
    setSendingOtp(false)
    setStep("otp")
  }

  const onVerifyOtp = async () => {
    // Simulated OTP check; In production verify server-side
    if (otp === "123456") {
      // Mark as verified; admin approval remains pending until reviewed
      try {
        localStorage.setItem("landlordVerified", "true")
        localStorage.setItem("landlordDocsSubmitted", "true")
        localStorage.setItem("landlordAdminStatus", "pending")
      } catch {}
      setStep("done")
      setTimeout(() => {
        router.push("/landlord/properties/new")
      }, 900)
    } else {
      setError("Invalid OTP. Use 123456 in this preview.")
    }
  }

  const startDemoLandlord = () => {
    try {
      localStorage.removeItem("landlordVerified")
      localStorage.removeItem("landlordDocsSubmitted")
      localStorage.removeItem("landlordAdminStatus")
      localStorage.setItem("landlordDemo", "true")
    } catch {}
    router.push("/landlord/demo")
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="inline-flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Home className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-serif font-bold text-xl text-foreground">UniMate</span>
          </Link>
          <Badge variant="outline">Landlord Portal</Badge>
        </div>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="font-serif">Landlord Login & Verification</CardTitle>
            <CardDescription>
              Create your landlord account, upload documents, and verify via OTP. You’ll need approval before listing.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Progress indicator */}
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              <button
                type="button"
                onClick={() => setStep("register")}
                aria-current={step === "register" ? "step" : undefined}
                className={`p-2 rounded border focus:outline-none focus:ring-2 focus:ring-ring ${
                  step === "register" ? "bg-secondary text-secondary-foreground" : ""
                }`}
              >
                Register
              </button>
              <button
                type="button"
                onClick={() => setStep("documents")}
                aria-current={step === "documents" ? "step" : undefined}
                className={`p-2 rounded border focus:outline-none focus:ring-2 focus:ring-ring ${
                  step === "documents" ? "bg-secondary text-secondary-foreground" : ""
                }`}
              >
                Documents
              </button>
              <button
                type="button"
                onClick={() => setStep("otp")}
                aria-current={step === "otp" ? "step" : undefined}
                className={`p-2 rounded border focus:outline-none focus:ring-2 focus:ring-ring ${
                  step === "otp" ? "bg-secondary text-secondary-foreground" : ""
                }`}
              >
                OTP
              </button>
              <button
                type="button"
                onClick={() => setStep("done")}
                aria-current={step === "done" ? "step" : undefined}
                className={`p-2 rounded border focus:outline-none focus:ring-2 focus:ring-ring ${
                  step === "done" ? "bg-secondary text-secondary-foreground" : ""
                }`}
              >
                Done
              </button>
            </div>

            {step === "register" && (
              <div className="space-y-4">
                {/* Demo Landlord Account box with Start Demo button */}
                <div className="rounded-lg border bg-muted/30 p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div>
                    <h4 className="font-serif">Demo Landlord Account</h4>
                    <p className="text-sm text-muted-foreground">
                      Explore the landlord dashboard with sample properties and bookings. No OTP or documents needed.
                    </p>
                  </div>
                  <Button
                    onClick={startDemoLandlord}
                    className="bg-secondary hover:bg-secondary/90 text-secondary-foreground"
                  >
                    Start Demo
                  </Button>
                </div>

                {/* existing register form */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full name</Label>
                    <Input
                      id="fullName"
                      placeholder="e.g., Rohan Sharma"
                      value={form.fullName}
                      onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      placeholder="+91XXXXXXXXXX"
                      value={form.phone}
                      onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    placeholder="Street, City, State, PIN"
                    value={form.address}
                    onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                    rows={3}
                  />
                </div>
                <div className="flex items-center justify-end gap-2">
                  <Button variant="outline" asChild>
                    <Link href="/login">Student Login</Link>
                  </Button>
                  <Button
                    disabled={!canContinueRegister}
                    onClick={() => setStep("documents")}
                    className="bg-secondary hover:bg-secondary/90 text-secondary-foreground"
                  >
                    Continue
                  </Button>
                </div>
              </div>
            )}

            {step === "documents" && (
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="pan">PAN (JPG, PNG, WEBP or PDF)</Label>
                    <Input
                      id="pan"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={(e) => setDocs((p) => ({ ...p, pan: e.target.files?.[0] || null }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="aadhaar">Aadhaar (JPG, PNG, WEBP or PDF)</Label>
                    <Input
                      id="aadhaar"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={(e) => setDocs((p) => ({ ...p, aadhaar: e.target.files?.[0] || null }))}
                    />
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Your documents are required for identity verification. Admins will review for quality and
                  authenticity.
                </p>
                <div className="flex items-center justify-between">
                  <Button variant="outline" onClick={() => setStep("register")}>
                    Back
                  </Button>
                  <Button
                    disabled={!canContinueDocs || sendingOtp}
                    onClick={onSendOtp}
                    className="bg-secondary hover:bg-secondary/90 text-secondary-foreground"
                  >
                    {sendingOtp ? "Sending OTP..." : "Send OTP"}
                  </Button>
                </div>
              </div>
            )}

            {step === "otp" && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Enter the 6-digit OTP sent to your email/phone. In preview, use 123456.
                </p>
                <div className="flex items-center justify-center">
                  <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                {error && <div className="text-sm text-destructive">{error}</div>}
                <div className="flex items-center justify-between">
                  <Button variant="outline" onClick={() => setStep("documents")}>
                    Back
                  </Button>
                  <Button onClick={onVerifyOtp}>Verify</Button>
                </div>
                <Separator />
                <div className="text-xs text-muted-foreground">
                  Didn’t receive the code? Please check spam or try again.
                </div>
              </div>
            )}

            {step === "done" && (
              <div className="space-y-2 text-center">
                <h3 className="font-serif text-xl">Verification Complete</h3>
                <p className="text-muted-foreground">
                  You’re verified and can proceed to create a property listing. Admin approval still required before
                  going live.
                </p>
                <Button asChild className="mt-2">
                  <Link href="/landlord/properties/new">Add Property</Link>
                </Button>
                {/* add demo landlord starter button */}
                <Button onClick={startDemoLandlord} className="mt-2">
                  Start Demo Landlord
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
