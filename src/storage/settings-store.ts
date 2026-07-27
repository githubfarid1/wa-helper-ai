import { create } from "zustand"
import {
  type AISettings,
  type AIProviderType,
  DEFAULT_AI_SETTINGS,
} from "~/types"
import { storage } from "~/services/storage"

interface SettingsStore {
  theme: "light" | "dark"
  aiSettings: AISettings
  sidebarOpen: boolean
  isLoading: boolean

  // Actions
  loadSettings: () => Promise<void>
  setTheme: (theme: "light" | "dark") => Promise<void>
  toggleTheme: () => Promise<void>
  updateAISettings: (settings: Partial<AISettings>) => Promise<void>
  setActiveProvider: (provider: AIProviderType) => Promise<void>
  updateProviderConfig: (
    provider: AIProviderType,
    config: Partial<AISettings["providers"][AIProviderType]>
  ) => Promise<void>
  setSidebarOpen: (open: boolean) => Promise<void>
  toggleSidebar: () => Promise<void>
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  theme: "light",
  aiSettings: DEFAULT_AI_SETTINGS,
  sidebarOpen: true,
  isLoading: false,

  loadSettings: async () => {
    set({ isLoading: true })
    try {
      const [theme, aiSettings, sidebarOpen] = await Promise.all([
        storage.getTheme(),
        storage.getAISettings(),
        storage.getSidebarState(),
      ])

      set({
        theme,
        aiSettings: aiSettings ?? DEFAULT_AI_SETTINGS,
        sidebarOpen,
        isLoading: false,
      })
    } catch (error) {
      console.error("Failed to load settings:", error)
      set({ isLoading: false })
    }
  },

  setTheme: async (theme) => {
    await storage.setTheme(theme)
    document.documentElement.classList.toggle("dark", theme === "dark")
    set({ theme })
  },

  toggleTheme: async () => {
    const newTheme = get().theme === "light" ? "dark" : "light"
    await get().setTheme(newTheme)
  },

  updateAISettings: async (settings) => {
    const current = get().aiSettings
    const updated = { ...current, ...settings }
    await storage.saveAISettings(updated)
    set({ aiSettings: updated })
  },

  setActiveProvider: async (provider) => {
    await get().updateAISettings({ activeProvider: provider })
  },

  updateProviderConfig: async (provider, config) => {
    const current = get().aiSettings
    const updated = {
      ...current,
      providers: {
        ...current.providers,
        [provider]: { ...current.providers[provider], ...config },
      },
    }
    await storage.saveAISettings(updated)
    set({ aiSettings: updated })
  },

  setSidebarOpen: async (open) => {
    await storage.setSidebarState(open)
    set({ sidebarOpen: open })
  },

  toggleSidebar: async () => {
    const newOpen = !get().sidebarOpen
    await get().setSidebarOpen(newOpen)
  },
}))
