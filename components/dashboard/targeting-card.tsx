"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Search, Plus } from "lucide-react"
import type { Target as TargetType, Lead } from "@/app/page"

interface TargetingCardProps {
  targets: TargetType[]
  setTargets: (targets: TargetType[]) => void
  setLeads: (leads: Lead[]) => void
}

export function TargetingCard({ targets, setTargets, setLeads }: TargetingCardProps) {
  const [company, setCompany] = useState("")
  const [role, setRole] = useState("")

  const handleRunSearch = () => {
    const newTarget: TargetType = {
      company,
      role,
      location: "",
      alumni_schools: "",
      end_goal: "",
      lead_type: "",
    }
    setTargets([...targets, newTarget])

    // Mock leads for demo
    const mockLeads: Lead[] = [
      { name: "Sarah Chen", role: "Software Engineer", linkedin_url: "https://linkedin.com/in/sarahchen" },
      { name: "David Lee", role: "Product Manager", linkedin_url: "https://linkedin.com/in/davidlee" },
    ]
    setLeads(mockLeads)
    setCompany("")
    setRole("")
  }

  return (
    <Card className="bg-white/10 backdrop-blur-sm border-white/20">
      <CardHeader>
        <CardTitle className="text-white inter-semibold text-xl flex items-center gap-2">
          <Search className="h-5 w-5" />
          Define Targeting
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Input placeholder="Company (e.g., Google)" value={company} onChange={(e) => setCompany(e.target.value)} />
        <Input placeholder="Role (e.g., Product Manager)" value={role} onChange={(e) => setRole(e.target.value)} />

        <Button
          onClick={handleRunSearch}
          disabled={!company || !role}
          className="w-full animated-bg text-white border-0 inter-semibold"
        >
          <Plus className="h-4 w-4 mr-2" />
          Run Search & Save
        </Button>
      </CardContent>
    </Card>
  )
}
