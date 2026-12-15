---
description: Data mutation conventions — Server Actions only, called from Client Components, strictly typed and Zod-validated arguments (never FormData), delegating writes to /data helpers
applyTo: "app/**/*.ts,app/**/*.tsx,components/**/*.ts,components/**/*.tsx,data/**/*.ts,lib/**/*.ts"
---

# Data Mutation Guidelines

All data mutations (insert/update/delete) in this app are done through **Server Actions**, called from **Client Components**, which delegate to **helper functions in the `/data` directory** that wrap Drizzle ORM queries. There is no other way to mutate data.

## Rules

1. **Server Actions only.** Do not mutate data from Route Handlers, Server Components, `useEffect`, or any other mechanism.
2. **Called from Client Components.** Server Actions are invoked from Client Components (`'use client'`), e.g. in event handlers or via `useTransition`, passing plain typed values.
3. **Colocated `actions.ts` files.** Put Server Actions in a file named `actions.ts` colocated with the route that uses them (e.g. `app/dashboard/actions.ts`). Start the file with `'use server'`.
4. **Strictly typed arguments.** Every Server Action parameter must have an explicit, specific TypeScript type (e.g. `{ url: string; slug?: string }`). **Never use `FormData`** as a parameter type, and never use `any` or loose `Record<string, unknown>` shapes. Do not use `<form action={...}>` with `FormData`.
5. **Validate all arguments with Zod.** Every piece of data passed to a Server Action must be validated with a [Zod](https://zod.dev) schema inside the action (`safeParse`) before it is used. Derive the argument type from the schema with `z.infer<typeof schema>`. Server Actions are public endpoints, so TypeScript types alone are not enough. Install `zod` if it is not yet a dependency.
6. **Authenticate and authorize.** Per [auth.instructions.md](./auth.instructions.md), call `await auth.protect()` at the start of every Server Action and take `userId` from Clerk only. Never accept `userId` as an argument or read it from client input.
7. **Use `/data` helpers for the database.** Server Actions must call helper functions in the [data/](../../data) directory (e.g. `data/links.ts`) to touch the database. Those helpers wrap Drizzle ORM queries (`db` from [db/index.ts](../../db/index.ts)), start with `import 'server-only'`, and take `userId` plus typed arguments. See [data-fetching.instructions.md](./data-fetching.instructions.md).
8. **No Drizzle or raw SQL in Server Actions.** Server Actions must never import `db`, `drizzle-orm`, or the schema, and must never run raw SQL (`sql` template, `db.execute`).
9. **Scope writes to the owner.** Update and delete helpers must filter by both the record ID and `userId`, so a user can never modify another user's data.
10. **Typed results.** Return a typed result such as `{ success: true; data: T } | { success: false; error: string }` for expected failures (validation, not found) rather than throwing.
11. **Revalidate after writing.** After a successful mutation, call `revalidatePath` / `revalidateTag` / `updateTag` from `next/cache` so Server Components show fresh data. Check `node_modules/next/dist/docs/` for the current caching API of this Next.js version.

## Example

```ts
// data/links.ts
import 'server-only';
import { db } from '@/db';
import { links } from '@/db/schema';

export async function insertLink(userId: string, values: { url: string; slug: string }) {
  const [link] = await db.insert(links).values({ ...values, userId }).returning();
  return link;
}
```

```ts
// app/dashboard/actions.ts
'use server';

import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { insertLink } from '@/data/links';

const createLinkSchema = z.object({
  url: z.url(),
  slug: z.string().min(1).max(50),
});

type CreateLinkInput = z.infer<typeof createLinkSchema>;

export async function createLink(
  input: CreateLinkInput,
): Promise<{ success: true; id: number } | { success: false; error: string }> {
  const { userId } = await auth.protect();

  const parsed = createLinkSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: 'Invalid input' };
  }

  const link = await insertLink(userId, parsed.data);
  revalidatePath('/dashboard');
  return { success: true, id: link.id };
}
```

```tsx
// app/dashboard/create-link-form.tsx
'use client';

import { useState, useTransition } from 'react';
import { createLink } from './actions';

export function CreateLinkForm() {
  const [isPending, startTransition] = useTransition();
  const [url, setUrl] = useState('');
  const [slug, setSlug] = useState('');

  const onSubmit = () => {
    startTransition(async () => {
      await createLink({ url, slug });
    });
  };

  // render shadcn/ui Input and Button components (see ui.instructions.md)
  return null;
}
```

## Don'ts

- No `FormData` (or `FormData`-based `<form action>`) as a Server Action argument.
- No `any` or untyped/loosely typed Server Action parameters.
- No unvalidated data: every Server Action argument goes through a Zod schema.
- No mutations outside Server Actions (no mutating Route Handlers, no client-side writes).
- No `db`, Drizzle or raw SQL inside Server Actions or components; use `/data` helpers.
- No `userId` passed from the client; always derive it from Clerk.
