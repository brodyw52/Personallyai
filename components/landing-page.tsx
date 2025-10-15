"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { ArrowRight, GraduationCap } from "lucide-react"
import { GmailComposeDemo } from "@/components/gmail-compose-demo"
import { UniversityTicker } from "@/components/university-ticker"
import { useState, useEffect } from "react"
import { useSession, signOut } from "next-auth/react"
import { useRouter } from "next/navigation"

interface LandingPageProps {
  onGetStarted: () => void
}

export function LandingPage({ onGetStarted }: LandingPageProps) {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [visibleSteps, setVisibleSteps] = useState<number[]>([])

  useEffect(() => {
    const timer = setTimeout(() => {
      const intervals = [0, 200, 400, 600, 800, 1000, 1200].map((delay, index) =>
        setTimeout(() => {
          setVisibleSteps((prev) => [...prev, index])
        }, delay),
      )

      return () => intervals.forEach(clearTimeout)
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  const handleAuthClick = () => {
    if (status === "authenticated") {
      signOut({ callbackUrl: "/" })
    } else {
      router.push("/auth/signin")
    }
  }

  const handlePricingClick = (e: React.MouseEvent) => {
    e.preventDefault()
    router.push("/pricing")
  }

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index)
  }

  const faqItems = [
    {
      question: "Won't people realize it's AI writing these?",
      answer:
        "No way. Each message includes details that no AI would know and is also based on your personal data, so it reads like a genuine note. Instead of copy-paste templates, you're sending warm, relevant outreach that gets replies. Furthermore, the agent is trained thoroughly to sound human.",
    },
    {
      question: "Are the leads and emails actually reliable?",
      answer:
        "Yes. Personally pulls leads directly from LinkedIn and trusted sources, then verifies emails with industry-grade accuracy. That means fewer bounces and more real conversations.",
    },
    {
      question: "I've never networked before — can I still use Personally?",
      answer:
        "Personally was designed for students starting from scratch. Add your target role and company, and the agent does the discovery, research, and drafting. Literally all you need to do is review and send.",
    },
    {
      question: "I'm kind of uncomfortable with AI writing all of my messages and speaking for me...",
      answer:
        "You approve every single message before it's sent, so everything stays professional, authentic, and aligned with your personal brand. Emails aren't spammy or robotic.",
    },
  ]

  const steps = [
    {
      icon: "🏢",
      title: "Pick Your Target Company",
      description: "Choose the company you want to work at and we'll help you connect with the right people.",
      gradient: "from-blue-500 to-cyan-500",
      bgGradient: "from-blue-100 via-cyan-50 to-blue-200",
      borderColor: "border-blue-200",
      textColor: "text-blue-600",
      delay: "delay-0",
    },
    {
      icon: "👥",
      title: "Find Your Contacts",
      description: "Choose who to reach out to, or let Personally automatically find the best contacts for you.",
      gradient: "from-purple-500 to-pink-500",
      bgGradient: "from-purple-100 via-pink-50 to-purple-200",
      borderColor: "border-purple-200",
      textColor: "text-purple-600",
      delay: "delay-200",
    },
    {
      icon: "🔍",
      title: "Research & Data Gathering",
      description: "We scrape LinkedIn and Google to gather key information on each contact automatically.",
      gradient: "from-green-500 to-emerald-500",
      bgGradient: "from-green-100 via-emerald-50 to-green-200",
      borderColor: "border-green-200",
      textColor: "text-green-600",
      delay: "delay-400",
    },
    {
      icon: "✨",
      title: "AI Personalization",
      description: "Personally writes highly personalized emails finding common ground and relevant talking points.",
      gradient: "from-orange-500 to-amber-500",
      bgGradient: "from-orange-100 via-amber-50 to-orange-200",
      borderColor: "border-orange-200",
      textColor: "text-orange-600",
      delay: "delay-600",
    },
    {
      icon: "📧",
      title: "Email & Draft Creation",
      description: "We find verified email addresses and automatically create Gmail drafts ready to send.",
      gradient: "from-red-500 to-rose-500",
      bgGradient: "from-red-100 via-rose-50 to-red-200",
      borderColor: "border-red-200",
      textColor: "text-red-600",
      delay: "delay-800",
    },
    {
      icon: "👀",
      title: "Review & Send",
      description: "You review the personalized message, make any edits, hit send, and move on to the next contact.",
      gradient: "from-indigo-500 to-violet-500",
      bgGradient: "from-indigo-100 via-violet-50 to-indigo-200",
      borderColor: "border-indigo-200",
      textColor: "text-indigo-600",
      delay: "delay-1000",
    },
    {
      icon: "🚀",
      title: "Scale & Land Your Role",
      description: "Repeat this process at scale until you land interviews and secure your dream role.",
      gradient: "from-teal-500 to-cyan-500",
      bgGradient: "from-teal-100 via-cyan-50 to-teal-200",
      borderColor: "border-teal-200",
      textColor: "text-teal-600",
      delay: "delay-1200",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-100 via-blue-100 to-purple-200 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-purple-400/10 via-pink-400/10 to-cyan-400/10 animate-pulse"></div>
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-4 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute -top-4 -right-4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(168, 85, 247, 0.4); }
          50% { box-shadow: 0 0 40px rgba(168, 85, 247, 0.8); }
        }
        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-blob { animation: blob 7s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
        .animate-float { animation: float 3s ease-in-out infinite; }
        .animate-pulse-glow { animation: pulse-glow 2s ease-in-out infinite; }
        .animate-slide-in-up { animation: slideInUp 0.6s ease-out forwards; }
      `}</style>

      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg relative z-10">
        <div className="container mx-auto px-6 py-4">
          <nav className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent tracking-tight">
                🎯 Personally
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-gray-600 hover:text-purple-600 transition-colors font-medium">
                Features
              </a>
              <a href="#about" className="text-gray-600 hover:text-purple-600 transition-colors font-medium">
                About
              </a>
              <a
                href="/pricing"
                onClick={handlePricingClick}
                className="text-gray-600 hover:text-purple-600 transition-colors font-medium cursor-pointer"
              >
                Pricing
              </a>
              <Button
                variant="ghost"
                className="text-gray-600 hover:text-purple-600 font-medium"
                onClick={handleAuthClick}
              >
                {status === "authenticated" ? "Log out" : "Log in"}
              </Button>
              <Button
                onClick={onGetStarted}
                className="bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-700 hover:from-purple-700 hover:via-purple-800 hover:to-indigo-800 text-gray-900 px-6 py-2 rounded-lg font-medium shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                Get your competitive edge
              </Button>
            </div>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-6 relative z-10">
        <div className="container mx-auto max-w-6xl text-center">
          <div className="space-y-8 mb-12">
            <div className="flex items-center justify-center mb-3">
              <div className="flex items-center gap-2 bg-[#f5f5f5] rounded-full px-3 py-1.5">
                <GraduationCap className="w-4 h-4 text-[#5f6368]" strokeWidth={1.5} />
                <span className="text-sm font-medium text-[#5f6368]" style={{ fontFamily: "Roboto, sans-serif" }}>
                  For students looking to break into competitive internships
                </span>
              </div>
            </div>

            <h1 className="text-5xl font-bold bg-gradient-to-r from-gray-900 via-purple-700 to-blue-700 bg-clip-text text-transparent leading-tight max-w-4xl px-0.5 mx-auto md:text-4xl my-0 py-0 leading-9 font-mono tracking-tight animate-gradient bg-300% bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600">
              Your competitive edge in the internship search.
              <br />
            </h1>

            <p className="text-gray-700 max-w-6xl leading-relaxed text-lg border-0 text-center mx-1 py-0 px-56">
              Want to connect with someone at your dream company? Personally finds them, researches their background,
              finds their email and writes a message for you.
              <br />
              <span className="bg-gradient-to-r from-purple-700 via-pink-600 to-blue-700 bg-clip-text text-transparent font-semibold">
                All you do is review, edit and send.
                <br />
              </span>
            </p>
          </div>

          <div className="mb-16">
            <Button
              onClick={onGetStarted}
              className="bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-700 hover:from-purple-700 hover:via-pink-700 hover:to-indigo-800 text-gray-900 px-12 py-4 text-lg font-semibold rounded-lg shadow-2xl hover:shadow-3xl transform transition-all duration-300 hover:scale-110 relative overflow-hidden"
            >
              <span className="relative z-10">Generate Your First 10 Messages Free </span>
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
            </Button>
            <p className="text-sm text-gray-600 mt-4 font-medium">100% free to start. No credit card required.</p>
          </div>

          <UniversityTicker />

          {/* Dashboard Mockup with Gmail Compose Demo */}
          <div className="relative max-w-5xl mx-auto mb-8">
            <div className="mb-6 relative z-10">
              <GmailComposeDemo onComplete={() => {}} />
            </div>
          </div>

          {/* How It Works Section - Grammarly Style */}
          <section id="features" className="py-20 bg-white relative">
            <div className="container mx-auto max-w-6xl px-6">
              <div className="text-center mb-16">
                <div className="inline-flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2 mb-6">
                  <GraduationCap className="w-4 h-4 text-gray-600" strokeWidth={1.5} />
                  <span className="text-sm font-medium text-gray-600">How it works</span>
                </div>
                <h2 className="text-4xl font-bold text-gray-900 mb-4">From dream company to dream role</h2>
                <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                  Four simple steps to land your competitive internship
                </p>
              </div>

              <div className="space-y-24">
                {/* Feature 1 - Text Left, GIF Right */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                  <div className="space-y-6">
                    <h3 className="text-3xl font-bold text-gray-900">Choose a Company</h3>
                    <p className="text-lg text-gray-600 leading-relaxed">
                      {
                        "Choose your dream company and add/track any leads you want. Personally can also generate leads for you, performing deep research to uncover high value leads based on role, alumni, location etc."
                      }
                    </p>
                  </div>
                  <div className="relative">
                    <div className="bg-white rounded-2xl shadow-2xl p-4 border border-gray-100">
                      <img
                        src="/images/design-mode/Screenshot%202025-10-14%20110252.png"
                        alt="Company selection process"
                        className="w-full h-auto rounded-xl"
                      />
                    </div>
                  </div>
                </div>

                {/* Feature 2 - GIF Left, Text Right */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                  <div className="relative order-2 lg:order-1">
                    <div className="bg-white rounded-2xl shadow-2xl p-4 border border-gray-100">
                      <img
                        src="/images/design-mode/Screenshot%202025-10-15%20111749.png"
                        alt="Data enrichment process"
                        className="w-full h-auto rounded-xl"
                      />
                    </div>
                  </div>
                  <div className="space-y-6 order-1 lg:order-2">
                    <h3 className="text-3xl font-bold text-gray-900">Generate Messages</h3>
                    <p className="text-lg text-gray-600 leading-relaxed">
                      Personally will take all of the people added to your outreach list, and perform in depth research
                      via Linkedin and google scrape. Then using the data it scrapes, it will create personalized
                      messages for each contact.
                    </p>
                  </div>
                </div>

                {/* Feature 3 - Text Left, GIF Right */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                  <div className="space-y-6">
                    <h3 className="text-3xl font-bold text-gray-900">Press Send</h3>
                    <p className="text-lg text-gray-600 leading-relaxed">
                      Personally automatically creates a draft for you to review and send in a matter of seconds. It
                      also finds the email of anyone you add.
                    </p>
                  </div>
                  <div className="relative">
                    <div className="bg-white rounded-2xl shadow-2xl p-4 border border-gray-100">
                      <img
                        src="/images/design-mode/Screenshot%202025-10-15%20112512.png"
                        alt="Message drafting in Gmail"
                        className="w-full h-auto rounded-xl"
                      />
                    </div>
                  </div>
                </div>

                {/* Feature 4 - GIF Left, Text Right */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                  <div className="relative order-2 lg:order-1">
                    <div className="bg-white rounded-2xl shadow-2xl p-4 border border-gray-100">
                      <img
                        src="/images/design-mode/Screenshot%202025-10-15%20112815.png"
                        alt="Multiple Gmail drafts ready"
                        className="w-full h-auto rounded-xl"
                      />
                    </div>
                  </div>
                  <div className="space-y-6 order-1 lg:order-2">
                    <h3 className="text-3xl font-bold text-gray-900">Scale & Land Your Role</h3>
                    <p className="text-lg text-gray-600 leading-relaxed">
                      Verified emails, Gmail drafts, and one-click send. Repeat at scale until you land your dream
                      internship.
                    </p>
                  </div>
                </div>
              </div>

              {/* CTA Button */}
              <div className="text-center mt-20">
                <Button
                  onClick={onGetStarted}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-600 text-gray-900 px-12 py-4 text-lg font-semibold rounded-lg shadow-2xl hover:shadow-3xl transform transition-all duration-300 hover:scale-105"
                >
                  Generate Your First 10 Messages Free
                </Button>
              </div>
            </div>
          </section>

          {/* FAQ Section - Updated to match Due Gooder layout with left title column and right FAQ items */}
          <div className="py-16 max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div className="lg:pr-8 my-32">
                <h2 className="text-4xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Everything you need to know about using Personally to scale your networking and land competitive
                  internships.
                </p>
              </div>

              <div className="space-y-4">
                {faqItems.map((item, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-lg p-6 hover:border-gray-300 transition-colors duration-200 bg-white"
                  >
                    <button
                      onClick={() => toggleFaq(index)}
                      className="w-full flex items-center justify-between text-left focus:outline-none group"
                      aria-expanded={openFaq === index}
                      aria-controls={`faq-answer-${index}`}
                    >
                      <span className="text-gray-900 font-semibold text-lg pr-4">{item.question}</span>
                      <div className="flex-shrink-0">
                        <span className="text-gray-600 text-2xl font-light">{openFaq === index ? "−" : "+"}</span>
                      </div>
                    </button>

                    <div
                      id={`faq-answer-${index}`}
                      className={`overflow-hidden transition-all duration-300 ${
                        openFaq === index ? "max-h-96 opacity-100 mt-4" : "max-h-0 opacity-0"
                      }`}
                    >
                      <div className="pt-2">
                        <p className="text-gray-600 leading-relaxed">{item.answer}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <section className="py-20 bg-gradient-to-br from-purple-700 via-pink-600 to-indigo-800 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 via-pink-400/20 to-cyan-400/20 animate-pulse"></div>

            <div className="container mx-auto px-6 text-center relative z-10">
              <h2 className="text-4xl font-bold text-white mb-6">Ready to break into your dream internship?</h2>
              <p className="text-xl text-purple-100 mb-8 max-w-2xl mx-auto font-medium">
                Join the students who are already using Personally to scale their networking.
              </p>
              <Button
                onClick={onGetStarted}
                className="bg-white text-purple-700 hover:bg-gray-50 px-12 py-4 text-lg font-semibold rounded-lg shadow-2xl hover:shadow-3xl transform transition-all duration-300 hover:scale-110 relative overflow-hidden"
              >
                <span className="flex items-center relative z-10">
                  Get Started Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-purple-100/20 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
              </Button>
            </div>
          </section>

          {/* Footer */}
          <footer className="py-8 bg-gray-900 relative z-10">
            <div className="container mx-auto px-6 text-center">
              <p className="text-gray-400 text-sm">
                &copy; {new Date().getFullYear()} Personally. All rights reserved.
              </p>
            </div>
          </footer>
        </div>
      </section>
    </div>
  )
}
