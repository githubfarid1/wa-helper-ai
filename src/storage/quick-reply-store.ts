import { create } from "zustand"
import { type QuickReply, extractVariables } from "~/types"
import { storage } from "~/services/storage"
import { generateId } from "~/utils"

interface QuickReplyStore {
  quickReplies: QuickReply[]
  isLoading: boolean
  searchQuery: string

  // Actions
  loadQuickReplies: () => Promise<void>
  addQuickReply: (
    shortcut: string,
    title: string,
    content: string,
    category?: string
  ) => Promise<QuickReply>
  updateQuickReply: (id: string, updates: Partial<QuickReply>) => Promise<void>
  deleteQuickReply: (id: string) => Promise<void>
  findByShortcut: (shortcut: string) => QuickReply | undefined
  setSearchQuery: (query: string) => void
  getFilteredReplies: () => QuickReply[]
}

export const useQuickReplyStore = create<QuickReplyStore>((set, get) => ({
  quickReplies: [],
  isLoading: false,
  searchQuery: "",

  loadQuickReplies: async () => {
    set({ isLoading: true })
    try {
      const quickReplies = await storage.getQuickReplies()
      set({ quickReplies, isLoading: false })
    } catch (error) {
      console.error("Failed to load quick replies:", error)
      set({ isLoading: false })
    }
  },

  addQuickReply: async (shortcut, title, content, category) => {
    const variables = extractVariables(content).map((name) => ({
      name,
      placeholder: `{{${name}}}`,
    }))

    const reply: QuickReply = {
      id: generateId(),
      shortcut: shortcut.startsWith("/") ? shortcut : `/${shortcut}`,
      title,
      content,
      variables,
      category,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }

    await storage.saveQuickReply(reply)
    set((state) => ({
      quickReplies: [...state.quickReplies, reply],
    }))
    return reply
  },

  updateQuickReply: async (id, updates) => {
    const reply = get().quickReplies.find((r) => r.id === id)
    if (!reply) return

    const content = updates.content ?? reply.content
    const variables = extractVariables(content).map((name) => ({
      name,
      placeholder: `{{${name}}}`,
    }))

    const updated = {
      ...reply,
      ...updates,
      variables,
      updatedAt: Date.now(),
    }

    await storage.saveQuickReply(updated)
    set((state) => ({
      quickReplies: state.quickReplies.map((r) => (r.id === id ? updated : r)),
    }))
  },

  deleteQuickReply: async (id) => {
    await storage.deleteQuickReply(id)
    set((state) => ({
      quickReplies: state.quickReplies.filter((r) => r.id !== id),
    }))
  },

  findByShortcut: (shortcut) => {
    const normalized = shortcut.startsWith("/") ? shortcut : `/${shortcut}`
    return get().quickReplies.find((r) => r.shortcut === normalized)
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query })
  },

  getFilteredReplies: () => {
    const { quickReplies, searchQuery } = get()
    if (!searchQuery) return quickReplies

    const lowerQuery = searchQuery.toLowerCase()
    return quickReplies.filter(
      (r) =>
        r.shortcut.toLowerCase().includes(lowerQuery) ||
        r.title.toLowerCase().includes(lowerQuery) ||
        r.content.toLowerCase().includes(lowerQuery)
    )
  },
}))
