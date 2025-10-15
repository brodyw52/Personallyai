"use client"

import { useRouter } from "next/navigation"
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow"

export default function OnboardingPage() {
  const router = useRouter()

  const handleOnboardingComplete = (user: any) => {
    localStorage.setItem("userData", JSON.stringify(user))
    router.push("/")
  }

  return <OnboardingFlow onComplete={handleOnboardingComplete} />
}
