# NexusOS — Modular AI Business Operating System

NexusOS is a modular, plugin-based SaaS Business Operating System that unifies core enterprise operations with an integrated AI copilot (**NOVA**) in a single workspace.

## Core Modules

Found in `src/components/modules/`:
- **Executive Dashboard** — High-level business KPIs and visual analytics (`recharts`).
- **NOVA AI Copilot** — Dedicated module + persistent drawer (`NovaDrawer`) powered by `@google/genai`.
- **Projects & Calendar** — Delivery tracking, schedules, and command palette navigation (`cmdk`).
- **CRM & Chat** — Customer pipelines and internal team communication.
- **HR, Finance & Inventory** — Operational back-office management modules.
- **Documents & Reports** — Centralized knowledge base and reporting views.
- **Admin, Settings & Marketplace** — Plugin marketplace, user profiles, and workspace governance.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, TanStack Start / Router / Query
- **UI & Visualization:** Tailwind CSS v4, Radix UI, Lucide Icons, Motion, Recharts
- **Backend & Auth:** Supabase (`@supabase/supabase-js`)
- **AI Integration:** Google GenAI SDK (`@google/genai`)
- **Validation & Forms:** React Hook Form + Zod

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Environment Variables

Configure your Supabase and Gemini credentials in `.env` before connecting live workspace data.
