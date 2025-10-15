import { type NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-12-18.acacia",
})

const PRICING_PLANS = {
  dabbling: {
    name: "Dabbling",
    price: 500,
    emailLimit: 100,
    leadRunLimit: 5,
  },
  lockedIn: {
    name: "Locked in",
    price: 950,
    emailLimit: 150,
    leadRunLimit: 10,
  },
  savage: {
    name: "Savage",
    price: 1999,
    emailLimit: 300,
    leadRunLimit: 20,
  },
}

export async function POST(req: NextRequest) {
  try {
    const { planId, userId } = await req.json()

    if (!planId || !PRICING_PLANS[planId as keyof typeof PRICING_PLANS]) {
      return NextResponse.json({ error: "Invalid plan ID" }, { status: 400 })
    }

    const plan = PRICING_PLANS[planId as keyof typeof PRICING_PLANS]

    const products = await stripe.products.list({
      limit: 100,
    })

    let product = products.data.find((p) => p.name === plan.name)

    if (!product) {
      product = await stripe.products.create({
        name: plan.name,
        description: `${plan.emailLimit} emails, ${plan.leadRunLimit} lead runs per month`,
        metadata: {
          emailLimit: plan.emailLimit.toString(),
          leadRunLimit: plan.leadRunLimit.toString(),
        },
      })
    }

    const prices = await stripe.prices.list({
      product: product.id,
      limit: 100,
    })

    let price = prices.data.find((p) => p.unit_amount === plan.price && p.recurring?.interval === "month")

    if (!price) {
      price = await stripe.prices.create({
        product: product.id,
        unit_amount: plan.price,
        currency: "usd",
        recurring: {
          interval: "month",
        },
      })
    }

    const origin = req.headers.get("origin") || "https://your-app.vercel.app"
    const successUrl = `${origin}/?session_id={CHECKOUT_SESSION_ID}`
    const cancelUrl = `${origin}/pricing`

    console.log("[v0] Creating checkout with URLs:", { successUrl, cancelUrl })

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price: price.id,
          quantity: 1,
        },
      ],
      success_url: successUrl,
      cancel_url: cancelUrl,
      client_reference_id: userId,
      metadata: {
        planId,
        emailLimit: plan.emailLimit.toString(),
        leadRunLimit: plan.leadRunLimit.toString(),
      },
    })

    return NextResponse.json({ sessionId: session.id, url: session.url })
  } catch (error: any) {
    console.error("Stripe checkout error:", error.message)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
