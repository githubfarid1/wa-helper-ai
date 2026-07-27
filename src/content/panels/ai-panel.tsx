import React, { useState } from "react"
import { type ChatInfo } from "~/services/whatsapp"
import { type Conversation, type ConversationMessage, type Summary } from "~/types"
import { useSettingsStore } from "~/storage"
import { getAIService } from "~/services/ai"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { Button } from "~/components/ui/button"
import { Badge } from "~/components/ui/badge"
import { Sparkles, Send, FileText, Loader2, AlertCircle } from "lucide-react"
import { cn } from "~/utils"

interface AIPanelProps {
  chat: ChatInfo
  onInsert: (text: string) => void
}

export function AIPanel({ chat, onInsert }: AIPanelProps) {
  const { aiSettings } = useSettingsStore()
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSummarizing, setIsSummarizing] = useState(false)
  const [generatedReply, setGeneratedReply] = useState<string | null>(null)
  const [summary, setSummary] = useState<Summary | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleGenerateReply = async () => {
    setIsGenerating(true)
    setError(null)
    setGeneratedReply(null)

    try {
      const aiService = getAIService(aiSettings)

      // Create mock conversation (in production, get from WhatsApp observer)
      const conversation: Conversation = {
        contactName: chat.contactName,
        contactPhone: chat.contactPhone,
        messages: [], // Would be populated from observer
      }

      const request = {
        messages: conversation.messages.map((m) => ({
          role: m.sender === "me" ? ("user" as const) : ("assistant" as const),
          content: m.content,
        })),
      }

      const response = await aiService.generateReply(request)
      setGeneratedReply(response.content)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate reply")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleGenerateSummary = async () => {
    setIsSummarizing(true)
    setError(null)
    setSummary(null)

    try {
      const aiService = getAIService(aiSettings)

      const conversation: Conversation = {
        contactName: chat.contactName,
        contactPhone: chat.contactPhone,
        messages: [], // Would be populated from observer
      }

      const result = await aiService.generateSummary(conversation)
      setSummary(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate summary")
    } finally {
      setIsSummarizing(false)
    }
  }

  const sentimentColors = {
    positive: "bg-green-100 text-green-800",
    neutral: "bg-gray-100 text-gray-800",
    negative: "bg-red-100 text-red-800",
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-primary" />
        <h3 className="text-sm font-semibold">AI Assistant</h3>
      </div>

      {/* Current Chat Info */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <span className="text-sm font-semibold text-primary">
                {chat.contactName.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="font-medium text-sm">{chat.contactName}</p>
              <p className="text-xs text-muted-foreground">
                {chat.contactPhone || "No phone number"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="grid grid-cols-2 gap-2">
        <Button
          onClick={handleGenerateReply}
          disabled={isGenerating}
          className="h-auto py-3"
        >
          <div className="flex flex-col items-center gap-1">
            {isGenerating ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
            <span className="text-xs">Generate Reply</span>
          </div>
        </Button>

        <Button
          variant="outline"
          onClick={handleGenerateSummary}
          disabled={isSummarizing}
          className="h-auto py-3"
        >
          <div className="flex flex-col items-center gap-1">
            {isSummarizing ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <FileText className="h-5 w-5" />
            )}
            <span className="text-xs">AI Summary</span>
          </div>
        </Button>
      </div>

      {/* Error */}
      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-4 w-4" />
              <p className="text-xs">{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Generated Reply */}
      {generatedReply && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Generated Reply</CardTitle>
              <Badge variant="secondary" className="text-xs">
                {aiSettings.activeProvider}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-sm p-3 bg-muted rounded-lg">
              {generatedReply}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => setGeneratedReply(null)}
              >
                Discard
              </Button>
              <Button
                size="sm"
                className="flex-1"
                onClick={() => {
                  onInsert(generatedReply)
                  setGeneratedReply(null)
                }}
              >
                <Send className="h-4 w-4 mr-1" />
                Insert
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary */}
      {summary && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Conversation Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <div>
                <p className="text-xs text-muted-foreground">Customer Wants</p>
                <p className="text-sm">{summary.customerWants}</p>
              </div>
              {summary.purchaseHistory && (
                <div>
                  <p className="text-xs text-muted-foreground">
                    Purchase History
                  </p>
                  <p className="text-sm">{summary.purchaseHistory}</p>
                </div>
              )}
              {summary.pendingIssue && (
                <div>
                  <p className="text-xs text-muted-foreground">
                    Pending Issue
                  </p>
                  <p className="text-sm">{summary.pendingIssue}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-muted-foreground">Sentiment</p>
                <Badge
                  className={cn(
                    "text-xs",
                    sentimentColors[summary.sentiment]
                  )}
                >
                  {summary.sentiment}
                </Badge>
              </div>
              {summary.lastDiscussedProduct && (
                <div>
                  <p className="text-xs text-muted-foreground">
                    Last Discussed Product
                  </p>
                  <p className="text-sm">{summary.lastDiscussedProduct}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Provider Info */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Active Provider</span>
            <Badge variant="outline">{aiSettings.activeProvider}</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
