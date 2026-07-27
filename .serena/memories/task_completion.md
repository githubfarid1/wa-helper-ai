# Task Completion Checklist

## Verification Commands
```bash
# Type check
npm run type-check

# Lint
npm run lint

# Build verification
npm run build
```

## Manual Verification
- Extension loads in Chrome without errors
- Sidebar appears on WhatsApp Web
- Chat detection works on navigation
- Customer notes CRUD works
- Quick replies insert correctly
- AI provider connects (with valid API key)
- Reminders trigger notifications
- Export/Import functions correctly

## Pre-commit
- All linting passes
- Types are correct
- Build succeeds

## Verification Commands (TBD - no code yet)
```bash
# Lint
npm run lint

# Type check
npm run type-check  # or tsc --noEmit

# Tests
npm test

# Build verification
npm run build
```

## Manual Verification
- Extension loads in Chrome without errors
- Sidebar injects correctly into WhatsApp Web
- Chat detection works on navigation
- No console errors in WhatsApp Web

## Pre-commit
- All linting passes
- Types are correct
- Build succeeds