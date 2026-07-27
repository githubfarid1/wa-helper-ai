import { create } from "zustand"

type ActivePanel =
  | "customer"
  | "quick-reply"
  | "ai"
  | "reminder"
  | "search"
  | "settings"

interface UIStore {
  activePanel: ActivePanel
  isSidebarOpen: boolean
  isCollapsed: boolean
  selectedCustomerId: string | null
  showQuickReplyPicker: boolean
  showExportDialog: boolean
  showImportDialog: boolean

  // Actions
  setActivePanel: (panel: ActivePanel) => void
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  toggleCollapse: () => void
  selectCustomer: (id: string | null) => void
  setShowQuickReplyPicker: (show: boolean) => void
  setShowExportDialog: (show: boolean) => void
  setShowImportDialog: (show: boolean) => void
}

export const useUIStore = create<UIStore>((set) => ({
  activePanel: "customer",
  isSidebarOpen: true,
  isCollapsed: false,
  selectedCustomerId: null,
  showQuickReplyPicker: false,
  showExportDialog: false,
  showImportDialog: false,

  setActivePanel: (panel) => set({ activePanel: panel }),

  toggleSidebar: () =>
    set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

  setSidebarOpen: (open) => set({ isSidebarOpen: open }),

  toggleCollapse: () =>
    set((state) => ({ isCollapsed: !state.isCollapsed })),

  selectCustomer: (id) => set({ selectedCustomerId: id }),

  setShowQuickReplyPicker: (show) => set({ showQuickReplyPicker: show }),

  setShowExportDialog: (show) => set({ showExportDialog: show }),

  setShowImportDialog: (show) => set({ showImportDialog: show }),
}))
