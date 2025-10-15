"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Mail, Search, Crown } from "lucide-react"
import { useRouter } from "next/navigation"

interface UsageData {
  emailsGenerated: number
  leadRunsUsed: number
  emailLimit: number
  leadRunLimit: number
  planName: string
}

export function UsageTracker() {
  const router = useRouter()
  const [usage, setUsage] = useState<UsageData>({
    emailsGenerated: 0,
    leadRunsUsed: 0,
    emailLimit: 100,
    leadRunLimit: 5,
    planName: "Dabbling",
  })

  useEffect(() => {
    // Load usage data from localStorage
    const subscription = localStorage.getItem("subscription")
    const usageData = localStorage.getItem("usageData")

    if (subscription) {
      const sub = JSON.parse(subscription)
      setUsage((prev) => ({
        ...prev,
        emailLimit: Number.parseInt(sub.emailLimit) || 100,
        leadRunLimit: Number.parseInt(sub.leadRunLimit) || 5,
        planName: sub.planId === "dabbling" ? "Dabbling" : sub.planId === "lockedIn" ? "Locked in" : "Savage",
      }))
    }

    if (usageData) {
      const data = JSON.parse(usageData)
      setUsage((prev) => ({
        ...prev,
        emailsGenerated: data.emailsGenerated || 0,
        leadRunsUsed: data.leadRunsUsed || 0,
      }))
    }
  }, [])

  const emailPercentage = (usage.emailsGenerated / usage.emailLimit) * 100
  const leadRunPercentage = (usage.leadRunsUsed / usage.leadRunLimit) * 100

  return (
    <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-white">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-purple-600" />
              {usage.planName} Plan
            </CardTitle>
            <CardDescription>Your current usage this month</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/pricing")}
            className="border-purple-300 text-purple-600 hover:bg-purple-50"
          >
            Upgrade
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Emails Generated */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-purple-600" />
              <span className="font-medium">Emails Generated</span>
            </div>
            <span className="text-gray-600">
              {usage.emailsGenerated} / {usage.emailLimit}
            </span>
          </div>
          <Progress value={emailPercentage} className="h-2" />
          {emailPercentage >= 90 && (
            <p className="text-xs text-orange-600">You're running low on emails. Consider upgrading!</p>
          )}
        </div>

        {/* Lead Runs */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-cyan-600" />
              <span className="font-medium">Lead Generation Runs</span>
            </div>
            <span className="text-gray-600">
              {usage.leadRunsUsed} / {usage.leadRunLimit}
            </span>
          </div>
          <Progress value={leadRunPercentage} className="h-2" />
          {leadRunPercentage >= 90 && (
            <p className="text-xs text-orange-600">You're running low on lead runs. Consider upgrading!</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
