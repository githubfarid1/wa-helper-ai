# Core Project Overview

## Project Identity
- **Name**: wa-helper-ai
- **Purpose**: WhatsApp Web helper with AI capabilities
- **Status**: Implementation complete - Chrome Extension with Plasmo Framework

## Project Identity
- **Name**: wa-helper-ai
- **Purpose**: WhatsApp Web helper with AI capabilities
- **Status**: Early planning stage (no code yet)

## Architecture
Two main components:
1. **Backend API** (`mem:backend/core`) - Next.js REST API
2. **Browser Extension** (`mem:extension/core`) - Content script for WhatsApp Web

## Key Files
- `ai.MD` - Backend API requirements
- `whatsapp-integration.MD` - Extension requirements
- `mvp.MD` - MVP scope (empty)
- `saas.MD` - SaaS considerations
- `prompt.MD` - AI prompt design (empty)

## Related Memories
- Tech stack details: `mem:tech_stack`
- Development commands: `mem:suggested_commands`
- Code conventions: `mem:conventions`
- Task completion checklist: `mem:task_completion`

## Project-Wide Invariants
- Extension must never interfere with WhatsApp functionality
- Read visible messages only (no background scraping)
- Efficient DOM mutation observation required