"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { User, Edit3, CheckCircle, Loader2 } from "lucide-react"
import { ProfileModal } from "@/components/modals/profile-modal"
import type { User as UserType } from "@/app/page"

interface ProfileCardProps {
  user: UserType
  setUser: (user: UserType) => void
}

export function ProfileCard({ user, setUser }: ProfileCardProps) {
  const [showModal, setShowModal] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)

  const handleUpdateProfile = async (updatedUser: UserType) => {
    setIsGenerating(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setUser(updatedUser)
    setIsGenerating(false)
    setShowModal(false)
  }

  return (
    <>
      <Card className="bg-white/10 backdrop-blur-sm border-white/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white inter-semibold text-xl flex items-center gap-2">
              <User className="h-6 w-6" />
              Your Profile
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-green-500/20 text-green-300 border-green-500/30">
                <CheckCircle className="h-3 w-3 mr-1" />
                Active
              </Badge>
              <Button
                onClick={() => setShowModal(true)}
                variant="ghost"
                size="sm"
                className="text-white/80 hover:text-white hover:bg-white/10"
                disabled={isGenerating}
              >
                {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Edit3 className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-white/60 inter-regular text-sm">Name</p>
                <p className="text-white inter-medium">{user.name}</p>
              </div>
              <div>
                <p className="text-white/60 inter-regular text-sm">School</p>
                <p className="text-white inter-medium">{user.school}</p>
              </div>
            </div>

            <div>
              <p className="text-white/60 inter-regular text-sm">Professional Summary</p>
              <p className="text-white/80 inter-regular text-sm leading-relaxed">
                {user.summary || "No summary generated yet"}
              </p>
            </div>

            <Button
              onClick={() => setShowModal(true)}
              className="w-full animated-bg text-white border-0 hover:opacity-90 transition-opacity"
              disabled={isGenerating}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Regenerating Summary...
                </>
              ) : (
                "Update Profile & Regenerate Summary"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      <ProfileModal isOpen={showModal} onClose={() => setShowModal(false)} user={user} onSave={handleUpdateProfile} />
    </>
  )
}
