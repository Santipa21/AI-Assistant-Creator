# Groq Chat

A ChatGPT-style AI chat interface powered by Groq's API — fast, client-side only, no backend required.

## Run & Operate

- `pnpm --filter @workspace/groq-chat run dev` — run the frontend (port assigned by workflow)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS
- Routing: wouter
- Icons: lucide-react
- Markdown: react-markdown + remark-gfm
- Syntax highlighting: react-syntax-highlighter
- State: React hooks only (no external state library)
- Persistence: localStorage only (no database)

## Where things live

- `artifacts/groq-chat/src/` — all frontend source
- `artifacts/groq-chat/src/App.tsx` — main app layout
- `artifacts/groq-chat/src/index.css` — theme + Tailwind base
- `artifacts/groq-chat/src/components/` — UI components
- `artifacts/groq-chat/src/hooks/` — custom hooks

## Architecture decisions

- Fully static/client-side — no backend needed, deploys to any static host
- Groq API called directly from browser via fetch to `https://api.groq.com/openai/v1/chat/completions`
- Conversations persisted in `localStorage` under `groq_conversations`
- API key stored in `localStorage` under `groq_api_key`
- AbortController used to cancel in-flight requests

## Product

- Multi-conversation chat with a sidebar (create, rename, delete chats)
- Markdown rendering with syntax-highlighted code blocks and copy button
- API key management with show/hide toggle
- Dark/light mode toggle, persisted to localStorage
- Streaming-style typing indicator
- Auto-scroll, multiline input (Enter sends, Shift+Enter = newline)
- Friendly inline error messages for all Groq API errors

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- All `red` CSS placeholders in `index.css` must be replaced with real HSL values or the page renders broken
- Groq API key is user-supplied and stored client-side only — never sent to any server
- After any OpenAPI spec change, re-run codegen (not needed for this project — no backend)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
