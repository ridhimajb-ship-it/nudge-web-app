---
name: Nudge generated hook options
description: Orval-generated query hooks require queryKey in options when passing enabled flag.
---

**Why:** The generated hooks type `UseQueryOptions` requires `queryKey` as a non-optional field when passing any query options at all.

**How to apply:** Always pair `enabled` with the matching `queryKey` helper:
```ts
useGetDashboard(
  { month: currentMonth },
  { query: { enabled: !!user, queryKey: getGetDashboardQueryKey({ month: currentMonth }) } }
);
useListPendingReflections({
  query: { enabled: !!user, queryKey: getListPendingReflectionsQueryKey() },
});
```
