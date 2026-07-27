import {
  type AIProvider,
  type AIProviderConfig,
  type AIRequest,
  type AIResponse,
  PROMPTS,
} from "./types"
import {
  type AIProviderType,
  type Conversation,
  type Summary,
} from "~/types"

export class GeminiProvider implements AIProvider {
  name = "Gemini"
  type: AIProviderType = "gemini"
  private config: AIProviderConfig

  constructor(config: AIProviderConfig) {
    this.config = config
  }

  isConfigured(): boolean {
    return !!this.config.apiKey
  }

  async generateReply(request: AIRequest): Promise<AIResponse> {
    if (!this.isConfigured()) {
      throw new Error("Gemini API key not configured")
    }

    const context = request.messages
      .map((m) => `${m.role}: ${m.content}`)
      .join("\n")

    const prompt = PROMPTS.GENERATE_REPLY.replace("{context}", context)

    const model = this.config.model || "gemini-pro"
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${this.config.apiKey}`

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          maxOutputTokens: request.maxTokens || 500,
          temperature: 0.7,
        },
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Gemini API error: ${error}`)
    }

    const data = await response.json()
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text || ""

    return {
      content,
      provider: this.type,
      model,
    }
  }

  async generateSummary(conversation: Conversation): Promise<Summary> {
    if (!this.isConfigured()) {
      throw new Error("Gemini API key not configured")
    }

    const conversationText = conversation.messages
      .map((m) => `${m.sender}: ${m.content}`)
      .join("\n")

    const prompt = PROMPTS.GENERATE_SUMMARY.replace(
      "{conversation}",
      conversationText
    )

    const model = this.config.model || "gemini-pro"
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${this.config.apiKey}`

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          maxOutputTokens: 500,
          temperature: 0.3,
        },
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Gemini API error: ${error}`)
    }

    const data = await response.json()
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}"

    try {
      // Extract JSON from response
      const jsonMatch = content.match(/\{[\s\S]*\}/)
      if (!jsonMatch) throw new Error("No JSON found in response")
      return JSON.parse(jsonMatch[0]) as Summary
    } catch {
      throw new Error("Failed to parse summary response")
    }
  }
}
