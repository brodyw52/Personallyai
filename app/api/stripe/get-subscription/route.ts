import { type NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-12-18.acacia",
})

export async function GET(req: NextRequest) {
  try {
    const sessionId = req.nextUrl.searchParams.get("session_id")

    if (!sessionId) {
      return NextResponse.json({ error: "Missing session_id" }, { status: 400 })
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId)

    if (!session.subscription) {
      return NextResponse.json({ error: "No subscription found" }, { status: 404 })
    }

    const subscription = await stripe.subscriptions.retrieve(session.subscription as string)

    return NextResponse.json({
      subscriptionId: subscription.id,
      status: subscription.status,
      currentPeriodEnd: subscription.current_period_end,
      planId: session.metadata?.planId,
      emailLimit: session.metadata?.emailLimit,
      leadRunLimit: session.metadata?.leadRunLimit,
    })
  } catch (error: any) {
    console.error("Get subscription error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
