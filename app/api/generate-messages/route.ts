import { NextResponse } from "next/server"

const N8N_GENERATE_MESSAGES_URL = "https://brobro.app.n8n.cloud/webhook-test/f7dec691-2518-4085-be8a-ecfa1ee03a19"

export async function POST(req: Request) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON body." }, { status: 200 })
  }

  console.log("[v0] Received payload for message generation:", JSON.stringify(body, null, 2))

  // Validate that we have the essential data for cold email generation
  if (body && typeof body === "object") {
    const payload = body as any
    console.log("[v0] Payload validation:")
    console.log("- Selected leads count:", payload.selectedLeads?.length || 0)
    console.log("- User summary:", payload.userSummary ? "✓" : "✗")
    console.log("- Message templates:", payload.messageTemplates ? "✓" : "✗")
    console.log("- Networking type:", payload.networkingType || "not specified")
    console.log("- Networking goal:", payload.networkingGoal || "not specified")
    console.log("- Target company:", payload.targetCompany || "not specified")

    if (payload.selectedLeads?.length > 0) {
      console.log("[v0] First lead sample:", {
        name: payload.selectedLeads[0].name,
        role: payload.selectedLeads[0].role,
        company: payload.selectedLeads[0].company,
        hasEmail: !!payload.selectedLeads[0].email,
        hasLinkedIn: !!payload.selectedLeads[0].linkedin_url,
      })
    }
  }

  const performRequest = async (isRetry = false): Promise<any> => {
    const res = await fetch(N8N_GENERATE_MESSAGES_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/plain;q=0.9, */*;q=0.8",
      },
      body: JSON.stringify(body),
    })

    const contentType = res.headers.get("content-type") || ""
    const isJson = contentType.includes("application/json")
    const data: unknown = isJson ? await res.json() : await res.text()

    // Normalize output to { success: true, messages: [...] }
    // Preserve all upstream data under "raw".
    let messages: any[] = []

    // 1) If upstream already returns an array, assume it's the messages array
    if (Array.isArray(data)) {
      messages = data as any[]
    }
    // 2) If upstream returns an object with common containers
    else if (data && typeof data === "object") {
      const d = data as Record<string, any>
      if (Array.isArray(d.messages)) messages = d.messages
      else if (Array.isArray(d.results)) messages = d.results
      else if (Array.isArray(d.output)) messages = d.output
      else if (Array.isArray(d.items)) messages = d.items
      else if (d.message) messages = [d.message]
      else messages = [d]
    }
    // 3) If upstream is plain text, wrap it
    else if (typeof data === "string") {
      messages = [{ type: "text", text: data }]
    }

    // Auto-retry logic: if first attempt returns 0 messages and this isn't already a retry
    if (messages.length === 0 && !isRetry && res.ok) {
      console.log("No messages generated, retrying once...")
      await new Promise((resolve) => setTimeout(resolve, 1000)) // Wait 1 second before retry
      return performRequest(true)
    }

    return {
      response: res,
      data,
      messages,
    }
  }

  try {
    const { response: res, data, messages } = await performRequest()

    if (!res.ok) {
      return NextResponse.json(
        {
          success: false,
          messages,
          upstreamStatus: res.status,
          raw: typeof data === "string" ? { text: data } : data,
        },
        { status: 200 },
      )
    }

    return NextResponse.json(
      {
        success: true,
        messages,
        raw: typeof data === "string" ? { text: data } : data,
      },
      { status: 200 },
    )
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        error: "Failed to reach generate messages webhook.",
        upstreamError: err?.message || "unknown",
      },
      { status: 200 },
    )
  }
}
