import { storage } from "~/services/storage"

// Initialize extension
export {}
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === "install") {
    console.log("WA Helper AI installed")

    // Initialize default labels
    const { useLabelStore } = await import("~/storage/label-store")
    await useLabelStore.getState().initializeDefaults()
  }
})

// Handle alarms for reminders
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name.startsWith("reminder-")) {
    const reminderId = alarm.name.replace("reminder-", "")
    const reminders = await storage.getReminders()
    const reminder = reminders.find((r) => r.id === reminderId)

    if (reminder && reminder.status === "pending") {
      // Show notification
      chrome.notifications.create(`reminder-${reminderId}`, {
        type: "basic",
        iconUrl: chrome.runtime.getURL("assets/icon.png"),
        title: "WA Helper AI - Reminder",
        message: `${reminder.customerName}: ${reminder.message}`,
        priority: 2,
        requireInteraction: true,
      })

      // Update reminder status
      await storage.saveReminder({
        ...reminder,
        status: "triggered",
      })
    }
  }
})

// Handle notification clicks
chrome.notifications.onClicked.addListener(async (notificationId) => {
  if (notificationId.startsWith("reminder-")) {
    const reminderId = notificationId.replace("reminder-", "")

    // Open WhatsApp Web
    chrome.tabs.query({ url: "https://web.whatsapp.com/*" }, (tabs) => {
      if (tabs.length > 0) {
        chrome.tabs.update(tabs[0].id!, { active: true })
      } else {
        chrome.tabs.create({ url: "https://web.whatsapp.com" })
      }
    })

    // Clear notification
    chrome.notifications.clear(notificationId)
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

    case "GET_REMINDERS":
      storage.getReminders().then((reminders) => {
        sendResponse({ reminders })
      })
      return true

    case "CREATE_REMINDER":
      storage.saveReminder(message.reminder).then(() => {
        chrome.alarms.create(`reminder-${message.reminder.id}`, {
          when: message.reminder.scheduledAt,
        })
        sendResponse({ success: true })
      })
      return true

    case "COMPLETE_REMINDER":
      storage.getReminders().then(async (reminders) => {
        const reminder = reminders.find((r) => r.id === message.reminderId)
        if (reminder) {
          await storage.saveReminder({
            ...reminder,
            status: "completed",
            completedAt: Date.now(),
          })
          chrome.alarms.clear(`reminder-${message.reminderId}`)
        }
        sendResponse({ success: true })
      })
      return true

    case "DISMISS_REMINDER":
      storage.getReminders().then(async (reminders) => {
        const reminder = reminders.find((r) => r.id === message.reminderId)
        if (reminder) {
          await storage.saveReminder({
            ...reminder,
            status: "dismissed",
            dismissedAt: Date.now(),
          })
          chrome.alarms.clear(`reminder-${message.reminderId}`)
        }
        sendResponse({ success: true })
      })
      return true
  }
})

// Cleanup old reminders periodically
chrome.alarms.create("cleanup-reminders", {
  periodInMinutes: 60 * 24, // Daily
})

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === "cleanup-reminders") {
    const reminders = await storage.getReminders()
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000

    const activeReminders = reminders.filter(
      (r) =>
        r.status === "pending" ||
        r.createdAt > thirtyDaysAgo
    )

    if (activeReminders.length !== reminders.length) {
      await storage.saveReminder(activeReminders[0]) // Trigger save
      // Note: In production, implement proper bulk cleanup
    }
  }
})
