# Quickstart: WorldForge Development Setup

**Branch**: `001-vault-entry-system` | **Date**: 2026-04-17

---

## Prerequisites

- Node.js 20+
- npm or pnpm
- A Supabase account (free tier)
- A Cloudflare account (free tier, for deployment)

---

## Step 1: Initialise the Next.js Project

```bash
npx create-next-app@latest worldforge \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir=no \
  --import-alias="@/*"

cd worldforge
```

---

## Step 2: Install Dependencies

```bash
npm install @supabase/supabase-js @supabase/ssr
npm install @tiptap/react @tiptap/pm @tiptap/starter-kit @tiptap/extension-mention
npm install react-force-graph
npm install -D @types/node
```

---

## Step 3: Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **Settings → API** and copy your Project URL and anon key
3. Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

4. Run the database migrations in the Supabase SQL Editor (copy from `data-model.md`):
   - Create tables: `vaults`, `entry_types`, `property_definitions`, `entries`, `property_values`, `entry_links`
   - Create RLS policies
   - Create triggers for `updated_at`
   - Create indexes

5. Create Storage bucket:
   - Name: `entry-images`
   - Public: ✅ (public read)

---

## Step 4: Configure TypeScript

In `tsconfig.json`, ensure:
```json
{
  "compilerOptions": {
    "strict": true
  }
}
```

---

## Step 5: Set Up Supabase Clients

Create `lib/supabase/client.ts` (browser):
```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

Create `lib/supabase/server.ts` (Server Components):
```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll(), setAll: (c) => c.forEach(({ name, value, options }) => cookieStore.set(name, value, options)) } }
  )
}
```

Create `middleware.ts` at project root:
```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // Session refresh + auth redirect logic
  // See: https://supabase.com/docs/guides/auth/server-side/nextjs
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
```

---

## Step 6: Run Dev Server

```bash
npm run dev
```

Visit `http://localhost:3000` — should show the Next.js starter page.

---

## Step 7: Deploy to Cloudflare Pages

1. Push your code to a GitHub repository
2. In Cloudflare Dashboard → **Pages → Create a project**
3. Connect GitHub repo
4. Build settings:
   - Framework preset: **Next.js**
   - Build command: `npx @cloudflare/next-on-pages`
   - Output directory: `.vercel/output/static`
5. Add environment variables (same as `.env.local`)
6. Deploy

---

## Verification Checklist

After setup, verify each step works:

- [ ] `npm run dev` starts without errors
- [ ] `tsc --noEmit` passes with zero errors
- [ ] `eslint .` passes with zero errors
- [ ] Can register a new user via Supabase Auth
- [ ] Can log in and see the dashboard (empty vault list)
- [ ] Can create a vault and see it in the dashboard
- [ ] Cloudflare Pages preview deployment loads correctly

---

## Test Setup (for Integration Tests)

1. Create a second Supabase project for testing
2. Add to `.env.test.local`:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-test-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-test-anon-key
```
3. Run the same migrations on the test project
4. Install testing dependencies:
```bash
npm install -D jest @testing-library/react @testing-library/user-event jest-environment-jsdom
```
