"use client"

import { useState, useEffect, useRef } from "react"

interface GmailComposeDemoProps {
  onComplete?: () => void
}

export function GmailComposeDemo({ onComplete }: GmailComposeDemoProps) {
  const [typedText, setTypedText] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [showCaret, setShowCaret] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const emailBody = `Hi jane,

I'm John, a recent Emory grad in Quantitative Sciences and Business. I noticed we both have ties to Atlanta (and fellow Red Sox fans!), and I really admire your path from analyst to associate at Goldman Sachs. I also loved your post on the environment, it really resonated with me!

I'm hoping to break into investment banking and would love to hear more about your experience at Goldman, especially the culture and the skills that helped you grow there. Would you be open to a quick 15-minute call sometime this week or next?

Thanks so much for your time. I'd truly value your advice.

Best,
John Doe`

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isTyping && typedText === "") {
          setTimeout(() => {
            setIsTyping(true)
            setShowCaret(true)
            typeText()
          }, 400)
        }
      },
      { threshold: 0.5 },
    )

    if (containerRef.current) {
      observer.observe(containerRef.current)
    }

    return () => observer.disconnect()
  }, [isTyping, typedText])

  const typeText = () => {
    let currentIndex = 0
    const interval = setInterval(() => {
      if (currentIndex < emailBody.length) {
        setTypedText(emailBody.slice(0, currentIndex + 1))
        currentIndex++
      } else {
        clearInterval(interval)
        setIsTyping(false)
        setShowCaret(false)
        onComplete?.()
      }
    }, 28)
  }

  // Caret blinking effect
  useEffect(() => {
    if (!showCaret) return

    const caretInterval = setInterval(() => {
      setShowCaret((prev) => !prev)
    }, 530)

    return () => clearInterval(caretInterval)
  }, [showCaret, isTyping])

  return (
    <div ref={containerRef} className="flex flex-col w-full">
      <div className="max-w-[920px] w-full mx-auto px-4 md:px-0">
        <div
          className="bg-white rounded-lg shadow-lg border border-gray-200 text-left"
          style={{ fontFamily: 'Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}
        >
          <div className="px-6 py-4 text-left border-b border-gray-100">
            <div className="text-left">
              <span className="text-[14px] text-[#5f6368] font-normal">Subject: </span>
              <span className="text-[16px] text-[#202124] font-normal">
                Fellow Emory student (and red sox fan) interested in Goldman Sachs
              </span>
            </div>
          </div>

          <div className="px-6 py-4 flex items-center text-left border-b border-gray-100">
            <div className="text-[14px] text-[#5f6368] mr-4 text-left">To:</div>
            <div className="flex-1 text-left">
              <div className="inline-flex items-center bg-[#e8f0fe] text-[#1a73e8] px-3 py-1 rounded-full text-[14px] border border-[#dadce0] text-left">
                jane.doe@goldmansachs.com
              </div>
            </div>
          </div>

          <div className="px-6 py-5 text-left">
            <div
              className="text-[14px] text-[#202124] whitespace-pre-wrap text-left"
              style={{
                lineHeight: "1.6",
                whiteSpace: "pre-wrap",
                textAlign: "left !important" as any,
              }}
            >
              {typedText}
              {showCaret && isTyping && <span className="inline-block w-0.5 h-4 bg-[#1a73e8] ml-0.5 animate-pulse" />}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
