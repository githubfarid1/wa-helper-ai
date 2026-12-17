import { type ConversationMessage } from "~/types"

export interface ChatInfo {
  contactName: string
  contactPhone: string
  isGroup: boolean
}

export type ChatChangeCallback = (chat: ChatInfo) => void
export type MessagesCallback = (messages: ConversationMessage[]) => void

export class WhatsAppObserver {
  private currentChat: ChatInfo | null = null
  private onChatChange: ChatChangeCallback | null = null
  private onMessagesUpdate: MessagesCallback | null = null
  private isObserving = false
  private pollInterval: ReturnType<typeof setInterval> | null = null

  start(
    onChatChange: ChatChangeCallback,
    onMessagesUpdate: MessagesCallback
  ): void {
    if (this.isObserving) return

    this.onChatChange = onChatChange
    this.onMessagesUpdate = onMessagesUpdate

    // Start polling for chat changes
    this.pollInterval = setInterval(() => {
      this.detectCurrentChat()
    }, 500)

    // Initial detect
    this.detectCurrentChat()
    this.isObserving = true
  }

  stop(): void {
    if (this.pollInterval) {
      clearInterval(this.pollInterval)
      this.pollInterval = null
    }
    this.isObserving = false
    this.currentChat = null
    this.onChatChange = null
    this.onMessagesUpdate = null
  }

  getCurrentChat(): ChatInfo | null {
    return this.currentChat
  }

  private detectCurrentChat(): void {
    try {
      const header = document.querySelector("#main header")
      if (!header) return

      const contactName = this.extractContactName(header)
      const contactPhone = this.extractPhoneNumber(header)
      const isGroup = this.detectIsGroup()

      const newChat: ChatInfo = {
        contactName: contactName,
        contactPhone,
        isGroup,
      }

      // Only update if chat actually changed
      if (
        !this.currentChat ||
        this.currentChat.contactName !== newChat.contactName ||
        this.currentChat.contactPhone !== newChat.contactPhone
      ) {
        this.currentChat = newChat
        this.onChatChange?.(newChat)
      }
    } catch (error) {
      console.error("Error detecting chat:", error)
    }
  }

  private extractContactName(header: Element): string {
    // Find span with title attribute (most reliable)
    const titleSpans = header.querySelectorAll("span[title]")
    for (const span of titleSpans) {
      const title = span.getAttribute("title")
      if (title && title.length > 1 && !this.isUIElement(span)) {
        return title
      }
    }

    // Fallback: first meaningful text in header
    const spans = header.querySelectorAll("span")
    for (const span of spans) {
      const text = span.textContent?.trim()
      if (
        text &&
        text.length > 1 &&
        text.length < 50 &&
        !this.isUIElement(span)
      ) {
        return text
      }
    }

    return ""
  }

  private extractPhoneNumber(header: Element): string {
    const spans = header.querySelectorAll("span[title]")
    for (const span of spans) {
      const title = span.getAttribute("title") || ""
      if (title.includes("+") || /\d{10,}/.test(title)) {
        return title
      }
    }
    return ""
  }

  private isUIElement(element: Element): boolean {
    const text = element.textContent?.trim() || ""
    if (text.length < 2) return true

    const uiTexts = [
      "WhatsApp", "Search", "New chat", "Menu", "Attach", "Send",
      "Type a message", "Search or start new chat", "Click here",
    ]

    if (uiTexts.some((ui) => text === ui)) return true

    const role = element.getAttribute("role")
    if (role === "button" || role === "img") return true

    if (element.closest("svg")) return true

    return false
  }

  private detectIsGroup(): boolean {
    const el = document.querySelector('[data-testid="group-info-drawer"]')
    if (el) return true

    const header = document.querySelector("#main header")
    if (header) {
      const text = header.textContent || ""
      if (/\d+\s*participant/i.test(text)) return true
    }

    return false
  }

  async insertText(text: string): Promise<void> {
    // Find the input element
    const inputSelectors = [
      '[data-testid="conversation-compose-box-input"]',
      '[data-testid="compose-box-input"]',
      'div[contenteditable="true"][data-tab]',
      '#main footer div[contenteditable="true"]',
      'div[contenteditable="true"][title]',
      'div[contenteditable="true"][role="textbox"]',
      '#main footer p.selectable-text',
      '#main footer div[contenteditable]',
    ]

    let inputElement: HTMLElement | null = null

    for (const selector of inputSelectors) {
      inputElement = document.querySelector(selector) as HTMLElement
      if (inputElement) break
    }

    if (!inputElement) {
      console.error("WA Helper: Input element not found")
      return
    }

    // Focus the input
    inputElement.focus()

    // Method 1: Try insertText command first (works on Chrome)
    let success = document.execCommand("insertText", false, text)

    if (success) return

    // Method 2: For Edge/Firefox - use clipboard + keyboard simulation
    try {
      await navigator.clipboard.writeText(text)

      // Simulate Ctrl+V
      const keydown = new KeyboardEvent("keydown", {
        key: "v",
        code: "KeyV",
        keyCode: 86,
        which: 86,
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      })
      inputElement.dispatchEvent(keydown)

      // Small delay then trigger paste event
      await new Promise((resolve) => setTimeout(resolve, 50))

      const pasteEvent = new ClipboardEvent("paste", {
        bubbles: true,
        cancelable: true,
      })
      inputElement.dispatchEvent(pasteEvent)

      const keyup = new KeyboardEvent("keyup", {
        key: "v",
        code: "KeyV",
        keyCode: 86,
        which: 86,
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      })
      inputElement.dispatchEvent(keyup)

    } catch (err) {
      // Method 3: Last resort - direct DOM manipulation
      const p = inputElement.querySelector("p") || inputElement
      const span = document.createElement("span")
      span.setAttribute("data-testid", "message-text")
      span.className = "selectable-text"
      span.textContent = text

      const selection = window.getSelection()
      if (selection) {
        const range = document.createRange()
        range.selectNodeContents(p)
        range.collapse(false)
        selection.removeAllRanges()
        selection.addRange(range)

        range.insertNode(span)
        range.setStartAfter(span)
        range.setEndAfter(span)
      }
    }

    // Trigger React input event
    inputElement.dispatchEvent(
      new Event("input", { bubbles: true })
    )
  }

  refresh(): void {
    this.detectCurrentChat()
  }
}

// Singleton instance
export const whatsappObserver = new WhatsAppObserver()
