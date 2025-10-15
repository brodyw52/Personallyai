"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { User, Loader2, Save, RefreshCw } from 'lucide-react'
import type { User as UserType } from "@/app/page"

interface ProfileModuleProps {
  userSummary: UserType
  setUserSummary: (user: UserType) => void
  userBio: string
  setUserBio: (bio: string) => void
}

export function ProfileModule({
  userSummary,
  setUserSummary,
  userBio,
  setUserBio,
}: ProfileModuleProps) {
  // Map "bio" to "interests" (optional)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [tempName, setTempName] = useState(userSummary.name || "")
  const [tempSchool, setTempSchool] = useState(userSummary.school || "")
  const [tempInterests, setTempInterests] = useState(userBio || "")
  const [tempSummary, setTempSummary] = useState(userSummary.summary || "")

  const regenerateSummary = async () => {
    if (!tempName || !tempSchool) {
      alert("Please provide your name and university before regenerating the summary")
      return
    }

    setIsGenerating(true)

    try {
      const response = await fetch("/api/user-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: tempName,
          school: tempSchool,
          interests: tempInterests, // optional
          linkedin_url: (userSummary as any)?.linkedin_url, // pass through if present
        }),
      })

      const data = await response.json().catch(() => ({} as any))

      const nextSummary =
        data?.summary ||
        data?.welcomeMessage ||
        `Professional summary for ${tempName}, a student at ${tempSchool}.`

      setTempSummary(nextSummary)

      const newUserSummary: UserType = {
        ...userSummary,
        name: tempName,
        school: tempSchool,
        // keep linkedin url and other fields if they exist
        ...(userSummary as any)?.linkedin_url ? { linkedin_url: (userSummary as any).linkedin_url } : {},
        summary: nextSummary,
      }

      setUserSummary(newUserSummary)
      // Persist "interests" in the upstream prop (repurposing userBio)
      setUserBio(tempInterests)
    } catch (error) {
      console.error("Error regenerating summary:", error)
      const fallbackSummary = `Professional summary for ${tempName}, a student at ${tempSchool}.`
      setTempSummary(fallbackSummary)
      setUserSummary({
        ...userSummary,
        name: tempName,
        school: tempSchool,
        ...(userSummary as any)?.linkedin_url ? { linkedin_url: (userSummary as any).linkedin_url } : {},
        summary: fallbackSummary,
      })
      setUserBio(tempInterests)
    } finally {
      setIsGenerating(false)
    }
  }

  const saveProfile = async () => {
    if (!tempName || !tempSchool) {
      alert("Please provide your name and university before saving")
      return
    }

    setIsSaving(true)
    try {
      const newUserSummary: UserType = {
        ...userSummary,
        name: tempName,
        school: tempSchool,
        ...(userSummary as any)?.linkedin_url ? { linkedin_url: (userSummary as any).linkedin_url } : {},
        summary:
          tempSummary ||
          userSummary.summary ||
          `Professional summary for ${tempName}, a student at ${tempSchool}.`,
      }

      setUserSummary(newUserSummary)
      setUserBio(tempInterests) // store interests
      // simulate a short save
      await new Promise((resolve) => setTimeout(resolve, 300))
    } catch (error) {
      console.error("Error saving profile:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const isProfileComplete = Boolean(tempName && tempSchool && (tempSummary || userSummary.summary))

  return (
    <Card className="bg-white/10 backdrop-blur-sm border-white/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-white inter-semibold text-xl flex items-center gap-2">
            <User className="h-5 w-5" />
            Your Profile
          </CardTitle>
          {isProfileComplete && (
            <Badge
              variant="secondary"
              className="bg-green-500/20 text-green-300 border-green-500/30"
            >
              Complete
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="text-white inter-semibold text-sm mb-2 block">
              Full Name
            </label>
            <Input
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              placeholder="Enter your full name"
              className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:border-white/40"
            />
          </div>

          <div>
            <label className="text-white inter-semibold text-sm mb-2 block">
              School/University
            </label>
            <Input
              value={tempSchool}
              onChange={(e) => setTempSchool(e.target.value)}
              placeholder="Enter your school or university"
              className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:border-white/40"
            />
          </div>
        </div>

        <div>
          <label className="text-white inter-semibold text-sm mb-2 block">
            Add more Interests / Career Goals / Passions (optional)
          </label>
          <Textarea
            value={tempInterests}
            onChange={(e) => setTempInterests(e.target.value)}
            placeholder="What do you care about? What fields are you aiming for? Any clubs, projects, or topics you’re passionate about?"
            rows={4}
            className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:border-white/40 resize-none"
          />
          <p className="text-white/50 inter-regular text-xs mt-1">
            This is optional, but it helps generate a more tailored summary.
          </p>
        </div>

        <div>
          <label className="text-white inter-semibold text-sm mb-2 block">
            Profile Summary (editable)
          </label>
          <Textarea
            value={tempSummary}
            onChange={(e) => setTempSummary(e.target.value)}
            placeholder="Your profile summary will appear here. You can edit it before saving."
            rows={5}
            className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:border-white/40 resize-none"
          />
          <p className="text-white/50 inter-regular text-xs mt-1">
            You can edit this summary directly, or click “Update & Regenerate Summary” to generate a
            fresh version based on your interests.
          </p>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <Button
            onClick={saveProfile}
            disabled={!tempName || !tempSchool || isSaving}
            variant="outline"
            className="text-white border-white/30 hover:bg-white/10 bg-transparent"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Profile
              </>
            )}
          </Button>

          <Button
            onClick={regenerateSummary}
            disabled={!tempName || !tempSchool || isGenerating}
            className="animated-bg text-white border-0"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Regenerating...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Update & Regenerate Summary
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
