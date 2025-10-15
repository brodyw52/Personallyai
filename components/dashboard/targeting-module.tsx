"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Loader2, Search, Trash2, CheckCircle } from "lucide-react"
import type { User, Target, Lead } from "@/app/page"

interface TargetingModuleProps {
  targets: Target[]
  setTargets: (targets: Target[]) => void
  leads: Lead[]
  setLeads: (leads: Lead[]) => void
  userSummary: User
  onNewLeads?: (count: number) => void
}

export function TargetingModule({
  targets,
  setTargets,
  leads,
  setLeads,
  userSummary,
  onNewLeads,
}: TargetingModuleProps) {
  const [isSearching, setIsSearching] = useState(false)
  const [searchResults, setSearchResults] = useState<string>("")
  const [newTarget, setNewTarget] = useState<Target>({
    company: "",
    role: "",
    location: "",
    alumni_schools: userSummary.school || "",
    end_goal: userSummary.goal || "",
    lead_type: "",
  })

  const extractLeadData = (responseData: any): Lead[] => {
    console.log("Raw response data:", responseData)

    const extractedLeads: Lead[] = []

    try {
      // Handle different response formats
      let dataToProcess = responseData

      // If response has a data property, use that
      if (responseData.data) {
        dataToProcess = responseData.data
      }

      // If it's an array, process each item
      if (Array.isArray(dataToProcess)) {
        dataToProcess.forEach((item: any, index: number) => {
          console.log(`Processing item ${index}:`, item)

          let name = ""
          let linkedin_url = ""

          // Extract title/name - try multiple fields
          if (item.title) {
            name = item.title
          } else if (item.name) {
            name = item.name
          } else if (item.job_title) {
            name = item.job_title
          } else if (item.position) {
            name = item.position
          } else if (item.role) {
            name = item.role
          } else {
            name = "Professional"
          }

          // Extract LinkedIn URL
          if (item.linkedin_url) {
            linkedin_url = item.linkedin_url
          } else if (item.url) {
            linkedin_url = item.url
          } else if (item.profile_url) {
            linkedin_url = item.profile_url
          } else {
            linkedin_url = ""
          }

          if (linkedin_url) {
            extractedLeads.push({
              name: name,
              role: name,
              linkedin_url: linkedin_url,
              email: item.email || "",
              summary: item.summary || "",
              company: item.company || "",
              experience: item.experience || "",
              education: item.education || "",
            })
          }
        })
      } else if (dataToProcess && typeof dataToProcess === "object") {
        // Handle single object response
        console.log("Processing single object:", dataToProcess)

        // Check if there are parallel arrays of URLs and titles
        if (dataToProcess.linkedin_urls && dataToProcess.titles) {
          const urls = Array.isArray(dataToProcess.linkedin_urls)
            ? dataToProcess.linkedin_urls
            : [dataToProcess.linkedin_urls]
          const titles = Array.isArray(dataToProcess.titles) ? dataToProcess.titles : [dataToProcess.titles]

          urls.forEach((url: string, index: number) => {
            const title = titles[index] || titles[0] || "Professional"
            if (url) {
              extractedLeads.push({
                name: title,
                role: title,
                linkedin_url: url,
                email: "",
                summary: "",
                company: "",
                experience: "",
                education: "",
              })
            }
          })
        } else {
          // Single lead object
          let name = ""
          let linkedin_url = ""

          if (dataToProcess.title) {
            name = dataToProcess.title
          } else if (dataToProcess.name) {
            name = dataToProcess.name
          } else {
            name = "Professional"
          }

          if (dataToProcess.linkedin_url) {
            linkedin_url = dataToProcess.linkedin_url
          } else if (dataToProcess.url) {
            linkedin_url = dataToProcess.url
          }

          if (linkedin_url) {
            extractedLeads.push({
              name: name,
              role: name,
              linkedin_url: linkedin_url,
              email: dataToProcess.email || "",
              summary: dataToProcess.summary || "",
              company: dataToProcess.company || "",
              experience: dataToProcess.experience || "",
              education: dataToProcess.education || "",
            })
          }
        }
      }
    } catch (error) {
      console.error("Error extracting lead data:", error)
    }

    console.log("Extracted leads:", extractedLeads)
    return extractedLeads
  }

  const handleSearch = async () => {
    if (!newTarget.company || !newTarget.role) {
      alert("Please fill in company and role fields")
      return
    }

    setIsSearching(true)
    setSearchResults("")

    try {
      const response = await fetch("/api/search-leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          target: newTarget,
          userSummary: userSummary,
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log("Search response:", data)

      if (data.success) {
        const newLeads = extractLeadData(data.data)

        if (newLeads.length > 0) {
          // Add new leads to existing leads, avoiding duplicates
          const existingUrls = new Set(leads.map((lead) => lead.linkedin_url))
          const uniqueNewLeads = newLeads.filter((lead) => !existingUrls.has(lead.linkedin_url))

          setLeads([...leads, ...uniqueNewLeads])
          setTargets([...targets, newTarget])

          // Notify parent component about new leads
          if (onNewLeads) {
            onNewLeads(uniqueNewLeads.length)
          }

          setSearchResults(`🎉 ${uniqueNewLeads.length} new leads found!`)

          // Reset form
          setNewTarget({
            company: "",
            role: "",
            location: "",
            alumni_schools: userSummary.school || "",
            end_goal: userSummary.goal || "",
            lead_type: "alumni",
          })
        } else {
          setSearchResults("No new leads found. Try adjusting your search criteria.")
        }
      } else {
        setSearchResults(`Search failed: ${data.error || "Unknown error"}`)
      }
    } catch (error) {
      console.error("Search error:", error)
      setSearchResults(`Error: ${error instanceof Error ? error.message : "Unknown error"}`)
    } finally {
      setIsSearching(false)
    }
  }

  const removeTarget = (index: number) => {
    const newTargets = targets.filter((_, i) => i !== index)
    setTargets(newTargets)
  }

  return (
    <div className="space-y-6">
      {/* Search Form */}
      <Card className="bg-white/10 backdrop-blur-sm border-white/20">
        <CardHeader>
          <CardTitle className="text-white inter-semibold">Search LinkedIn Profiles</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="company" className="text-white/80 inter-regular">
                Target Company *
              </Label>
              <Input
                id="company"
                value={newTarget.company}
                onChange={(e) => setNewTarget({ ...newTarget, company: e.target.value })}
                placeholder="e.g., Google, Microsoft, Startup"
                className="bg-white/10 border-white/30 text-white placeholder:text-white/50"
              />
            </div>
            <div>
              <Label htmlFor="role" className="text-white/80 inter-regular">
                Target Role *
              </Label>
              <Input
                id="role"
                value={newTarget.role}
                onChange={(e) => setNewTarget({ ...newTarget, role: e.target.value })}
                placeholder="e.g., Software Engineer, Product Manager"
                className="bg-white/10 border-white/30 text-white placeholder:text-white/50"
              />
            </div>
          </div>

          <div>
            <div>
              <Label htmlFor="location" className="text-white/80 inter-regular">
                Location
              </Label>
              <Input
                id="location"
                value={newTarget.location}
                onChange={(e) => setNewTarget({ ...newTarget, location: e.target.value })}
                placeholder="e.g., San Francisco, Remote"
                className="bg-white/10 border-white/30 text-white placeholder:text-white/50"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="alumni_schools" className="text-white/80 inter-regular">
              Alumni Schools
            </Label>
            <Input
              id="alumni_schools"
              value={newTarget.alumni_schools}
              onChange={(e) => setNewTarget({ ...newTarget, alumni_schools: e.target.value })}
              placeholder="e.g., Stanford University, UC Berkeley"
              className="bg-white/10 border-white/30 text-white placeholder:text-white/50"
            />
          </div>

          <Button
            onClick={handleSearch}
            disabled={isSearching || !newTarget.company || !newTarget.role}
            className="w-full bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white inter-semibold"
          >
            {isSearching ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Searching LinkedIn...
              </>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                Search Profiles
              </>
            )}
          </Button>

          {searchResults && (
            <div
              className={`p-3 rounded-lg ${
                searchResults.includes("🎉")
                  ? "bg-green-500/20 border border-green-500/30 text-green-300"
                  : searchResults.includes("Error") || searchResults.includes("failed")
                    ? "bg-red-500/20 border border-red-500/30 text-red-300"
                    : "bg-blue-500/20 border border-blue-500/30 text-blue-300"
              }`}
            >
              {searchResults}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Previous Searches */}
      {targets.length > 0 && (
        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader>
            <CardTitle className="text-white inter-semibold">Previous Searches</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {targets.map((target, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="secondary" className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30">
                        {target.role}
                      </Badge>
                      <span className="text-white/60">at</span>
                      <Badge variant="secondary" className="bg-purple-500/20 text-purple-300 border-purple-500/30">
                        {target.company}
                      </Badge>
                    </div>
                    {target.location && <div className="text-white/60 text-sm">📍 {target.location}</div>}
                  </div>
                  <Button
                    onClick={() => removeTarget(index)}
                    variant="ghost"
                    size="sm"
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/20"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Stats */}
      {leads.length > 0 && (
        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-400" />
                <span className="text-white inter-semibold">{leads.length} LinkedIn profiles found</span>
              </div>
              <Badge className="bg-green-500/20 text-green-300 border-green-500/30">Ready for Review</Badge>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
