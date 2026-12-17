import { create } from "zustand"
import { storage } from "~/services/storage"

interface SettingsStore {
  theme: "light" | "dark"
  sidebarOpen: boolean
  isLoading: boolean

  // Actions
  loadSettings: () => Promise<void>
  setTheme: (theme: "light" | "dark") => Promise<void>
  toggleTheme: () => Promise<void>
  setSidebarOpen: (open: boolean) => Promise<void>
  toggleSidebar: () => Promise<void>
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  theme: "light",
  sidebarOpen: true,
  isLoading: false,

  loadSettings: async () => {
    set({ isLoading: true })
    try {
      const [theme, sidebarOpen] = await Promise.all([
        storage.getTheme(),
        storage.getSidebarState(),
      ])

      set({
        theme,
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

  setSidebarOpen: async (open) => {
    await storage.setSidebarState(open)
    set({ sidebarOpen: open })
  },

  toggleSidebar: async () => {
    const newOpen = !get().sidebarOpen
    await get().setSidebarOpen(newOpen)
  },
}))
