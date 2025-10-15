"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { UserProfileSetup } from "@/components/user-profile-setup"
import { TargetRolePreferences } from "@/components/target-role-preferences"
import { SwipeLeads } from "@/components/swipe-leads"
import { LeadEnrichment } from "@/components/lead-enrichment"
import { ReviewMessages } from "@/components/review-messages"
import { ArrowLeft, User, Target, Heart, Zap, MessageSquare, CheckCircle } from "lucide-react"
import type { User as UserType, Target as TargetType, Lead, FinalMessage } from "@/app/page"

interface OnboardingWizardProps {
  onBack: () => void
}

const steps = [
  { id: 1, title: "Profile Info", icon: User, description: "Tell us about yourself" },
  { id: 2, title: "Define Your Target", icon: Target, description: "Set your networking goals" },
  { id: 3, title: "Select Your Leads", icon: Heart, description: "Swipe through potential connections" },
  { id: 4, title: "Enrich Chosen Leads", icon: Zap, description: "AI enhances your selections" },
  { id: 5, title: "Generate Messages", icon: MessageSquare, description: "Create personalized outreach" },
]

export function OnboardingWizard({ onBack }: OnboardingWizardProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])

  const [user, setUser] = useState<UserType>({
    name: "",
    school: "",
    goal: "",
    linkedin_url: "",
    summary: "",
  })

  const [target, setTarget] = useState<TargetType>({
    company: "",
    role: "",
    location: "",
    alumni_schools: "",
    end_goal: "",
    lead_type: "",
  })

  const [leads, setLeads] = useState<Lead[]>([])
  const [keptLeads, setKeptLeads] = useState<Lead[]>([])
  const [enrichedLeads, setEnrichedLeads] = useState<Lead[]>([])
  const [finalMessages, setFinalMessages] = useState<FinalMessage[]>([])

  const handleStepComplete = (stepId: number) => {
    if (!completedSteps.includes(stepId)) {
      setCompletedSteps([...completedSteps, stepId])
    }
  }

  const handleNextStep = () => {
    handleStepComplete(currentStep)
    setCurrentStep(currentStep + 1)
  }

  const handleBackStep = () => {
    setCurrentStep(currentStep - 1)
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <UserProfileSetup user={user} setUser={setUser} onNext={handleNextStep} />
      case 2:
        return (
          <TargetRolePreferences
            user={user}
            target={target}
            setTarget={setTarget}
            setLeads={setLeads}
            onNext={handleNextStep}
            onBack={handleBackStep}
          />
        )
      case 3:
        return (
          <SwipeLeads
            user={user}
            leads={leads}
            keptLeads={keptLeads}
            setKeptLeads={setKeptLeads}
            setFinalMessages={setFinalMessages}
            onNext={handleNextStep}
            onBack={handleBackStep}
          />
        )
      case 4:
        return (
          <LeadEnrichment
            user={user}
            target={target}
            keptLeads={keptLeads}
            enrichedLeads={enrichedLeads}
            setEnrichedLeads={setEnrichedLeads}
            setFinalMessages={setFinalMessages}
            onNext={handleNextStep}
            onBack={handleBackStep}
          />
        )
      case 5:
        return (
          <ReviewMessages finalMessages={finalMessages} setFinalMessages={setFinalMessages} onBack={handleBackStep} />
        )
      default:
        return null
    }
  }

  return (
    <div className="animated-bg min-h-screen w-full">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-sm bg-white/10 border-b border-white/20">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button onClick={onBack} variant="ghost" className="text-white hover:bg-white/10">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
              <div className="special-gothic-expanded-one-regular text-2xl text-white font-bold tracking-wider">
                LinkEdge
              </div>
            </div>
            <div className="text-white/80 inter-medium">
              Step {currentStep} of {steps.length}
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {/* Left Panel - Step Navigation */}
          <div className="lg:col-span-1">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20 p-6 sticky top-24">
              <div className="space-y-4">
                <h3 className="text-white inter-semibold text-lg mb-6">Your Progress</h3>
                {steps.map((step) => {
                  const Icon = step.icon
                  const isActive = currentStep === step.id
                  const isCompleted = completedSteps.includes(step.id)

                  return (
                    <div
                      key={step.id}
                      className={`flex items-start space-x-3 p-3 rounded-lg transition-all duration-300 ${
                        isActive
                          ? "bg-white/20 shadow-lg transform scale-105"
                          : isCompleted
                            ? "bg-white/10"
                            : "opacity-60"
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                          isCompleted
                            ? "bg-green-500"
                            : isActive
                              ? "bg-gradient-to-r from-cyan-400 to-purple-500"
                              : "bg-white/20"
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle className="h-4 w-4 text-white" />
                        ) : (
                          <Icon className="h-4 w-4 text-white" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="text-white inter-semibold text-sm">{step.title}</h4>
                        <p className="text-white/70 inter-regular text-xs">{step.description}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </Card>
          </div>

          {/* Right Panel - Step Content */}
          <div className="lg:col-span-3">
            <div className="step-content-container">{renderStepContent()}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
