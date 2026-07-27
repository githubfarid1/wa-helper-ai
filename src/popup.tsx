import React, { useEffect, useState } from "react"
import { useReminderStore, useCustomerStore, useQuickReplyStore, useSettingsStore } from "~/storage"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { Button } from "~/components/ui/button"
import { Badge } from "~/components/ui/badge"
import {
  Bell,
  Star,
  MessageSquare,
  Clock,
  ExternalLink,
  Sparkles,
  Settings,
  Users,
} from "lucide-react"
import { formatRelativeTime, cn } from "~/utils"
import "~/styles/globals.css"

export default function Popup() {
  const { reminders, loadReminders, getTodayReminders } = useReminderStore()
  const { customers, loadCustomers } = useCustomerStore()
  const { quickReplies, loadQuickReplies } = useQuickReplyStore()
  const { loadSettings } = useSettingsStore()

  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setIsLoading(true)
    await Promise.all([
      loadReminders(),
      loadCustomers(),
      loadQuickReplies(),
      loadSettings(),
    ])
    setIsLoading(false)
  }

  const todayReminders = getTodayReminders()
  const vipCustomers = customers.filter((c) => c.isVIP)
  const recentCustomers = [...customers]
    .sort((a, b) => (b.lastContactedAt || 0) - (a.lastContactedAt || 0))
    .slice(0, 5)

  const openWhatsApp = () => {
    chrome.runtime.sendMessage({ type: "OPEN_WHATSAPP" })
    window.close()
  }

  const openSettings = () => {
    chrome.runtime.openOptionsPage()
  }

  if (isLoading) {
    return (
      <div className="w-80 h-96 flex items-center justify-center">
        <div className="animate-spin">
          <Sparkles className="h-8 w-8 text-primary" />
        </div>
      </div>
    )
  }

  return (
    <div className="w-80 max-h-[600px] overflow-y-auto bg-background p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-primary" />
          <h1 className="font-bold text-lg">WA Helper AI</h1>
        </div>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={openSettings}>
            <Settings className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={openWhatsApp}>
            <ExternalLink className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Today's Reminders */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Today's Reminders
            {todayReminders.length > 0 && (
              <Badge variant="destructive" className="ml-auto">
                {todayReminders.length}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {todayReminders.length > 0 ? (
            <div className="space-y-2">
              {todayReminders.slice(0, 3).map((reminder) => (
                <div
                  key={reminder.id}
                  className="flex items-center gap-2 p-2 rounded-lg bg-muted"
                >
                  <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">
                      {reminder.customerName}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {reminder.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground text-center py-2">
              No reminders for today
            </p>
          )}
        </CardContent>
      </Card>

      {/* VIP Customers */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            VIP Customers
            <Badge variant="secondary" className="ml-auto">
              {vipCustomers.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {vipCustomers.length > 0 ? (
            <div className="space-y-2">
              {vipCustomers.slice(0, 5).map((customer) => (
                <div
                  key={customer.id}
                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted cursor-pointer"
                  onClick={openWhatsApp}
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 shrink-0">
                    <span className="text-xs font-semibold text-primary">
                      {customer.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">
                      {customer.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {customer.phone}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground text-center py-2">
              No VIP customers yet
            </p>
          )}
        </CardContent>
      </Card>

      {/* Quick Templates */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Quick Templates
            <Badge variant="secondary" className="ml-auto">
              {quickReplies.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {quickReplies.length > 0 ? (
            <div className="space-y-1">
              {quickReplies.slice(0, 5).map((reply) => (
                <div
                  key={reply.id}
                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted"
                >
                  <Badge variant="secondary" className="text-xs shrink-0">
                    {reply.shortcut}
                  </Badge>
                  <span className="text-xs truncate">{reply.title}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground text-center py-2">
              No templates created yet
            </p>
          )}
        </CardContent>
      </Card>

      {/* Recent Chats */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Users className="h-4 w-4" />
            Recent Chats
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentCustomers.length > 0 ? (
            <div className="space-y-2">
              {recentCustomers.map((customer) => (
                <div
                  key={customer.id}
                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted cursor-pointer"
                  onClick={openWhatsApp}
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted shrink-0">
                    <span className="text-xs font-semibold">
                      {customer.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">
                      {customer.name}
                    </p>
                    {customer.lastContactedAt && (
                      <p className="text-xs text-muted-foreground">
                        {formatRelativeTime(customer.lastContactedAt)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground text-center py-2">
              No recent chats
            </p>
          )}
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="text-center text-xs text-muted-foreground">
        <p>WA Helper AI v0.1.0</p>
      </div>
    </div>
  )
}
