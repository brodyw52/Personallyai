"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"

interface EmailDraftDemoProps {
  onComplete?: () => void
}

export function EmailDraftDemo({ onComplete }: EmailDraftDemoProps) {
  const [currentLine, setCurrentLine] = useState(0)
  const [currentChar, setCurrentChar] = useState(0)
  const [isComplete, setIsComplete] = useState(false)

  const emailContent = [
    "Fellow Emory student (and red sox fan) interested in Goldman Sachs",
    "",
    "Jane.doe@goldmansachs.com",
    "",
    "Fellow Emory student (and red sox fan) interested in Goldman Sachs",
    "",
    "",
    "",
    "Hi Jane,",
    "",
    "I'm John, a recent Emory grad in Quantitative Sciences and Business. I noticed we both have ties to Atlanta (and fellow Red Sox fans!), and I really admire your path from analyst to associate at Goldman Sachs. I also loved your post on the environment and it really resonated with me.",
    "",
    "I'm hoping to break into investment banking and would love to hear more about your experience at Goldman, especially the culture and the skills that helped you grow there. Would you be open to a quick 15-minute call sometime this week or next?",
    "",
    "Thanks so much for your time. I'd truly value your advice.",
    "",
    "Best,",
    "John Doe",
  ]

  const typingSpeed = 30 // milliseconds per character
  const lineDelay = 200 // delay between lines

  useEffect(() => {
    if (isComplete) return

    const timer = setTimeout(
      () => {
        const currentLineText = emailContent[currentLine] || ""

        if (currentChar < currentLineText.length) {
          setCurrentChar(currentChar + 1)
        } else {
          // Move to next line
          if (currentLine < emailContent.length - 1) {
            setCurrentLine(currentLine + 1)
            setCurrentChar(0)
          } else {
            setIsComplete(true)
            onComplete?.()
          }
        }
      },
      currentChar === 0 && currentLine > 0 ? lineDelay : typingSpeed,
    )

    return () => clearTimeout(timer)
  }, [currentLine, currentChar, isComplete, onComplete])

  const renderLine = (lineIndex: number, text: string) => {
    if (lineIndex > currentLine) return ""
    if (lineIndex < currentLine) return text
    return text.slice(0, currentChar)
  }

  const getLineStyle = (lineIndex: number) => {
    // Subject line styling
    if (lineIndex === 0) {
      return "font-semibold text-gray-900 text-base"
    }
    // Email address styling
    if (lineIndex === 2) {
      return "text-gray-600 text-sm"
    }
    // Second subject line (in body)
    if (lineIndex === 4) {
      return "font-semibold text-gray-900 text-base"
    }
    // Greeting
    if (lineIndex === 8) {
      return "text-gray-900"
    }
    // Body paragraphs
    if (lineIndex === 10 || lineIndex === 12) {
      return "text-gray-900 leading-relaxed"
    }
    // Closing
    if (lineIndex === 14) {
      return "text-gray-900"
    }
    // Signature
    if (lineIndex === 16 || lineIndex === 17) {
      return "text-gray-900"
    }
    return "text-gray-900"
  }

  return (
    <Card className="w-full max-w-4xl mx-auto bg-white shadow-lg">
      <div className="p-8">
        <div className="space-y-4 font-sans">
          {emailContent.map((line, index) => (
            <div
              key={index}
              className={`${getLineStyle(index)} ${
                index <= currentLine ? "opacity-100" : "opacity-0"
              } transition-opacity duration-200`}
              style={{
                minHeight: line === "" ? "1.2em" : "auto",
                whiteSpace: "pre-wrap",
              }}
            >
              {renderLine(index, line)}
              {index === currentLine && currentChar < line.length && (
                <span className="animate-pulse bg-gray-900 text-gray-900 ml-0.5">|</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
