import React, { useState } from "react"
import { type ChatInfo } from "~/services/whatsapp"
import { type Customer, type ReminderPreset, REMINDER_PRESETS } from "~/types"
import { useReminderStore, useCustomerStore } from "~/storage"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { Input } from "~/components/ui/input"
import { Button } from "~/components/ui/button"
import { ReminderScheduler } from "~/components/reminder-scheduler"
import { Bell, Clock, Calendar, Check, X, Plus } from "lucide-react"
import { formatRelativeTime, cn } from "~/utils"

interface ReminderPanelProps {
  chat: ChatInfo
}

export function ReminderPanel({ chat }: ReminderPanelProps) {
  const { reminders, addReminder, completeReminder, dismissReminder } =
    useReminderStore()
  const { customers, getCustomerByPhone } = useCustomerStore()

  const [showScheduler, setShowScheduler] = useState(false)

  const customer = getCustomerByPhone(chat.contactPhone)

  // Get reminders for current customer
  const customerReminders = customer
    ? reminders.filter(
        (r) => r.customerId === customer.id && r.status === "pending"
      )
    : []

  const handleSchedule = async (message: string, preset: ReminderPreset) => {
    if (!customer) return

    await addReminder(
      customer.id,
      customer.name,
      customer.phone,
      message,
      preset
    )
    setShowScheduler(false)
  }

  if (!customer) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <Bell className="h-12 w-12 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Add this contact as a customer to set reminders
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (showScheduler) {
    return (
      <ReminderScheduler
        customer={customer}
        onSchedule={handleSchedule}
        onCancel={() => setShowScheduler(false)}
      />
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Bell className="h-4 w-4" />
          Reminders
        </h3>
        <Button size="sm" onClick={() => setShowScheduler(true)}>
          <Plus className="h-4 w-4 mr-1" />
          New
        </Button>
      </div>

      {/* Current Customer */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <span className="text-sm font-semibold text-primary">
                {customer.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="font-medium text-sm">{customer.name}</p>
              <p className="text-xs text-muted-foreground">
                {customer.phone}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Presets */}
      <div className="grid grid-cols-3 gap-2">
        {(Object.entries(REMINDER_PRESETS) as [ReminderPreset, { label: string; days: number }][]).map(
          ([key, preset]) => (
            <Button
              key={key}
              variant="outline"
              size="sm"
              className="h-auto py-2"
              onClick={() => {
                setShowScheduler(true)
              }}
            >
              <div className="flex flex-col items-center gap-1">
                {key === "tomorrow" && <Clock className="h-3 w-3" />}
                {key === "3days" && <Calendar className="h-3 w-3" />}
                {key === "nextWeek" && <Calendar className="h-3 w-3" />}
                <span className="text-xs">{preset.label}</span>
              </div>
            </Button>
          )
        )}
      </div>

      {/* Existing Reminders */}
      {customerReminders.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-medium text-muted-foreground">
            Pending Reminders
          </h4>
          {customerReminders.map((reminder) => (
            <Card key={reminder.id}>
              <CardContent className="pt-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm">{reminder.message}</p>
                    <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>
                        {formatRelativeTime(reminder.scheduledAt)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-green-600"
                      onClick={() => completeReminder(reminder.id)}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive"
                      onClick={() => dismissReminder(reminder.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {customerReminders.length === 0 && !showScheduler && (
        <div className="flex flex-col items-center gap-2 py-4 text-muted-foreground">
          <Bell className="h-8 w-8" />
          <p className="text-sm">No pending reminders</p>
        </div>
      )}
    </div>
  )
}
