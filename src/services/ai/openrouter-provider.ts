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

export class OpenRouterProvider implements AIProvider {
  name = "OpenRouter"
  type: AIProviderType = "openrouter"
  private config: AIProviderConfig

  constructor(config: AIProviderConfig) {
    this.config = config
  }

  isConfigured(): boolean {
    return !!this.config.apiKey
  }

  async generateReply(request: AIRequest): Promise<AIResponse> {
    if (!this.isConfigured()) {
      throw new Error("OpenRouter API key not configured")
    }

    const context = request.messages
      .map((m) => `${m.role}: ${m.content}`)
      .join("\n")

    const prompt = PROMPTS.GENERATE_REPLY.replace("{context}", context)

    const response = await fetch(
      `${this.config.baseUrl || "https://openrouter.ai/api/v1"}/chat/completions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.config.apiKey}`,
          "HTTP-Referer": "https://wa-helper-ai.com",
          "X-Title": "WA Helper AI",
        },
        body: JSON.stringify({
          model: this.config.model || "openai/gpt-4",
          messages: [
            { role: "system", content: prompt },
            ...request.messages,
          ],
          max_tokens: request.maxTokens || 500,
          temperature: 0.7,
        }),
      }
    )

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`OpenRouter API error: ${error}`)
    }

    const data = await response.json()
    const content = data.choices[0]?.message?.content || ""

    return {
      content,
      provider: this.type,
      model: data.model,
      usage: data.usage
        ? {
            promptTokens: data.usage.prompt_tokens,
            completionTokens: data.usage.completion_tokens,
          }
        : undefined,
    }
  }

  async generateSummary(conversation: Conversation): Promise<Summary> {
    if (!this.isConfigured()) {
      throw new Error("OpenRouter API key not configured")
    }

    const conversationText = conversation.messages
      .map((m) => `${m.sender}: ${m.content}`)
      .join("\n")

    const prompt = PROMPTS.GENERATE_SUMMARY.replace(
      "{conversation}",
      conversationText
    )

    const response = await fetch(
      `${this.config.baseUrl || "https://openrouter.ai/api/v1"}/chat/completions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.config.apiKey}`,
          "HTTP-Referer": "https://wa-helper-ai.com",
          "X-Title": "WA Helper AI",
        },
        body: JSON.stringify({
          model: this.config.model || "openai/gpt-4",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 500,
          temperature: 0.3,
          response_format: { type: "json_object" },
        }),
      }
    )

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`OpenRouter API error: ${error}`)
    }

    const data = await response.json()
    const content = data.choices[0]?.message?.content || "{}"

    try {
      return JSON.parse(content) as Summary
    } catch {
      throw new Error("Failed to parse summary response")
    }
  }
}
