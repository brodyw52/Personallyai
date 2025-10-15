"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { MessageSquare, Send, Edit3, Check, X, Copy, ExternalLink } from 'lucide-react'
import type { FinalMessage } from "@/app/page"

interface ReviewMessagesProps {
  messages: FinalMessage[]
  setMessages: (messages: FinalMessage[]) => void
  onSendMessages: () => void
}

export function ReviewMessages({ messages, setMessages, onSendMessages }: ReviewMessagesProps) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [editedMessage, setEditedMessage] = useState("")

  const startEditing = (index: number) => {
    setEditingIndex(index)
    setEditedMessage(messages[index].message)
  }

  const saveEdit = () => {
    if (editingIndex !== null) {
      const updatedMessages = [...messages]
      updatedMessages[editingIndex].message = editedMessage
      setMessages(updatedMessages)
      setEditingIndex(null)
      setEditedMessage("")
    }
  }

  const cancelEdit = () => {
    setEditingIndex(null)
    setEditedMessage("")
  }

  const copyMessage = (message: string) => {
    navigator.clipboard.writeText(message)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white inter-bold">Review Messages</h2>
          <p className="text-white/70 inter-regular">Review and edit your personalized messages before sending</p>
        </div>
        <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
          {messages.length} Messages Ready
        </Badge>
      </div>

      {messages.length === 0 ? (
        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardContent className="p-8 text-center">
            <MessageSquare className="h-12 w-12 text-white/40 mx-auto mb-4" />
            <h3 className="text-white inter-semibold text-lg mb-2">No Messages Generated Yet</h3>
            <p className="text-white/60 inter-regular">
              Complete the previous steps to generate personalized messages for your leads.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {messages.map((message, index) => (
            <Card key={`${message.linkedin_url}-${index}`} className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-white inter-semibold text-lg">{message.name}</CardTitle>
                    <p className="text-white/70 inter-regular text-sm">{message.role}</p>
                    {message.email && (
                      <p className="text-white/60 inter-regular text-xs mt-1">{message.email}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={message.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <Button
                      onClick={() => copyMessage(message.message)}
                      variant="ghost"
                      size="sm"
                      className="text-white/80 hover:text-white hover:bg-white/10"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    {editingIndex === index ? (
                      <div className="flex gap-1">
                        <Button
                          onClick={saveEdit}
                          size="sm"
                          className="bg-green-600 hover:bg-green-700 text-white"
                        >
                          <Check className="h-3 w-3" />
                        </Button>
                        <Button
                          onClick={cancelEdit}
                          size="sm"
                          variant="outline"
                          className="text-white border-white/30 hover:bg-white/10 bg-transparent"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        onClick={() => startEditing(index)}
                        size="sm"
                        variant="outline"
                        className="text-white border-white/30 hover:bg-white/10 bg-transparent"
                      >
                        <Edit3 className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {editingIndex === index ? (
                  <Textarea
                    value={editedMessage}
                    onChange={(e) => setEditedMessage(e.target.value)}
                    className="bg-white/10 border-white/30 text-white placeholder:text-white/50 min-h-[120px]"
                    placeholder="Edit your message..."
                  />
                ) : (
                  <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                    <p className="text-white inter-regular whitespace-pre-wrap">{message.message}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          <div className="flex justify-center pt-4">
            <Button
              onClick={onSendMessages}
              className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white px-8 py-3"
            >
              <Send className="h-4 w-4 mr-2" />
              Send All Messages ({messages.length})
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
