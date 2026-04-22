"use client"

import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { MapPin, Users, Home, MessageCircle, Star, Shield, ArrowRight, Phone } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"
import { motion } from "framer-motion"

function PromotionalBanner() {
  const [currentBanner, setCurrentBanner] = useState(0)

  const banners = [
    {
      id: 1,
      title: "🏠 Premium PG Near IIT Bombay - 20% Off First Month!",
      bgColor: "bg-blue-600",
      textColor: "text-white",
    },
    {
      id: 2,
      title: "📚 Rent Study Furniture - Tables, Chairs & More!",
      bgColor: "bg-green-600",
      textColor: "text-white",
    },
    {
      id: 3,
      title: "🎓 Special Offer: DU Students Get Extra 15% Off!",
      bgColor: "bg-purple-600",
      textColor: "text-white",
    },
  ]

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [banners.length])

  return (
    <div className={`relative overflow-hidden transition-colors duration-500 py-2 ${banners[currentBanner].bgColor} ${banners[currentBanner].textColor}`}>
      <div className="container mx-auto text-center text-sm font-medium">
        <motion.div
          key={currentBanner}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.5 }}
        >
          {banners[currentBanner].title}
        </motion.div>
      </div>
      <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 flex space-x-1">
        {banners.map((_, index) => (
          <div key={index} className={`w-1.5 h-1.5 rounded-full transition-colors ${index === currentBanner ? "bg-white" : "bg-white/50"}`} />
        ))}
      </div>
    </div>
  )
}

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2 transition-transform hover:scale-105">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-md shadow-primary/20">
              <Home className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-serif font-bold text-xl text-foreground">UniMate</span>
          </Link>
          <nav className="hidden md:flex items-center space-x-8 font-medium">
            <Link href="#features" className="text-muted-foreground hover:text-primary transition-colors">
              Features
            </Link>
            <Link href="#how-it-works" className="text-muted-foreground hover:text-primary transition-colors">
              How It Works
            </Link>
            <Link href="#testimonials" className="text-muted-foreground hover:text-primary transition-colors">
              Testimonials
            </Link>
          </nav>
          <div className="flex items-center space-x-4">
            <Link href="/login">
              <Button variant="ghost" className="text-foreground hover:text-primary hover:bg-primary/5">
                Log In
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-transform active:scale-95">Sign Up</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Promotional Banner */}
      <PromotionalBanner />

      {/* Hero Section */}
      <section className="py-24 px-4 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background -z-10" />
        <motion.div 
          className="container mx-auto text-center max-w-4xl"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <motion.h1 variants={fadeInUp} className="font-serif font-bold text-5xl md:text-7xl text-foreground mb-6 leading-tight tracking-tight">
            Find Your Perfect
            <span className="text-primary block mt-2"> Room & Roommate</span>
          </motion.h1>
          <motion.p variants={fadeInUp} className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
            Connect with compatible roommates and discover verified PGs and rooms near your campus. Make college housing simple, safe, and social.
          </motion.p>

          <motion.div variants={fadeInUp} className="bg-card border border-border/50 shadow-2xl shadow-primary/5 rounded-2xl p-4 mb-8 max-w-2xl mx-auto backdrop-blur-sm">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1">
                <Input
                  placeholder="Enter your college or city..."
                  className="h-14 text-base border-muted bg-background/50 focus-visible:ring-primary"
                />
              </div>
              <Link href="/signup">
                <Button size="lg" className="w-full md:w-auto bg-primary hover:bg-primary/90 text-primary-foreground h-14 px-8 text-lg rounded-xl transition-transform active:scale-95">
                  Explore <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-4 bg-muted/30">
        <div className="container mx-auto max-w-6xl">
          <motion.div 
            className="text-center mb-16"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeInUp}
          >
            <h2 className="font-serif font-bold text-3xl md:text-5xl text-foreground mb-6">
              Everything You Need
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our platform combines smart matching with comprehensive housing listings to make your search effortless.
            </p>
          </motion.div>

          <motion.div 
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={staggerContainer}
          >
            {[
              { icon: Users, title: "Smart Matching", desc: "Our algorithm matches you with roommates based on lifestyle, study habits, and preferences." },
              { icon: MapPin, title: "Verified Listings", desc: "Find safe, verified PGs, hostels and apartments near top colleges across the country." },
              { icon: Phone, title: "Direct Contact", desc: "Connect with potential roommates safely through verified contact details." },
              { icon: Star, title: "Verified Profiles", desc: "All users verify their college enrollment for a safer, trustworthy community." },
              { icon: Home, title: "Easy Booking", desc: "Book accommodations directly through the platform with secure digital agreements." },
              { icon: Shield, title: "Safety First", desc: "Background checks and 24/7 support ensure your safety and peace of mind." },
            ].map((feature, i) => (
              <motion.div key={i} variants={fadeInUp}>
                <Card className="border-border/50 shadow-lg shadow-primary/5 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 hover:-translate-y-1 h-full bg-card/50 backdrop-blur-sm">
                  <CardHeader>
                    <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                      <feature.icon className="w-7 h-7 text-primary" />
                    </div>
                    <CardTitle className="font-serif text-2xl">{feature.title}</CardTitle>
                    <CardDescription className="text-base mt-2 leading-relaxed">
                      {feature.desc}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 px-4 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/5 via-background to-background -z-10" />
        <div className="container mx-auto max-w-5xl">
          <motion.div 
            className="text-center mb-20"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <h2 className="font-serif font-bold text-3xl md:text-5xl text-foreground mb-6">How It Works</h2>
            <p className="text-lg text-muted-foreground">
              Your perfect living situation in three simple steps.
            </p>
          </motion.div>

          <motion.div 
            className="grid md:grid-cols-3 gap-12 relative"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {/* Connecting lines for desktop */}
            <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-border -z-10" />
            
            {[
              { step: 1, title: "Create Profile", desc: "Tell us about your lifestyle, habits, and what you're looking for." },
              { step: 2, title: "Get Matched", desc: "Our smart algorithm finds highly compatible roommates and spaces." },
              { step: 3, title: "Move In", desc: "Connect, book securely, and start your college journey together." },
            ].map((item, i) => (
              <motion.div key={i} variants={fadeInUp} className="text-center relative">
                <div className="w-24 h-24 bg-background border-4 border-primary/20 rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl shadow-primary/10">
                  <span className="text-4xl font-bold text-primary">{item.step}</span>
                </div>
                <h3 className="font-serif font-semibold text-2xl mb-4">{item.title}</h3>
                <p className="text-muted-foreground text-lg leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-4 bg-muted/30 border-y border-border/50">
        <div className="container mx-auto max-w-6xl">
          <motion.div 
            className="text-center mb-16"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <h2 className="font-serif font-bold text-3xl md:text-5xl text-foreground mb-6">What Students Say</h2>
            <p className="text-lg text-muted-foreground">
              Join thousands of students who found their home away from home.
            </p>
          </motion.div>

          <motion.div 
            className="grid md:grid-cols-3 gap-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {[
              { name: "Rahul S.", college: "IIT Delhi", quote: "UniMate helped me find a roommate who shares my sleep schedule and study habits. The verified PG was exactly as shown in the pictures!" },
              { name: "Priya M.", college: "DU North Campus", quote: "As a girl moving to a new city, safety was my priority. The verification system gave me peace of mind, and I found the best flatmate." },
              { name: "Arjun K.", college: "NIT Surathkal", quote: "The matching algorithm is scarily accurate. We both love gaming and keep our space clean. Booking our room through the app was so easy." },
            ].map((testimonial, i) => (
              <motion.div key={i} variants={fadeInUp}>
                <Card className="border-border/50 shadow-lg shadow-primary/5 h-full bg-card/50 backdrop-blur-sm">
                  <CardContent className="pt-8">
                    <div className="flex mb-4">
                      {[1,2,3,4,5].map(star => <Star key={star} className="w-5 h-5 text-yellow-500 fill-current" />)}
                    </div>
                    <p className="text-lg italic text-muted-foreground mb-6 leading-relaxed">"{testimonial.quote}"</p>
                    <div>
                      <p className="font-semibold text-foreground text-lg">{testimonial.name}</p>
                      <p className="text-primary text-sm font-medium">{testimonial.college}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
        <motion.div 
          className="container mx-auto text-center max-w-3xl relative z-10"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
        >
          <h2 className="font-serif font-bold text-4xl md:text-5xl mb-6">Ready to Find Your Match?</h2>
          <p className="text-xl mb-10 opacity-90 leading-relaxed">
            Join the safest and smartest college housing platform today. Sign up for free and start exploring.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button
                size="lg"
                className="bg-background text-primary hover:bg-background/90 h-14 px-8 text-lg rounded-xl shadow-xl transition-transform active:scale-95"
              >
                Get Started Now
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 bg-card border-t border-border/50">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-6 md:mb-0">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Home className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-serif font-bold text-xl text-foreground">UniMate</span>
            </div>
            <div className="flex items-center space-x-8 text-sm font-medium text-muted-foreground">
              <Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link>
              <Link href="/support" className="hover:text-primary transition-colors">Contact Support</Link>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-border/50 text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} UniMate. All rights reserved. Made for students, by students.
          </div>
        </div>
      </footer>
    </div>
  )
}
