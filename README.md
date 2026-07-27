# WA Helper AI

AI-powered productivity assistant for WhatsApp Web.

## Features

- 📝 **Customer Notes** - Add notes to each WhatsApp contact
- 🏷️ **Labels** - Custom labels (VIP, Prospect, Paid, etc.)
- ⚡ **Quick Reply** - Reusable message templates with variables
- 🤖 **AI Reply** - Generate smart replies using AI
- 📊 **AI Summary** - Summarize conversations instantly
- ⏰ **Follow-up Reminders** - Never miss a follow-up
- 🔍 **Search** - Find customers by name, label, notes, or phone
- 📤 **Export/Import** - Backup and restore your data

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
- npm or pnpm

### Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### Build for Production

```bash
# Build the extension
npm run build

# Package for distribution
npm run package
```

### Load in Chrome

1. Open `chrome://extensions`
2. Enable "Developer mode" (top right)
3. Click "Load unpacked"
4. Select the `build/chrome-mv3-prod` folder

## Project Structure

```
src/
├── components/          # Shared UI components
│   └── ui/             # shadcn/ui components
├── content/            # Content script components
│   └── panels/         # Sidebar panels
├── hooks/              # Custom React hooks
├── services/           # Business logic
│   ├── ai/            # AI provider abstraction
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

## AI Providers

WA Helper AI supports multiple AI providers:

- **OpenAI** - GPT-4, GPT-3.5
- **Gemini** - Google AI
- **Anthropic** - Claude
- **OpenRouter** - Multi-model gateway
- **Ollama** - Local LLMs

Configure your API keys in the extension settings.

## Usage

1. Open WhatsApp Web
2. The WA Helper AI sidebar will appear on the right
3. Click on any chat to view customer info
4. Use the navigation icons to switch between features

### Quick Reply

Type `/` followed by your shortcut to insert templates:
- `/price` - Price inquiry response
- `/tracking` - Tracking number template
- `/thanks` - Thank you message

### AI Features

1. Click the ✨ icon in the sidebar
2. Select a chat
3. Click "Generate Reply" or "AI Summary"
4. Review and insert the generated content

### Reminders

1. Open a customer chat
2. Click the bell icon
3. Choose when to be reminded
4. Get Chrome notifications at the scheduled time

## Security

- API keys are encrypted in Chrome Storage
- No external analytics or tracking
- No automatic message sending
- Only reads visible messages (no scraping)

## License

MIT

## Support

For issues and feature requests, please open an issue on GitHub.
