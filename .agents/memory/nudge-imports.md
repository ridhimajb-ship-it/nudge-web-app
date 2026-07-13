---
name: Nudge non-public imports
description: Never import from the internal generated path of api-client-react; use inline types instead.
---

**Why:** `@workspace/api-client-react/src/generated/api.schemas` is an internal path and not resolvable via TypeScript module resolution in consuming packages.

**How to apply:** If you need a generated enum/union type (e.g. `ExpenseInputCategory`, `ReflectionInputResponse`), define it as an inline literal union type in the consuming file rather than importing from the internal path. The generated Zod schemas in `@workspace/api-zod` are a public re-export and are safe to import.
