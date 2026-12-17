import React, { useEffect, useState } from "react"
import { useCustomerStore, useQuickReplyStore, useSettingsStore } from "~/storage"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { Button } from "~/components/ui/button"
import { Badge } from "~/components/ui/badge"
import {
  Star,
  MessageSquare,
  ExternalLink,
  Users,
} from "lucide-react"
import { formatRelativeTime } from "~/utils"
import "~/styles/globals.css"

export default function Popup() {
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
      loadCustomers(),
      loadQuickReplies(),
      loadSettings(),
    ])
    setIsLoading(false)
  }

  const vipCustomers = customers.filter((c) => c.isVIP)
  const recentCustomers = [...customers]
    .sort((a, b) => (b.lastContactedAt || 0) - (a.lastContactedAt || 0))
    .slice(0, 5)

  const openWhatsApp = () => {
    chrome.runtime.sendMessage({ type: "OPEN_WHATSAPP" })
    window.close()
  }

  if (isLoading) {
    return (
      <div className="w-80 h-96 flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="w-80 max-h-[600px] overflow-y-auto bg-background p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-lg">WA Helper</h1>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={openWhatsApp}>
          <ExternalLink className="h-4 w-4" />
        </Button>
      </div>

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
        <p>WA Helper v0.1.0</p>
      </div>
    </div>
  )
}
