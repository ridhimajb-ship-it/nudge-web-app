# Nudge

An AI-powered behavioral spending journal for Gen Z. Instead of "where did your money go?" it asks "why did you spend it?" — mood tracking, purchase reasons, 7-day reflections, behavioral insights, spending personality, and AI-written monthly reflections.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/nudge run dev` — run the frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `SESSION_SECRET` — session signing secret
- Required env: `OPENAI_API_KEY` — for AI-powered dashboard summaries, monthly reflections

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + shadcn/ui + Recharts
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Auth: Replit Auth (OIDC/PKCE via `@workspace/replit-auth-web`)
- AI: OpenAI (`@workspace/integrations-openai-ai-server`)
- Validation: Zod (zod/v4), drizzle-zod
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/db/src/schema/nudge.ts` — Expenses, Reflections, Challenges tables
- `lib/db/src/schema/auth.ts` — Auth/sessions tables
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/nudge/src/` — React frontend

## Architecture decisions

- Behavioral data (mood, purchaseReason) stored on the Expense record itself for easy querying
- 7-day reflections are pulled by filtering expenses older than 7 days that lack a reflection record
- AI features (dashboard summary, monthly reflection) are non-blocking — if AI fails, fallback text is returned
- Challenges are generated per-week, personalized based on recent spending patterns
- Personality types are computed on-the-fly from spending data, not stored

## Product

- Log expenses with amount, category, merchant, date/time, mood, and purchase reason
- 7 days later: reflect on whether you'd buy again
- Dashboard: monthly total, category breakdown, spending trend, mood breakdown, AI summary
- Behavioral insights: late-night spending, impulse patterns, satisfaction/regret analysis
- Spending personality: Night Owl, Coffee Lover, Impulse Shopper, Mindful Spender, etc.
- Gentle weekly challenges: contextually generated from spending patterns
- Monthly AI reflection: warm, encouraging, never shaming

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any OpenAPI spec change, run codegen before modifying routes or frontend
- The `@workspace/replit-auth-web` package uses `import.meta.env.BASE_URL` — needs vite/client types
- The OpenAI client falls back to `OPENAI_API_KEY` when Replit AI Integration env vars aren't set
- The `amount` field is stored as `numeric` in Postgres (string from Drizzle) — always `parseFloat()` it

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
