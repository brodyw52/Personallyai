"use client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Plus, User, Building2, Briefcase, FileText } from "lucide-react"
import type { Lead } from "@/app/page"

interface LeadSelectorModalProps {
  isOpen: boolean
  onClose: () => void
  leads: Lead[]
  setLeads: (leads: Lead[]) => void
  selectedLeads: Lead[]
  setSelectedLeads: (leads: Lead[]) => void
}

export function LeadSelectorModal({
  isOpen,
  onClose,
  leads,
  setLeads,
  selectedLeads,
  setSelectedLeads,
}: LeadSelectorModalProps) {
  const [newLead, setNewLead] = useState({
    name: "",
    role: "",
    company: "",
    linkedin_url: "",
    summary: "",
  })

  const handleAddLead = () => {
    if (!newLead.name.trim() || !newLead.company.trim()) {
      return
    }

    const leadToAdd: Lead = {
      name: newLead.name.trim(),
      role: newLead.role.trim() || "Not specified",
      company: newLead.company.trim(),
      linkedin_url: newLead.linkedin_url.trim(),
      summary: newLead.summary.trim() || `Manually added lead from ${newLead.company.trim()}`,
    }

    // Add to leads list
    const updatedLeads = [...leads, leadToAdd]
    setLeads(updatedLeads)

    // Auto-select the newly added lead
    const updatedSelectedLeads = [...selectedLeads, leadToAdd]
    setSelectedLeads(updatedSelectedLeads)

    // Reset form
    setNewLead({
      name: "",
      role: "",
      company: "",
      linkedin_url: "",
      summary: "",
    })
  }

  const handleSave = () => {
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-slate-900 border-slate-700">
        <DialogHeader>
          <DialogTitle className="text-white text-xl flex items-center gap-2">
            <Plus className="h-5 w-5 text-green-400" />
            Add Lead Manually
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name" className="text-white/80 flex items-center gap-2">
                <User className="h-4 w-4" />
                Full Name *
              </Label>
              <Input
                id="name"
                placeholder="e.g., John Smith"
                value={newLead.name}
                onChange={(e) => setNewLead((prev) => ({ ...prev, name: e.target.value }))}
                className="bg-slate-800 border-slate-600 text-white placeholder:text-white/50"
              />
            </div>
            <div>
              <Label htmlFor="company" className="text-white/80 flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Company *
              </Label>
              <Input
                id="company"
                placeholder="e.g., Google, Microsoft"
                value={newLead.company}
                onChange={(e) => setNewLead((prev) => ({ ...prev, company: e.target.value }))}
                className="bg-slate-800 border-slate-600 text-white placeholder:text-white/50"
              />
            </div>
            <div>
              <Label htmlFor="role" className="text-white/80 flex items-center gap-2">
                <Briefcase className="h-4 w-4" />
                Role/Title
              </Label>
              <Input
                id="role"
                placeholder="e.g., Software Engineer, Recruiter"
                value={newLead.role}
                onChange={(e) => setNewLead((prev) => ({ ...prev, role: e.target.value }))}
                className="bg-slate-800 border-slate-600 text-white placeholder:text-white/50"
              />
            </div>
            <div>
              <Label htmlFor="linkedin_url" className="text-white/80">
                LinkedIn URL
              </Label>
              <Input
                id="linkedin_url"
                placeholder="https://linkedin.com/in/..."
                value={newLead.linkedin_url}
                onChange={(e) => setNewLead((prev) => ({ ...prev, linkedin_url: e.target.value }))}
                className="bg-slate-800 border-slate-600 text-white placeholder:text-white/50"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="summary" className="text-white/80 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Notes/Summary
            </Label>
            <Textarea
              id="summary"
              placeholder="Any additional notes about this lead..."
              value={newLead.summary}
              onChange={(e) => setNewLead((prev) => ({ ...prev, summary: e.target.value }))}
              className="bg-slate-800 border-slate-600 text-white placeholder:text-white/50 min-h-[80px]"
            />
          </div>

          <div className="flex gap-3">
            <Button
              onClick={handleAddLead}
              disabled={!newLead.name.trim() || !newLead.company.trim()}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Lead
            </Button>
            <Button
              onClick={handleSave}
              variant="outline"
              className="text-white border-slate-600 hover:bg-slate-800 bg-transparent"
            >
              Done
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
