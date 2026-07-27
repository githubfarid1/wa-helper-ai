import React, { useState } from "react"
import {
  type ReminderPreset,
  REMINDER_PRESETS,
  type Customer,
} from "~/types"
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import { Input } from "./ui/input"
import { Button } from "./ui/button"
import { Bell, Clock, Calendar } from "lucide-react"
import { cn } from "~/utils"

interface ReminderSchedulerProps {
  customer: Customer
  onSchedule: (message: string, preset: ReminderPreset) => void
  onCancel: () => void
}

export function ReminderScheduler({
  customer,
  onSchedule,
  onCancel,
}: ReminderSchedulerProps) {
  const [message, setMessage] = useState("")
  const [selectedPreset, setSelectedPreset] =
    useState<ReminderPreset>("tomorrow")

  const handleSchedule = () => {
    if (!message.trim()) return
    onSchedule(message, selectedPreset)
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Bell className="h-4 w-4" />
          Set Reminder for {customer.name}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">
            Reminder Message
          </label>
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Follow up about order..."
            className="text-sm"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">
            When to Remind
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(Object.entries(REMINDER_PRESETS) as [ReminderPreset, { label: string; days: number }][]).map(
              ([key, preset]) => (
                <Button
                  key={key}
                  variant={selectedPreset === key ? "default" : "outline"}
                  size="sm"
                  className={cn(
                    "text-xs h-auto py-2",
                    selectedPreset === key && "ring-2 ring-primary"
                  )}
                  onClick={() => setSelectedPreset(key)}
                >
                  <div className="flex flex-col items-center gap-1">
                    {key === "tomorrow" && <Clock className="h-3 w-3" />}
                    {key === "3days" && <Calendar className="h-3 w-3" />}
                    {key === "nextWeek" && <Calendar className="h-3 w-3" />}
                    <span>{preset.label}</span>
                  </div>
                </Button>
              )
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleSchedule}>
            <Bell className="h-4 w-4 mr-1" />
            Set Reminder
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
