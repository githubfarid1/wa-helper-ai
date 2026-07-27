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

export class OllamaProvider implements AIProvider {
  name = "Ollama"
  type: AIProviderType = "ollama"
  private config: AIProviderConfig

  constructor(config: AIProviderConfig) {
    this.config = config
  }

  isConfigured(): boolean {
    return !!this.config.baseUrl
  }

  async generateReply(request: AIRequest): Promise<AIResponse> {
    if (!this.isConfigured()) {
      throw new Error("Ollama base URL not configured")
    }

    const context = request.messages
      .map((m) => `${m.role}: ${m.content}`)
      .join("\n")

    const prompt = PROMPTS.GENERATE_REPLY.replace("{context}", context)

    const response = await fetch(
      `${this.config.baseUrl}/api/generate`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: this.config.model || "llama2",
          prompt: prompt,
          stream: false,
          options: {
            num_predict: request.maxTokens || 500,
            temperature: 0.7,
          },
        }),
      }
    )

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Ollama API error: ${error}`)
    }

    const data = await response.json()
    const content = data.response || ""

    return {
      content,
      provider: this.type,
      model: data.model,
    }
  }

  async generateSummary(conversation: Conversation): Promise<Summary> {
    if (!this.isConfigured()) {
      throw new Error("Ollama base URL not configured")
    }

    const conversationText = conversation.messages
      .map((m) => `${m.sender}: ${m.content}`)
      .join("\n")

    const prompt = PROMPTS.GENERATE_SUMMARY.replace(
      "{conversation}",
      conversationText
    )

    const response = await fetch(
      `${this.config.baseUrl}/api/generate`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: this.config.model || "llama2",
          prompt: prompt,
          stream: false,
          options: {
            num_predict: 500,
            temperature: 0.3,
          },
        }),
      }
    )

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Ollama API error: ${error}`)
    }

    const data = await response.json()
    const content = data.response || "{}"

    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/)
      if (!jsonMatch) throw new Error("No JSON found in response")
      return JSON.parse(jsonMatch[0]) as Summary
    } catch {
      throw new Error("Failed to parse summary response")
    }
  }
}
