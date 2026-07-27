import { type ConversationMessage } from "~/types"
import { debounce } from "~/utils"

export interface ChatInfo {
  contactName: string
  contactPhone: string
  isGroup: boolean
}

export type ChatChangeCallback = (chat: ChatInfo) => void
export type MessagesCallback = (messages: ConversationMessage[]) => void

export class WhatsAppObserver {
  private observer: MutationObserver | null = null
  private currentChat: ChatInfo | null = null
  private onChatChange: ChatChangeCallback | null = null
  private onMessagesUpdate: MessagesCallback | null = null
  private debouncedDetectChat: () => void
  private debouncedExtractMessages: () => void
  private isObserving = false

  constructor() {
    this.debouncedDetectChat = debounce(() => this.detectCurrentChat(), 300)
    this.debouncedExtractMessages = debounce(
      () => this.extractVisibleMessages(),
      500
    )
  }

  start(
    onChatChange: ChatChangeCallback,
    onMessagesUpdate: MessagesCallback
  ): void {
    if (this.isObserving) return

    this.onChatChange = onChatChange
    this.onMessagesUpdate = onMessagesUpdate

    // Wait for WhatsApp to load
    this.waitForWhatsApp().then(() => {
      this.setupObserver()
      this.detectCurrentChat()
      this.isObserving = true
    })
  }

  stop(): void {
    if (this.observer) {
      this.observer.disconnect()
      this.observer = null
    }
    this.isObserving = false
    this.currentChat = null
    this.onChatChange = null
    this.onMessagesUpdate = null
  }

  getCurrentChat(): ChatInfo | null {
    return this.currentChat
  }

  private async waitForWhatsApp(): Promise<void> {
    return new Promise((resolve) => {
      const check = () => {
        const chatHeader = document.querySelector(
          '[data-testid="conversation-header"]'
        )
        if (chatHeader) {
          resolve()
        } else {
          setTimeout(check, 500)
        }
      }
      check()
    })
  }

  private setupObserver(): void {
    this.observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "childList" && mutation.addedNodes.length > 0) {
          this.debouncedDetectChat()
          this.debouncedExtractMessages()
        }
      }
    })

    // Observe the main chat area
    const mainPanel = document.querySelector('#main') || document.body
    this.observer.observe(mainPanel, {
      childList: true,
      subtree: true,
    })
  }

  private detectCurrentChat(): void {
    try {
      // Get contact name from header
      const headerTitle = document.querySelector(
        '[data-testid="conversation-header"] span[title]'
      )
      const contactName =
        headerTitle?.getAttribute("title") ||
        headerTitle?.textContent ||
        "Unknown"

      // Get phone number (if available)
      const phoneElement = document.querySelector(
        '[data-testid="conversation-info-header"] span[title]'
      )
      const contactPhone = phoneElement?.getAttribute("title") || ""

      // Check if it's a group
      const groupIcon = document.querySelector(
        '[data-testid="group-info-drawer"]'
      )
      const isGroup = !!groupIcon

      const newChat: ChatInfo = {
        contactName,
        contactPhone,
        isGroup,
      }

      // Check if chat changed
      if (
        !this.currentChat ||
        this.currentChat.contactName !== newChat.contactName ||
        this.currentChat.contactPhone !== newChat.contactPhone
      ) {
        this.currentChat = newChat
        this.onChatChange?.(newChat)
        this.extractVisibleMessages()
      }
    } catch (error) {
      console.error("Error detecting chat:", error)
    }
  }

  private extractVisibleMessages(): void {
    try {
      const messageElements = document.querySelectorAll(
        '[data-testid="msg-container"]'
      )

      const messages: ConversationMessage[] = []

      messageElements.forEach((element, index) => {
        const textElement = element.querySelector(
          '[data-testid="conversation-text"]'
        )
        const timeElement = element.querySelector(
          '[data-testid="msg-time"]'
        )

        const content = textElement?.textContent || ""
        const timeStr = timeElement?.textContent || ""

        // Determine sender
        const isOutgoing = element.classList.contains("message-out")
        const sender = isOutgoing ? "me" : "them"

        // Parse time (simplified)
        const now = Date.now()
        const timestamp = now - index * 60000 // Approximate

        if (content) {
          messages.push({
            id: `msg-${index}`,
            sender,
            content,
            timestamp,
          })
        }
      })

      this.onMessagesUpdate?.(messages)
    } catch (error) {
      console.error("Error extracting messages:", error)
    }
  }

  insertText(text: string): void {
    const inputElement = document.querySelector(
      '[data-testid="conversation-compose-box-input"]'
    ) as HTMLElement

    if (inputElement) {
      // Focus the input
      inputElement.focus()

      // Use execCommand for compatibility
      document.execCommand("insertText", false, text)

      // Trigger input event
      const event = new Event("input", { bubbles: true })
      inputElement.dispatchEvent(event)
    }
  }

  refresh(): void {
    this.detectCurrentChat()
    this.extractVisibleMessages()
  }
}

// Singleton instance
export const whatsappObserver = new WhatsAppObserver()
