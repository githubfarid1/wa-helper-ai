import React, { useEffect, useState, useCallback } from "react"
import { useCustomerStore, useLabelStore, useQuickReplyStore } from "~/storage"
import { whatsappObserver, type ChatInfo } from "~/services/whatsapp"
import { CustomerPanel } from "./panels/customer-panel"
import { QuickReplyPanel } from "./panels/quick-reply-panel"
import { Button } from "~/components/ui/button"
import {
  User,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  PanelRightOpen,
  PanelRightClose,
} from "lucide-react"
import { cn } from "~/utils"

type ActivePanel = "customer" | "quick-reply"

export function Sidebar() {
  const [currentChat, setCurrentChat] = useState<ChatInfo | null>(null)
  const [isOpen, setIsOpen] = useState(true)
  const [activePanel, setActivePanel] = useState<ActivePanel>("customer")
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isReady, setIsReady] = useState(false)

  const { loadCustomers } = useCustomerStore()
  const { loadLabels, initializeDefaults } = useLabelStore()
  const { loadQuickReplies } = useQuickReplyStore()

  useEffect(() => {
    const init = async () => {
      await initializeDefaults() // Pastikan default label ada
      await Promise.all([loadCustomers(), loadLabels(), loadQuickReplies()])
      setIsReady(true)
    }
    init()

    whatsappObserver.start(
      (chat) => setCurrentChat(chat),
      () => {}
    )

    // Initial detect after WhatsApp loads
    const timer = setTimeout(() => {
      whatsappObserver.refresh()
    }, 2000)

    return () => {
      clearTimeout(timer)
      whatsappObserver.stop()
    }
  }, [])

  const toggleSidebar = () => setIsOpen(!isOpen)
  const toggleCollapse = () => setIsCollapsed(!isCollapsed)

  const navItems = [
    { id: "customer" as const, icon: User, label: "Customer" },
    { id: "quick-reply" as const, icon: MessageSquare, label: "Quick Reply" },
  ]

  const renderPanel = () => {
    // Still loading initial data
    if (!isReady) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mb-2" />
          <p className="text-sm text-center">Memuat data...</p>
        </div>
      )
    }

    // No chat or chat not detected properly
    if (!currentChat || !currentChat.contactName) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
          <User className="h-12 w-12 mb-2" />
          <p className="text-sm text-center">
            Buka chat di WhatsApp
          </p>
        </div>
      )
    }

    switch (activePanel) {
      case "customer":
        return <CustomerPanel chat={currentChat} />
      case "quick-reply":
        return <QuickReplyPanel onInsert={async (text) => await whatsappObserver.insertText(text)} />
      default:
        return null
    }
  }

  return (
    <>
      {!isOpen && (
        <button
          onClick={toggleSidebar}
          className="fixed right-4 top-4 z-50 rounded-lg bg-primary p-2 text-primary-foreground shadow-lg hover:bg-primary/90 transition-colors"
          style={{ position: "fixed" }}
        >
          <PanelRightOpen className="h-5 w-5" />
        </button>
      )}

      <div
        className={cn(
          "fixed right-0 top-0 h-screen bg-background border-l shadow-xl transition-all duration-300 z-40 flex",
          isOpen ? "translate-x-0" : "translate-x-full",
          isCollapsed ? "w-16" : "w-sidebar"
        )}
        style={{ position: "fixed" }}
      >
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

        {!isCollapsed && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <h2 className="font-semibold text-sm">WA Helper</h2>
              {currentChat?.contactName && (
                <div className="text-xs text-muted-foreground truncate max-w-[150px]">
                  {currentChat.contactName}
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4">{renderPanel()}</div>
          </div>
        )}
      </div>
    </>
  )
}
