import { type Customer, type Label, type QuickReply, type Reminder, type AISettings } from "~/types"

// Storage keys
const STORAGE_KEYS = {
  CUSTOMERS: "wa_helper_customers",
  LABELS: "wa_helper_labels",
  QUICK_REPLIES: "wa_helper_quick_replies",
  REMINDERS: "wa_helper_reminders",
  AI_SETTINGS: "wa_helper_ai_settings",
  THEME: "wa_helper_theme",
  SIDEBAR_STATE: "wa_helper_sidebar_state",
} as const

// Generic storage operations
class StorageService {
  private async get<T>(key: string): Promise<T | null> {
    return new Promise((resolve) => {
      chrome.storage.local.get(key, (result) => {
        resolve(result[key] ?? null)
      })
    })
  }

  private async set<T>(key: string, value: T): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [key]: value }, resolve)
    })
  }

  private async remove(key: string): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.remove(key, resolve)
    })
  }

  // Customer operations
  async getCustomers(): Promise<Customer[]> {
    return (await this.get<Customer[]>(STORAGE_KEYS.CUSTOMERS)) ?? []
  }

  async getCustomerById(id: string): Promise<Customer | null> {
    const customers = await this.getCustomers()
    return customers.find((c) => c.id === id) ?? null
  }

  async getCustomerByPhone(phone: string): Promise<Customer | null> {
    const customers = await this.getCustomers()
    return customers.find((c) => c.phone === phone) ?? null
  }

  async saveCustomer(customer: Customer): Promise<void> {
    const customers = await this.getCustomers()
    const index = customers.findIndex((c) => c.id === customer.id)
    if (index >= 0) {
      customers[index] = customer
    } else {
      customers.push(customer)
    }
    await this.set(STORAGE_KEYS.CUSTOMERS, customers)
  }

  async deleteCustomer(id: string): Promise<void> {
    const customers = await this.getCustomers()
    const filtered = customers.filter((c) => c.id !== id)
    await this.set(STORAGE_KEYS.CUSTOMERS, filtered)
  }

  async searchCustomers(query: string): Promise<Customer[]> {
    const customers = await this.getCustomers()
    const lowerQuery = query.toLowerCase()
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(lowerQuery) ||
        c.phone.includes(query) ||
        c.notes.internalRemark?.toLowerCase().includes(lowerQuery)
    )
  }

  // Label operations
  async getLabels(): Promise<Label[]> {
    return (await this.get<Label[]>(STORAGE_KEYS.LABELS)) ?? []
  }

  async saveLabel(label: Label): Promise<void> {
    const labels = await this.getLabels()
    const index = labels.findIndex((l) => l.id === label.id)
    if (index >= 0) {
      labels[index] = label
    } else {
      labels.push(label)
    }
    await this.set(STORAGE_KEYS.LABELS, labels)
  }

  async deleteLabel(id: string): Promise<void> {
    const labels = await this.getLabels()
    const filtered = labels.filter((l) => l.id !== id)
    await this.set(STORAGE_KEYS.LABELS, filtered)
  }

  // Quick Reply operations
  async getQuickReplies(): Promise<QuickReply[]> {
    return (await this.get<QuickReply[]>(STORAGE_KEYS.QUICK_REPLIES)) ?? []
  }

  async saveQuickReply(reply: QuickReply): Promise<void> {
    const replies = await this.getQuickReplies()
    const index = replies.findIndex((r) => r.id === reply.id)
    if (index >= 0) {
      replies[index] = reply
    } else {
      replies.push(reply)
    }
    await this.set(STORAGE_KEYS.QUICK_REPLIES, replies)
  }

  async deleteQuickReply(id: string): Promise<void> {
    const replies = await this.getQuickReplies()
    const filtered = replies.filter((r) => r.id !== id)
    await this.set(STORAGE_KEYS.QUICK_REPLIES, filtered)
  }

  async findQuickReplyByShortcut(shortcut: string): Promise<QuickReply | null> {
    const replies = await this.getQuickReplies()
    return replies.find((r) => r.shortcut === shortcut) ?? null
  }

  // Reminder operations
  async getReminders(): Promise<Reminder[]> {
    return (await this.get<Reminder[]>(STORAGE_KEYS.REMINDERS)) ?? []
  }

  async getPendingReminders(): Promise<Reminder[]> {
    const reminders = await this.getReminders()
    return reminders.filter((r) => r.status === "pending")
  }

  async getTodayReminders(): Promise<Reminder[]> {
    const reminders = await this.getReminders()
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    return reminders.filter(
      (r) =>
        r.status === "pending" &&
        r.scheduledAt >= today.getTime() &&
        r.scheduledAt < tomorrow.getTime()
    )
  }

  async saveReminder(reminder: Reminder): Promise<void> {
    const reminders = await this.getReminders()
    const index = reminders.findIndex((r) => r.id === reminder.id)
    if (index >= 0) {
      reminders[index] = reminder
    } else {
      reminders.push(reminder)
    }
    await this.set(STORAGE_KEYS.REMINDERS, reminders)
  }

  async deleteReminder(id: string): Promise<void> {
    const reminders = await this.getReminders()
    const filtered = reminders.filter((r) => r.id !== id)
    await this.set(STORAGE_KEYS.REMINDERS, filtered)
  }

  // AI Settings operations
  async getAISettings(): Promise<AISettings | null> {
    return await this.get<AISettings>(STORAGE_KEYS.AI_SETTINGS)
  }

  async saveAISettings(settings: AISettings): Promise<void> {
    await this.set(STORAGE_KEYS.AI_SETTINGS, settings)
  }

  // Theme operations
  async getTheme(): Promise<"light" | "dark"> {
    return (await this.get<"light" | "dark">(STORAGE_KEYS.THEME)) ?? "light"
  }

  async setTheme(theme: "light" | "dark"): Promise<void> {
    await this.set(STORAGE_KEYS.THEME, theme)
  }

  // Sidebar state
  async getSidebarState(): Promise<boolean> {
    return (await this.get<boolean>(STORAGE_KEYS.SIDEBAR_STATE)) ?? true
  }

  async setSidebarState(isOpen: boolean): Promise<void> {
    await this.set(STORAGE_KEYS.SIDEBAR_STATE, isOpen)
  }

  // Export all data
  async exportAll(): Promise<string> {
    const data = {
      customers: await this.getCustomers(),
      labels: await this.getLabels(),
      quickReplies: await this.getQuickReplies(),
      reminders: await this.getReminders(),
      aiSettings: await this.getAISettings(),
      exportedAt: Date.now(),
      version: "1.0.0",
    }
    return JSON.stringify(data, null, 2)
  }

  // Import all data
  async importAll(jsonString: string): Promise<void> {
    const data = JSON.parse(jsonString)
    if (data.customers) await this.set(STORAGE_KEYS.CUSTOMERS, data.customers)
    if (data.labels) await this.set(STORAGE_KEYS.LABELS, data.labels)
    if (data.quickReplies) await this.set(STORAGE_KEYS.QUICK_REPLIES, data.quickReplies)
    if (data.reminders) await this.set(STORAGE_KEYS.REMINDERS, data.reminders)
    if (data.aiSettings) await this.set(STORAGE_KEYS.AI_SETTINGS, data.aiSettings)
  }

  // Clear all data
  async clearAll(): Promise<void> {
    await this.remove(STORAGE_KEYS.CUSTOMERS)
    await this.remove(STORAGE_KEYS.LABELS)
    await this.remove(STORAGE_KEYS.QUICK_REPLIES)
    await this.remove(STORAGE_KEYS.REMINDERS)
    await this.remove(STORAGE_KEYS.AI_SETTINGS)
  }
}

// Singleton instance
export const storage = new StorageService()
