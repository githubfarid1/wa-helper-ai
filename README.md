# WA Helper

Productivity assistant for WhatsApp Web.

## Features

- 📝 **Customer Notes** - Add notes to each WhatsApp contact
- 🏷️ **Labels** - Custom labels (VIP, Prospect, Paid, etc.)
- ⚡ **Quick Reply** - Reusable message templates with variables
- 💾 **Local Storage** - All data stored locally in your browser

## Tech Stack

- TypeScript
- React
- Plasmo Framework
- Tailwind CSS
- Zustand (State Management)
- Chrome Storage API

## Installation

### Prerequisites

- Node.js 18+
- npm

### Development

```bash
# Install dependencies
npm install

# Start development server (auto-rebuild on changes)
npm run dev
```

### Build for Production

```bash
npm run build
```

### Load in Chrome

1. Open `chrome://extensions`
2. Enable **Developer mode** (toggle at bottom left)
3. Click **Load unpacked**
4. Select the `build/chrome-mv3-prod` folder
5. Open `https://web.whatsapp.com/`

### Load in Microsoft Edge

1. Open `edge://extensions`
2. Enable **Developer mode** (toggle at bottom left)
3. Click **Load unpacked**
4. Select the `build/chrome-mv3-prod` folder
5. Open `https://web.whatsapp.com/`

> **Note:** Edge uses the same build as Chrome since it's Chromium-based.

## Project Structure

```
src/
├── components/          # Shared UI components
│   └── ui/             # Base UI components
├── content/            # Content script components
│   └── panels/         # Sidebar panels (Customer, Quick Reply)
├── hooks/              # Custom React hooks
├── services/           # Business logic
│   ├── storage/       # Chrome storage wrapper
│   └── whatsapp/      # WhatsApp DOM interaction
├── storage/            # Zustand stores
├── styles/             # Global CSS
├── types/              # TypeScript types
├── utils/              # Helper functions
├── content.tsx         # Content script entry
├── popup.tsx           # Extension popup
├── options.tsx         # Settings page
└── background.ts       # Background service worker
```

## Usage

### Customer Notes

1. Open a chat in WhatsApp Web
2. The sidebar appears on the right
3. Click **Tambah Customer** to create a customer record
4. Fill in notes: favorite product, last order, shipping preference, etc.
5. Add labels (VIP, Prospect, Paid, etc.)

### Quick Reply

1. Click the 💬 icon in the sidebar
2. Click **New** to create a template
3. Set a shortcut (e.g., `/price`) and content
4. Use `{{variable}}` syntax for dynamic values
5. Click a template to insert it into the chat

### Labels

Default labels are created automatically:
- **VIP** - Important customers
- **Prospect** - Potential customers
- **Paid** - Completed payment
- **Unpaid** - Pending payment
- **Reseller** - Resellers
- **Repeat Customer** - Returning customers

Add custom labels in Settings → Labels.

## Data Storage

All data is stored locally using `chrome.storage.local`:
- Customer records with notes
- Labels
- Quick reply templates

No data is sent to external servers.

## License

MIT
