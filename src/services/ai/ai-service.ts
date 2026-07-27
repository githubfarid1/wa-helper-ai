import {
  type AIProvider,
  type AIRequest,
  type AIResponse,
} from "./types"
import { type AISettings, type AIProviderType, type Conversation, type Summary } from "~/types"
import { OpenAIProvider } from "./openai-provider"
import { GeminiProvider } from "./gemini-provider"
import { AnthropicProvider } from "./anthropic-provider"
import { OpenRouterProvider } from "./openrouter-provider"
import { OllamaProvider } from "./ollama-provider"

export class AIService {
  private providers: Map<AIProviderType, AIProvider> = new Map()
  private activeProvider: AIProviderType = "openai"

  constructor(settings?: AISettings) {
    if (settings) {
      this.initializeProviders(settings)
    }
  }

  initializeProviders(settings: AISettings): void {
    this.activeProvider = settings.activeProvider

    // Initialize all providers
    this.providers.set(
      "openai",
      new OpenAIProvider(settings.providers.openai)
    )
    this.providers.set(
      "gemini",
      new GeminiProvider(settings.providers.gemini)
    )
    this.providers.set(
      "anthropic",
      new AnthropicProvider(settings.providers.anthropic)
    )
    this.providers.set(
      "openrouter",
      new OpenRouterProvider(settings.providers.openrouter)
    )
    this.providers.set(
      "ollama",
      new OllamaProvider(settings.providers.ollama)
    )
  }

  getProvider(type?: AIProviderType): AIProvider {
    const providerType = type || this.activeProvider
    const provider = this.providers.get(providerType)
    if (!provider) {
      throw new Error(`AI provider ${providerType} not found`)
    }
    return provider
  }

  getActiveProvider(): AIProvider {
    return this.getProvider(this.activeProvider)
  }

  setActiveProvider(type: AIProviderType): void {
    this.activeProvider = type
  }

  getAvailableProviders(): AIProviderType[] {
    return Array.from(this.providers.keys())
  }

  getConfiguredProviders(): AIProviderType[] {
    return Array.from(this.providers.entries())
      .filter(([_, provider]) => provider.isConfigured())
      .map(([type]) => type)
  }

  async generateReply(
    request: AIRequest,
    providerType?: AIProviderType
  ): Promise<AIResponse> {
    const provider = this.getProvider(providerType)
    if (!provider.isConfigured()) {
      throw new Error(`Provider ${provider.name} is not configured`)
    }
    return provider.generateReply(request)
  }

  async generateSummary(
    conversation: Conversation,
    providerType?: AIProviderType
  ): Promise<Summary> {
    const provider = this.getProvider(providerType)
    if (!provider.isConfigured()) {
      throw new Error(`Provider ${provider.name} is not configured`)
    }
    return provider.generateSummary(conversation)
  }
}

// Singleton instance
let aiServiceInstance: AIService | null = null

export function getAIService(settings?: AISettings): AIService {
  if (!aiServiceInstance) {
    aiServiceInstance = new AIService(settings)
  } else if (settings) {
    aiServiceInstance.initializeProviders(settings)
  }
  return aiServiceInstance
}

export function resetAIService(): void {
  aiServiceInstance = null
}
