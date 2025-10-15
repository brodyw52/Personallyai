import { type NextRequest, NextResponse } from "next/server"

/**
 * Proxy route: forwards POST body to n8n and returns n8n's JSON.
 * CORS is handled server-side so the browser never hits the external domain.
 */
export async function POST(req: NextRequest) {
  const performRequest = async (body: any, isRetry = false): Promise<any> => {
    // Forward the request to n8n webhook
    const n8nRes = await fetch("https://brobro.app.n8n.cloud/webhook/f7dec691-2518-4085-be8a-ecfa1ee03a19", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    const data = await n8nRes.json()

    // Check if we got empty results and should retry
    let hasResults = false
    if (Array.isArray(data)) {
      hasResults = data.length > 0
    } else if (data && typeof data === "object") {
      // Check for enriched data indicators
      hasResults =
        (Array.isArray(data.enriched_leads) && data.enriched_leads.length > 0) ||
        (Array.isArray(data.results) && data.results.length > 0) ||
        (data.success && data.data) ||
        Object.keys(data).some((key) => key.includes("enrich") || key.includes("profile"))
    }

    // Auto-retry logic: if first attempt returns empty results and this isn't already a retry
    if (!hasResults && !isRetry && n8nRes.ok) {
      console.log("No enrichment data found, retrying once...")
      await new Promise((resolve) => setTimeout(resolve, 1000)) // Wait 1 second before retry
      return performRequest(body, true)
    }

    return { response: n8nRes, data }
  }

  try {
    const body = await req.json()
    const { response: n8nRes, data } = await performRequest(body)

    return NextResponse.json(data, { status: n8nRes.status })
  } catch (err) {
    console.error("Proxy error /api/enrich-leads:", err)
    return NextResponse.json({ error: "n8n request failed" }, { status: 500 })
  }
}
