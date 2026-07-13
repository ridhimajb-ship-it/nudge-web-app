---
name: Nudge AI client setup
description: All three OpenAI sub-clients must fall back to OPENAI_API_KEY when Replit AI Integration env vars are absent.
---

The `lib/integrations-openai-ai-server` package has three client files:
- `src/client.ts`
- `src/audio/client.ts`
- `src/image/client.ts`

All three originally checked for `AI_INTEGRATIONS_OPENAI_BASE_URL` and threw if absent.

**Why:** The Replit AI Integrations OpenAI proxy requires those vars. Nudge uses the user's own `OPENAI_API_KEY` instead (declined AI Integrations during setup).

**How to apply:** Each client should use:
```ts
const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY ?? process.env.OPENAI_API_KEY;
const baseURL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
if (!apiKey) throw new Error("OPENAI_API_KEY must be set.");
export const openai = new OpenAI({ apiKey, ...(baseURL ? { baseURL } : {}) });
```
