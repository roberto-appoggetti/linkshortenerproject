---
description: Data fetching conventions — server components only, via helper functions in /data that wrap Drizzle queries
applyTo: "app/**/*.ts,app/**/*.tsx,components/**/*.ts,components/**/*.tsx,data/**/*.ts,lib/**/*.ts"
---

# Data Fetching Guidelines

All data fetching in this app is done in **Server Components**, through **helper functions in the `/data` directory**. There is no other way to fetch data.

## Rules

1. **Server Components only.** Fetch data exclusively in Server Components. Do not fetch data in Client Components (`'use client'`), `useEffect`, SWR/React Query, Route Handlers consumed by the client, or any other client-side mechanism.
2. **Use `/data` helpers.** Every query lives in a helper function in the [data/](../../data) directory (e.g. `data/links.ts`). Server Components call these helpers; they never query the database themselves.
3. **Helpers wrap Drizzle.** Helpers are thin wrappers around Drizzle ORM queries using `db` from [db/index.ts](../../db/index.ts) and the tables in [db/schema.ts](../../db/schema.ts).
4. **No Drizzle or raw SQL in components.** Do not import `db`, `drizzle-orm`, `drizzle-orm/*` or the schema, and do not write raw SQL (`sql` template, `db.execute`), anywhere under `app/` or `components/`. Only files in `/data` (and `db/`) may do so.
5. **Helpers are server-only.** Start each helper file with `import 'server-only'` so it can never be bundled into a Client Component.
6. **User-scoped data.** Per [auth.instructions.md](./auth.instructions.md), helpers that return user-owned data must take `userId` as an argument and filter by it in the query. The Server Component obtains `userId` from Clerk (`await auth()`) and passes it in. Never read it from request params, bodies or client input, and never call `auth()` inside a `'use cache'` function.
7. **Typed, explicit helpers.** Give each helper a descriptive name (`getLinksByUserId`, `getLinkBySlug`), explicit parameters and a return type inferred from Drizzle (`typeof table.$inferSelect`) or declared explicitly. Select only the columns needed when practical.
8. **Mutations.** Writes (insert/update/delete) also live in `/data` helpers and are invoked from Server Actions, which are the only mutation entry point. Server Actions follow the same rules: no direct Drizzle or raw SQL.
9. **Cache Components.** `cacheComponents: true` is enabled. Wrap Server Components that await data in `<Suspense>` close to the data-dependent UI, and pass any request-specific values (such as `userId`) in as arguments if using `'use cache'`.

## Example

```ts
// data/links.ts
import 'server-only';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { links } from '@/db/schema';

export async function getLinksByUserId(userId: string) {
  return db.select().from(links).where(eq(links.userId, userId));
}
```

```tsx
// app/dashboard/page.tsx (Server Component)
import { auth } from '@clerk/nextjs/server';
import { getLinksByUserId } from '@/data/links';

export default async function DashboardPage() {
  const { userId } = await auth.protect();
  const links = await getLinksByUserId(userId);
  return <LinkList links={links} />;
}
```

## Don'ts

- No `db` or Drizzle imports in `app/` or `components/`.
- No raw SQL outside `/data` helpers.
- No `fetch`-ing your own API routes from Server Components to get data; call the helper directly.
- No data fetching in Client Components; pass data down from a Server Component as props.
