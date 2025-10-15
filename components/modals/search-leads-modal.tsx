"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { UpgradePrompt } from "@/components/upgrade-prompt"
import { checkLeadRunLimit, incrementLeadRunCount } from "@/lib/usage-tracker"
import {
  Search,
  GraduationCap,
  Building2,
  MapPin,
  Loader2,
  Users,
  Check,
  AlertCircle,
  ExternalLink,
  Clock,
} from "lucide-react"
import type { Lead, User as UserType, Target as TargetType } from "@/app/page"

interface SearchLeadsModalProps {
  isOpen: boolean
  onClose: () => void
  userSummary: UserType
  leads: Lead[]
  setLeads: (leads: Lead[]) => void
  targets: TargetType[]
  setTargets: (targets: TargetType[]) => void
  prePopulatedCompany?: {
    name: string
    desiredRoles: string[]
    leads: Lead[]
  }
}

interface SearchResult {
  linkedin_urls: string
  Title: string
}

type SearchStatus = "idle" | "generating" | "done" | "error"

const LOADING_MESSAGES = [
  "Searching LinkedIn profiles...",
  "Analyzing alumni networks...",
  "Finding relevant connections...",
  "Filtering by company and role...",
  "Checking profile compatibility...",
  "Gathering contact information...",
  "Cross-referencing school data...",
  "Validating lead quality...",
  "Building your lead list...",
  "Almost ready...",
]

const PROGRESS_STEPS = [12, 18, 27, 42, 61, 73, 89, 100]

export function SearchLeadsModal({
  isOpen,
  onClose,
  userSummary,
  leads,
  setLeads,
  targets,
  setTargets,
  prePopulatedCompany,
}: SearchLeadsModalProps) {
  const [searchParams, setSearchParams] = useState({
    company: "",
    role: "",
    location: "",
  })
  const [searchStatus, setSearchStatus] = useState<SearchStatus>("idle")
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [selectedResults, setSelectedResults] = useState<SearchResult[]>([])
  const [error, setError] = useState<string>("")
  const [loadingMessage, setLoadingMessage] = useState("")
  const [progress, setProgress] = useState(0)
  const [shuffledMessages, setShuffledMessages] = useState<string[]>([])
  const [messageIndex, setMessageIndex] = useState(0)
  const [quietMode, setQuietMode] = useState(false)
  const [retryAttempt, setRetryAttempt] = useState(0)
  const [showGuidancePopup, setShowGuidancePopup] = useState(false)
  const [showFirstTimePopup, setShowFirstTimePopup] = useState(false)
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false)

  const abortControllerRef = useRef<AbortController | null>(null)
  const messageIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const quietModeTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const minSpinnerTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const searchStartTimeRef = useRef<number>(0)

  useEffect(() => {
    const shuffled = [...LOADING_MESSAGES].sort(() => Math.random() - 0.5)
    setShuffledMessages(shuffled)
  }, [])

  const prefersReducedMotion =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

  const cleanupTimers = () => {
    if (messageIntervalRef.current) {
      clearInterval(messageIntervalRef.current)
      messageIntervalRef.current = null
    }
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current)
      progressIntervalRef.current = null
    }
    if (quietModeTimeoutRef.current) {
      clearTimeout(quietModeTimeoutRef.current)
      quietModeTimeoutRef.current = null
    }
    if (minSpinnerTimeoutRef.current) {
      clearTimeout(minSpinnerTimeoutRef.current)
      minSpinnerTimeoutRef.current = null
    }
  }

  const startLoadingAnimations = () => {
    if (shuffledMessages.length === 0) return

    setMessageIndex(0)
    setLoadingMessage(shuffledMessages[0])
    setProgress(PROGRESS_STEPS[0])
    setQuietMode(false)

    let currentIndex = 0
    const rotateMessage = () => {
      currentIndex = (currentIndex + 1) % shuffledMessages.length
      setMessageIndex(currentIndex)
      setLoadingMessage(shuffledMessages[currentIndex])
    }

    messageIntervalRef.current = setInterval(rotateMessage, 2000)

    if (!prefersReducedMotion) {
      let progressIndex = 0
      const updateProgress = () => {
        if (progressIndex < PROGRESS_STEPS.length - 1) {
          progressIndex++
          setProgress(PROGRESS_STEPS[progressIndex])
        }
      }

      progressIntervalRef.current = setInterval(updateProgress, 8500)
    }

    quietModeTimeoutRef.current = setTimeout(() => {
      setQuietMode(true)
      if (messageIntervalRef.current) {
        clearInterval(messageIntervalRef.current)
        messageIntervalRef.current = setInterval(rotateMessage, 4000)
      }
    }, 12000)
  }

  const performSearch = async (isRetry = false): Promise<SearchResult[]> => {
    const response = await fetch("/api/search-leads", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        target: {
          company: searchParams.company,
          role: searchParams.role,
          location: searchParams.location,
          alumni_schools: userSummary.school,
          end_goal: userSummary.goal,
          lead_type: "alumni",
        },
        userSummary: userSummary,
      }),
      signal: abortControllerRef.current?.signal,
    })

    if (!response.ok) {
      throw new Error(`Search failed: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()

    if (!data.success) {
      throw new Error(data.error || "Search failed")
    }

    let results: SearchResult[] = []
    if (Array.isArray(data.data)) {
      results = data.data
    } else if (data.data?.linkedin_urls && data.data?.Title) {
      results = [data.data]
    }

    if (results.length === 0 && !isRetry && retryAttempt === 0) {
      setRetryAttempt(1)
      setLoadingMessage("No results found, retrying with broader search...")
      await new Promise((resolve) => setTimeout(resolve, 2000))
      return performSearch(true)
    }

    return results
  }

  const handleSearch = async () => {
    if (!searchParams.company.trim() || !searchParams.role.trim()) {
      setError("Please fill in both company and role fields")
      return
    }

    const limitCheck = checkLeadRunLimit()
    if (!limitCheck.allowed) {
      setShowUpgradePrompt(true)
      return
    }

    const hasGeneratedBefore = localStorage.getItem("hasGeneratedLeadsBefore")
    if (!hasGeneratedBefore) {
      setShowFirstTimePopup(true)
      localStorage.setItem("hasGeneratedLeadsBefore", "true")
      setTimeout(() => {
        setShowFirstTimePopup(false)
      }, 5000)
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    setSearchStatus("generating")
    setSearchResults([])
    setSelectedResults([])
    setError("")
    setRetryAttempt(0)
    searchStartTimeRef.current = Date.now()

    abortControllerRef.current = new AbortController()

    startLoadingAnimations()

    try {
      const results = await performSearch()

      incrementLeadRunCount()

      const elapsedTime = Date.now() - searchStartTimeRef.current
      const minSpinnerTime = 800
      const remainingTime = Math.max(0, minSpinnerTime - elapsedTime)

      const finishSearch = () => {
        cleanupTimers()
        setSearchResults(results)
        setSelectedResults(results)
        setProgress(100)
        setSearchStatus("done")

        if (results.length === 0) {
          setError("No leads found after retry. Try different search criteria.")
        }
      }

      if (remainingTime > 0) {
        minSpinnerTimeoutRef.current = setTimeout(finishSearch, remainingTime)
      } else {
        finishSearch()
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return
      }

      cleanupTimers()
      console.error("Search error:", error)
      setError(error instanceof Error ? error.message : "Search failed. Please try again.")
      setSearchResults([])
      setSelectedResults([])
      setSearchStatus("error")
    }
  }

  const toggleResultSelection = (result: SearchResult) => {
    if (selectedResults.find((r) => r.linkedin_urls === result.linkedin_urls)) {
      setSelectedResults(selectedResults.filter((r) => r.linkedin_urls !== result.linkedin_urls))
    } else {
      setSelectedResults([...selectedResults, result])
    }
  }

  const selectAllResults = () => {
    if (selectedResults.length === searchResults.length) {
      setSelectedResults([])
    } else {
      setSelectedResults([...searchResults])
    }
  }

  const addSelectedLeads = () => {
    console.log("[v0] Adding leads - selectedResults count:", selectedResults.length)

    const newLeads: Lead[] = selectedResults.map((result) => {
      const titleParts = result.Title.split(" - ")
      const name = titleParts[0] || "Unknown"
      const roleAndCompany = titleParts.slice(1).join(" - ")

      const companyMatch = roleAndCompany.match(/at (.+)$/)
      const company = companyMatch ? companyMatch[1] : searchParams.company
      const role = companyMatch ? roleAndCompany.replace(/ at .+$/, "") : roleAndCompany

      return {
        name,
        role: role || searchParams.role,
        company: company || searchParams.company,
        linkedin_url: result.linkedin_urls,
        summary: `Found via LinkedIn search for ${searchParams.role} at ${searchParams.company}. Alumni from ${userSummary.school}.`,
      }
    })

    console.log("[v0] Created newLeads:", newLeads.length)
    console.log("[v0] Existing leads count:", leads.length)

    const existingUrls = new Set(leads.map((lead) => lead.linkedin_url))
    const uniqueNewLeads = newLeads.filter((lead) => !existingUrls.has(lead.linkedin_url))

    console.log("[v0] Unique new leads after filtering:", uniqueNewLeads.length)
    console.log("[v0] Calling setLeads with total:", leads.length + uniqueNewLeads.length)

    setLeads([...leads, ...uniqueNewLeads])

    const newTarget: TargetType = {
      company: searchParams.company,
      role: searchParams.role,
      location: searchParams.location,
      alumni_schools: userSummary.school,
      end_goal: userSummary.goal,
      lead_type: "LinkedIn Search",
    }
    setTargets([...targets, newTarget])

    setSearchResults([])
    setSelectedResults([])
    setSearchStatus("idle")
    setSearchParams({ company: "", role: "", location: "" })
    setError("")
    setProgress(0)
    setRetryAttempt(0)
    onClose()
  }

  const handleClose = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    cleanupTimers()
    setSearchResults([])
    setSelectedResults([])
    setSearchStatus("idle")
    setSearchParams({ company: "", role: "", location: "" })
    setError("")
    setProgress(0)
    setRetryAttempt(0)
    onClose()
  }

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
      cleanupTimers()
    }
  }, [])

  useEffect(() => {
    if (isOpen && prePopulatedCompany) {
      setSearchParams({
        company: prePopulatedCompany.name,
        role: prePopulatedCompany.desiredRoles.join(", ") || "",
        location: "",
      })
    } else if (isOpen && !prePopulatedCompany) {
      setSearchParams({
        company: "",
        role: "",
        location: "",
      })
    }
  }, [isOpen, prePopulatedCompany])

  useEffect(() => {
    if (searchStatus === "done" && searchResults.length > 0) {
      setShowGuidancePopup(true)
      const timer = setTimeout(() => {
        setShowGuidancePopup(false)
      }, 8000)
      return () => clearTimeout(timer)
    }
  }, [searchStatus, searchResults.length])

  const getResultsCountText = () => {
    if (searchStatus === "generating" && searchResults.length === 0) {
      return ""
    }
    if (searchStatus === "done" || (searchStatus === "generating" && searchResults.length > 0)) {
      return `(${searchResults.length} found)`
    }
    return ""
  }

  return (
    <>
      <UpgradePrompt isOpen={showUpgradePrompt} onClose={() => setShowUpgradePrompt(false)} limitType="leadRuns" />

      <AlertDialog open={showFirstTimePopup} onOpenChange={setShowFirstTimePopup}>
        <AlertDialogContent className="bg-gradient-to-br from-blue-600 to-cyan-600 border-blue-400 text-white max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-xl">
              <Clock className="h-6 w-6 text-yellow-300" />
              First Time Setup
            </AlertDialogTitle>
            <AlertDialogDescription className="text-white/90 text-base leading-relaxed pt-2">
              First time generating leads may take longer than usual as research system gets warmed up.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex justify-end pt-2">
            <AlertDialogAction
              onClick={() => setShowFirstTimePopup(false)}
              className="bg-white/20 hover:bg-white/30 text-white border-white/30"
            >
              Got it
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] bg-slate-900 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-white text-xl flex items-center gap-2">
              <Search className="h-5 w-5 text-cyan-400" />
              Generate LinkedIn Leads
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 overflow-y-auto max-h-[calc(90vh-120px)]">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-cyan-400">
                  <GraduationCap className="h-4 w-4" />
                  <span className="text-sm font-medium">Searching alumni from: {userSummary.school}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-blue-500/10 border-blue-500/30">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Users className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                  <div className="space-y-2">
                    <h4 className="font-medium text-blue-300">You will receive (results can vary):</h4>
                    <ul className="text-sm text-blue-200 space-y-1">
                      <li>• 3 recruiters</li>
                      <li>• 3 alumni</li>
                      <li>• 3 senior-level professionals</li>
                      <li>• 3 people based in the desired location</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="company" className="text-white/80 flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Target Company *
                </Label>
                <Input
                  id="company"
                  placeholder="e.g., Google, Microsoft, Goldman Sachs"
                  value={searchParams.company}
                  onChange={(e) => setSearchParams((prev) => ({ ...prev, company: e.target.value }))}
                  className="bg-slate-800 border-slate-600 text-white placeholder:text-white/50"
                  disabled={searchStatus === "generating"}
                />
              </div>
              <div>
                <Label htmlFor="role" className="text-white/80 flex items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-users h-4 w-4"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                  </svg>
                  Type of role *
                </Label>
                <Input
                  id="role"
                  placeholder="e.g., investment banking, software, could just be 'intern'"
                  value={searchParams.role}
                  onChange={(e) => setSearchParams((prev) => ({ ...prev, role: e.target.value }))}
                  className="bg-slate-800 border-slate-600 text-white placeholder:text-white/50"
                  disabled={searchStatus === "generating"}
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="location" className="text-white/80 flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Location (Optional)
                </Label>
                <Input
                  id="location"
                  placeholder="e.g., San Francisco, New York, Remote"
                  value={searchParams.location}
                  onChange={(e) => setSearchParams((prev) => ({ ...prev, location: e.target.value }))}
                  className="bg-slate-800 border-slate-600 text-white placeholder:text-white/50"
                  disabled={searchStatus === "generating"}
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-400" />
                <span className="text-red-300 text-sm">{error}</span>
              </div>
            )}

            <div className="space-y-4">
              <div className="flex gap-3">
                <Button
                  onClick={handleSearch}
                  disabled={!searchParams.company.trim() || !searchParams.role.trim() || searchStatus === "generating"}
                  className="flex-1 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white font-semibold py-3"
                >
                  {searchStatus === "generating" ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {loadingMessage}
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4 mr-2" />
                      Generate Leads
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => window.open("https://www.linkedin.com/feed/", "_blank")}
                  className="bg-[#0077B5] hover:bg-[#005885] text-white font-semibold py-3 px-6"
                  disabled={searchStatus === "generating"}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Search LinkedIn
                </Button>
              </div>

              {searchStatus === "generating" && !prefersReducedMotion && (
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-cyan-500 to-purple-500 h-2 rounded-full transition-all duration-[8500ms] ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              )}
            </div>

            {(searchStatus === "done" || (searchStatus === "generating" && searchResults.length > 0)) && (
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white text-lg">Search Results {getResultsCountText()}</CardTitle>
                    {searchResults.length > 0 && searchStatus === "done" && (
                      <div className="flex items-center gap-2">
                        <Button
                          onClick={selectAllResults}
                          variant="outline"
                          size="sm"
                          className="text-slate-900 bg-white border-slate-300 hover:bg-slate-100"
                        >
                          {selectedResults.length === searchResults.length ? "Deselect All" : "Select All"}
                        </Button>
                        {selectedResults.length > 0 && (
                          <Popover open={showGuidancePopup} onOpenChange={setShowGuidancePopup}>
                            <PopoverTrigger asChild>
                              <Button onClick={addSelectedLeads} className="bg-green-600 hover:bg-green-700 text-white">
                                <Check className="h-4 w-4 mr-2" />
                                Add {selectedResults.length} Lead{selectedResults.length !== 1 ? "s" : ""}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent
                              side="bottom"
                              className="bg-gradient-to-r from-purple-600 to-cyan-600 border-purple-400 text-white font-medium shadow-2xl animate-in fade-in-0 zoom-in-95"
                              sideOffset={8}
                            >
                              <div className="flex items-start gap-2">
                                <Check className="h-5 w-5 text-green-300 mt-0.5 flex-shrink-0" />
                                <p className="text-sm leading-relaxed">
                                  Verify and add generated leads to your leads list
                                </p>
                              </div>
                            </PopoverContent>
                          </Popover>
                        )}
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {searchResults.length === 0 && searchStatus === "done" ? (
                    <div className="text-center py-8">
                      <Users className="h-12 w-12 text-slate-500 mx-auto mb-4" />
                      <p className="text-white/60">No results found. Try adjusting your search criteria.</p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {searchResults.map((result, index) => {
                        const isSelected = selectedResults.find((r) => r.linkedin_urls === result.linkedin_urls)
                        const titleParts = result.Title.split(" - ")
                        const name = titleParts[0] || "Unknown"
                        const roleAndCompany = titleParts.slice(1).join(" - ")

                        return (
                          <div
                            key={result.linkedin_urls}
                            className={`flex items-center space-x-3 p-3 rounded-lg transition-all ${
                              isSelected
                                ? "bg-purple-500/20 border border-purple-500/30"
                                : "bg-slate-700/50 hover:bg-slate-700"
                            }`}
                          >
                            <Checkbox
                              checked={!!isSelected}
                              onChange={() => searchStatus === "done" && toggleResultSelection(result)}
                              className="border-slate-500 data-[state=checked]:bg-purple-500 data-[state=checked]:border-purple-500"
                              disabled={searchStatus !== "done"}
                            />
                            <div className="flex-1">
                              <h4 className="font-semibold text-white text-sm">{name}</h4>
                              <p className="text-xs text-white/80">{roleAndCompany}</p>
                            </div>
                            <Button
                              onClick={() => window.open(result.linkedin_urls, "_blank")}
                              variant="outline"
                              size="sm"
                              className="bg-blue-600 hover:bg-blue-700 text-white border-blue-600 text-xs px-2 py-1"
                            >
                              Review Lead
                              <ExternalLink className="h-3 w-3 ml-1" />
                            </Button>
                            <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 text-xs">LinkedIn</Badge>
                          </div>
                        )
                      })}
                      {searchStatus === "generating" && (
                        <div className="flex items-center justify-center py-4">
                          <Loader2 className="h-6 w-6 animate-spin text-cyan-400 mr-2" />
                          <span className="text-white/60">Loading more results...</span>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
