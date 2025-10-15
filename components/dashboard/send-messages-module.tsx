"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { UpgradePrompt } from "@/components/upgrade-prompt"
import { checkEmailLimit, incrementEmailCount } from "@/lib/usage-tracker"
import {
  Users,
  MessageSquare,
  ChevronDown,
  ChevronRight,
  Loader2,
  Building2,
  Sparkles,
  HelpCircle,
  X,
} from "lucide-react"
import type { FinalMessage, User as UserType, Lead } from "@/app/page"

interface SendMessagesModuleProps {
  leads?: Lead[]
  messages?: FinalMessage[]
  setMessages?: (messages: FinalMessage[]) => void
  userSummary: UserType
  selectedLeads?: any[]
  onPersonalized?: () => void
  onPersonalizationComplete?: () => void
}

export function SendMessagesModule({
  leads,
  messages,
  setMessages,
  userSummary,
  selectedLeads,
  onPersonalized,
  onPersonalizationComplete,
}: SendMessagesModuleProps) {
  const [selectedLeadIds, setSelectedLeadIds] = useState<Set<string>>(new Set())
  const [expandedCompanies, setExpandedCompanies] = useState<Set<string>>(new Set())
  const [assignedTemplates, setAssignedTemplates] = useState<Map<string, string>>(new Map())
  const [isPersonalizing, setIsPersonalizing] = useState(false)
  const [currentEmailIndex, setCurrentEmailIndex] = useState(0)
  const [totalEmails, setTotalEmails] = useState(0)
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false)

  const [subjectLines, setSubjectLines] = useState({
    connection: "[Shared Trait/Location/Reference] + [Relevant Role/Connection] + Reaching Out",
    recruiter: "[Shared Trait/Location/Reference] + [Relevant Role/Connection] + Reaching Out",
    custom: "[Shared Trait/Location/Reference] + [Relevant Role/Connection] + Reaching Out",
    directAsk: "[Firm Name] – [Time Period] Internship for [University Name] [Student / Graduate]",
    informal: "Quick question about {{CompanyName}}",
    project: "[Personalized Hook Based on Shared Context or Interest]",
  })

  const [templates, setTemplates] = useState({
    connection: `Hi [First Name],

I'm a [year/major] at ${userSummary.school} exploring internships in [Industry]. I came across your profile and was impressed by your work at [Company], particularly [specific project, initiative, or focus area].

I'd love to connect and hear your perspective on how you got started in [role/industry] and what skills are most valuable at [Company]. Would you be open to a short 10-minute chat sometime next week?

Best,
${userSummary.name}`,
    recruiter: `Hi [First Name],

I hope this message finds you well. My name is ${userSummary.name}, and I'm a student at ${userSummary.school}.

I came across the [Position] role at [Company] and was very interested. Would you be available for a brief conversation about opportunities?

Thank you for your time!

Best regards,
${userSummary.name}`,
    custom: `Hi [First Name],

[Your custom message here]

Best regards,
${userSummary.name}`,
    directAsk: `Mr. / Ms. [Name],

I am writing to you to see if [Firm Name] might be interested in taking on a [Time Period] intern with [a start date of X / an immediate start date].

I am a [Student at / Recent Graduate of] ${userSummary.school} with a degree in [Major / Degree Name] and [Summarize grades / academic results]. I have also completed coursework in [Relevant Areas] as well as internships in [Summarize the most relevant fields and firm names].

I am especially interested in your firm because of your focus on [Industry Name or Deal Type], [Explain your personal or professional connection to this industry or deal type].

If you have any availability next week, I would greatly appreciate the chance to speak with you and learn more about your firm and the possibility of completing a [Time Period] internship there.

Best regards,
${userSummary.name}
[LinkedIn or portfolio link if relevant]`,
    informal: `Hi {{FirstName}},

Huge fan of the {{CompanyName}}. I've heard only great things about it from my peers and instructors at my school.

Would love to ask 3–5 questions about your experience working for {{CompanyName}}. I'm on a quest for my dream job and just graduated with a degree in {{FieldOfStudy}}.

Would you be available for a quick chat by phone this Thursday at 10am? I'm also free any time Friday.

If email is easier, I'd be happy to send you my questions.

Sincerely,
${userSummary.name}`,
    project: `Hi [Name],

I noticed [specific detail about their work, company, or background—article, project, feature, talk, etc.]. As a ${userSummary.school} student, I recently [built/project/accomplishment] using [relevant tech, method, or approach].

Your work on [specific topic or feature] at [Company] stood out to me because [brief, relevant connection]. I'm very interested in learning more about [topic, role, or team focus].

Would you be open to a quick [10-15 min] chat [insert 2 time options, e.g., Mon 3-4 PM or Wed 10-11 AM ET]?

Thanks for your time,
${userSummary.name}
[LinkedIn or portfolio link if relevant]`,
  })

  const [selectedTemplate, setSelectedTemplate] = useState<
    "connection" | "recruiter" | "custom" | "directAsk" | "informal" | "project"
  >("connection")

  const templateOptions = [
    {
      id: "connection" as const,
      name: "Connection",
      description: "Professional networking introduction",
      icon: "👋",
    },
    {
      id: "recruiter" as const,
      name: "Recruiter",
      description: "Outreach to recruiters and hiring managers",
      icon: "💼",
    },
    {
      id: "directAsk" as const,
      name: "Direct Ask",
      description: "Direct internship request to firms",
      icon: "🎯",
    },
    {
      id: "informal" as const,
      name: "Informal",
      description: "Casual networking and informational interviews",
      icon: "☕",
    },
    {
      id: "project" as const,
      name: "Project",
      description: "Project-based outreach with specific context",
      icon: "🚀",
    },
    {
      id: "custom" as const,
      name: "Custom",
      description: "Create your own personalized message",
      icon: "✏️",
    },
  ]

  const getLeadsByCompany = () => {
    if (leads) {
      const savedCompanies = localStorage.getItem("companies")
      if (savedCompanies) {
        try {
          const companies = JSON.parse(savedCompanies)
          const leadsByCompany: { [key: string]: any[] } = {}

          companies.forEach((company: any) => {
            if (company.leads && company.leads.length > 0) {
              leadsByCompany[company.name] = company.leads
            }
          })

          return leadsByCompany
        } catch (error) {
          console.error("Failed to parse companies:", error)
          return {}
        }
      }
      return {}
    }

    if (!selectedLeads || selectedLeads.length === 0) return {}

    const leadsByCompany: { [key: string]: any[] } = {}
    selectedLeads.forEach((lead) => {
      const company = lead.company || "Unknown Company"
      if (!leadsByCompany[company]) {
        leadsByCompany[company] = []
      }
      leadsByCompany[company].push(lead)
    })
    return leadsByCompany
  }

  const leadsByCompany = getLeadsByCompany()
  const companyNames = Object.keys(leadsByCompany)

  const toggleLeadSelection = (lead: any) => {
    const leadId = `${lead.linkedin_url}-${lead.name}`
    setSelectedLeadIds((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(leadId)) {
        newSet.delete(leadId)
      } else {
        newSet.add(leadId)
      }
      return newSet
    })
  }

  const toggleCompanySelection = (companyName: string) => {
    const companyLeads = leadsByCompany[companyName]
    const companyLeadIds = companyLeads.map((lead) => `${lead.linkedin_url}-${lead.name}`)
    const allSelected = companyLeadIds.every((id) => selectedLeadIds.has(id))

    setSelectedLeadIds((prev) => {
      const newSet = new Set(prev)
      if (allSelected) {
        companyLeadIds.forEach((id) => newSet.delete(id))
      } else {
        companyLeadIds.forEach((id) => newSet.add(id))
      }
      return newSet
    })
  }

  const toggleCompanyExpansion = (companyName: string) => {
    setExpandedCompanies((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(companyName)) {
        newSet.delete(companyName)
      } else {
        newSet.add(companyName)
      }
      return newSet
    })
  }

  const handleAssignTemplate = () => {
    const newAssignedTemplates = new Map(assignedTemplates)
    selectedLeadIds.forEach((leadId) => {
      newAssignedTemplates.set(leadId, selectedTemplate)
    })
    setAssignedTemplates(newAssignedTemplates)
  }

  const selectedLeadsHaveTemplates = () => {
    return Array.from(selectedLeadIds).some((leadId) => assignedTemplates.has(leadId))
  }

  const hasAssignedTemplates = () => {
    return Array.from(selectedLeadIds).every((leadId) => assignedTemplates.has(leadId))
  }

  const handlePersonalize = async () => {
    if (selectedLeadIds.size === 0) {
      alert("Please select at least one lead")
      return
    }

    if (!hasAssignedTemplates()) {
      alert("Please assign templates to all selected leads first")
      return
    }

    const limitCheck = checkEmailLimit()
    if (!limitCheck.allowed) {
      setShowUpgradePrompt(true)
      return
    }

    if (limitCheck.remaining < selectedLeadIds.size) {
      alert(
        `You can only generate ${limitCheck.remaining} more email${limitCheck.remaining !== 1 ? "s" : ""} this month. Please upgrade your plan or select fewer leads.`,
      )
      setShowUpgradePrompt(true)
      return
    }

    console.log("[v0] Starting personalization...")
    setIsPersonalizing(true)
    setCurrentEmailIndex(0)
    setTotalEmails(selectedLeadIds.size)
    console.log("[v0] isPersonalizing set to true, totalEmails:", selectedLeadIds.size)

    try {
      const savedCompanies = localStorage.getItem("companies")
      let companiesData: any[] = []
      if (savedCompanies) {
        try {
          companiesData = JSON.parse(savedCompanies)
        } catch (error) {
          console.error("Failed to parse companies:", error)
        }
      }

      const allLeads = Object.values(leadsByCompany).flat()
      const selectedLeadsList = allLeads.filter((lead) => selectedLeadIds.has(`${lead.linkedin_url}-${lead.name}`))

      const leadsWithTemplates = selectedLeadsList.map((lead) => {
        const leadId = `${lead.linkedin_url}-${lead.name}`
        const templateType = assignedTemplates.get(leadId)

        const company = companiesData.find((c: any) => c.name === lead.company)
        const companyDomain = company?.domain || ""

        return {
          ...lead,
          companyDomain: companyDomain,
          template: templateType,
          templateContent: templates[templateType as keyof typeof templates],
          subjectLine: subjectLines[templateType as keyof typeof subjectLines],
        }
      })

      console.log("[v0] Sending to n8n:", {
        selectedLeads: leadsWithTemplates,
        templates: templates,
        subjectLines: subjectLines,
      })

      const response = await fetch("/api/n8n-webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "personalize_messages",
          selectedLeads: leadsWithTemplates,
          userSummary: {
            name: userSummary.name,
            school: userSummary.school,
            summary: userSummary.summary,
          },
          templates: templates,
          subjectLines: subjectLines,
        }),
      })

      const data = await response.json()

      console.log("[v0] n8n response:", data)

      if (data.success && data.messages) {
        console.log("[v0] Storing generated messages:", data.messages)
        incrementEmailCount(data.messages.length)

        if (setMessages) {
          console.log("[v0] Calling setMessages with", data.messages.length, "messages")
          setMessages(data.messages)
        } else {
          console.warn("[v0] setMessages is not defined!")
        }

        localStorage.setItem("generatedMessages", JSON.stringify(data.messages))
        console.log("[v0] Stored messages in localStorage")

        if (onPersonalized) {
          console.log("[v0] Calling onPersonalized callback")
          onPersonalized()
        }
        if (onPersonalizationComplete) {
          console.log("[v0] Calling onPersonalizationComplete callback")
          onPersonalizationComplete()
        }
      } else {
        console.error("[v0] Invalid response from n8n:", data)
        alert("Failed to generate messages. Please try again.")
      }
    } catch (error) {
      console.error("[v0] Error personalizing messages:", error)
      alert("Failed to personalize messages. Please try again.")
    } finally {
      console.log("[v0] Personalization complete, setting isPersonalizing to false")
      setIsPersonalizing(false)
      setCurrentEmailIndex(0)
      setTotalEmails(0)
    }
  }

  useEffect(() => {
    if (isPersonalizing && currentEmailIndex < totalEmails) {
      console.log("[v0] Progress update - currentEmailIndex:", currentEmailIndex, "totalEmails:", totalEmails)
      const interval = setInterval(() => {
        setCurrentEmailIndex((prev) => {
          if (prev < totalEmails) {
            return prev + 1
          }
          return prev
        })
      }, 3000)

      return () => clearInterval(interval)
    }
  }, [isPersonalizing, currentEmailIndex, totalEmails])

  console.log(
    "[v0] Rendering SendMessagesModule - isPersonalizing:",
    isPersonalizing,
    "currentEmailIndex:",
    currentEmailIndex,
    "totalEmails:",
    totalEmails,
  )

  const hasLeads = companyNames.length > 0 && Object.values(leadsByCompany).some((leads) => leads.length > 0)

  useEffect(() => {
    const hasSeenTutorial = localStorage.getItem("hasSeenDraftsTutorial")
    if (!hasSeenTutorial && hasLeads) {
      setShowTutorial(true)
    }
  }, [hasLeads])

  const [showTutorial, setShowTutorial] = useState(false)
  const [tutorialStep, setTutorialStep] = useState(1)

  const closeTutorial = () => {
    setShowTutorial(false)
    localStorage.setItem("hasSeenDraftsTutorial", "true")
  }

  const nextTutorialStep = () => {
    if (tutorialStep < 2) {
      setTutorialStep(tutorialStep + 1)
    } else {
      closeTutorial()
    }
  }

  if (messages && messages.length > 0) {
    return (
      <div className="space-y-6">
        <Card className="bg-white/10 backdrop-blur-sm border-white/20 rounded-2xl shadow-xl">
          <CardHeader>
            <CardTitle className="text-white inter-semibold text-xl flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-purple-400" />
              Generated Messages ({messages.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {messages.map((message: any, index: number) => (
              <div
                key={message.id || index}
                className="p-6 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all shadow-lg"
              >
                <div className="space-y-4">
                  {/* Lead Info */}
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-white font-semibold inter-semibold text-lg">{message.lead?.name}</h4>
                      {message.lead?.role && <p className="text-white/70 inter-regular text-sm">{message.lead.role}</p>}
                      <p className="text-white/60 inter-regular text-sm">{message.lead?.company}</p>
                    </div>
                    <Badge variant="secondary" className="bg-green-500/20 text-green-300">
                      Draft
                    </Badge>
                  </div>

                  {/* Subject Line */}
                  <div className="space-y-2">
                    <label className="text-sm text-white/80 font-medium">Subject:</label>
                    <div className="p-3 bg-white/5 border border-white/10 rounded-lg">
                      <p className="text-white inter-regular">{message.subject}</p>
                    </div>
                  </div>

                  {/* Message Content */}
                  <div className="space-y-2">
                    <label className="text-sm text-white/80 font-medium">Message:</label>
                    <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                      <p className="text-white inter-regular whitespace-pre-wrap leading-relaxed">{message.content}</p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-2">
                    <Button
                      variant="outline"
                      className="flex-1 bg-white/5 border-white/20 text-white hover:bg-white/10"
                    >
                      Edit
                    </Button>
                    <Button className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white">
                      Send
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!hasLeads) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <MessageSquare className="h-16 w-16 text-white/40 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white inter-bold mb-2">No Leads Available</h2>
          <p className="text-white/60 inter-regular mb-4">Add some leads first to start personalizing messages</p>
          <p className="text-white/40 inter-regular text-sm">
            Go to "Select Leads" to search and add leads to your list
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <UpgradePrompt isOpen={showUpgradePrompt} onClose={() => setShowUpgradePrompt(false)} limitType="emails" />

      {showTutorial && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="bg-gradient-to-br from-purple-900/95 to-pink-900/95 backdrop-blur-md border-white/30 rounded-3xl shadow-2xl p-8 max-w-2xl w-full relative">
            <Button
              onClick={closeTutorial}
              variant="ghost"
              size="sm"
              className="absolute top-4 right-4 text-white/60 hover:text-white hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </Button>

            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-purple-500/30 flex items-center justify-center">
                  <HelpCircle className="h-6 w-6 text-purple-300" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white inter-bold">Quick Tutorial</h3>
                  <p className="text-white/70 inter-regular">Step {tutorialStep} of 2</p>
                </div>
              </div>

              {tutorialStep === 1 && (
                <div className="space-y-4">
                  <div className="p-6 bg-white/10 rounded-2xl border border-white/20">
                    <h4 className="text-xl font-semibold text-white inter-semibold mb-3 flex items-center gap-2">
                      <Users className="h-5 w-5 text-purple-400" />
                      Step 1: Select Your Leads
                    </h4>
                    <p className="text-white/80 inter-regular leading-relaxed">
                      On the left side, you'll see all your leads organized by company. Click the checkboxes to select
                      individual leads, or click the company checkbox to select all leads from that company at once.
                    </p>
                    <div className="mt-4 p-4 bg-purple-500/20 rounded-xl border border-purple-400/30">
                      <p className="text-purple-200 text-sm inter-regular">
                        💡 Tip: You can expand companies to see individual leads by clicking on the company name.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {tutorialStep === 2 && (
                <div className="space-y-4">
                  <div className="p-6 bg-white/10 rounded-2xl border border-white/20">
                    <h4 className="text-xl font-semibold text-white inter-semibold mb-3 flex items-center gap-2">
                      <MessageSquare className="h-5 w-5 text-purple-400" />
                      Step 2: Apply a Template
                    </h4>
                    <p className="text-white/80 inter-regular leading-relaxed mb-4">
                      On the right side, choose a message template (Connection, Recruiter, Direct Ask, Informal, or
                      Project). You can edit the subject line and message content directly. Once you're happy with your
                      template, click "Assign Template" to apply it to your selected leads.
                    </p>
                    <p className="text-white/80 inter-regular leading-relaxed">
                      After assigning templates, click the green "Personalize and Draft" button to generate personalized
                      messages for each lead!
                    </p>
                    <div className="mt-4 p-4 bg-purple-500/20 rounded-xl border border-purple-400/30">
                      <p className="text-purple-200 text-sm inter-regular">
                        💡 Tip: Use placeholders like [First Name] and [Company] - they'll be automatically replaced!
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                {tutorialStep > 1 && (
                  <Button
                    onClick={() => setTutorialStep(tutorialStep - 1)}
                    variant="outline"
                    className="flex-1 bg-white/10 border-white/30 text-white hover:bg-white/20"
                  >
                    Previous
                  </Button>
                )}
                <Button
                  onClick={nextTutorialStep}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                >
                  {tutorialStep === 2 ? "Got it!" : "Next"}
                </Button>
              </div>

              <button
                onClick={closeTutorial}
                className="text-white/60 hover:text-white text-sm inter-regular underline mx-auto block"
              >
                Skip tutorial
              </button>
            </div>
          </Card>
        </div>
      )}

      {!showTutorial && hasLeads && (
        <div className="flex justify-end">
          <Button
            onClick={() => {
              setShowTutorial(true)
              setTutorialStep(1)
            }}
            variant="outline"
            size="sm"
            className="bg-white/5 border-white/20 text-white/70 hover:bg-white/10 hover:text-white"
          >
            <HelpCircle className="h-4 w-4 mr-2" />
            Show Tutorial
          </Button>
        </div>
      )}

      {isPersonalizing && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="bg-gradient-to-br from-purple-900/90 to-pink-900/90 backdrop-blur-md border-white/30 rounded-3xl shadow-2xl p-8 max-w-2xl w-full">
            <div className="space-y-6">
              <div className="flex items-center justify-center gap-3">
                <Loader2 className="h-8 w-8 text-purple-300 animate-spin" />
                <h3 className="text-3xl font-bold text-white inter-bold">Personalizing…</h3>
              </div>

              <div className="space-y-4">
                <div className="w-full bg-white/20 rounded-full h-6 overflow-hidden shadow-inner">
                  <div
                    className="bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 h-full rounded-full transition-all duration-500 ease-out shadow-lg animate-pulse"
                    style={{
                      width: `${totalEmails > 0 ? (currentEmailIndex / totalEmails) * 100 : 0}%`,
                    }}
                  />
                </div>

                <div className="text-center">
                  <p className="text-white text-xl inter-semibold">
                    Email {currentEmailIndex} of {totalEmails} generated.
                  </p>
                  <p className="text-white/70 text-sm inter-regular mt-2">
                    Please wait while we personalize your messages...
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-white/10 backdrop-blur-sm border-white/20 rounded-2xl shadow-xl">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-white inter-semibold text-xl flex items-center gap-2">
                <Users className="h-5 w-5 text-purple-400" />
                Select Leads
              </CardTitle>
              <Badge variant="secondary" className="bg-purple-500/20 text-purple-300 border-purple-400/30">
                {selectedLeadIds.size} selected
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
            {companyNames.map((companyName) => {
              const companyLeads = leadsByCompany[companyName]
              const isExpanded = expandedCompanies.has(companyName)
              const companyLeadIds = companyLeads.map((lead) => `${lead.linkedin_url}-${lead.name}`)
              const selectedInCompany = companyLeadIds.filter((id) => selectedLeadIds.has(id)).length
              const allCompanySelected = companyLeadIds.every((id) => selectedLeadIds.has(id))

              return (
                <div key={companyName} className="space-y-2">
                  <div className="flex items-center gap-3 p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all shadow-lg">
                    <Checkbox
                      checked={allCompanySelected}
                      onCheckedChange={() => toggleCompanySelection(companyName)}
                      className="border-white/30 data-[state=checked]:bg-purple-500 data-[state=checked]:border-purple-500"
                    />
                    <div
                      className="flex-1 flex items-center justify-between cursor-pointer"
                      onClick={() => toggleCompanyExpansion(companyName)}
                    >
                      <div className="flex items-center gap-2">
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 text-white/60" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-white/60" />
                        )}
                        <Building2 className="h-5 w-5 text-purple-400" />
                        <span className="text-white font-semibold inter-semibold">{companyName}</span>
                      </div>
                      <Badge variant="secondary" className="bg-white/20 text-white text-xs">
                        {selectedInCompany}/{companyLeads.length}
                      </Badge>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="ml-6 space-y-2">
                      {companyLeads.map((lead) => {
                        const leadId = `${lead.linkedin_url}-${lead.name}`
                        const isSelected = selectedLeadIds.has(leadId)
                        const hasTemplate = assignedTemplates.has(leadId)

                        return (
                          <div
                            key={leadId}
                            className={`p-3 rounded-xl border transition-all cursor-pointer shadow-md ${
                              isSelected
                                ? "bg-purple-500/20 border-purple-400/40"
                                : "bg-white/5 border-white/10 hover:bg-white/10"
                            }`}
                            onClick={() => toggleLeadSelection(lead)}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-medium text-white inter-semibold truncate">{lead.name}</h4>
                                  {hasTemplate && (
                                    <Badge variant="secondary" className="bg-green-500/20 text-green-300 text-xs">
                                      {assignedTemplates.get(leadId)}
                                    </Badge>
                                  )}
                                </div>
                                {lead.role && (
                                  <p className="text-sm text-white/70 inter-regular truncate mb-1">{lead.role}</p>
                                )}
                                <p className="text-sm text-white/70 inter-regular truncate">{lead.company}</p>
                              </div>
                              <div className="ml-4">
                                <Checkbox
                                  checked={isSelected}
                                  className="border-white/30 data-[state=checked]:bg-purple-500 data-[state=checked]:border-purple-500"
                                />
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </CardContent>
        </Card>

        <Card className="bg-white/10 backdrop-blur-sm border-white/20 rounded-2xl shadow-xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-white inter-semibold text-xl flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-purple-400" />
              Message Templates
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="space-y-3">
              <label className="text-sm text-white/80 font-medium">Choose Template Type</label>
              <div className="grid grid-cols-2 gap-2">
                {templateOptions.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => setSelectedTemplate(template.id)}
                    className={`p-3 rounded-xl border-2 transition-all text-left ${
                      selectedTemplate === template.id
                        ? "bg-purple-500/30 border-purple-400 shadow-lg shadow-purple-500/20"
                        : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-2xl">{template.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-white text-sm inter-semibold truncate">{template.name}</div>
                        <div className="text-xs text-white/60 inter-regular line-clamp-2">{template.description}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <label className="text-sm text-white/80 font-medium mb-2 block">Subject Line (Click to edit)</label>
              <Textarea
                value={subjectLines[selectedTemplate]}
                onChange={(e) =>
                  setSubjectLines((prev) => ({
                    ...prev,
                    [selectedTemplate]: e.target.value,
                  }))
                }
                className="min-h-[60px] bg-white/5 border-white/20 text-white placeholder:text-white/40 text-sm leading-relaxed resize-none focus:bg-white/10 focus:border-purple-400/50 transition-all"
              />
            </div>

            <div className="mt-4">
              <label className="text-sm text-white/80 font-medium mb-2 block">Edit Template (Click to edit)</label>
              <Textarea
                value={templates[selectedTemplate]}
                onChange={(e) =>
                  setTemplates((prev) => ({
                    ...prev,
                    [selectedTemplate]: e.target.value,
                  }))
                }
                className="min-h-[300px] bg-white/5 border-white/20 text-white placeholder:text-white/40 font-mono text-sm leading-relaxed resize-none focus:bg-white/10 focus:border-purple-400/50 transition-all"
                placeholder="Click here to edit your template..."
              />
              <p className="text-xs text-white/50 mt-2 inter-regular">
                Use [First Name], [Company], [Position], [Industry] as placeholders
              </p>
            </div>

            <div className="space-y-3 pt-4">
              {selectedLeadIds.size === 0 ? (
                <Button
                  disabled={true}
                  className="w-full bg-purple-600/50 text-white/50 shadow-lg rounded-xl py-6 text-base font-semibold inter-semibold cursor-not-allowed"
                >
                  Select leads to assign template
                </Button>
              ) : !hasAssignedTemplates() ? (
                <Button
                  onClick={handleAssignTemplate}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white shadow-lg rounded-xl py-6 text-base font-semibold inter-semibold"
                >
                  Assign Template to {selectedLeadIds.size} Lead{selectedLeadIds.size !== 1 ? "s" : ""}
                </Button>
              ) : (
                <>
                  {selectedLeadsHaveTemplates() && (
                    <Button
                      onClick={handleAssignTemplate}
                      variant="outline"
                      className="w-full bg-white/10 border-white/30 text-white hover:bg-white/20 shadow-lg rounded-xl py-4 text-base font-semibold inter-semibold"
                    >
                      Change Template for Selected Leads
                    </Button>
                  )}
                  <Button
                    onClick={handlePersonalize}
                    disabled={isPersonalizing}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg rounded-xl py-6 text-base font-semibold inter-semibold"
                  >
                    {isPersonalizing ? (
                      <>
                        <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                        Personalizing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-5 w-5 mr-2" />
                        Personalize and Draft
                      </>
                    )}
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
