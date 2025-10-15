import { type NextRequest, NextResponse } from "next/server"
import { incrementEmailCount } from "@/lib/usage-tracker"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    if (body.action === "personalize_messages") {
      const n8nWebhookUrl = "https://brobro.app.n8n.cloud/webhook-test/f7dec691-2518-4085-be8a-ecfa1ee03a19"

      console.log("[v0] Sending to n8n webhook:", n8nWebhookUrl)

      const n8nResponse = await fetch(n8nWebhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "personalize_messages",
          selectedLeads: body.selectedLeads,
          userSummary: body.userSummary,
          templates: body.templates,
          subjectLines: body.subjectLines,
        }),
      })

      console.log("[v0] n8n response status:", n8nResponse.status)

      if (!n8nResponse.ok) {
        const errorText = await n8nResponse.text()
        console.error("[v0] n8n webhook error:", errorText)
        throw new Error(`n8n webhook returned status ${n8nResponse.status}`)
      }

      const contentType = n8nResponse.headers.get("content-type")
      if (!contentType || !contentType.includes("application/json")) {
        const responseText = await n8nResponse.text()
        console.error("[v0] n8n returned non-JSON response:", responseText.substring(0, 200))
        return NextResponse.json({
          success: false,
          error: "n8n webhook returned invalid response format. Please check your n8n workflow configuration.",
        })
      }

      const n8nData = await n8nResponse.json()
      console.log("[v0] n8n data received:", n8nData)

      let messages = []
      if (Array.isArray(n8nData)) {
        messages = n8nData.map((item: any, index: number) => ({
          id: `msg-${Date.now()}-${index}`,
          lead: body.selectedLeads[index],
          subject: item.subject || "",
          content: item.content || "",
          status: "draft" as const,
          createdAt: new Date().toISOString(),
        }))
      } else if (n8nData.messages && Array.isArray(n8nData.messages)) {
        messages = n8nData.messages
      }

      if (messages.length > 0) {
        incrementEmailCount(messages.length)
        console.log("[v0] Tracked", messages.length, "emails generated")
      }

      console.log("[v0] Transformed messages:", messages)

      return NextResponse.json({
        success: true,
        messages: messages,
      })
    }

    return NextResponse.json({ success: false, error: "Invalid action" })
  } catch (error) {
    console.error("[v0] Error in n8n webhook:", error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Internal server error",
    })
  }
}
