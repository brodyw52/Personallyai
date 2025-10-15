"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, UserIcon, User, School, Target, Linkedin } from "lucide-react"
import type { User as UserType } from "@/app/page"

interface UserProfileSetupProps {
  user: UserType
  setUser: (user: UserType) => void
  onNext: () => void
}

export function UserProfileSetup({ user, setUser, onNext }: UserProfileSetupProps) {
  const [loading, setLoading] = useState(false)
  const [summaryReceived, setSummaryReceived] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch("https://brobro.app.n8n.cloud/webhook-test/get-user-summary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: user.name,
          school: user.school,
          goal: user.goal,
          linkedin_url: user.linkedin_url,
        }),
      })

      const data = await response.json()
      setUser({ ...user, summary: data.summary || "Generated summary will appear here..." })
      setSummaryReceived(true)
    } catch (error) {
      console.error("Error fetching user summary:", error)
      setUser({ ...user, summary: "Error generating summary. Please edit manually." })
      setSummaryReceived(true)
    } finally {
      setLoading(false)
    }
  }

  const canContinue = summaryReceived && user.summary.trim().length > 0

  return (
    <Card className="w-full">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl flex items-center justify-center gap-2">
          <UserIcon className="text-blue-600 h-6 w-6" />
          Tell us about yourself
        </CardTitle>
        <CardDescription className="italic font-light">
          We'll use this information to create your professional summary and find the best connections
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 opacity-100">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Full Name *
              </Label>
              <Input
                id="name"
                placeholder="Lebron James"
                value={user.name}
                onChange={(e) => setUser({ ...user, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="school" className="flex items-center gap-2">
                <School className="h-4 w-4" />
                School *
              </Label>
              <Input
                id="school"
                placeholder="Emory University"
                value={user.school}
                onChange={(e) => setUser({ ...user, school: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="linkedin" className="flex items-center gap-2">
              <Linkedin className="h-4 w-4" />
              LinkedIn Profile URL *
            </Label>
            <div className="flex gap-2">
              <Input
                id="linkedin"
                type="url"
                placeholder="https://linkedin.com/in/lebronjames"
                value={user.linkedin_url}
                onChange={(e) => setUser({ ...user, linkedin_url: e.target.value })}
                required
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => window.open("https://www.linkedin.com/feed/", "_blank")}
                className="px-3 py-2 bg-[#0077B5] hover:bg-[#005885] text-white border-[#0077B5] hover:border-[#005885]"
              >
                <Linkedin className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="goal" className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              What's your goal with this platform? *
            </Label>
            <Textarea
              id="goal"
              placeholder="I want to connect with alumni working in tech companies to learn about career opportunities and get advice on breaking into the industry..."
              value={user.goal}
              onChange={(e) => setUser({ ...user, goal: e.target.value })}
              rows={3}
              required
            />
          </div>

          {!summaryReceived && (
            <Button
              type="submit"
              className="w-full animated-bg text-white border-0 hover:opacity-90 transition-opacity"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating your summary...
                </>
              ) : (
                "Generate My Professional Summary"
              )}
            </Button>
          )}
        </form>

        {summaryReceived && (
          <div className="space-y-4 border-t pt-6">
            <Label htmlFor="summary" className="text-lg font-semibold">
              Your Professional Summary
            </Label>
            <p className="text-sm text-gray-600">Review and edit your AI-generated summary below:</p>
            <Textarea
              id="summary"
              value={user.summary}
              onChange={(e) => setUser({ ...user, summary: e.target.value })}
              rows={6}
              className="resize-none"
            />
            <Button onClick={onNext} className="w-full" disabled={!canContinue}>
              Continue to Target Preferences
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
