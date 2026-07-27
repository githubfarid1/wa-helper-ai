import {
  type AIProviderType,
  type AIRequest,
  type AIResponse,
  type Conversation,
  type Summary,
} from "~/types"

export type { AIRequest, AIResponse, Conversation, Summary }

export interface AIProvider {
  name: string
  type: AIProviderType
  generateReply(request: AIRequest): Promise<AIResponse>
  generateSummary(conversation: Conversation): Promise<Summary>
  isConfigured(): boolean
}

export interface AIProviderConfig {
  apiKey?: string
  baseUrl?: string
  model?: string
}

// Prompt templates
export const PROMPTS = {
  GENERATE_REPLY: `You are a helpful assistant for WhatsApp conversations.
Generate a polite, professional reply based on the conversation context.

Rules:
- Be concise and helpful
- Match the tone of the conversation
- Never be overly formal or robotic
- Suggest actionable next steps when appropriate

Conversation context:
{context}

Generate a reply:`,

  GENERATE_SUMMARY: `Analyze this WhatsApp conversation and provide a structured summary.

Conversation:
{conversation}

Provide a JSON summary with these fields:
- customerWants: What the customer is looking for
- purchaseHistory: Any mentioned past purchases
- pendingIssue: Any unresolved issues
- sentiment: "positive", "neutral", or "negative"
- lastDiscussedProduct: The most recent product/service discussed

Response (JSON only):`,
} as const
