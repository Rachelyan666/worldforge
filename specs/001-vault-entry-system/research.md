# Research: WorldForge Core Platform

**Branch**: `001-vault-entry-system` | **Date**: 2026-04-17
**Input**: tech-plan.md + spec.md user stories

All decisions pre-resolved from `docs/tech-plan.md`. No open unknowns remain.

---

## Decision 1: Framework & Runtime

**Decision**: Next.js 14+ (App Router) + TypeScript 5, deployed on Cloudflare Pages

**Rationale**:
- App Router enables React Server Components — data fetching happens server-side, reducing client bundle size and meeting the FCP ≤ 2s budget
- TypeScript strict mode aligns with Constitution Principle I
- Cloudflare Pages: global edge network, no bandwidth limits on free tier, better coverage than Vercel for Chinese users

**Alternatives considered**:
- Vercel: simpler Next.js DX, but inferior global coverage and higher cost at scale
- Remix: strong data loading model but smaller ecosystem for the required packages (TipTap, react-force-graph)
- SvelteKit: smaller bundle, but TypeScript tooling and component ecosystem less mature for this scope

**Cloudflare Pages + Next.js compatibility note**: Cloudflare Pages supports Next.js via `@cloudflare/next-on-pages` adapter. Server Actions and Route Handlers work on the edge runtime. Supabase SSR client is compatible.

---

## Decision 2: Database, Auth & Storage

**Decision**: Supabase (PostgreSQL + Auth + Storage)

**Rationale**:
- Single SDK covers DB, auth session management, and file storage — minimises integration surface
- Built-in Row Level Security (RLS) enforces vault privacy at the DB layer, not just application layer
- `@supabase/ssr` package provides cookie-based session handling compatible with Next.js App Router Server Components and middleware
- Free tier (500MB DB / 1GB storage / 50k MAU) sufficient for MVP

**Auth flow**:
- Email + password via Supabase Auth
- Sessions managed via `@supabase/ssr` cookie store
- `middleware.ts` refreshes session on every request and redirects unauthenticated users from protected routes

**Storage**:
- Bucket: `entry-images` with public read policy
- Upload from client via signed URL or direct upload; store resulting URL in `entries.profile_image_url`

**Alternatives considered**:
- Cloudflare D1 + Clerk: more complex, D1 is SQLite (limited recursive CTE for type hierarchy, no RLS), requires separate auth vendor
- PlanetScale (MySQL): no RLS, schema change limitations, more expensive

---

## Decision 3: Rich Text Editor

**Decision**: TipTap (Headless editor with StarterKit + custom EntryMention extension)

**Rationale**:
- Headless architecture integrates cleanly with Tailwind CSS
- StarterKit covers all required formatting (headings, bold, italic, lists, divider)
- Mention extension is officially supported and customisable for `[[entry name]]` syntax
- Content stored as TipTap JSON (not HTML) — structured format suitable for future AI reads/writes
- `ssr: false` lazy load via `next/dynamic` keeps initial bundle under 250KB

**TipTap packages needed**:
```
@tiptap/react @tiptap/pm @tiptap/starter-kit @tiptap/extension-mention
```

**EntryMention trigger**: `[[` character sequence → suggestion popup → searches same-vault entries via debounced API call → inserts `entryMention` node → renders as `<a>` in reader mode.

**Alternatives considered**:
- Quill: older, less TypeScript support, no official Mention extension
- Slate.js: more flexible but higher complexity to build mention/link features from scratch
- Lexical (Meta): good but TipTap has more mature Mention tooling

---

## Decision 4: Graph Visualization

**Decision**: `react-force-graph` (2D)

**Rationale**:
- Lightweight (≈ 80KB gzipped), lazy-loaded via `next/dynamic`
- Built-in force simulation handles node positioning automatically — no manual layout needed
- Canvas-based rendering handles 100–300 nodes at 60fps
- Simple API: `graphData: { nodes: [], links: [] }` — directly maps to entries + entry_links query results

**Performance approach**: Load graph data in a single query joining `entries` and `entry_links` for the vault. Render in canvas (not SVG) for performance. For vaults > 100 entries, show a loading skeleton.

**Alternatives considered**:
- D3.js: more powerful but requires significant custom code
- Cytoscape.js: feature-rich but heavier bundle
- vis-network: good but less React-native

---

## Decision 5: Resolved Tech-Plan Open Questions

| # | Question | Resolved Decision |
|---|----------|-------------------|
| 1 | Property definitions: per-type or vault-global? | **Per EntryType** — each type has its own fields; more flexible, matches user mental model |
| 2 | Editor/Reader mode: URL or state? | **Same-page state** — smoother UX, no page reload, URL stays clean |
| 3 | Graph node click: sidebar preview or direct navigation? | **Direct navigation** to entry reader mode — simpler MVP, avoids building a sidebar component |

---

## Decision 6: Testing Strategy

**Decision**: Jest + React Testing Library + Supabase test project

**Integration test approach**:
- Dedicated Supabase project for tests with seed migrations
- Test each API route handler against real DB (no mocking)
- Use `createClient` with test project credentials in CI via environment variables

**Component test approach**:
- React Testing Library for PropertyForm, EntryCard, EntryTypeTree
- TipTap editor tested via user-event simulation (type, click toolbar)
- VaultGraph tested by asserting node/link counts from mocked `graphData` prop

**Coverage target**: ≥80% on `lib/db/` and `app/api/` (Constitution Principle II)
