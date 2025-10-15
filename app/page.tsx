"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { LandingPage } from "@/components/landing-page"
import { Dashboard } from "@/components/dashboard"
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow"

export interface User {
  name: string
  school: string
  goal: string
  linkedin_url: string
  summary: string
  profilePicUrl?: string
}

export interface Target {
  company: string
  role: string
  location: string
  alumni_schools: string
  end_goal: string
  lead_type: string
}

export interface Lead {
  name: string
  role: string
  linkedin_url: string
  email?: string
  summary?: string
  company?: string
  experience?: string
  education?: string
}

export interface FinalMessage {
  name: string
  role: string
  linkedin_url: string
  email?: string
  message: string
  subject?: string
}

export default function Home() {
  const [currentView, setCurrentView] = useState<"landing" | "onboarding" | "dashboard">("landing")
  const [userData, setUserData] = useState<User | null>(null)
  const { data: session, status } = useSession()
  const router = useRouter()

  const handleGetStarted = () => {
    if (status === "unauthenticated") {
      router.push("/auth/signin")
    } else if (status === "authenticated") {
      setCurrentView("onboarding")
    }
  }

  useEffect(() => {
    const storedUserData = localStorage.getItem("userData")
    if (storedUserData) {
      setUserData(JSON.parse(storedUserData))
      setCurrentView("dashboard")
    }
    // This was causing the "Back to Home" button to redirect to onboarding instead of staying on landing
  }, [status])

  const handleOnboardingComplete = (user: User) => {
    setUserData(user)
    localStorage.setItem("userData", JSON.stringify(user))
    setCurrentView("dashboard")
  }

  const handleBackToHome = () => {
    setCurrentView("landing")
    setUserData(null)
    localStorage.removeItem("userData")
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-100 via-blue-100 to-purple-200 flex items-center justify-center">
        <div className="text-center">
          <div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-4">
            🎯 Personally
          </div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (currentView === "onboarding") {
    return <OnboardingFlow onComplete={handleOnboardingComplete} />
  }

  if (currentView === "dashboard" && userData) {
    return <Dashboard onBackToHome={handleBackToHome} initialUserData={userData} />
  }

  return <LandingPage onGetStarted={handleGetStarted} />
}
