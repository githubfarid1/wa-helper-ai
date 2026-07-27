export interface QuickReply {
  id: string
  shortcut: string // e.g., "/price"
  title: string
  content: string
  variables: QuickReplyVariable[]
  category?: string
  createdAt: number
  updatedAt: number
}

export interface QuickReplyVariable {
  name: string // e.g., "customer"
  placeholder: string // e.g., "{{customer}}"
  defaultValue?: string
}

export interface QuickReplyMatch {
  reply: QuickReply
  matchedText: string
  startIndex: number
  endIndex: number
}

// Built-in variable patterns
export const VARIABLE_PATTERN = /\{\{(\w+)\}\}/g

export function extractVariables(content: string): string[] {
  const matches = content.matchAll(VARIABLE_PATTERN)
  return [...new Set([...matches].map((m) => m[1]))]
}

export function replaceVariables(
  content: string,
  values: Record<string, string>
): string {
  return content.replace(VARIABLE_PATTERN, (match, key) => {
    return values[key] || match
  })
}
