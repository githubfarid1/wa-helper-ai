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

export class AnthropicProvider implements AIProvider {
  name = "Anthropic"
  type: AIProviderType = "anthropic"
  private config: AIProviderConfig

  constructor(config: AIProviderConfig) {
    this.config = config
  }

  isConfigured(): boolean {
    return !!this.config.apiKey
  }

  async generateReply(request: AIRequest): Promise<AIResponse> {
    if (!this.isConfigured()) {
      throw new Error("Anthropic API key not configured")
    }

    const context = request.messages
      .map((m) => `${m.role}: ${m.content}`)
      .join("\n")

    const prompt = PROMPTS.GENERATE_REPLY.replace("{context}", context)

    const response = await fetch(
      `${this.config.baseUrl || "https://api.anthropic.com/v1"}/messages`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": this.config.apiKey!,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: this.config.model || "claude-3-sonnet-20240229",
          max_tokens: request.maxTokens || 500,
          messages: [
            { role: "user", content: prompt },
          ],
        }),
      }
    )

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Anthropic API error: ${error}`)
    }

    const data = await response.json()
    const content = data.content?.[0]?.text || ""

    return {
      content,
      provider: this.type,
      model: data.model,
      usage: data.usage
        ? {
            promptTokens: data.usage.input_tokens,
            completionTokens: data.usage.output_tokens,
          }
        : undefined,
    }
  }

  async generateSummary(conversation: Conversation): Promise<Summary> {
    if (!this.isConfigured()) {
      throw new Error("Anthropic API key not configured")
    }

    const conversationText = conversation.messages
      .map((m) => `${m.sender}: ${m.content}`)
      .join("\n")

    const prompt = PROMPTS.GENERATE_SUMMARY.replace(
      "{conversation}",
      conversationText
    )

    const response = await fetch(
      `${this.config.baseUrl || "https://api.anthropic.com/v1"}/messages`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": this.config.apiKey!,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: this.config.model || "claude-3-sonnet-20240229",
          max_tokens: 500,
          messages: [
            { role: "user", content: prompt },
          ],
        }),
      }
    )

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Anthropic API error: ${error}`)
    }

    const data = await response.json()
    const content = data.content?.[0]?.text || "{}"

    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/)
      if (!jsonMatch) throw new Error("No JSON found in response")
      return JSON.parse(jsonMatch[0]) as Summary
    } catch {
      throw new Error("Failed to parse summary response")
    }
  }
}
