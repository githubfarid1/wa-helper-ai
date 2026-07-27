import { create } from "zustand"
import { type Label, type LabelColor, DEFAULT_LABELS } from "~/types"
import { storage } from "~/services/storage"
import { generateId } from "~/utils"

interface LabelStore {
  labels: Label[]
  isLoading: boolean

  // Actions
  loadLabels: () => Promise<void>
  addLabel: (name: string, color: LabelColor) => Promise<Label>
  updateLabel: (id: string, updates: Partial<Label>) => Promise<void>
  deleteLabel: (id: string) => Promise<void>
  initializeDefaults: () => Promise<void>
  getLabelById: (id: string) => Label | undefined
}

export const useLabelStore = create<LabelStore>((set, get) => ({
  labels: [],
  isLoading: false,

  loadLabels: async () => {
    set({ isLoading: true })
    try {
      const labels = await storage.getLabels()
      set({ labels, isLoading: false })
    } catch (error) {
      console.error("Failed to load labels:", error)
      set({ isLoading: false })
    }
  },

  addLabel: async (name, color) => {
    const label: Label = {
      id: generateId(),
      name,
      color,
      createdAt: Date.now(),
    }
    await storage.saveLabel(label)
    set((state) => ({ labels: [...state.labels, label] }))
    return label
  },

  updateLabel: async (id, updates) => {
    const label = get().labels.find((l) => l.id === id)
    if (!label) return

    const updated = { ...label, ...updates }
    await storage.saveLabel(updated)
    set((state) => ({
      labels: state.labels.map((l) => (l.id === id ? updated : l)),
    }))
  },

  deleteLabel: async (id) => {
    await storage.deleteLabel(id)
    set((state) => ({
      labels: state.labels.filter((l) => l.id !== id),
    }))
  },

  initializeDefaults: async () => {
    const existing = await storage.getLabels()
    if (existing.length > 0) return

    const now = Date.now()
    const labels: Label[] = DEFAULT_LABELS.map((l) => ({
      ...l,
      id: generateId(),
      createdAt: now,
    }))

    for (const label of labels) {
      await storage.saveLabel(label)
    }
    set({ labels })
  },

  getLabelById: (id) => {
    return get().labels.find((l) => l.id === id)
  },
}))
