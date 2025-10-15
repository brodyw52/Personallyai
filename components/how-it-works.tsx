"use client"

import { useState, useEffect, useRef } from "react"
import { Search, UserPlus, MessageSquare, Mail, ArrowRight, Sparkles } from "lucide-react"

interface HowItWorksProps {
  onReplayEmail?: () => void
}

export function HowItWorks({ onReplayEmail }: HowItWorksProps) {
  const [visibleCards, setVisibleCards] = useState<number[]>([])
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Stagger card animations
            ;[0, 1, 2, 3].forEach((index) => {
              setTimeout(() => {
                setVisibleCards((prev) => [...prev, index])
              }, index * 150)
            })
          }
        })
      },
      { threshold: 0.2 },
    )

    if (sectionRef.current) {
      observer.observe(sectionRef.current)
    }

    return () => observer.disconnect()
  }, [])

  const steps = [
    {
      number: 1,
      title: "Generate Leads",
      body: "Add your desired company and role to find a list of leads to start your search.",
      icon: Search,
      color: "from-blue-500 to-cyan-500",
      bgColor: "from-blue-50 to-cyan-50",
    },
    {
      number: 2,
      title: "Enrich Leads",
      body: "Get detailed information on each lead via an in-depth LinkedIn and web scrape.",
      icon: UserPlus,
      color: "from-purple-500 to-pink-500",
      bgColor: "from-purple-50 to-pink-50",
    },
    {
      number: 3,
      title: "Message Gen",
      body: "Using data about the lead and about you, the agent creates a highly personalized outreach message.",
      icon: MessageSquare,
      color: "from-green-500 to-emerald-500",
      bgColor: "from-green-50 to-emerald-50",
    },
    {
      number: 4,
      title: "Enrich Email",
      body: "The agent finds the lead's email with high accuracy.",
      icon: Mail,
      color: "from-orange-500 to-red-500",
      bgColor: "from-orange-50 to-red-50",
    },
  ]

  return (
    
  )
}
