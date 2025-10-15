"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowRight, ArrowLeft, User, School, Linkedin, Loader2, Target, Ship as Skip } from "lucide-react"
import { WelcomeAnimation } from "./welcome-animation"
import type { User as UserType } from "@/app/page"

interface OnboardingFlowProps {
  onComplete: (userData: UserType) => void
}

interface OnboardingData {
  firstName: string
  university: string
  interests?: string
  linkedinUrl: string
}

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [showWelcome, setShowWelcome] = useState(false)
  const [welcomeData, setWelcomeData] = useState<{
    summary: string
    welcomeMessage: string
    profilePicUrl?: string
  } | null>(null)

  const [formData, setFormData] = useState<OnboardingData>({
    firstName: "",
    university: "",
    interests: "",
    linkedinUrl: "",
  })

  const totalSteps = 4

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1)
    } else {
      handleSubmit()
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSkip = () => {
    // Skip button for development - creates mock data
    const mockUserData: UserType = {
      name: "Demo User",
      school: "Demo University",
      goal: "Connect with professionals in my field",
      linkedin_url: "https://linkedin.com/in/demo",
      summary: "This is a demo profile for testing purposes.",
      profilePicUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
    }
    onComplete(mockUserData)
  }

  const handleSubmit = async () => {
    setIsLoading(true)

    try {
      const response = await fetch("/api/user-summary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          university: formData.university,
          linkedinUrl: formData.linkedinUrl,
          interests: formData.interests || "", // optional
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log("Full webhook response:", data) // Debug log

      // Extract the complete message from n8n response
      let fullMessage = ""

      if (data.summary && typeof data.summary === "string") {
        fullMessage = data.summary
      } else if (data.message && typeof data.message === "string") {
        fullMessage = data.message
      } else if (data.welcomeMessage && typeof data.welcomeMessage === "string") {
        fullMessage = data.welcomeMessage
      }

      // Convert \n to actual line breaks for proper display
      const formattedMessage = fullMessage.replace(/\\n/g, "\n")

      console.log("Extracted message:", formattedMessage) // Debug log

      // Set welcome data and show animation
      setWelcomeData({
        summary:
          formattedMessage ||
          `Welcome ${formData.firstName}! We're excited to help you build meaningful professional connections.`,
        welcomeMessage:
          formattedMessage ||
          `Hi ${formData.firstName}! Based on your profile at ${formData.university}, we've crafted a personalized networking strategy just for you. Let's help you connect with the right people and grow your professional network.`,
        profilePicUrl: data["Profile Pic"] || data.profilePicUrl || data.profile_pic_url || data.profilePic, // Handle the exact field name from n8n
      })

      setShowWelcome(true)
    } catch (error) {
      console.error("Error submitting onboarding data:", error)

      // Fallback with the example message
      const fallbackMessage = `${formData.firstName}, welcome aboard.

You're diving headfirst into your studies at ${formData.university}, and you're already making your mark. That drive you have? It shows you're not just ticking boxes; you're setting the stage for something bigger.

You're not here to be a ghost in the matrix. You're here to stand out and connect with innovators who get it.

That's where I come in. I've already lined up some leads and crafted intros that reflect your unique vibe.

You keep pushing forward. I'll make sure the right people see you shine.`

      setWelcomeData({
        summary: fallbackMessage,
        welcomeMessage: fallbackMessage,
        profilePicUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
      })

      setShowWelcome(true)
    } finally {
      setIsLoading(false)
    }
  }

  const handleWelcomeComplete = () => {
    // Create user data from onboarding + webhook response
    const userData: UserType = {
      name: formData.firstName, // Use just the first name
      school: formData.university,
      goal: formData.interests || "Connect with professionals and grow my network",
      linkedin_url: formData.linkedinUrl,
      summary: welcomeData?.summary || "",
      profilePicUrl: welcomeData?.profilePicUrl,
    }

    onComplete(userData)
  }

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return formData.firstName.trim().length > 0
      case 2:
        return formData.university.trim().length > 0
      case 3:
        // Interests step is optional
        return true
      case 4:
        return formData.linkedinUrl.trim().length > 0 && formData.linkedinUrl.includes("linkedin.com")
      default:
        return false
    }
  }

  const getStepIcon = (step: number) => {
    switch (step) {
      case 1:
        return User
      case 2:
        return School
      case 3:
        return Target
      case 4:
        return Linkedin
      default:
        return User
    }
  }

  const getStepTitle = (step: number) => {
    switch (step) {
      case 1:
        return "What's your first name?"
      case 2:
        return "Which university do you attend?"
      case 3:
        return "Your interests, career goals, or what you're passionate about (optional)"
      case 4:
        return "What's your LinkedIn profile URL?"
      default:
        return ""
    }
  }

  const getStepSubtitle = (step: number) => {
    switch (step) {
      case 1:
        return "We'll use this to personalize your experience"
      case 2:
        return "This helps us find alumni connections"
      case 3:
        return "Share anything you'd like us to consider for a more tailored summary"
      case 4:
        return "We'll analyze your profile to create better outreach"
      default:
        return ""
    }
  }

  if (showWelcome && welcomeData) {
    return (
      <WelcomeAnimation
        welcomeMessage={welcomeData.welcomeMessage}
        userName={formData.firstName}
        profilePicUrl={welcomeData.profilePicUrl}
        onComplete={handleWelcomeComplete}
      />
    )
  }

  if (isLoading) {
    return (
      <div className="animated-bg min-h-screen w-full flex items-center justify-center">
        <Card className="w-full max-w-md bg-white/95 backdrop-blur-sm shadow-2xl">
          <CardContent className="p-8 text-center">
            <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-blue-600" />
            <h3 className="text-xl font-semibold mb-2">Creating your personalized experience...</h3>
            <p className="text-gray-600">We're analyzing your profile and crafting a welcome message just for you.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const StepIcon = getStepIcon(currentStep)

  return (
    <div className="animated-bg min-h-screen w-full flex items-center justify-center p-6">
      {/* Skip Button - Development Only */}
      <Button
        onClick={handleSkip}
        variant="ghost"
        size="sm"
        className="absolute top-6 right-6 text-white/80 hover:text-white hover:bg-white/10"
      >
        <Skip className="h-4 w-4 mr-2" />
        Skip (Dev)
      </Button>

      <div className="w-full max-w-2xl">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <span className="text-white/80 inter-regular text-sm">
              Step {currentStep} of {totalSteps}
            </span>
            <span className="text-white/80 inter-regular text-sm">
              {Math.round((currentStep / totalSteps) * 100)}% Complete
            </span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-cyan-400 to-purple-500 h-2 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        {/* Main Card */}
        <Card className="bg-white/95 backdrop-blur-sm shadow-2xl border-0 transform transition-all duration-500">
          <CardContent className="p-12 text-center">
            {/* Step Icon */}
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mx-auto mb-8 flex items-center justify-center transform transition-all duration-300 hover:scale-105">
              <StepIcon className="h-10 w-10 text-white" />
            </div>

            {/* Step Content */}
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-800 inter-bold mb-3">{getStepTitle(currentStep)}</h1>
                <p className="text-gray-600 inter-regular text-lg">{getStepSubtitle(currentStep)}</p>
              </div>

              {/* Input Field */}
              <div className="max-w-md mx-auto">
                {currentStep === 1 && (
                  <Input
                    placeholder="Enter your first name"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="text-center text-xl py-6 border-2 border-blue-200 focus:border-blue-500 transition-all duration-200"
                    autoFocus
                    onKeyPress={(e) => e.key === "Enter" && canProceed() && handleNext()}
                  />
                )}

                {currentStep === 2 && (
                  <Input
                    placeholder="e.g., Harvard University"
                    value={formData.university}
                    onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                    className="text-center text-xl py-6 border-2 border-blue-200 focus:border-blue-500 transition-all duration-200"
                    autoFocus
                    onKeyPress={(e) => e.key === "Enter" && canProceed() && handleNext()}
                  />
                )}

                {currentStep === 3 && (
                  <div className="space-y-3">
                    <Textarea
                      placeholder="Interests, career goals, or what you're passionate about (optional)"
                      value={formData.interests}
                      onChange={(e) => setFormData({ ...formData, interests: e.target.value })}
                      className="text-left text-base p-4 border-2 border-blue-200 focus:border-blue-500 transition-all duration-200"
                      rows={4}
                    />
                    <p className="text-gray-500 text-sm">Sharing this helps us tailor your summary and outreach.</p>
                  </div>
                )}

                {currentStep === 4 && (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <Input
                        placeholder="https://linkedin.com/in/yourprofile"
                        value={formData.linkedinUrl}
                        onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                        className="text-center text-xl py-6 border-2 border-blue-200 focus:border-blue-500 transition-all duration-200 flex-1"
                        autoFocus
                        onKeyPress={(e) => e.key === "Enter" && canProceed() && handleNext()}
                      />
                      <Button
                        type="button"
                        size="lg"
                        onClick={() => window.open("https://www.linkedin.com/feed/", "_blank")}
                        className="px-6 py-6 bg-[#0077B5] hover:bg-[#005885] text-white border-2 border-[#0077B5] hover:border-[#005885] self-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 animate-pulse-slow"
                      >
                        <Linkedin className="h-6 w-6" />
                      </Button>
                    </div>
                    <p className="text-gray-500 text-sm">We'll use this to create personalized connection messages</p>
                  </div>
                )}
              </div>

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between max-w-md mx-auto pt-6">
                <Button
                  onClick={handleBack}
                  variant="outline"
                  className="flex items-center gap-2 bg-transparent"
                  disabled={currentStep === 1}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>

                <Button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white border-0"
                >
                  {currentStep === totalSteps ? "Create My Profile" : "Continue"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Step Indicators */}
        <div className="flex justify-center mt-8 space-x-3">
          {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => (
            <div
              key={step}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                step <= currentStep ? "bg-gradient-to-r from-cyan-400 to-purple-500" : "bg-white/30"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
