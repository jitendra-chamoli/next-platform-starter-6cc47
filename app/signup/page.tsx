"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Home, ArrowLeft, ArrowRight, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createClient } from "@/utils/supabase/client"
import { motion, AnimatePresence } from "framer-motion"
import { isEmailRegistered } from "@/services/supabase-api"
import { validateEmail, validatePassword } from "@/utils/validators"
import { buildStudentBioVector, buildStudentMatchVector, toPgVectorLiteral } from "@/utils/vector"

export default function SignUpPage() {
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    username: "",
    college: "",
    moveInDate: "",
    seeking: "",
    userType: "student",
    agreedToTerms: false,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const handleNext = async () => {
    setError(null)
    setSuccess(null)
    if (step === 1) {
      if (formData.userType !== "student") {
        setError("Landlord onboarding is coming next. Please continue as Student for this MVP.")
        return
      }
      if (!formData.email || !formData.password || !formData.username) {
        setError("Please fill in all required fields.")
        return
      }
      const email = validateEmail(formData.email)
      if (!email.ok) {
        setError(email.message ?? "Enter a valid email.")
        return
      }
      const password = validatePassword(formData.password)
      if (!password.ok) {
        setError(password.message ?? "Use a stronger password.")
        return
      }
      if (formData.password !== formData.confirmPassword) {
        setError("Passwords do not match.")
        return
      }
      setLoading(true)
      const alreadyRegistered = await isEmailRegistered(supabase, formData.email)
      setLoading(false)
      if (alreadyRegistered) {
        setError("An account with this email already exists. Please log in instead.")
        return
      }
    }
    if (step < 3) setStep(step + 1)
  }

  const handleBack = () => {
    setError(null)
    if (step > 1) setStep(step - 1)
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSignUp = async () => {
    setError(null)
    setSuccess(null)
    if (!formData.agreedToTerms) {
      setError("You must agree to the Terms of Service to continue.")
      return
    }

    setLoading(true)
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            username: formData.username,
            college: formData.college,
            move_in_date: formData.moveInDate,
            seeking: formData.seeking,
            role: formData.userType,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (signUpError) {
        setError(signUpError.message)
        setLoading(false)
      } else {
        if (data.user?.id) {
          const matchVector = toPgVectorLiteral(
            buildStudentMatchVector({
              college: formData.college,
              interests: [],
              habits: [],
            }),
          )
          const bioVector = toPgVectorLiteral(buildStudentBioVector(""))
          await supabase.from("profiles").upsert({
            id: data.user.id,
            email: formData.email,
            username: formData.username,
            college: formData.college || null,
            role: "student",
            public_profile: true,
          })
          await supabase.from("student_preferences").upsert({
            profile_id: data.user.id,
            move_in_date: formData.moveInDate || null,
            seeking: formData.seeking || null,
            interests: [],
            hobbies: [],
            study_habits: [],
            match_embedding: matchVector,
            bio_embedding: bioVector,
          })
        }
        if (data.session) {
          router.push("/dashboard")
          return
        }

        setSuccess("Check your email and verify your account before logging in.")
        setLoading(false)
      }
    } catch {
      setError(
        "Could not reach Supabase Auth. Check that NEXT_PUBLIC_SUPABASE_URL is your exact Project URL and the project is active.",
      )
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div 
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center space-x-2 mb-6 transition-transform hover:scale-105">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
              <Home className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-serif font-bold text-xl text-foreground">UniMate</span>
          </Link>
          <h1 className="font-serif font-bold text-2xl text-foreground mb-2">Join UniMate</h1>
          <p className="text-muted-foreground">Create your student profile and start matching</p>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors duration-300 ${
                    i <= step ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {i}
                </div>
                {i < 3 && <div className={`w-8 h-0.5 mx-2 transition-colors duration-300 ${i < step ? "bg-primary" : "bg-muted"}`} />}
              </div>
            ))}
          </div>
        </div>

        <Card className="border-border shadow-xl shadow-primary/5">
          <CardHeader>
            <CardTitle className="font-serif">
              {step === 1 && "Create Account"}
              {step === 2 && "Student Details"}
              {step === 3 && "Housing Goal"}
            </CardTitle>
            <CardDescription>
              {step === 1 && "No phone number needed now."}
              {step === 2 && "You can edit this later in profile."}
              {step === 3 && "This powers your MVP recommendations."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-md p-3 mb-4">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-primary/10 border border-primary/20 text-primary text-sm rounded-md p-3 mb-4">
                {success}
              </div>
            )}
            
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                {/* Step 1: Basic Info */}
                {step === 1 && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>User Type</Label>
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          type="button"
                          variant={formData.userType === "student" ? "default" : "outline"}
                          onClick={() => handleInputChange("userType", "student")}
                        >
                          Student
                        </Button>
                        <Button
                          type="button"
                          variant={formData.userType === "landlord" ? "default" : "outline"}
                          onClick={() => handleInputChange("userType", "landlord")}
                        >
                          Landlord
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="username">Username</Label>
                      <Input
                        id="username"
                        value={formData.username}
                        onChange={(e) => handleInputChange("username", e.target.value)}
                        placeholder="coolstudent123"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                        placeholder="john@college.edu"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        type="password"
                        value={formData.password}
                        onChange={(e) => handleInputChange("password", e.target.value)}
                        placeholder="Create a password"
                      />
                      <p className="text-xs text-muted-foreground">Minimum 6 characters for MVP.</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm Password</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={formData.confirmPassword}
                        onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                        placeholder="Confirm your password"
                      />
                    </div>
                  </div>
                )}

                {/* Step 2: College Info */}
                {step === 2 && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="college">College/University</Label>
                      <Select value={formData.college} onValueChange={(value) => handleInputChange("college", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select your college" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="IIT Bombay">IIT Bombay</SelectItem>
                          <SelectItem value="Delhi University">Delhi University</SelectItem>
                          <SelectItem value="Christ University">Christ University</SelectItem>
                          <SelectItem value="Anna University">Anna University</SelectItem>
                          <SelectItem value="BITS Pilani Goa">BITS Pilani Goa</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="moveInDate">Preferred Move-in Date</Label>
                      <Input
                        id="moveInDate"
                        type="date"
                        value={formData.moveInDate}
                        onChange={(e) => handleInputChange("moveInDate", e.target.value)}
                      />
                    </div>
                  </div>
                )}

                {/* Step 3: Preferences */}
                {step === 3 && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>What are you looking for?</Label>
                      <Select value={formData.seeking} onValueChange={(value) => handleInputChange("seeking", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select what you're seeking" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="room">Just a Room</SelectItem>
                          <SelectItem value="roommate">Just a Roommate</SelectItem>
                          <SelectItem value="both">Both Room & Roommate</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="terms" 
                          checked={formData.agreedToTerms}
                          onCheckedChange={(checked) => handleInputChange("agreedToTerms", checked as boolean)}
                        />
                        <Label htmlFor="terms" className="text-sm">
                          I agree to the{" "}
                          <Link href="/terms" className="text-primary hover:underline">
                            Terms of Service
                          </Link>{" "}
                          and{" "}
                          <Link href="/privacy" className="text-primary hover:underline">
                            Privacy Policy
                          </Link>
                        </Label>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6">
              {step > 1 ? (
                <Button variant="outline" onClick={handleBack} disabled={loading} className="flex items-center space-x-2 bg-transparent">
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </Button>
              ) : (
                <div />
              )}

              {step < 3 ? (
                <Button
                  onClick={handleNext}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center space-x-2 transition-transform active:scale-95"
                >
                  <span>Next</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button 
                  onClick={handleSignUp}
                  disabled={loading}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground transition-transform active:scale-95"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Create Account
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="text-center mt-6">
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:underline font-medium">
              Log in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
