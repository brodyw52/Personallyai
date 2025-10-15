"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Building, Briefcase, MapPin, GraduationCap, Target, Users, Search } from "lucide-react"
import type { User, Target as TargetType, Lead } from "@/app/page"

interface TargetRolePreferencesProps {
  user: User
  target: TargetType
  setTarget: (target: TargetType) => void
  setLeads: (leads: Lead[]) => void
  onNext: () => void
  onBack: () => void
}

const roleTypes = [
  // Finance
  { category: "Finance", value: "finance", label: "Finance" },
  { category: "Finance", value: "investment_banking", label: "Investment Banking" },
  { category: "Finance", value: "private_equity", label: "Private Equity" },
  { category: "Finance", value: "venture_capital", label: "Venture Capital" },
  { category: "Finance", value: "hedge_funds", label: "Hedge Funds" },
  { category: "Finance", value: "asset_management", label: "Asset Management" },
  { category: "Finance", value: "corporate_finance", label: "Corporate Finance" },
  { category: "Finance", value: "wealth_management", label: "Wealth Management" },
  { category: "Finance", value: "equity_research", label: "Equity Research" },
  { category: "Finance", value: "financial_planning", label: "Financial Planning" },
  { category: "Finance", value: "mergers_acquisitions", label: "Mergers & Acquisitions" },
  { category: "Finance", value: "real_estate_finance", label: "Real Estate Finance" },

  // Real Estate
  { category: "Real Estate", value: "real_estate", label: "Real Estate" },
  { category: "Real Estate", value: "real_estate_development", label: "Real Estate Development" },
  { category: "Real Estate", value: "commercial_real_estate", label: "Commercial Real Estate" },
  { category: "Real Estate", value: "residential_real_estate", label: "Residential Real Estate" },
  { category: "Real Estate", value: "property_management", label: "Property Management" },
  { category: "Real Estate", value: "real_estate_private_equity", label: "Real Estate Private Equity" },

  // Technology
  { category: "Technology", value: "technology", label: "Technology" },
  { category: "Technology", value: "software_engineering", label: "Software Engineering" },
  { category: "Technology", value: "data_science", label: "Data Science" },
  { category: "Technology", value: "machine_learning_ai", label: "Machine Learning / AI" },
  { category: "Technology", value: "cybersecurity", label: "Cybersecurity" },
  { category: "Technology", value: "devops", label: "DevOps" },
  { category: "Technology", value: "it_support", label: "IT Support" },
  { category: "Technology", value: "cloud_engineering", label: "Cloud Engineering" },
  { category: "Technology", value: "web_development", label: "Web Development" },
  { category: "Technology", value: "blockchain", label: "Blockchain" },
  { category: "Technology", value: "robotics", label: "Robotics" },

  // Product & Design
  { category: "Product & Design", value: "product_management", label: "Product Management" },
  { category: "Product & Design", value: "ux_ui_design", label: "UX/UI Design" },
  { category: "Product & Design", value: "product_design", label: "Product Design" },
  { category: "Product & Design", value: "ux_research", label: "UX Research" },
  { category: "Product & Design", value: "human_computer_interaction", label: "Human-Computer Interaction" },

  // Marketing & Media
  { category: "Marketing & Media", value: "digital_marketing", label: "Digital Marketing" },
  { category: "Marketing & Media", value: "growth_marketing", label: "Growth Marketing" },
  { category: "Marketing & Media", value: "content_marketing", label: "Content Marketing" },
  { category: "Marketing & Media", value: "brand_strategy", label: "Brand Strategy" },
  { category: "Marketing & Media", value: "market_research", label: "Market Research" },
  { category: "Marketing & Media", value: "seo_sem", label: "SEO / SEM" },
  { category: "Marketing & Media", value: "social_media", label: "Social Media" },
  { category: "Marketing & Media", value: "public_relations", label: "Public Relations" },
  { category: "Marketing & Media", value: "advertising", label: "Advertising" },
  { category: "Marketing & Media", value: "media_production", label: "Media Production" },

  // Sales & Business
  { category: "Sales & Business", value: "business_development", label: "Business Development" },
  { category: "Sales & Business", value: "b2b_sales", label: "B2B Sales" },
  { category: "Sales & Business", value: "revenue_operations", label: "Revenue Operations" },
  { category: "Sales & Business", value: "account_management", label: "Account Management" },
  { category: "Sales & Business", value: "customer_success", label: "Customer Success" },
  { category: "Sales & Business", value: "partnerships", label: "Partnerships" },

  // Strategy & Operations
  { category: "Strategy & Operations", value: "corporate_strategy", label: "Corporate Strategy" },
  { category: "Strategy & Operations", value: "business_operations", label: "Business Operations" },
  { category: "Strategy & Operations", value: "supply_chain", label: "Supply Chain" },
  { category: "Strategy & Operations", value: "logistics", label: "Logistics" },
  { category: "Strategy & Operations", value: "program_management", label: "Program Management" },
  { category: "Strategy & Operations", value: "process_improvement", label: "Process Improvement" },

  // Consulting
  { category: "Consulting", value: "consulting", label: "Consulting" },
  { category: "Consulting", value: "management_consulting", label: "Management Consulting" },
  { category: "Consulting", value: "strategy_consulting", label: "Strategy Consulting" },
  { category: "Consulting", value: "economic_consulting", label: "Economic Consulting" },
  { category: "Consulting", value: "technology_consulting", label: "Technology Consulting" },

  // Legal
  { category: "Legal", value: "legal", label: "Legal" },
  { category: "Legal", value: "legal_research", label: "Legal Research" },
  { category: "Legal", value: "corporate_law", label: "Corporate Law" },
  { category: "Legal", value: "regulatory_affairs", label: "Regulatory Affairs" },
  { category: "Legal", value: "compliance", label: "Compliance" },

  // Human Resources
  { category: "Human Resources", value: "human_resources", label: "Human Resources" },
  { category: "Human Resources", value: "talent_acquisition", label: "Talent Acquisition" },
  { category: "Human Resources", value: "people_operations", label: "People Operations" },
  { category: "Human Resources", value: "compensation_benefits", label: "Compensation & Benefits" },
  { category: "Human Resources", value: "diversity_inclusion", label: "Diversity & Inclusion" },
  { category: "Human Resources", value: "learning_development", label: "Learning & Development" },

  // Creative
  { category: "Creative", value: "creative", label: "Creative" },
  { category: "Creative", value: "graphic_design", label: "Graphic Design" },
  { category: "Creative", value: "animation", label: "Animation" },
  { category: "Creative", value: "video_production", label: "Video Production" },
  { category: "Creative", value: "copywriting", label: "Copywriting" },
  { category: "Creative", value: "content_creation", label: "Content Creation" },
  { category: "Creative", value: "creative_direction", label: "Creative Direction" },

  // Healthcare & Science
  { category: "Healthcare & Science", value: "healthcare_science", label: "Healthcare & Science" },
  { category: "Healthcare & Science", value: "public_health", label: "Public Health" },
  { category: "Healthcare & Science", value: "biotech", label: "Biotech" },
  { category: "Healthcare & Science", value: "pharma", label: "Pharma" },
  { category: "Healthcare & Science", value: "clinical_research", label: "Clinical Research" },
  { category: "Healthcare & Science", value: "medical_technology", label: "Medical Technology" },
  { category: "Healthcare & Science", value: "healthcare_administration", label: "Healthcare Administration" },

  // Education
  { category: "Education", value: "education", label: "Education" },
  { category: "Education", value: "teaching", label: "Teaching" },
  { category: "Education", value: "curriculum_development", label: "Curriculum Development" },
  { category: "Education", value: "edtech", label: "EdTech" },
  { category: "Education", value: "educational_research", label: "Educational Research" },
  { category: "Education", value: "admissions", label: "Admissions" },

  // Public Sector & Nonprofit
  { category: "Public Sector & Nonprofit", value: "public_sector_nonprofit", label: "Public Sector & Nonprofit" },
  { category: "Public Sector & Nonprofit", value: "policy_analysis", label: "Policy Analysis" },
  { category: "Public Sector & Nonprofit", value: "international_development", label: "International Development" },
  { category: "Public Sector & Nonprofit", value: "social_impact", label: "Social Impact" },
  { category: "Public Sector & Nonprofit", value: "public_affairs", label: "Public Affairs" },
  { category: "Public Sector & Nonprofit", value: "ngo_operations", label: "NGO Operations" },
  { category: "Public Sector & Nonprofit", value: "urban_planning", label: "Urban Planning" },

  // Special Industries
  { category: "Special Industries", value: "fashion", label: "Fashion" },
  { category: "Special Industries", value: "sports_management", label: "Sports Management" },
  { category: "Special Industries", value: "music_industry", label: "Music Industry" },
  { category: "Special Industries", value: "hospitality", label: "Hospitality" },
  { category: "Special Industries", value: "gaming", label: "Gaming" },
  { category: "Special Industries", value: "aerospace", label: "Aerospace" },
  { category: "Special Industries", value: "automotive", label: "Automotive" },
  { category: "Special Industries", value: "environmental_sustainability", label: "Environmental Sustainability" },
  { category: "Special Industries", value: "energy_utilities", label: "Energy & Utilities" },
  { category: "Special Industries", value: "agriculture", label: "Agriculture" },
  { category: "Special Industries", value: "manufacturing", label: "Manufacturing" },
  { category: "Special Industries", value: "ecommerce", label: "E-commerce" },
  { category: "Special Industries", value: "retail", label: "Retail" },
]

const leadTypes = [
  { value: "most_relevant", label: "Most Relevant (recommended for first search)", featured: true },
  { value: "recruiters", label: "Recruiters" },
  { value: "managers", label: "Managers" },
  { value: "interns", label: "Interns" },
  { value: "recent_grads", label: "Recent Grads" },
  { value: "executives", label: "Executives (CEO, VP, Founder)" },
  { value: "engineers", label: "Engineers / Developers" },
  { value: "product_managers", label: "Product Managers" },
  { value: "sales_bd", label: "Sales / Business Development" },
  { value: "marketing_growth", label: "Marketing / Growth" },
  { value: "data_scientists", label: "Data Scientists / Analysts" },
  { value: "designers_ux", label: "Designers / UX" },
  { value: "alumni", label: "Alumni (from My School)" },
]

export function TargetRolePreferences({
  user,
  target,
  setTarget,
  setLeads,
  onNext,
  onBack,
}: TargetRolePreferencesProps) {
  const [loading, setLoading] = useState(false)
  const [roleSearch, setRoleSearch] = useState("")

  const filteredRoles = roleTypes.filter(
    (role) =>
      role.label.toLowerCase().includes(roleSearch.toLowerCase()) ||
      role.category.toLowerCase().includes(roleSearch.toLowerCase()),
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch("/api/generate-queries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user: {
            name: user.name,
            school: user.school,
            goal: user.goal,
            linkedin_url: user.linkedin_url,
            summary: user.summary,
          },
          target: {
            company: target.company,
            role: target.role,
            location: target.location,
            alumni_schools: target.alumni_schools,
            end_goal: target.end_goal,
            lead_type: target.lead_type,
          },
        }),
      })

      const data = await response.json()
      setLeads(data.leads || [])
      onNext()
    } catch (error) {
      console.error("Error generating queries:", error)
      // For demo purposes, set some mock leads based on lead type
      const mockLeads = generateMockLeads(target.lead_type)
      setLeads(mockLeads)
      onNext()
    } finally {
      setLoading(false)
    }
  }

  const generateMockLeads = (leadType: string): Lead[] => {
    const baseLeads = {
      most_relevant: [
        { name: "Sarah Chen", role: "Technical Recruiter", linkedin_url: "https://linkedin.com/in/sarahchen" },
        {
          name: "Michael Rodriguez",
          role: "Senior Software Engineer",
          linkedin_url: "https://linkedin.com/in/michaelrodriguez",
        },
        { name: "Jennifer Kim", role: "Product Manager", linkedin_url: "https://linkedin.com/in/jenniferkim" },
      ],
      recruiters: [
        { name: "Sarah Chen", role: "Technical Recruiter", linkedin_url: "https://linkedin.com/in/sarahchen" },
        {
          name: "Michael Rodriguez",
          role: "Senior Talent Acquisition",
          linkedin_url: "https://linkedin.com/in/michaelrodriguez",
        },
      ],
      managers: [
        { name: "Jennifer Kim", role: "Engineering Manager", linkedin_url: "https://linkedin.com/in/jenniferkim" },
        { name: "David Thompson", role: "Product Manager", linkedin_url: "https://linkedin.com/in/davidthompson" },
      ],
      executives: [
        { name: "Alex Johnson", role: "VP of Engineering", linkedin_url: "https://linkedin.com/in/alexjohnson" },
        { name: "Maria Garcia", role: "Founder & CEO", linkedin_url: "https://linkedin.com/in/mariagarcia" },
      ],
      engineers: [
        { name: "Ryan Park", role: "Senior Software Engineer", linkedin_url: "https://linkedin.com/in/ryanpark" },
        { name: "Lisa Wang", role: "Full Stack Developer", linkedin_url: "https://linkedin.com/in/lisawang" },
      ],
      recent_grads: [
        { name: "Emma Davis", role: "Junior Developer", linkedin_url: "https://linkedin.com/in/emmadavis" },
        {
          name: "James Wilson",
          role: "Associate Product Manager",
          linkedin_url: "https://linkedin.com/in/jameswilson",
        },
      ],
    }

    return baseLeads[leadType as keyof typeof baseLeads] || baseLeads.engineers
  }

  const selectedLeadType = leadTypes.find((type) => type.value === target.lead_type)
  const selectedRole = roleTypes.find((role) => role.value === target.role)

  return (
    <Card className="w-full">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl flex items-center justify-center gap-2">
          <Target className="h-6 w-6 text-green-600" />
          Define Your Target
        </CardTitle>
        <CardDescription>Tell us about the companies and roles you're interested in</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="company" className="flex items-center gap-2">
                <Building className="h-4 w-4" />
                Target Company *
              </Label>
              <Input
                id="company"
                placeholder="Google, Microsoft, Meta..."
                value={target.company}
                onChange={(e) => setTarget({ ...target, company: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role" className="flex items-center gap-2">
                <Briefcase className="h-4 w-4" />
                Type of Role *
              </Label>
              <Select value={target.role} onValueChange={(value) => setTarget({ ...target, role: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select the type of role you're interested in">
                    {selectedRole && <span>{selectedRole.label}</span>}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-80">
                  <div className="p-2 border-b">
                    <div className="relative">
                      <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search roles..."
                        value={roleSearch}
                        onChange={(e) => setRoleSearch(e.target.value)}
                        className="pl-8"
                      />
                    </div>
                  </div>
                  {filteredRoles.map((role) => (
                    <SelectItem key={role.value} value={role.value}>
                      <div className="flex flex-col">
                        <span>{role.label}</span>
                        <span className="text-xs text-gray-500">{role.category}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="lead_type" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Type of Lead *
            </Label>
            <Select value={target.lead_type} onValueChange={(value) => setTarget({ ...target, lead_type: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select the type of professionals you want to connect with">
                  {selectedLeadType && <span>{selectedLeadType.label}</span>}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {leadTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    <span className={type.featured ? "font-bold" : ""}>{type.label}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm text-gray-500">Choose the type of professionals you want to focus your outreach on</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Location (Optional)
            </Label>
            <Input
              id="location"
              placeholder="San Francisco, New York, Remote..."
              value={target.location}
              onChange={(e) => setTarget({ ...target, location: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="alumni_schools" className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4" />
              Alumni Schools *
            </Label>
            <Textarea
              id="alumni_schools"
              placeholder="List schools where you want to find alumni (including high school):&#10;&#10;University of California, Berkeley&#10;Stanford University&#10;Lincoln High School&#10;..."
              value={target.alumni_schools}
              onChange={(e) => setTarget({ ...target, alumni_schools: e.target.value })}
              rows={4}
              required
            />
            <p className="text-sm text-gray-500">Include all schools where you want to find alumni connections</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="end_goal" className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              End Goal of Outreach (Optional)
            </Label>
            <Input
              id="end_goal"
              placeholder="15-minute intro call, coffee chat, career advice..."
              value={target.end_goal}
              onChange={(e) => setTarget({ ...target, end_goal: e.target.value })}
            />
          </div>

          <div className="flex gap-4">
            <Button type="button" variant="outline" onClick={onBack} className="flex-1 bg-transparent">
              Back
            </Button>
            <Button type="submit" disabled={loading || !target.lead_type || !target.role} className="flex-1">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Finding Leads...
                </>
              ) : (
                "Generate Lead List"
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
