// Initialize extension
export {}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === "install") {
    console.log("WA Helper installed")

    // Initialize default labels directly via storage
    const STORAGE_KEY = "wa_helper_labels"
    const result = await chrome.storage.local.get(STORAGE_KEY)
    const existing = result[STORAGE_KEY] || []

    if (existing.length === 0) {
      const now = Date.now()
      const defaultLabels = [
        { name: "VIP", color: "yellow" },
        { name: "Prospect", color: "blue" },
        { name: "Paid", color: "green" },
        { name: "Unpaid", color: "red" },
        { name: "Reseller", color: "purple" },
        { name: "Repeat Customer", color: "orange" },
      ].map((l) => ({
        ...l,
        id: generateId(),
        createdAt: now,
      }))

      await chrome.storage.local.set({ [STORAGE_KEY]: defaultLabels })
    }
  }
})

// Handle messages from content script and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case "GET_CURRENT_TAB":
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        sendResponse({ tab: tabs[0] })
      })
      return true

    case "OPEN_WHATSAPP":
      chrome.tabs.query({ url: "https://web.whatsapp.com/*" }, (tabs) => {
        if (tabs.length > 0) {
          chrome.tabs.update(tabs[0].id!, { active: true })
        } else {
          chrome.tabs.create({ url: "https://web.whatsapp.com" })
        }
      })
      sendResponse({ success: true })
      return true
  }
})
