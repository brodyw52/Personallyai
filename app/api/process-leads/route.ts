import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log("📥 Received request:", body)

    const { school, company, role, location, generate_leads } = body

    // Mock response for now - replace with actual n8n webhook call
    const mockLeads = [
      {
        id: "1",
        name: "John Smith",
        title: "Investment Banking Analyst at Goldman Sachs",
        linkedin_url: "https://linkedin.com/in/johnsmith",
        source: generate_leads ? "generated" : "search",
        index: 1
      },
      {
        id: "2", 
        name: "Sarah Johnson",
        title: "Software Engineer at Microsoft",
        linkedin_url: "https://linkedin.com/in/sarahjohnson",
        source: generate_leads ? "generated" : "search",
        index: 2
      },
      {
        id: "3",
        name: "Mike Chen",
        title: "Product Manager at Google",
        linkedin_url: "https://linkedin.com/in/mikechen",
        source: generate_leads ? "generated" : "search", 
        index: 3
      }
    ]

    return NextResponse.json({
      success: true,
      leads: mockLeads,
      total_items_in_response: mockLeads.length,
      message: `Found ${mockLeads.length} leads`
    })

  } catch (error) {
    console.error("❌ API Error:", error)
    return NextResponse.json(
      { 
        success: false, 
        error: "Failed to process leads",
        leads: [],
        total_items_in_response: 0
      },
      { status: 500 }
    )
  }
}
