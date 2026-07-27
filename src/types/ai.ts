export type AIProviderType =
  | "openai"
  | "gemini"
  | "openrouter"
  | "ollama"
  | "anthropic"

export interface AIProviderConfig {
  type: AIProviderType
  apiKey?: string
  baseUrl?: string
  model?: string
  enabled: boolean
}

export interface AISettings {
  activeProvider: AIProviderType
  providers: Record<AIProviderType, AIProviderConfig>
  language: string
  tone: "formal" | "casual" | "friendly"
}

export interface AIRequest {
  messages: AIMessage[]
  context?: string
  maxTokens?: number
}

export interface AIMessage {
  role: "user" | "assistant" | "system"
  content: string
}

export interface AIResponse {
  content: string
  provider: AIProviderType
  model?: string
  usage?: {
    promptTokens: number
    completionTokens: number
  }
}

export interface ConversationMessage {
  id: string
  sender: "me" | "them"
  content: string
  timestamp: number
}

export interface Conversation {
  contactName: string
  contactPhone: string
  messages: ConversationMessage[]
}

export interface Summary {
  customerWants: string
  purchaseHistory: string
  pendingIssue: string
  sentiment: "positive" | "neutral" | "negative"
  lastDiscussedProduct: string
}

// Default AI settings
export const DEFAULT_AI_SETTINGS: AISettings = {
  activeProvider: "openai",
  providers: {
    openai: { type: "openai", enabled: true, model: "gpt-4" },
    gemini: { type: "gemini", enabled: false, model: "gemini-pro" },
    openrouter: { type: "openrouter", enabled: false },
    ollama: { type: "ollama", enabled: false, baseUrl: "http://localhost:11434" },
    anthropic: { type: "anthropic", enabled: false, model: "claude-3-sonnet-20240229" },
  },
  language: "en",
  tone: "friendly",
}
