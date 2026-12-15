---
description: Auth conventions — all authentication and authorization is handled by Clerk, nothing else
applyTo: "app/**/*.ts,app/**/*.tsx,components/**/*.ts,components/**/*.tsx,lib/**/*.ts,db/**/*.ts,proxy.ts"
---

# Auth Guidelines

All authentication and authorization in this app is handled by [Clerk](https://clerk.com) (`@clerk/nextjs`). Auth must **not** be handled in any other way.

Before writing or changing any Clerk-related code, load and follow the `clerk-nextjs-patterns` skill (`.agents/skills/clerk-nextjs-patterns/SKILL.md`) and the reference file it points to for the task (server vs client, route protection, Server Actions, API routes, caching). It is the source of truth; this file only records project-specific rules.

## Project setup

- Package: `@clerk/nextjs` v7 (Core 3), Next.js 16 with `cacheComponents: true` in [next.config.ts](../../next.config.ts).
- Clerk middleware lives in [proxy.ts](../../proxy.ts) (Next.js 16 uses `proxy.ts`, not `middleware.ts`). Keep it a bare `clerkMiddleware()`.
- `<ClerkProvider>` wraps the app in `app/layout.tsx`. Keep it and the static layout outside any `<Suspense>` boundary.
- Keys come from `.env.local` (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`). Never hard-code or commit them.

## Rules

1. **Clerk only.** Do not add or use any other auth solution (NextAuth/Auth.js, Better Auth, Lucia, Supabase Auth, custom JWT/cookie/session handling, hand-rolled login forms or password storage).
2. **Prebuilt UI.** Use Clerk's components (`<SignInButton>`, `<SignUpButton>`, `<UserButton>`, `<SignIn />`, `<SignUp />`, `<Show>`) for sign-in, sign-up and account UI. Follow the shadcn rules in [ui.instructions.md](./ui.instructions.md) for surrounding layout, e.g. pass a shadcn `Button` as the child of `SignInButton`.
3. **Server auth is async.** On the server use `await auth()` from `@clerk/nextjs/server` (or `currentUser()` when the full user object is needed). Never forget `await`.
4. **Client auth uses hooks.** In Client Components use `useAuth()`, `useUser()` or `useSession()` from `@clerk/nextjs`. Never mix server and client APIs.
5. **Protect each resource.** Call `await auth.protect()` in every protected page, Route Handler and Server Action. Do not rely on middleware for protection. Do not add `createRouteMatcher` (deprecated in v7).
6. **Conditional UI.** Use `<Show when="signed-in">` / `<Show when="signed-out">`. Do not use the removed `<SignedIn>` / `<SignedOut>`.
7. **Cache Components.** Wrap any Server Component that calls `auth()` / `currentUser()`, and any server-rendered `<Show>`, in `<Suspense>` as close to the auth-dependent UI as possible. Pages that gate the whole render with `auth.protect()` get a sibling `loading.tsx`. Wrap catch-all `<SignIn />` / `<SignUp />` pages in `<Suspense>`.
8. **Never call `auth()` inside `'use cache'`.** Read `userId` outside and pass it in as an argument so it is part of the cache key.
9. **API routes.** Return `401` when the user is not signed in, `403` when signed in without permission. See `references/api-routes.md` in the skill.
10. **Data access is user-scoped.** Take the user ID from Clerk (`userId` from `auth()`), never from request params, bodies or client input. Filter every Drizzle query on user-owned data by that `userId`, and store it as the owner column (a Clerk user ID string) in [db/schema.ts](../../db/schema.ts).
11. **Authorization.** Prefer feature/permission checks (`<Show when={{ permission: ... }}>`, `has()`) over role checks. Enforce them on the server too; hiding UI is not authorization.

## Don'ts

- No custom auth routes, sessions, cookies, JWT signing/verification or password handling. If an external service needs a token, use `getToken()` from Clerk.
- No reading `userId` from anywhere other than Clerk.
- No trusting client-side checks (`useAuth()`, `<Show>`) as the only protection for data or mutations.
- No logging or exposing session tokens, `CLERK_SECRET_KEY` or other secrets.
