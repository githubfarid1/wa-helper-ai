# Code Conventions

## File Structure
- Entry points: `src/content.tsx`, `src/popup.tsx`, `src/options.tsx`, `src/background.ts`
- Components: `src/components/` (shared), `src/content/panels/` (sidebar panels)
- State: `src/storage/` (Zustand stores)
- Services: `src/services/` (AI, storage, WhatsApp)
- Types: `src/types/`

## Naming
- Files: kebab-case (`customer-card.tsx`)
- Components: PascalCase (`CustomerCard`)
- Functions/variables: camelCase
- Constants: UPPER_SNAKE_CASE
- Types/Interfaces: PascalCase

## Component Pattern
- Functional components with hooks
- Props interfaces defined inline or exported
- shadcn/ui style components in `src/components/ui/`

## State Management
- Zustand stores in `src/storage/`
- One store per domain (customers, labels, reminders, etc.)
- Async actions with loading states

## Styling
- Tailwind CSS with CSS variables
- `cn()` utility for class merging
- Dark mode support via `.dark` class

## General
- Project is in planning phase - conventions TBD
- Follow Next.js best practices for backend
- Follow browser extension Manifest V3 guidelines

## Naming (Expected)
- Files: kebab-case
- Components: PascalCase
- Functions/variables: camelCase
- Constants: UPPER_SNAKE_CASE

## API Design
- RESTful endpoints
- JWT authentication
- Role-based access control

## Extension Design
- Content script isolation
- No global namespace pollution
- Efficient DOM observation (MutationObserver)