import { type Label } from "./label"

export interface Customer {
  id: string
  phone: string
  name: string
  labels: string[] // Label IDs
  notes: CustomerNote
  createdAt: number
  updatedAt: number
  lastContactedAt?: number
  isVIP: boolean
}

export interface CustomerNote {
  favoriteProduct?: string
  lastOrder?: string
  shippingPreference?: string
  internalRemark?: string
  customFields: Record<string, string>
}

export interface CustomerSummary {
  id: string
  name: string
  phone: string
  labels: Label[]
  lastContactedAt?: number
  isVIP: boolean
}

export interface ConversationMessage {
  id: string
  sender: "me" | "them"
  content: string
  timestamp: number
}
