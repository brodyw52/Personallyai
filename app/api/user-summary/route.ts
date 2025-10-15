import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

// Production n8n webhook for generating user profile summary
const N8N_USER_SUMMARY_URL =
  "https://brobro.app.n8n.cloud/webhook/get-user-summary"

type IncomingBody = {
  firstName?: string
  university?: string
  linkedinUrl?: string
  interests?: string
  // compatibility with other flows/legacy keys
  name?: string
  school?: string
  linkedin_url?: string
  goal?: string
  goals?: string
  passion?: string
  passions?: string
}

export async function POST(req: Request) {
  try {
    const body: IncomingBody | null = await req.json().catch(() => ({}))

    const firstName = (body?.firstName || body?.name || "").toString()
    const university = (body?.university || body?.school || "").toString()
    const linkedinUrl = (body?.linkedinUrl || body?.linkedin_url || "").toString()

    // Optional interests/career goals/passion
    const interestsRaw =
      body?.interests ||
      body?.goals ||
      body?.goal ||
      body?.passion ||
      body?.passions ||
      ""
    const interests = (interestsRaw || "").toString()

    // Forward both camelCase and snake_case to maximize webhook compatibility
    const payload = {
      firstName,
      name: firstName,
      university,
      school: university,
      linkedinUrl,
      linkedin_url: linkedinUrl,
      interests, // preferred key
      goals: interests, // alias
      passions: interests, // alias
      source: "profile",
    }

    // Forward to n8n production webhook (profile summary)
    const upstream = await fetch(N8N_USER_SUMMARY_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    })

    const contentType = upstream.headers.get("content-type") || ""
    let upstreamBody: any
    if (contentType.includes("application/json")) {
      upstreamBody = await upstream.json()
    } else {
      upstreamBody = { text: await upstream.text() }
    }

    const summary =
      upstreamBody?.summary ??
      upstreamBody?.welcomeMessage ??
      upstreamBody?.data?.summary ??
      (typeof upstreamBody?.text === "string" ? upstreamBody.text : undefined) ??
      ""

    const profilePicUrl =
      (typeof upstreamBody === "object" && upstreamBody
        ? (upstreamBody["Profile Pic"] as string) ||
          (upstreamBody.profilePicUrl as string) ||
          (upstreamBody.profile_pic_url as string) ||
          (upstreamBody.profilePic as string)
        : undefined) || undefined

    // Always return 200 with normalized shape so the client never throws on non-2xx.
    return new Response(
      JSON.stringify({
        success: upstream.ok,
        summary,
        welcomeMessage: summary,
        profilePicUrl,
        upstreamStatus: upstream.status,
        data: upstreamBody,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    )
  } catch (error: any) {
    return new Response(
      JSON.stringify({
        success: false,
        summary: "",
        welcomeMessage: "",
        profilePicUrl: undefined,
        error: error?.message || "Unexpected error",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    )
  }
}
