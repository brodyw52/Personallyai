import { type NextRequest, NextResponse } from "next/server"

/**
 * Proxy route: forwards POST body to n8n and returns n8n’s JSON.
 * CORS is handled server-side so the browser never hits the external domain.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    // Forward the request to n8n webhook
    const n8nRes = await fetch("https://brobro.app.n8n.cloud/webhook/e39f4a31-5641-4b17-aec7-07d692924574", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    const data = await n8nRes.json()
    return NextResponse.json(data, { status: n8nRes.status })
  } catch (err) {
    console.error("Proxy error /api/generate-queries:", err)
    return NextResponse.json({ error: "n8n request failed" }, { status: 500 })
  }
}
