You are a senior Chrome Extension engineer and SaaS architect.

Build a production-ready Chrome Extension called **WA Helper AI**.

## Objective

Create an AI-powered productivity assistant for WhatsApp Web.

This extension MUST improve user productivity WITHOUT violating WhatsApp policies.

It should NEVER automatically send messages.

Instead, it should assist users by generating replies, organizing customer information, and providing productivity tools.

Use Manifest V3.

---

## Tech Stack

- TypeScript
- React
- Plasmo Framework
- Tailwind CSS
- Chrome Storage API
- Background Service Worker
- Content Script
- Vite
- Zustand for state management
- React Query
- shadcn/ui components
- Lucide Icons

Project must be modular and scalable.

---

## Folder Structure

Create clean architecture.

Example:

src/

components/

hooks/

services/

storage/

pages/

content/

background/

popup/

options/

types/

utils/

api/

---

## Features

### 1. Customer Notes

Each WhatsApp contact can have notes.

Example:

- Favorite product
- Last order
- Shipping preference
- Internal remark

Store locally using chrome.storage.

Future-ready for cloud sync.

---

### 2. Labels

Allow custom labels.

Examples:

VIP

Prospect

Paid

Unpaid

Reseller

Repeat Customer

Labels appear beside contact name.

---

### 3. Quick Reply

Users can create reusable templates.

Examples:

/price

/tracking

/payment

/thanks

Typing shortcut inserts template.

Support variables.

Example:

Hello {{customer}}

Your tracking number is {{tracking}}.

---

### 4. AI Reply

Add a button:

✨ Generate Reply

When clicked:

Collect latest conversation.

Send to AI API.

Generate polite reply.

Insert into textbox.

Never send automatically.

---

### 5. AI Summary

Generate summary:

Customer wants

Purchase history

Pending issue

Sentiment

Last discussed product

---

### 6. Follow-up Reminder

User can click:

Remind tomorrow

Remind in 3 days

Remind next week

Background service checks reminders.

Show Chrome notification.

---

### 7. Search

Search customers by:

Name

Label

Notes

Phone

---

### 8. Export

Export customer notes to:

JSON

CSV

---

### 9. Import

Import customer database.

---

### 10. Dashboard Popup

Popup displays:

Today's reminders

VIP customers

Recent chats

Quick templates

Open Settings

---

### 11. Settings

Theme

AI Provider

API Key

Language

Backup

Restore

---

## AI Providers

Create provider abstraction.

Support:

OpenAI

Gemini

OpenRouter

Ollama

Anthropic

Adding providers should require minimal changes.

---

## UI

Modern SaaS style.

Rounded cards.

Soft shadows.

Dark mode.

Responsive.

Minimal.

Inspired by Linear, Notion and Raycast.

---

## Content Script

Inject side panel inside WhatsApp Web.

Panel width:

380px

Collapsible.

Do not modify existing WhatsApp behavior.

---

## Security

Never store API Keys in plain text.

Never collect user data.

No tracking.

No analytics.

No auto messaging.

No scraping beyond active conversation.

---

## Performance

Lazy loading.

Virtualized lists.

Debounced search.

Memoized components.

---

## Code Quality

SOLID principles.

Reusable components.

Typed interfaces.

No duplicated code.

Comments only where necessary.

---

## Deliverables

Generate the project step by step.

First:

Architecture

Then:

Folder structure

Then:

Manifest

Then:

Background Service

Then:

Content Script

Then:

React Components

Then:

Storage Layer

Then:

AI Layer

Then:

Build Instructions

Do NOT skip steps.

Wait after each major section before continuing.