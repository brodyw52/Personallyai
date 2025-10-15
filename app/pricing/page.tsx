"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Check, Zap, Rocket, Star, ArrowLeft } from "lucide-react"
import { loadStripe } from "@stripe/stripe-js"
import { useRouter } from "next/navigation"

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

const plans = [
  {
    id: "Starter",
    name: "Starter",
    price: "$5",
    period: "/mo",
    description: "Just getting started networking",
    icon: Zap,
    features: ["100 emails generated", "5 lead generation runs", "All template types", "Email support"],
    emailLimit: 100,
    leadRunLimit: 5,
    popular: false,
  },
  {
    id: "Pro",
    name: "Pro",
    price: "$9.50",
    period: "/mo",
    description: "For serious networkers",
    icon: Star,
    features: ["150 emails generated", "10 lead generation runs", "All template types", "Priority email support"],
    emailLimit: 150,
    leadRunLimit: 10,
    popular: true,
  },
  {
    id: "Dialed",
    name: "Dialed",
    price: "$19.99",
    period: "/mo",
    description: "For people who need an internship NOW",
    icon: Rocket,
    features: ["300 emails generated", "20 lead generation runs", "All template types", "Priority email support"],
    emailLimit: 300,
    leadRunLimit: 20,
    popular: false,
  },
]

export default function PricingPage() {
  const [loading, setLoading] = useState<string | null>(null)
  const router = useRouter()

  const handleSubscribe = async (planId: string) => {
    try {
      setLoading(planId)

      // Get user ID from localStorage (or generate one if not exists)
      let userId = localStorage.getItem("userId")
      if (!userId) {
        userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        localStorage.setItem("userId", userId)
      }

      const response = await fetch("/api/stripe/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, userId }),
      })

      const { url, error } = await response.json()

      if (error) {
        console.error("Checkout error:", error)
        alert("Failed to create checkout session. Please try again.")
        return
      }

      // Redirect to Stripe Checkout
      if (url) {
        window.location.href = url
      }
    } catch (error) {
      console.error("Subscribe error:", error)
      alert("Something went wrong. Please try again.")
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-cyan-50">
      <div className="container mx-auto px-4 py-16">
        <div className="mb-8">
          <Button
            onClick={() => router.push("/")}
            variant="ghost"
            className="text-gray-600 hover:text-purple-600 hover:bg-purple-50"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
        </div>

        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-cyan-600 bg-clip-text text-transparent">
            Choose Your Plan
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Select the perfect plan for your networking needs. All plans include access to all features.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan) => {
            const Icon = plan.icon
            return (
              <Card
                key={plan.id}
                className={`relative ${
                  plan.popular
                    ? "border-purple-500 border-2 shadow-xl scale-105"
                    : "border-gray-200 hover:border-purple-300"
                } transition-all duration-300`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-600 to-cyan-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                    Most Popular
                  </div>
                )}

                <CardHeader className="text-center pb-8">
                  <div className="mx-auto mb-4 w-16 h-16 bg-gradient-to-br from-purple-100 to-cyan-100 rounded-full flex items-center justify-center">
                    <Icon className="w-8 h-8 text-purple-600" />
                  </div>
                  <CardTitle className="text-2xl mb-2">{plan.name}</CardTitle>
                  <CardDescription className="text-gray-600">{plan.description}</CardDescription>
                  <div className="mt-4">
                    <span className="text-5xl font-bold text-gray-900">{plan.price}</span>
                    <span className="text-gray-600">{plan.period}</span>
                  </div>
                </CardHeader>

                <CardContent>
                  <ul className="space-y-3">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter>
                  <Button
                    onClick={() => handleSubscribe(plan.id)}
                    disabled={loading !== null}
                    className={`w-full ${
                      plan.popular
                        ? "bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
                        : "bg-gray-900 hover:bg-gray-800"
                    } text-white font-semibold py-6 text-lg`}
                  >
                    {loading === plan.id ? "Loading..." : "Get Started"}
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>

        {/* FAQ or Additional Info */}
        <div className="mt-16 text-center text-gray-600">
          
          <p>Questions? Contact us at getpersonallyai@gmail.com</p>
        </div>
      </div>
    </div>
  )
}
