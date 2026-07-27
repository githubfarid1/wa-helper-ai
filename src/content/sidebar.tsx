import React, { useEffect, useState } from "react"
import { useUIStore, useCustomerStore, useLabelStore } from "~/storage"
import { whatsappObserver, type ChatInfo } from "~/services/whatsapp"
import { CustomerPanel } from "./panels/customer-panel"
import { QuickReplyPanel } from "./panels/quick-reply-panel"
import { AIPanel } from "./panels/ai-panel"
import { ReminderPanel } from "./panels/reminder-panel"
import { SearchPanel } from "./panels/search-panel"
import { SettingsPanel } from "./panels/settings-panel"
import { Button } from "~/components/ui/button"
import {
  User,
  MessageSquare,
  Sparkles,
  Bell,
  Search,
  Settings,
  ChevronLeft,
  ChevronRight,
  PanelRightOpen,
  PanelRightClose,
} from "lucide-react"
import { cn } from "~/utils"

type ActivePanel =
  | "customer"
  | "quick-reply"
  | "ai"
  | "reminder"
  | "search"
  | "settings"

export function Sidebar() {
  const [currentChat, setCurrentChat] = useState<ChatInfo | null>(null)
  const [isOpen, setIsOpen] = useState(true)
  const [activePanel, setActivePanel] = useState<ActivePanel>("customer")
  const [isCollapsed, setIsCollapsed] = useState(false)

  useEffect(() => {
    // Start observing WhatsApp
    whatsappObserver.start(
      (chat) => setCurrentChat(chat),
      () => {} // Messages update handler
    )

    return () => {
      whatsappObserver.stop()
    }
  }, [])

  const toggleSidebar = () => setIsOpen(!isOpen)
  const toggleCollapse = () => setIsCollapsed(!isCollapsed)

  const navItems = [
    { id: "customer" as const, icon: User, label: "Customer" },
    { id: "quick-reply" as const, icon: MessageSquare, label: "Quick Reply" },
    { id: "ai" as const, icon: Sparkles, label: "AI" },
    { id: "reminder" as const, icon: Bell, label: "Reminder" },
    { id: "search" as const, icon: Search, label: "Search" },
    { id: "settings" as const, icon: Settings, label: "Settings" },
  ]

  const renderPanel = () => {
    if (!currentChat && activePanel === "customer") {
      return (
        <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
          <User className="h-12 w-12 mb-2" />
          <p className="text-sm">Select a chat to view customer info</p>
        </div>
      )
    }

    switch (activePanel) {
      case "customer":
        return <CustomerPanel chat={currentChat!} />
      case "quick-reply":
        return <QuickReplyPanel onInsert={(text) => whatsappObserver.insertText(text)} />
      case "ai":
        return <AIPanel chat={currentChat!} onInsert={(text) => whatsappObserver.insertText(text)} />
      case "reminder":
        return <ReminderPanel chat={currentChat!} />
      case "search":
        return <SearchPanel />
      case "settings":
        return <SettingsPanel />
      default:
        return null
    }
  }

  return (
    <>
      {/* Toggle Button */}
      {!isOpen && (
        <button
          onClick={toggleSidebar}
          className="fixed right-4 top-4 z-50 rounded-lg bg-primary p-2 text-primary-foreground shadow-lg hover:bg-primary/90 transition-colors"
          style={{ position: "fixed" }}
        >
          <PanelRightOpen className="h-5 w-5" />
        </button>
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed right-0 top-0 h-screen bg-background border-l shadow-xl transition-all duration-300 z-40 flex",
          isOpen ? "translate-x-0" : "translate-x-full",
          isCollapsed ? "w-16" : "w-sidebar"
        )}
        style={{ position: "fixed" }}
      >
        {/* Navigation Rail */}
        <div className="flex flex-col items-center py-4 gap-1 border-r bg-muted/30">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 mb-2"
            onClick={toggleCollapse}
          >
            {isCollapsed ? (
              <ChevronLeft className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </Button>

          {navItems.map((item) => (
            <Button
              key={item.id}
              variant={activePanel === item.id ? "secondary" : "ghost"}
              size="icon"
              className="h-10 w-10"
              onClick={() => setActivePanel(item.id)}
              title={item.label}
            >
              <item.icon className="h-5 w-5" />
            </Button>
          ))}

          <div className="flex-1" />

          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            onClick={toggleSidebar}
            title="Close Sidebar"
          >
            <PanelRightClose className="h-5 w-5" />
          </Button>
        </div>

        {/* Main Content */}
        {!isCollapsed && (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <h2 className="font-semibold text-sm">WA Helper AI</h2>
              </div>
              {currentChat && (
                <div className="text-xs text-muted-foreground truncate max-w-[150px]">
                  {currentChat.contactName}
                </div>
              )}
            </div>

            {/* Panel Content */}
            <div className="flex-1 overflow-y-auto p-4">{renderPanel()}</div>
          </div>
        )}
      </div>
    </>
  )
}
