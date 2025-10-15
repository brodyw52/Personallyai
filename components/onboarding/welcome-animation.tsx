"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ArrowRight, CheckCircle } from "lucide-react"

interface WelcomeAnimationProps {
  welcomeMessage: string
  userName: string
  profilePicUrl?: string
  onComplete: () => void
}

export function WelcomeAnimation({ welcomeMessage, userName, profilePicUrl, onComplete }: WelcomeAnimationProps) {
  const [animationStage, setAnimationStage] = useState<"initial" | "cardOpen" | "textReveal" | "complete">("initial")
  const [visibleLines, setVisibleLines] = useState<number>(0)

  // Split message into lines for line-by-line reveal
  const messageLines = welcomeMessage.split("\n").filter((line) => line.trim())

  useEffect(() => {
    const timer1 = setTimeout(() => setAnimationStage("cardOpen"), 800)
    const timer2 = setTimeout(() => setAnimationStage("textReveal"), 2000)
    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
    }
  }, [])

  useEffect(() => {
    if (animationStage === "textReveal" && visibleLines < messageLines.length) {
      const timer = setTimeout(() => setVisibleLines((prev) => prev + 1), 400)
      return () => clearTimeout(timer)
    } else if (animationStage === "textReveal" && visibleLines >= messageLines.length) {
      const timer = setTimeout(() => setAnimationStage("complete"), 1200)
      return () => clearTimeout(timer)
    }
  }, [animationStage, visibleLines, messageLines.length])

  return (
    <div className="welcome-container">
      {/* Animated Background with Floating Particles */}
      <div className="background-layer">
        <div className="gradient-bg"></div>

        {Array.from({ length: 25 }, (_, i) => (
          <div
            key={i}
            className="floating-particle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 4}s`,
              animationDuration: `${6 + Math.random() * 4}s`,
            }}
          />
        ))}

        {Array.from({ length: 8 }, (_, i) => (
          <div
            key={i}
            className="light-glint"
            style={{
              left: `${20 + Math.random() * 60}%`,
              top: `${20 + Math.random() * 60}%`,
              animationDelay: `${Math.random() * 6}s`,
            }}
          />
        ))}
      </div>

      <div className="scrollable-content">
        <div className="content-container">
          {profilePicUrl && (
            <div className={`profile-section ${animationStage !== "initial" ? "visible" : ""}`}>
              <div className="profile-wrapper">
                <div className="profile-image-container">
                  <img
                    src={profilePicUrl || "/placeholder.svg"}
                    alt={`${userName}'s profile`}
                    className="profile-image"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.style.display = "none"
                      const fallback = target.nextElementSibling as HTMLDivElement
                      if (fallback) fallback.style.display = "flex"
                    }}
                  />
                  <div className="profile-fallback">{userName.charAt(0).toUpperCase()}</div>
                </div>
                <div className="profile-glow"></div>
              </div>
            </div>
          )}

          <div className={`title-section ${animationStage !== "initial" ? "visible" : ""}`}>
            <h1 className="main-title">Welcome to Personally!</h1>
            <h2 className="user-greeting">Hi {userName} 👋 </h2>
          </div>

          <div
            className={`glass-letter ${animationStage === "cardOpen" || animationStage === "textReveal" || animationStage === "complete" ? "opened" : ""}`}
          >
            <div className="glass-content">
              <div className="message-text">
                {messageLines.map((line, index) => (
                  <div
                    key={index}
                    className={`message-line ${index < visibleLines ? "visible" : ""}`}
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-highlight"></div>
            <div className="glass-reflection"></div>
          </div>

          <div className={`bottom-section ${animationStage === "complete" ? "visible" : ""}`}>
            <div className="success-indicator">
              <div className="success-icon">
                <CheckCircle className="check-icon" />
              </div>
              <p className="success-text">Profile Setup Complete!</p>
            </div>

            <Button onClick={onComplete} className="start-button">
              Start Building Your Network
              <ArrowRight className="button-arrow" />
            </Button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .welcome-container {
          height: 100vh;
          width: 100%;
          position: relative;
          overflow: hidden;
        }
        .background-layer {
          position: absolute;
          inset: 0;
          z-index: 0;
        }
        .gradient-bg {
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #f5576c 75%, #4facfe 100%);
          background-size: 400% 400%;
          animation: gradientShift 15s ease infinite;
        }
        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          25% { background-position: 100% 50%; }
          50% { background-position: 100% 100%; }
          75% { background-position: 0% 100%; }
        }
        .floating-particle {
          position: absolute;
          width: 4px;
          height: 4px;
          background: rgba(255, 255, 255, 0.6);
          border-radius: 50%;
          animation: floatParticle ease-in-out infinite;
          filter: blur(0.5px);
        }
        @keyframes floatParticle {
          0%, 100% { transform: translateY(0px) translateX(0px) scale(1); opacity: 0.6; }
          25% { transform: translateY(-20px) translateX(10px) scale(1.2); opacity: 1; }
          50% { transform: translateY(-10px) translateX(-10px) scale(0.8); opacity: 0.8; }
          75% { transform: translateY(-30px) translateX(5px) scale(1.1); opacity: 0.9; }
        }
        .light-glint {
          position: absolute;
          width: 2px;
          height: 2px;
          background: rgba(255, 255, 255, 0.9);
          border-radius: 50%;
          animation: glintPulse 3s ease-in-out infinite;
          filter: blur(1px);
        }
        @keyframes glintPulse {
          0%, 100% { opacity: 0; transform: scale(1); }
          50% { opacity: 1; transform: scale(2); }
        }
        .scrollable-content {
          position: relative;
          z-index: 1;
          height: 100vh;
          overflow-y: auto;
          overflow-x: hidden;
          scroll-behavior: smooth;
          padding: 2vh 2rem 4vh 2rem;
        }
        .content-container {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2rem;
          min-height: calc(100vh - 8vh);
          padding-top: 4vh;
        }
        .profile-section {
          opacity: 0;
          transform: translateY(20px) scale(0.9);
          transition: all 1s cubic-bezier(0.34, 1.56, 0.64, 1);
          flex-shrink: 0;
        }
        .profile-section.visible {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
        .profile-wrapper { position: relative; display: inline-block; }
        .profile-image-container {
          width: 100px;
          height: 100px;
          border-radius: 50%;
          overflow: hidden;
          position: relative;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          border: 2px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        }
        .profile-image { width: 100%; height: 100%; object-fit: cover; }
        .profile-fallback {
          position: absolute; inset: 0; display: none; align-items: center; justify-content: center;
          background: linear-gradient(135deg, #667eea, #764ba2); color: white; font-size: 2rem; font-weight: bold;
        }
        .profile-glow {
          position: absolute; inset: -4px; border-radius: 50%;
          background: linear-gradient(45deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.1));
          animation: profileGlow 3s ease-in-out infinite; z-index: -1;
        }
        @keyframes profileGlow { 0%, 100% { opacity: 0.5; transform: scale(1);} 50% { opacity: 0.8; transform: scale(1.05);} }
        .title-section { text-align: center; opacity: 0; transform: translateY(20px); transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94); transition-delay: 0.3s; flex-shrink: 0; }
        .title-section.visible { opacity: 1; transform: translateY(0); }
        .main-title {
          font-size: clamp(2.5rem, 5vw, 3.2rem); font-weight: 700;
          background: linear-gradient(135deg, #667eea, #764ba2, #f093fb); background-clip: text; -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          margin-bottom: 0.25rem; letter-spacing: -0.02em; line-height: 1.1;
        }
        .user-greeting { font-size: clamp(1.5rem, 3vw, 1.8rem); color: rgba(255, 255, 255, 0.9); font-weight: 600; text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1); white-space: nowrap; }
        .glass-letter {
          position: relative; width: 70%; max-width: 900px; min-width: 320px; background: rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(20px); border-radius: 20px; border: 1px solid rgba(255, 255, 255, 0.12);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.2);
          transform: perspective(1000px) rotateX(15deg) scale(0.8); opacity: 0; transition: all 1.2s cubic-bezier(0.34, 1.56, 0.64, 1);
          overflow: visible; flex: 1; display: flex; align-items: flex-start;
        }
        .glass-letter.opened { transform: perspective(1000px) rotateX(0deg) scale(1); opacity: 1; }
        .glass-content { padding: 2rem 2.5rem; width: 100%; position: relative; z-index: 2; }
        .message-text { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; font-size: clamp(1.1rem, 2vw, 1.25rem); line-height: 1.6; color: rgba(255, 255, 255, 0.95); font-weight: 400; letter-spacing: 0.01em; }
        .message-line { opacity: 0; transform: translateY(15px); transition: all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94); margin-bottom: 0.75rem; }
        .message-line:last-child { margin-bottom: 0; }
        .message-line.visible { opacity: 1; transform: translateY(0); }
        .glass-highlight { position: absolute; top: 0; left: 0; right: 0; height: 1px; background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent); }
        .glass-reflection { position: absolute; top: 0; left: 0; width: 100%; height: 50%; background: linear-gradient(180deg, rgba(255, 255, 255, 0.1) 0%, transparent 100%); border-radius: 20px 20px 0 0; pointer-events: none; }
        .bottom-section { opacity: 0; transform: translateY(20px); transition: all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1); display: flex; flex-direction: column; align-items: center; gap: 1rem; width: 100%; margin-top: 2rem; flex-shrink: 0; padding-bottom: 2rem; }
        .bottom-section.visible { opacity: 1; transform: translateY(0); }
        .success-indicator { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; }
        .success-icon { display: inline-flex; align-items: center; justify-content: center; width: 50px; height: 50px; background: rgba(34, 197, 94, 0.15); backdrop-filter: blur(10px); border-radius: 50%; border: 1px solid rgba(34, 197, 94, 0.3); }
        .check-icon { width: 24px; height: 24px; color: #22c55e; }
        .success-text { color: rgba(255, 255, 255, 0.9); font-size: 1rem; font-weight: 600; margin: 0; }
        .start-button {
          background: linear-gradient(135deg, #667eea, #764ba2); border: none; color: white; padding: 1rem 2.5rem;
          font-size: 1.1rem; font-weight: 600; border-radius: 50px; box-shadow: 0 8px 24px rgba(102, 126, 234, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2);
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); backdrop-filter: blur(10px); display: flex; align-items: center; gap: 0.5rem; cursor: pointer;
        }
        .start-button:hover { transform: translateY(-2px) scale(1.02); box-shadow: 0 12px 32px rgba(102, 126, 234, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.3); background: linear-gradient(135deg, #7c8ef0, #8b5fbf); }
        .button-arrow { width: 18px; height: 18px; transition: transform 0.3s ease; }
        .start-button:hover .button-arrow { transform: translateX(4px); }
        .scrollable-content::-webkit-scrollbar { width: 8px; }
        .scrollable-content::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.1); border-radius: 4px; }
        .scrollable-content::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.3); border-radius: 4px; }
        .scrollable-content::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.5); }
        @media (max-height: 900px) {
          .content-container { gap: 1.5rem; padding-top: 3vh; }
          .glass-content { padding: 1.75rem 2.25rem; }
          .message-text { line-height: 1.55; }
        }
        @media (max-height: 720px) {
          .content-container { gap: 1rem; padding-top: 2vh; }
          .profile-image-container { width: 80px; height: 80px; }
          .glass-content { padding: 1.5rem 2rem; }
          .message-text { line-height: 1.5; }
          .main-title { font-size: clamp(2rem, 4vw, 2.5rem); }
          .user-greeting { font-size: clamp(1.25rem, 2.5vw, 1.5rem); }
        }
        @media (max-width: 1024px) { .glass-letter { width: 80%; } }
        @media (max-width: 768px) {
          .scrollable-content { padding: 1vh 1rem 3vh 1rem; }
          .content-container { padding-top: 3vh; }
          .glass-letter { width: 90%; min-width: 280px; }
          .glass-content { padding: 1.5rem 1.75rem; }
        }
        @media (max-width: 480px) {
          .content-container { gap: 1rem; }
          .glass-letter { width: 95%; }
          .glass-content { padding: 1.25rem 1.5rem; }
          .message-text { font-size: 1rem; line-height: 1.5; }
          .start-button { padding: 0.9rem 2rem; font-size: 1rem; }
        }
        @media (width: 1440px) and (height: 900px) {
          .content-container { padding-top: 4vh; }
          .glass-letter { width: 65%; }
        }
        @media (width: 1280px) and (height: 720px) {
          .content-container { padding-top: 2vh; gap: 1.25rem; }
          .glass-letter { width: 75%; }
        }
      `}</style>
    </div>
  )
}
