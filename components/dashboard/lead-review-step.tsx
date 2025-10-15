"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Plus, Users, Building2, Trash2, ExternalLink, Pencil, Search } from "lucide-react"
import { SearchLeadsModal } from "@/components/modals/search-leads-modal"
import type { Lead, User as UserType, Target, FinalMessage } from "@/app/page"

interface LeadReviewStepProps {
  userSummary: UserType
  leads: Lead[]
  setLeads: (leads: Lead[]) => void
  selectedLeads: Lead[]
  setSelectedLeads: (leads: Lead[]) => void
  targets: Target[]
  setTargets: (targets: Target[]) => void
  onMessagesGenerated?: (messages: FinalMessage[]) => void
}

interface Company {
  name: string
  domain?: string
  desiredRoles: string[]
  leads: Lead[]
}

export function LeadReviewStep({
  userSummary,
  leads,
  setLeads,
  selectedLeads,
  setSelectedLeads,
  targets,
  setTargets,
  onMessagesGenerated,
}: LeadReviewStepProps) {
  const [companies, setCompanies] = useState<Company[]>([])
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null)
  const [showAddCompanyDialog, setShowAddCompanyDialog] = useState(false)
  const [newCompanyName, setNewCompanyName] = useState("")
  const [newCompanyDomain, setNewCompanyDomain] = useState("")
  const [newDesiredRole, setNewDesiredRole] = useState("")
  const [desiredRoles, setDesiredRoles] = useState<string[]>([])
  const [showSearchModal, setShowSearchModal] = useState(false)
  const [showLinkedInSearchModal, setShowLinkedInSearchModal] = useState(false)
  const [manualLeadUrl, setManualLeadUrl] = useState("")
  const [linkedInSearchParams, setLinkedInSearchParams] = useState({
    role: "",
    company: "",
    location: "",
  })
  const [isGeneratingMessages, setIsGeneratingMessages] = useState(false)
  const [selectedNetworkingType, setSelectedNetworkingType] = useState<"linkedin" | "email">("linkedin")
  const [editingCompany, setEditingCompany] = useState<string | null>(null)
  const [editCompanyName, setEditCompanyName] = useState("")
  const [editDesiredRoles, setEditDesiredRoles] = useState<string[]>([])
  const [editingLead, setEditingLead] = useState<{ linkedin_url: string; name: string } | null>(null)
  const [editLeadName, setEditLeadName] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; companyName: string }>({
    open: false,
    companyName: "",
  })

  useEffect(() => {
    const savedCompanies = localStorage.getItem("companies")
    if (savedCompanies) {
      try {
        const parsedCompanies = JSON.parse(savedCompanies)
        setCompanies(parsedCompanies)
      } catch (error) {
        console.error("Failed to parse saved companies:", error)
      }
    }
  }, [])

  useEffect(() => {
    if (companies.length > 0) {
      localStorage.setItem("companies", JSON.stringify(companies))
    }
  }, [companies])

  const handleAddCompany = () => {
    if (!newCompanyName.trim()) return

    const newCompany: Company = {
      name: newCompanyName.trim(),
      domain: newCompanyDomain.trim() || undefined,
      desiredRoles: desiredRoles,
      leads: [],
    }

    setCompanies([...companies, newCompany])
    setSelectedCompany(newCompany.name)
    setNewCompanyName("")
    setNewCompanyDomain("")
    setDesiredRoles([])
    setNewDesiredRole("")
    setShowAddCompanyDialog(false)
  }

  const handleAddManualLead = () => {
    if (!manualLeadUrl.trim() || !selectedCompany) return

    const usernameMatch = manualLeadUrl.match(/linkedin\.com\/in\/([^/?]+)/)
    const username = usernameMatch ? usernameMatch[1] : "Unknown"

    const newLead: Lead = {
      name: username.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
      role: "To be enriched",
      company: selectedCompany,
      linkedin_url: manualLeadUrl.trim(),
      summary: "Manually added lead - enrichment pending",
    }

    setCompanies(
      companies.map((company) =>
        company.name === selectedCompany ? { ...company, leads: [...company.leads, newLead] } : company,
      ),
    )

    setManualLeadUrl("")
  }

  const handleDeleteLead = (leadToDelete: Lead) => {
    if (!selectedCompany) return

    setCompanies((prevCompanies) => {
      const updatedCompanies = prevCompanies.map((company) => {
        if (company.name === selectedCompany) {
          const leadIndex = company.leads.findIndex(
            (lead) => lead.linkedin_url === leadToDelete.linkedin_url && lead.name === leadToDelete.name,
          )

          if (leadIndex !== -1) {
            const updatedLeads = [...company.leads]
            updatedLeads.splice(leadIndex, 1)
            return { ...company, leads: updatedLeads }
          }

          return company
        }
        return company
      })

      return updatedCompanies
    })
  }

  const getCurrentCompanyLeads = (): Lead[] => {
    if (!selectedCompany) return []
    const company = companies.find((c) => c.name === selectedCompany)
    return company?.leads || []
  }

  const getAllLeads = (): Lead[] => {
    return companies.flatMap((company) => company.leads)
  }

  const getGenerateButtonText = () => {
    const currentLeads = getCurrentCompanyLeads()
    const count = currentLeads.length
    if (selectedNetworkingType === "email") {
      return `Generate ${count} Cold Email${count !== 1 ? "s" : ""}`
    } else {
      return `Generate ${count} LinkedIn Message${count !== 1 ? "s" : ""}`
    }
  }

  const getLeadsByCompany = () => {
    const leadsByCompany: { [key: string]: Lead[] } = {}
    companies.forEach((company) => {
      if (company.leads.length > 0) {
        leadsByCompany[company.name] = company.leads
      }
    })
    return leadsByCompany
  }

  const generateLinkedInSearchUrl = (companyName: string, roleTitle: string) => {
    const encodedCompany = encodeURIComponent(companyName)
    const encodedRole = encodeURIComponent(roleTitle)

    return `https://www.linkedin.com/search/results/people/?keywords=${companyName}&titleFreeText=${roleTitle}&origin=FACETED_SEARCH`
  }

  const handleAddDesiredRole = () => {
    if (!newDesiredRole.trim() || desiredRoles.includes(newDesiredRole.trim())) return

    setDesiredRoles([...desiredRoles, newDesiredRole.trim()])
    setNewDesiredRole("")
  }

  const handleRemoveDesiredRole = (roleToRemove: string) => {
    setDesiredRoles(desiredRoles.filter((role) => role !== roleToRemove))
  }

  const handleEditCompany = (companyName: string) => {
    const company = companies.find((c) => c.name === companyName)
    if (company) {
      setEditingCompany(companyName)
      setEditCompanyName(company.name)
      setEditDesiredRoles([...company.desiredRoles])
    }
  }

  const handleSaveCompanyEdit = () => {
    if (!editCompanyName.trim() || !editingCompany) return

    setCompanies(
      companies.map((company) =>
        company.name === editingCompany
          ? { ...company, name: editCompanyName.trim(), desiredRoles: editDesiredRoles }
          : company,
      ),
    )

    if (selectedCompany === editingCompany) {
      setSelectedCompany(editCompanyName.trim())
    }

    setEditingCompany(null)
    setEditCompanyName("")
    setEditDesiredRoles([])
  }

  const handleEditLeadName = (lead: Lead) => {
    setEditingLead({ linkedin_url: lead.linkedin_url, name: lead.name })
    setEditLeadName(lead.name)
  }

  const handleSaveLeadName = () => {
    if (!editLeadName.trim() || !editingLead || !selectedCompany) return

    setCompanies((prevCompanies) =>
      prevCompanies.map((company) => {
        if (company.name === selectedCompany) {
          return {
            ...company,
            leads: company.leads.map((lead) =>
              lead.linkedin_url === editingLead.linkedin_url ? { ...lead, name: editLeadName.trim() } : lead,
            ),
          }
        }
        return company
      }),
    )

    setEditingLead(null)
    setEditLeadName("")
  }

  const handleDeleteCompany = (companyName: string) => {
    setCompanies((prevCompanies) => prevCompanies.filter((company) => company.name !== companyName))
    setDeleteDialog({ open: false, companyName: "" })
    if (selectedCompany === companyName) {
      setSelectedCompany(null)
    }
  }

  const filteredCompanies = companies.filter((company) =>
    company.name.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  if (companies.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Button
          onClick={() => setShowAddCompanyDialog(true)}
          className="animated-bg text-white border-0 font-bold px-12 py-6 rounded-xl transition-all duration-300 hover:scale-105 shadow-lg text-lg"
        >
          <Plus className="h-6 w-6 mr-3" />
          Add Company
        </Button>

        <Dialog open={showAddCompanyDialog} onOpenChange={setShowAddCompanyDialog}>
          <DialogContent className="max-w-md bg-slate-900 border-slate-700">
            <DialogHeader>
              <DialogTitle className="text-white text-xl flex items-center gap-2">
                <Building2 className="h-5 w-5 text-purple-400" />
                Add Company
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="company-name" className="text-white/80">
                  Company Name
                </Label>
                <Input
                  id="company-name"
                  placeholder="e.g., Google, Microsoft, Goldman Sachs"
                  value={newCompanyName}
                  onChange={(e) => setNewCompanyName(e.target.value)}
                  className="bg-slate-800 border-slate-600 text-white placeholder:text-white/50"
                  onKeyDown={(e) => e.key === "Enter" && handleAddCompany()}
                />
              </div>

              <div>
                <Label htmlFor="company-domain" className="text-white/80">
                  Company Domain
                </Label>

                <Input
                  id="company-domain"
                  placeholder="e.g., google.com, microsoft.com"
                  value={newCompanyDomain}
                  onChange={(e) => setNewCompanyDomain(e.target.value)}
                  className="bg-slate-800 border-slate-600 text-white placeholder:text-white/50"
                  onKeyDown={(e) => e.key === "Enter" && handleAddCompany()}
                />
              </div>

              <div>
                <Label htmlFor="desired-role" className="text-white/80">
                  Desired Role(s)
                </Label>

                <div className="flex gap-2">
                  <Input
                    id="desired-role"
                    placeholder="e.g., investment banking, Software Engineer (could just be intern)"
                    value={newDesiredRole}
                    onChange={(e) => setNewDesiredRole(e.target.value)}
                    className="bg-slate-800 border-slate-600 text-white placeholder:text-white/50 flex-1"
                    onKeyDown={(e) => e.key === "Enter" && handleAddDesiredRole()}
                  />
                  <Button
                    onClick={handleAddDesiredRole}
                    disabled={!newDesiredRole.trim()}
                    className="animated-bg text-white border-0 hover:scale-105 transition-transform shadow-lg"
                    size="icon"
                  >
                    <Plus className="h-5 w-5" />
                  </Button>
                </div>

                {desiredRoles.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {desiredRoles.map((role, index) => (
                      <Badge
                        key={index}
                        className="bg-purple-500/20 text-purple-300 border-purple-500/30 flex items-center gap-1"
                      >
                        {role}
                        <button onClick={() => handleRemoveDesiredRole(role)} className="ml-1 hover:text-purple-100">
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  onClick={() => {
                    setShowAddCompanyDialog(false)
                    setNewCompanyName("")
                    setNewCompanyDomain("")
                    setDesiredRoles([])
                    setNewDesiredRole("")
                  }}
                  variant="outline"
                  className="flex-1 bg-slate-700 text-white border-slate-600 hover:bg-slate-600"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAddCompany}
                  disabled={!newCompanyName.trim()}
                  className="flex-1 animated-bg text-white"
                >
                  Add Company
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  if (!selectedCompany) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-white inter-bold text-balance">Lead Management</h1>
          <p className="text-white/70 inter-regular text-lg leading-relaxed mt-2">
            Manage your target companies and discover great leads for networking
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-white/50" />
            <Input
              placeholder="Search companies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="glass-card text-white placeholder:text-white/50 pl-10 border-white/30"
            />
          </div>
          <Button
            onClick={() => setShowAddCompanyDialog(true)}
            className="animated-bg text-white border-0 font-semibold px-6 py-3 rounded-xl btn-professional inter-semibold"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Company
          </Button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-white/5 rounded-2xl border border-white/10">
            <div className="col-span-5 text-white/80 font-semibold text-sm inter-semibold">Company Name</div>
            <div className="col-span-2 text-white/80 font-semibold text-sm inter-semibold">Leads</div>
            <div className="col-span-4 text-white/80 font-semibold text-sm inter-semibold">Roles</div>
            <div className="col-span-1 text-white/80 font-semibold text-sm inter-semibold text-center">Actions</div>
          </div>

          {filteredCompanies.length === 0 ? (
            <div className="text-center py-12 glass-card rounded-2xl">
              <Search className="h-16 w-16 text-white/40 mx-auto mb-4" />
              <h3 className="text-white text-xl font-semibold mb-3 inter-semibold">No companies found</h3>
              <p className="text-white/60 text-base inter-regular leading-relaxed">
                {searchQuery ? "Try a different search term" : "Add a company to get started"}
              </p>
            </div>
          ) : (
            <>
              {filteredCompanies.map((company) => (
                <div
                  key={company.name}
                  className="grid grid-cols-12 gap-4 px-6 py-5 glass-card rounded-2xl hover:bg-white/10 transition-all duration-200 group border border-white/10 hover:border-white/20 shadow-lg hover:shadow-xl"
                >
                  <div
                    className="col-span-5 flex items-center cursor-pointer"
                    onClick={() => setSelectedCompany(company.name)}
                  >
                    <span className="text-white font-semibold text-base inter-semibold truncate group-hover:text-purple-300 transition-colors">
                      {company.name}
                    </span>
                  </div>

                  <div
                    className="col-span-2 flex items-center cursor-pointer"
                    onClick={() => setSelectedCompany(company.name)}
                  >
                    <span className="pill-badge bg-green-500/20 border-green-500/30 text-green-300">
                      {company.leads.length} {company.leads.length === 1 ? "lead" : "leads"}
                    </span>
                  </div>

                  <div
                    className="col-span-4 flex items-center cursor-pointer"
                    onClick={() => setSelectedCompany(company.name)}
                  >
                    <div className="flex flex-wrap gap-1 max-w-full">
                      {company.desiredRoles.length > 0 ? (
                        company.desiredRoles.slice(0, 2).map((role, index) => (
                          <span
                            key={index}
                            className="pill-badge bg-blue-500/20 border-blue-500/30 text-blue-300 text-xs"
                          >
                            {role}
                          </span>
                        ))
                      ) : (
                        <span className="text-white/50 text-sm inter-regular">No roles specified</span>
                      )}
                      {company.desiredRoles.length > 2 && (
                        <span className="pill-badge bg-gray-500/20 border-gray-500/30 text-gray-300 text-xs">
                          +{company.desiredRoles.length - 2} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="col-span-1 flex items-center justify-center">
                    <Button
                      onClick={(e) => {
                        e.stopPropagation()
                        setDeleteDialog({ open: true, companyName: company.name })
                      }}
                      size="sm"
                      variant="ghost"
                      className="h-8 w-8 p-0 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-lg transition-all"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}

              <div
                className="grid grid-cols-12 gap-4 px-6 py-5 glass-card rounded-2xl border-dashed border-white/20 cursor-pointer hover:bg-white/10 hover:border-white/30 transition-all duration-200"
                onClick={() => setShowAddCompanyDialog(true)}
              >
                <div className="col-span-5 flex items-center">
                  <div className="bg-gradient-to-br from-gray-500 to-gray-600 rounded-lg p-2 w-8 h-8 mr-3 shadow-sm">
                    <Plus className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-white/70 font-semibold text-base inter-semibold">Add Company</span>
                </div>
                <div className="col-span-7 flex items-center">
                  <span className="text-white/50 text-sm inter-regular">Click to add a new company</span>
                </div>
              </div>
            </>
          )}
        </div>

        <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, companyName: "" })}>
          <DialogContent className="max-w-md bg-slate-900 border-slate-700">
            <DialogHeader>
              <DialogTitle className="text-white text-xl flex items-center gap-2">
                <Trash2 className="h-5 w-5 text-red-400" />
                Delete Company
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-white/80 inter-regular">
                Are you sure you want to delete{" "}
                <span className="font-semibold text-white">{deleteDialog.companyName}</span>? All leads will be deleted.
              </p>

              <div className="flex gap-2 pt-4">
                <Button
                  onClick={() => setDeleteDialog({ open: false, companyName: "" })}
                  variant="outline"
                  className="flex-1 bg-slate-700 text-white border-slate-600 hover:bg-slate-600"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleDeleteCompany(deleteDialog.companyName)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                >
                  Yes, Delete Company
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={showAddCompanyDialog} onOpenChange={setShowAddCompanyDialog}>
          <DialogContent className="max-w-md bg-slate-900 border-slate-700">
            <DialogHeader>
              <DialogTitle className="text-white text-xl flex items-center gap-2">
                <Building2 className="h-5 w-5 text-purple-400" />
                Add Company
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="company-name" className="text-white/80">
                  Company Name
                </Label>
                <Input
                  id="company-name"
                  placeholder="e.g., Google, Microsoft, Goldman Sachs"
                  value={newCompanyName}
                  onChange={(e) => setNewCompanyName(e.target.value)}
                  className="bg-slate-800 border-slate-600 text-white placeholder:text-white/50"
                  onKeyDown={(e) => e.key === "Enter" && handleAddCompany()}
                />
              </div>

              <div>
                <Label htmlFor="company-domain-2" className="text-white/80">
                  Company Domain
                </Label>

                <Input
                  id="company-domain-2"
                  placeholder="e.g.,  goldmansachs.com, microsoft.com"
                  value={newCompanyDomain}
                  onChange={(e) => setNewCompanyDomain(e.target.value)}
                  className="bg-slate-800 border-slate-600 text-white placeholder:text-white/50"
                  onKeyDown={(e) => e.key === "Enter" && handleAddCompany()}
                />
              </div>

              <div>
                <Label className="text-white/80">Desired Role(s)</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    placeholder="Add new role"
                    value={newDesiredRole}
                    onChange={(e) => setNewDesiredRole(e.target.value)}
                    className="bg-slate-800 border-slate-600 text-white placeholder:text-white/50 flex-1"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newDesiredRole.trim() && !desiredRoles.includes(newDesiredRole.trim())) {
                        setDesiredRoles([...desiredRoles, newDesiredRole.trim()])
                        setNewDesiredRole("")
                      }
                    }}
                  />
                  <Button
                    onClick={() => {
                      if (newDesiredRole.trim() && !desiredRoles.includes(newDesiredRole.trim())) {
                        setDesiredRoles([...desiredRoles, newDesiredRole.trim()])
                        setNewDesiredRole("")
                      }
                    }}
                    disabled={!newDesiredRole.trim()}
                    variant="outline"
                    className="bg-slate-700 border-slate-600 text-white hover:bg-slate-600"
                    size="icon"
                  >
                    <Plus className="h-5 w-5" />
                  </Button>
                </div>

                {desiredRoles.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {desiredRoles.map((role, index) => (
                      <Badge key={index} className="bg-purple-500/20 text-purple-300 border-purple-500/30 text-xs">
                        {role}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  onClick={() => {
                    setShowAddCompanyDialog(false)
                    setNewCompanyName("")
                    setNewCompanyDomain("")
                    setDesiredRoles([])
                    setNewDesiredRole("")
                  }}
                  variant="outline"
                  className="flex-1 bg-slate-700 text-white border-slate-600 hover:bg-slate-600"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAddCompany}
                  disabled={!newCompanyName.trim()}
                  className="flex-1 animated-bg text-white"
                >
                  Add Company
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  const currentLeads = getCurrentCompanyLeads()
  const currentCompany = companies.find((c) => c.name === selectedCompany)

  const getLinkedInSearchUrl = () => {
    if (!currentCompany) return "https://www.linkedin.com/feed/"

    const companyName = encodeURIComponent(currentCompany.name)
    const roleTitle =
      currentCompany.desiredRoles.length > 0
        ? encodeURIComponent(currentCompany.desiredRoles[0])
        : encodeURIComponent("intern")

    return `https://www.linkedin.com/search/results/people/?keywords=${companyName}&titleFreeText=${roleTitle}&origin=FACETED_SEARCH`
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Button
            onClick={() => setSelectedCompany(null)}
            variant="ghost"
            className="text-white hover:bg-white/10 btn-professional"
          >
            ← Back to Companies
          </Button>
          <div>
            <h1 className="text-4xl font-bold text-white inter-bold text-balance">{selectedCompany}</h1>
            {currentCompany && currentCompany.desiredRoles.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {currentCompany.desiredRoles.map((role, index) => (
                  <span key={index} className="pill-badge">
                    {role}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
        <Button
          onClick={() => selectedCompany && handleEditCompany(selectedCompany)}
          variant="outline"
          className="glass-card text-white hover:bg-white/20 btn-professional px-6 py-3"
        >
          Edit Company
        </Button>
      </div>

      <Card className="glass-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-white text-xl flex items-center gap-3 inter-semibold">
            <Users className="h-6 w-6 text-purple-400" />
            Leads for {selectedCompany}
            {currentLeads.length > 0 && (
              <span className="pill-badge bg-green-500/20 border-green-500/30 text-green-300">
                {currentLeads.length} {currentLeads.length === 1 ? "lead" : "leads"}
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-8 p-6 glass-card rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-white text-base truncate inter-semibold">Lead Management</h3>
              <div className="flex items-center gap-4">
                <Button
                  onClick={() => setShowSearchModal(true)}
                  className="animated-bg text-white border-0 font-bold px-10 py-6 rounded-xl btn-professional inter-bold text-lg shadow-2xl hover:shadow-purple-500/50 hover:scale-105 transition-all duration-450 animate-pulse"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Generate Leads
                </Button>
                <Button
                  onClick={() => window.open(getLinkedInSearchUrl(), "_blank")}
                  className="bg-gradient-to-r from-[#0077B5] to-[#00A0DC] hover:from-[#005885] hover:to-[#0077B5] text-white border-0 font-bold px-10 py-6 rounded-xl btn-professional inter-bold text-lg shadow-2xl hover:shadow-blue-500/50 hover:scale-105 transition-all duration-450 animate-pulse"
                  style={{ animationDelay: "0.5s" }}
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Search LinkedIn
                </Button>
              </div>
            </div>

            <h4 className="text-white/80 font-medium mb-4 flex items-center gap-2 inter-medium">
              <Plus className="h-4 w-4" />
              Add Lead Manually
            </h4>
            <div className="flex gap-4">
              <Input
                placeholder="LinkedIn Profile URL"
                value={manualLeadUrl}
                onChange={(e) => setManualLeadUrl(e.target.value)}
                className="glass-card text-white placeholder:text-white/50 flex-1 border-white/30"
              />
              <Button
                onClick={handleAddManualLead}
                disabled={!manualLeadUrl.trim()}
                className="glass-card hover:bg-white/30 text-white px-8 btn-professional inter-semibold"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Lead
              </Button>
            </div>
          </div>

          {currentLeads.length === 0 ? (
            <div className="text-center py-12">
              <Plus className="h-16 w-16 text-white/40 mx-auto mb-4" />
              <h3 className="text-white text-xl font-semibold mb-3 inter-semibold">No leads yet</h3>
              <p className="text-white/60 text-base inter-regular leading-relaxed">
                Add leads manually or use "Generate Leads" to get started
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {currentLeads.map((lead, index) => (
                <div
                  key={`${lead.linkedin_url}-${index}`}
                  className="flex items-center space-x-4 p-4 rounded-xl glass-card glass-card-hover"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h4 className="font-semibold text-white text-base truncate inter-semibold">{lead.name}</h4>
                      <span className="pill-badge bg-blue-500/20 border-blue-500/30 text-blue-300">LinkedIn</span>
                    </div>
                    {lead.role && <p className="text-sm text-white/70 truncate inter-regular mb-1">{lead.role}</p>}
                    <p className="text-sm text-white/60 truncate inter-regular">{lead.company}</p>
                  </div>

                  <div className="flex items-center space-x-3 shrink-0">
                    <Button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        handleEditLeadName(lead)
                      }}
                      size="sm"
                      variant="outline"
                      className="glass-card hover:bg-white/30 text-white border-white/30 px-3 py-2 btn-professional"
                    >
                      <Pencil className="h-3 w-3" />
                    </Button>
                    <a
                      href={lead.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium btn-professional inter-medium"
                    >
                      View Profile
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <Button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        handleDeleteLead(lead)
                      }}
                      size="sm"
                      variant="outline"
                      className="bg-red-600/20 hover:bg-red-600/40 text-red-300 border-red-600/30 px-3 py-2 btn-professional"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={editingLead !== null} onOpenChange={() => setEditingLead(null)}>
        <DialogContent className="max-w-md bg-slate-900 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-white text-xl flex items-center gap-2">
              <Pencil className="h-5 w-5 text-purple-400" />
              Edit Lead Name
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-lead-name" className="text-white/80">
                Lead Name
              </Label>
              <Input
                id="edit-lead-name"
                value={editLeadName}
                onChange={(e) => setEditLeadName(e.target.value)}
                className="bg-slate-800 border-slate-600 text-white placeholder:text-white/50"
                onKeyDown={(e) => e.key === "Enter" && handleSaveLeadName()}
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                onClick={() => {
                  setEditingLead(null)
                  setEditLeadName("")
                }}
                variant="outline"
                className="flex-1 bg-slate-700 text-white border-slate-600 hover:bg-slate-600"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveLeadName}
                disabled={!editLeadName.trim()}
                className="flex-1 animated-bg text-white"
              >
                Save Changes
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={editingCompany !== null} onOpenChange={() => setEditingCompany(null)}>
        <DialogContent className="max-w-md bg-slate-900 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-white text-xl flex items-center gap-2">
              <Building2 className="h-5 w-5 text-purple-400" />
              Edit Company
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-company-name" className="text-white/80">
                Company Name
              </Label>
              <Input
                id="edit-company-name"
                value={editCompanyName}
                onChange={(e) => setEditCompanyName(e.target.value)}
                className="bg-slate-800 border-slate-600 text-white placeholder:text-white/50"
              />
            </div>

            <div>
              <Label className="text-white/80">Desired Role(s)</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  placeholder="Add new role"
                  value={newDesiredRole}
                  onChange={(e) => setNewDesiredRole(e.target.value)}
                  className="bg-slate-800 border-slate-600 text-white placeholder:text-white/50 flex-1"
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      newDesiredRole.trim() &&
                      !editDesiredRoles.includes(newDesiredRole.trim())
                    ) {
                      setEditDesiredRoles([...editDesiredRoles, newDesiredRole.trim()])
                      setNewDesiredRole("")
                    }
                  }}
                />
                <Button
                  onClick={() => {
                    if (newDesiredRole.trim() && !editDesiredRoles.includes(newDesiredRole.trim())) {
                      setEditDesiredRoles([...editDesiredRoles, newDesiredRole.trim()])
                      setNewDesiredRole("")
                    }
                  }}
                  disabled={!newDesiredRole.trim()}
                  variant="outline"
                  className="bg-slate-700 border-slate-600 text-white hover:bg-slate-600"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {editDesiredRoles.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {editDesiredRoles.map((role, index) => (
                    <Badge
                      key={index}
                      className="bg-purple-500/20 text-purple-300 border-purple-500/30 flex items-center gap-1"
                    >
                      {role}
                      <button
                        onClick={() => setEditDesiredRoles(editDesiredRoles.filter((r) => r !== role))}
                        className="ml-1 hover:text-purple-100"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                onClick={() => {
                  setEditingCompany(null)
                  setEditCompanyName("")
                  setEditDesiredRoles([])
                  setNewDesiredRole("")
                }}
                variant="outline"
                className="flex-1 bg-slate-700 text-white border-slate-600 hover:bg-slate-600"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveCompanyEdit}
                disabled={!editCompanyName.trim()}
                className="flex-1 animated-bg text-white"
              >
                Save Changes
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <SearchLeadsModal
        isOpen={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        userSummary={userSummary}
        leads={getAllLeads()}
        setLeads={(newLeads) => {
          console.log("[v0] LeadReviewStep setLeads called with:", newLeads.length, "leads")

          if (selectedCompany) {
            const currentCompany = companies.find((c) => c.name === selectedCompany)
            const currentLeads = currentCompany?.leads || []

            console.log("[v0] Current company leads:", currentLeads.length)

            const allCurrentLeads = getAllLeads()
            const newlyAddedLeads = newLeads.filter(
              (newLead) => !allCurrentLeads.some((existingLead) => existingLead.linkedin_url === newLead.linkedin_url),
            )

            console.log("[v0] Newly added leads:", newlyAddedLeads.length)

            setCompanies(
              companies.map((company) =>
                company.name === selectedCompany
                  ? { ...company, leads: [...currentLeads, ...newlyAddedLeads] }
                  : company,
              ),
            )

            console.log("[v0] Updated company with new leads")
          }
        }}
        targets={targets}
        setTargets={setTargets}
        prePopulatedCompany={selectedCompany ? companies.find((c) => c.name === selectedCompany) : undefined}
      />
    </div>
  )
}
