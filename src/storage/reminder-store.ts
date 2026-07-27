import { create } from "zustand"
import {
  type Reminder,
  type ReminderPreset,
  calculateReminderTime,
} from "~/types"
import { storage } from "~/services/storage"
import { generateId } from "~/utils"

interface ReminderStore {
  reminders: Reminder[]
  isLoading: boolean

  // Actions
  loadReminders: () => Promise<void>
  addReminder: (
    customerId: string,
    customerName: string,
    customerPhone: string,
    message: string,
    preset: ReminderPreset
  ) => Promise<Reminder>
  completeReminder: (id: string) => Promise<void>
  dismissReminder: (id: string) => Promise<void>
  deleteReminder: (id: string) => Promise<void>
  getPendingReminders: () => Reminder[]
  getTodayReminders: () => Reminder[]
  getUpcomingReminders: () => Reminder[]
}

export const useReminderStore = create<ReminderStore>((set, get) => ({
  reminders: [],
  isLoading: false,

  loadReminders: async () => {
    set({ isLoading: true })
    try {
      const reminders = await storage.getReminders()
      set({ reminders, isLoading: false })
    } catch (error) {
      console.error("Failed to load reminders:", error)
      set({ isLoading: false })
    }
  },

  addReminder: async (customerId, customerName, customerPhone, message, preset) => {
    const reminder: Reminder = {
      id: generateId(),
      customerId,
      customerName,
      customerPhone,
      message,
      scheduledAt: calculateReminderTime(preset),
      status: "pending",
      createdAt: Date.now(),
    }

    await storage.saveReminder(reminder)

    // Schedule Chrome alarm
    chrome.alarms.create(`reminder-${reminder.id}`, {
      when: reminder.scheduledAt,
    })

    set((state) => ({
      reminders: [...state.reminders, reminder],
    }))
    return reminder
  },

  completeReminder: async (id) => {
    const reminder = get().reminders.find((r) => r.id === id)
    if (!reminder) return

    const updated = {
      ...reminder,
      status: "completed" as const,
      completedAt: Date.now(),
    }
    await storage.saveReminder(updated)
    chrome.alarms.clear(`reminder-${id}`)

    set((state) => ({
      reminders: state.reminders.map((r) => (r.id === id ? updated : r)),
    }))
  },

  dismissReminder: async (id) => {
    const reminder = get().reminders.find((r) => r.id === id)
    if (!reminder) return

    const updated = {
      ...reminder,
      status: "dismissed" as const,
      dismissedAt: Date.now(),
    }
    await storage.saveReminder(updated)
    chrome.alarms.clear(`reminder-${id}`)

    set((state) => ({
      reminders: state.reminders.map((r) => (r.id === id ? updated : r)),
    }))
  },

  deleteReminder: async (id) => {
    await storage.deleteReminder(id)
    chrome.alarms.clear(`reminder-${id}`)

    set((state) => ({
      reminders: state.reminders.filter((r) => r.id !== id),
    }))
  },

  getPendingReminders: () => {
    return get().reminders.filter((r) => r.status === "pending")
  },

  getTodayReminders: () => {
    const now = new Date()
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const endOfDay = new Date(startOfDay)
    endOfDay.setDate(endOfDay.getDate() + 1)

    return get().reminders.filter(
      (r) =>
        r.status === "pending" &&
        r.scheduledAt >= startOfDay.getTime() &&
        r.scheduledAt < endOfDay.getTime()
    )
  },

  getUpcomingReminders: () => {
    const now = Date.now()
    return get()
      .reminders.filter((r) => r.status === "pending" && r.scheduledAt > now)
      .sort((a, b) => a.scheduledAt - b.scheduledAt)
  },
}))
