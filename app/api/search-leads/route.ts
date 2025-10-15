import { type NextRequest, NextResponse } from "next/server"

const N8N_SEARCH_LEADS_URL = "https://brobro.app.n8n.cloud/webhook/e39f4a31-5641-4b17-aec7-07d692924574"

export async function POST(request: NextRequest) {
  const performRequest = async (body: any, isRetry = false): Promise<any> => {
    // Call production n8n webhook
    const resp = await fetch(N8N_SEARCH_LEADS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    })

    // Handle non-2xx
    if (!resp.ok) {
      const errorText = await resp.text().catch(() => "")
      throw new Error(`n8n webhook failed: ${resp.status} ${resp.statusText}`)
    }

    // Try to parse JSON; if not JSON, return as plain text
    const rawText = await resp.text()
    let parsed: any
    try {
      parsed = JSON.parse(rawText)
    } catch {
      parsed = rawText
    }

    // Check if we got empty results and should retry
    let hasResults = false
    if (Array.isArray(parsed)) {
      hasResults = parsed.length > 0
    } else if (parsed && typeof parsed === "object") {
      // Check common result containers
      hasResults =
        (Array.isArray(parsed.data) && parsed.data.length > 0) ||
        (Array.isArray(parsed.results) && parsed.results.length > 0) ||
        (Array.isArray(parsed.leads) && parsed.leads.length > 0) ||
        (parsed.linkedin_urls && parsed.Title) // Single result format
    }

    // Auto-retry logic: if first attempt returns 0 results and this isn't already a retry
    if (!hasResults && !isRetry) {
      console.log("No leads found, retrying once...")
      await new Promise((resolve) => setTimeout(resolve, 1000)) // Wait 1 second before retry
      return performRequest(body, true)
    }

    return parsed
  }

  try {
    // Forward the exact payload the UI sends
    const body = await request.json()
    const parsed = await performRequest(body)

    // Normalize response shape for the UI:
    // TargetingModule expects { success: true, data: ... }
    return NextResponse.json({
      success: true,
      data: parsed,
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json(
      {
        success: false,
        error: "Failed to search leads",
        details: msg,
      },
      { status: 500 },
    )
  }
}
