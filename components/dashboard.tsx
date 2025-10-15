"use client"

import { useState, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { ProfileModule } from "@/components/dashboard/profile-module"
import { LeadReviewStep } from "@/components/dashboard/lead-review-step"
import { SendMessagesModule } from "@/components/dashboard/send-messages-module"
import { SendStep } from "@/components/dashboard/send-step"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Progress } from "@/components/ui/progress"
import {
  HelpCircle,
  LogOut,
  ArrowLeft,
  User,
  UserCheck,
  Send,
  Check,
  Pencil,
  Crown,
  Mail,
  TrendingUp,
  ChevronDown,
} from "lucide-react"
import type { User as UserType, Target, Lead, FinalMessage } from "@/app/page"
import { AnalyticsTab } from "@/components/dashboard/analytics-tab"
import { useRouter, useSearchParams } from "next/navigation"
import { resetUsageIfNeeded, getUsageData, getSubscriptionData } from "@/lib/usage-tracker"

interface DashboardProps {
  onBackToHome: () => void
  initialUserData?: UserType
}

type DraftMessage = FinalMessage & {
  isDraft: boolean
  isSent: boolean
  createdAt: Date
}

export function Dashboard({ onBackToHome, initialUserData }: DashboardProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [userSummary, setUserSummary] = useState<UserType>(
    initialUserData || {
      name: "",
      school: "",
      goal: "",
      linkedin_url: "",
      summary: "",
      profilePicUrl: "",
    },
  )

  const [targets, setTargets] = useState<Target[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [selectedLeads, setSelectedLeads] = useState<Lead[]>([])
  const [messages, setMessages] = useState<FinalMessage[]>([])
  const [userBio, setUserBio] = useState("")

  const [drafts, setDrafts] = useState<DraftMessage[]>([])

  const [currentStep, setCurrentStep] = useState(1)

  const [showProfileSettings, setShowProfileSettings] = useState(false)

  const [newLeadsCount, setNewLeadsCount] = useState<number>(0)

  const [analytics, setAnalytics] = useState({
    totalGenerated: messages.length,
    totalSent: 0,
    totalOpened: 0,
    totalReplied: 0,
    outreachHistory: [] as any[],
  })

  const [showProfileModal, setShowProfileModal] = useState(false)

  const [usageData, setUsageData] = useState({ emailsGenerated: 0, leadRunsUsed: 0, lastReset: "" })
  const [subscriptionData, setSubscriptionData] = useState<any>(null)

  const handleNewLeads = (count: number) => {
    setNewLeadsCount(count)
  }

  const handleMessagesGenerated = (generatedMessages: FinalMessage[]) => {
    console.log("[v0] Dashboard: handleMessagesGenerated called with:", generatedMessages)
    setMessages(generatedMessages)
    localStorage.setItem("generatedMessages", JSON.stringify(generatedMessages))
  }

  const sidebarSteps = useMemo(
    () => [
      {
        id: 1,
        title: "Select Leads",
        icon: UserCheck,
        description: "Search & choose your targets",
        completed: selectedLeads.length > 0,
        badge: newLeadsCount > 0 ? `${newLeadsCount} new!` : undefined,
      },
      {
        id: 2,
        title: "Generate Drafts",
        icon: Send,
        description: "Assign templates and personalize messages",
        completed: false,
      },
      {
        id: 3,
        title: "Send",
        icon: Mail,
        description: "Generate your cold email drafts",
        completed: false,
      },
      {
        id: 4,
        title: "Analytics",
        icon: TrendingUp,
        description: "Track your outreach performance and manage leads",
        completed: false,
      },
    ],
    [
      messages.length,
      newLeadsCount,
      selectedLeads.length,
      userBio,
      userSummary?.name,
      userSummary?.school,
      userSummary?.summary,
    ],
  )

  const isLastStep = currentStep >= sidebarSteps.length
  const nextStep = () => setCurrentStep((s) => Math.min(s + 1, sidebarSteps.length))
  const nextTitle = useMemo(() => {
    const next = sidebarSteps.find((s) => s.id === currentStep + 1)
    return next?.title || "Next"
  }, [currentStep, sidebarSteps])

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-8">
            <div className="text-center mb-8"></div>
            <LeadReviewStep
              leads={leads}
              setLeads={setLeads}
              selectedLeads={selectedLeads}
              setSelectedLeads={setSelectedLeads}
              newLeadsCount={newLeadsCount}
              userSummary={userSummary}
              targets={targets}
              setTargets={setTargets}
              onMessagesGenerated={handleMessagesGenerated}
            />
          </div>
        )
      case 2:
        return (
          <div className="space-y-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-white inter-bold mb-2">Generate Messages</h1>
              <p className="text-white/70 inter-regular">Assign templates and personalize your messages</p>
            </div>
            <SendMessagesModule
              leads={leads}
              userSummary={userSummary}
              onPersonalized={() => {
                console.log("[v0] Dashboard: onPersonalized called, moving to step 3")
                setCurrentStep(3)
              }}
              setMessages={(newMessages) => {
                console.log("[v0] Dashboard: setMessages called with:", newMessages)
                setMessages(newMessages)
                localStorage.setItem("generatedMessages", JSON.stringify(newMessages))
              }}
            />
          </div>
        )
      case 3:
        console.log("[v0] Dashboard: Rendering SendStep with messages:", messages)
        return (
          <div className="space-y-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-white inter-bold mb-2">Send Messages</h1>
              <p className="text-white/70 inter-regular">
                Review your personalized drafts and send via Gmail or Outlook
              </p>
            </div>
            <SendStep messages={messages} />
          </div>
        )
      case 4:
        return (
          <div className="space-y-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-white inter-bold mb-2">Analytics</h1>
              <p className="text-white/70 inter-regular">Track your outreach performance and manage leads</p>
            </div>
            <AnalyticsTab />
          </div>
        )
      default:
        return null
    }
  }

  useEffect(() => {
    const sessionId = searchParams.get("session_id")
    if (sessionId) {
      fetch(`/api/stripe/get-subscription?session_id=${sessionId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.subscriptionId) {
            localStorage.setItem("subscription", JSON.stringify(data))
            console.log("[v0] Subscription activated:", data)
            router.replace("/")
          }
        })
        .catch((err) => console.error("[v0] Failed to load subscription:", err))
    }

    resetUsageIfNeeded()
  }, [searchParams, router])

  useEffect(() => {
    if (currentStep === 1) {
      setNewLeadsCount(0)
    }
  }, [currentStep])

  useEffect(() => {
    const loadUsageData = () => {
      const usage = getUsageData()
      const subscription = getSubscriptionData()
      setUsageData(usage)
      setSubscriptionData(subscription)
    }

    loadUsageData()

    // Refresh usage data every 2 seconds
    const interval = setInterval(loadUsageData, 2000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const loadMessages = () => {
      const storedMessages = localStorage.getItem("generatedMessages")
      if (storedMessages) {
        try {
          const parsedMessages = JSON.parse(storedMessages)
          console.log("[v0] Dashboard: Loading messages from localStorage:", parsedMessages)
          setMessages(parsedMessages)
        } catch (error) {
          console.error("[v0] Dashboard: Failed to parse stored messages:", error)
        }
      } else {
        console.log("[v0] Dashboard: No stored messages found in localStorage")
      }
    }

    loadMessages()
  }, [currentStep])

  return (
    <div className="static-gradient min-h-screen w-full">
      <header className="sticky top-0 z-50 glass-card border-b border-white/20">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button onClick={onBackToHome} variant="ghost" className="text-white hover:bg-white/10 btn-professional">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
              <div className="special-gothic-expanded-one-regular text-2xl text-white font-bold tracking-wider">
                Personally
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 hover:bg-white/10 rounded-lg p-2 transition-colors">
                    {userSummary?.profilePicUrl && (
                      <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/30 glass-card">
                        <img
                          src={userSummary?.profilePicUrl || "/placeholder.svg?height=96&width=96&query=user-profile"}
                          alt={`${userSummary?.name || "User"} profile picture`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement
                            target.style.display = "none"
                          }}
                        />
                      </div>
                    )}
                    <ChevronDown className="h-4 w-4 text-white/70" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80 bg-slate-900 border-slate-700 text-white">
                  <DropdownMenuLabel className="text-white/90">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/30">
                        {userSummary?.profilePicUrl && (
                          <img
                            src={userSummary?.profilePicUrl || "/placeholder.svg"}
                            alt={userSummary?.name || "User"}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <div className="font-semibold">{userSummary?.name || "User"}</div>
                        <div className="text-xs text-white/60">{userSummary?.school || "No school set"}</div>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-700" />

                  {/* Plan & Usage Section */}
                  <div className="px-2 py-3 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-white/80">Current Plan</span>
                      <span className="text-sm font-semibold text-purple-400">
                        {subscriptionData?.planId === "savage"
                          ? "Savage"
                          : subscriptionData?.planId === "lockedIn"
                            ? "Locked in"
                            : subscriptionData?.planId === "dabbling"
                              ? "Dabbling"
                              : "Free Trial"}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-white/70">Emails Generated</span>
                        <span className="text-white/90 font-medium">
                          {usageData.emailsGenerated} / {subscriptionData?.emailLimit || 100}
                        </span>
                      </div>
                      <Progress
                        value={(usageData.emailsGenerated / (subscriptionData?.emailLimit || 100)) * 100}
                        className="h-2 bg-slate-700"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-white/70">Lead Runs Used</span>
                        <span className="text-white/90 font-medium">
                          {usageData.leadRunsUsed} / {subscriptionData?.leadRunLimit || 5}
                        </span>
                      </div>
                      <Progress
                        value={(usageData.leadRunsUsed / (subscriptionData?.leadRunLimit || 5)) * 100}
                        className="h-2 bg-slate-700"
                      />
                    </div>

                    <Button
                      onClick={() => router.push("/pricing")}
                      className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white text-sm"
                    >
                      <Crown className="h-4 w-4 mr-2" />
                      Upgrade Plan
                    </Button>
                  </div>

                  <DropdownMenuSeparator className="bg-slate-700" />

                  <DropdownMenuItem
                    onClick={() => setShowProfileModal(true)}
                    className="text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
                  >
                    <User className="h-4 w-4 mr-2" />
                    Edit Profile
                  </DropdownMenuItem>

                  <DropdownMenuItem className="text-white/80 hover:text-white hover:bg-white/10 cursor-pointer">
                    <HelpCircle className="h-4 w-4 mr-2" />
                    Help & Support
                  </DropdownMenuItem>

                  <DropdownMenuItem className="text-white/80 hover:text-white hover:bg-white/10 cursor-pointer">
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      <div className="flex min-h-screen relative">
        <div className="w-80 animated-bg glass-card border-r border-white/20 p-6">
          <div className="space-y-4">
            <h3 className="text-white inter-semibold text-xl mb-8 text-balance">Outreach Steps</h3>
            {sidebarSteps.map((step) => {
              const Icon = step.icon
              const isActive = currentStep === step.id
              const isCompleted = step.completed

              return (
                <button
                  key={step.id}
                  onClick={() => setCurrentStep(step.id)}
                  className={`w-full flex items-start space-x-4 p-5 rounded-xl transition-all duration-300 text-left glass-card-hover ${
                    isActive ? "glass-card shadow-lg transform scale-[1.02]" : "bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isCompleted ? "step-indicator-completed" : isActive ? "step-indicator-active" : "bg-white/20"
                    }`}
                  >
                    {isCompleted ? <Check className="h-6 w-6 text-white" /> : <Icon className="h-6 w-6 text-white" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-white inter-semibold text-base text-balance">{step.title}</h4>
                      {step.badge && <span className="pill-badge animate-pulse">{step.badge}</span>}
                    </div>
                    <p className="text-white/70 inter-regular text-sm leading-relaxed">{step.description}</p>
                  </div>
                </button>
              )
            })}
          </div>

          <div className="mt-6 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-white/60 inter-regular text-sm">Messages Generated</span>
              <span className="pill-badge">{messages.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/60 inter-regular text-sm">Leads Selected</span>
              <span className="pill-badge">{selectedLeads.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/60 inter-regular text-sm">Total Leads</span>
              <span className="pill-badge">{leads.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/60 inter-regular text-sm">Searches Run</span>
              <span className="pill-badge">{targets.length}</span>
            </div>
          </div>
        </div>

        <div className="flex-1 p-8">
          <div className="max-w-6xl mx-auto">
            {renderStepContent()}

            <div className="mt-8 flex justify-end">
              <Button
                onClick={nextStep}
                disabled={isLastStep}
                className="animated-bg text-white btn-professional px-8 py-3 text-base font-semibold"
                aria-label={isLastStep ? "Next disabled" : `Next: ${nextTitle}`}
              >
                {isLastStep ? "Next" : `Next: ${nextTitle}`}
              </Button>
            </div>
          </div>
        </div>

        <div className="fixed bottom-6 left-6 z-50">
          <div className="glass-card rounded-xl p-3 space-y-2 shadow-2xl">
            <button
              onClick={() => router.push("/pricing")}
              className="w-full flex items-center gap-3 px-5 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 btn-professional text-white"
            >
              <Crown className="h-5 w-5" />
              <span className="font-semibold inter-semibold">Upgrade</span>
            </button>

            <button className="w-full flex items-center gap-3 px-5 py-4 rounded-xl hover:bg-white/10 btn-professional text-slate-300 hover:text-white">
              <HelpCircle className="h-5 w-5" />
              <span className="font-medium inter-medium">Help</span>
            </button>

            <button
              onClick={() => setShowProfileModal(true)}
              className="w-full flex items-center gap-3 px-5 py-4 rounded-xl hover:bg-white/10 btn-professional text-slate-300 hover:text-white"
            >
              <User className="h-5 w-5" />
              <span className="font-medium inter-medium">Profile</span>
            </button>
          </div>
        </div>

        {showProfileModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900/95 backdrop-blur-sm border border-slate-700 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-white">Profile & Settings</h2>
                  <Button
                    onClick={() => setShowProfileModal(false)}
                    variant="ghost"
                    size="sm"
                    className="text-white/70 hover:text-white hover:bg-white/10 rounded-full w-8 h-8 p-0"
                  >
                    ×
                  </Button>
                </div>

                <div className="space-y-8">
                  <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2">
                        <div className="text-white/80 text-sm">Name</div>
                        <div className="text-white text-lg font-semibold">{userSummary?.name || "—"}</div>
                        <div className="text-white/80 text-sm mt-4">School/University</div>
                        <div className="text-white text-lg font-semibold">{userSummary?.school || "—"}</div>
                      </div>
                      <div className="shrink-0">
                        <Button
                          onClick={() => setShowProfileSettings(true)}
                          variant="default"
                          className="animated-bg text-white"
                          aria-label="Edit Profile"
                        >
                          <Pencil className="h-4 w-4 mr-2" />
                          Edit Profile
                        </Button>
                      </div>
                    </div>
                  </div>

                  {showProfileSettings && (
                    <div className="relative">
                      <div className="absolute top-4 right-4 z-10">
                        <Button
                          onClick={() => setShowProfileSettings(false)}
                          variant="ghost"
                          size="sm"
                          className="text-white/70 hover:text-white hover:bg-white/10 rounded-full w-8 h-8 p-0"
                          aria-label="Close Profile Settings"
                        >
                          ×
                        </Button>
                      </div>
                      <ProfileModule
                        userSummary={userSummary}
                        setUserSummary={setUserSummary}
                        userBio={userBio}
                        setUserBio={setUserBio}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
