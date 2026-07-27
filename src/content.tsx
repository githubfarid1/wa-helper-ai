import type { PlasmoCSConfig, PlasmoGetOverlayAnchor, PlasmoGetStyle } from "plasmo"
import React from "react"
import { createRoot } from "react-dom/client"
import { Sidebar } from "./content/sidebar"
import "~/styles/globals.css"

// Plasmo config
export const config: PlasmoCSConfig = {
  matches: ["https://web.whatsapp.com/*"],
  all_frames: true,
}

// Get style
export const getStyle: PlasmoGetStyle = () => {
  const style = document.createElement("style")
  style.textContent = `
    #wa-helper-ai-sidebar {
      position: fixed !important;
      top: 0 !important;
      right: 0 !important;
      z-index: 99999 !important;
      pointer-events: auto !important;
    }
  `
  return style
}

// Create container for the sidebar
const CONTAINER_ID = "wa-helper-ai-sidebar"

function injectSidebar() {
  // Check if already injected
  if (document.getElementById(CONTAINER_ID)) {
    return
  }

  // Create container
  const container = document.createElement("div")
  container.id = CONTAINER_ID
  container.style.cssText = `
    position: fixed;
    top: 0;
    right: 0;
    z-index: 99999;
    pointer-events: auto;
  `

  // Add to body
  document.body.appendChild(container)

  // Render React app
  const root = createRoot(container)
  root.render(
    <React.StrictMode>
      <Sidebar />
    </React.StrictMode>
  )
}

// Wait for WhatsApp to load
function waitForWhatsApp(): Promise<void> {
  return new Promise((resolve) => {
    const check = () => {
      // Check for WhatsApp's main app container
      const appContainer =
        document.querySelector("#app") || document.querySelector("#main")
      if (appContainer) {
        resolve()
      } else {
        setTimeout(check, 500)
      }
    }
    check()
  })
}

// Initialize
async function init() {
  await waitForWhatsApp()

  // Small delay to ensure WhatsApp is fully loaded
  setTimeout(() => {
    injectSidebar()
  }, 1000)
}

// Start
init()
