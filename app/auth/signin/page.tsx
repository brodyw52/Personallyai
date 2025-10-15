"use client"

import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Chrome, ArrowLeft } from "lucide-react"

export default function SignIn() {
  const router = useRouter()

  const handleGoogleSignIn = () => {
    signIn("google", { callbackUrl: "/onboarding" })
  }

  const handleSkipSignIn = () => {
    router.push("/onboarding")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-100 via-blue-100 to-purple-200 flex items-center justify-center p-6">
      <div className="absolute top-6 left-6">
        <Button
          onClick={() => router.push("/")}
          variant="ghost"
          className="text-gray-600 hover:text-purple-600 hover:bg-white/50"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Button>
      </div>

      <Card className="w-full max-w-md p-8 bg-white/95 backdrop-blur-sm shadow-2xl">
        <div className="text-center mb-8">
          <div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
            🎯 Personally
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome back</h1>
          <p className="text-gray-600">Sign in to continue to your dashboard</p>
        </div>

        <div className="space-y-4">
          <Button
            onClick={handleGoogleSignIn}
            className="w-full bg-white hover:bg-gray-50 text-gray-900 border-2 border-gray-200 py-6 text-base font-semibold shadow-md hover:shadow-lg transition-all duration-300"
          >
            <Chrome className="mr-3 h-5 w-5" />
            Continue with Google
          </Button>

          <Button
            onClick={handleSkipSignIn}
            variant="outline"
            className="w-full border-2 border-dashed border-gray-300 text-gray-600 hover:bg-gray-50 py-4 bg-transparent"
          >
            Skip Sign In (Preview Only)
          </Button>

          <p className="text-xs text-center text-gray-500 mt-6">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </Card>
    </div>
  )
}
