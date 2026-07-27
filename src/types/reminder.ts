export interface Reminder {
  id: string
  customerId: string
  customerName: string
  customerPhone: string
  message: string
  scheduledAt: number // timestamp
  status: ReminderStatus
  createdAt: number
  completedAt?: number
  dismissedAt?: number
}

export type ReminderStatus = "pending" | "triggered" | "completed" | "dismissed"

export type ReminderPreset = "tomorrow" | "3days" | "nextWeek"

export const REMINDER_PRESETS: Record<
  ReminderPreset,
  { label: string; days: number }
> = {
  tomorrow: { label: "Remind Tomorrow", days: 1 },
  "3days": { label: "Remind in 3 Days", days: 3 },
  nextWeek: { label: "Remind Next Week", days: 7 },
}

export function calculateReminderTime(preset: ReminderPreset): number {
  const now = Date.now()
  const days = REMINDER_PRESETS[preset].days
  return now + days * 24 * 60 * 60 * 1000
}
