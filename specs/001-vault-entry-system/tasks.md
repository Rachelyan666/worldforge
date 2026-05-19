---
description: Task list for WorldForge Core Platform
---

# Tasks: WorldForge Core Platform

**Input**: Design documents from `specs/001-vault-entry-system/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/api.md ✅

**Tests**: Not included in this task list (no TDD request in spec). Integration and component tests are grouped in the final Polish phase per Constitution Principle II requirements.

**Organization**: Tasks grouped by user story (US1–US6) to enable independent implementation and testing of each story.

---

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US6)
- Exact file paths included in all task descriptions

---

## Phase 1: Setup

**Purpose**: Project initialisation and base configuration

- [x] T001 Initialise Next.js 14 project with TypeScript, Tailwind, ESLint, App Router: `npx create-next-app@latest worldforge --typescript --tailwind --eslint --app --import-alias="@/*"`
- [x] T002 Install all npm dependencies: `@supabase/supabase-js @supabase/ssr @tiptap/react @tiptap/pm @tiptap/starter-kit @tiptap/extension-mention react-force-graph`
- [x] T003 [P] Configure `tsconfig.json` with `strict: true` and verify `tsc --noEmit` passes
- [x] T004 [P] Configure `.eslintrc.json`: add `no-unused-vars`, `no-explicit-any` rules; verify `eslint .` passes

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Database schema, auth infrastructure, shared types and UI — MUST complete before any user story work

⚠️ **CRITICAL**: No user story work can begin until this phase is complete

- [x] T005 Run Supabase DB migrations in SQL Editor: create all 6 tables (`vaults`, `entry_types`, `property_definitions`, `entries`, `property_values`, `entry_links`) as specified in `specs/001-vault-entry-system/data-model.md`
- [x] T006 [P] Create Supabase Storage bucket `entry-images` with public read policy
- [x] T007 [P] Apply all RLS policies from `data-model.md` to all 6 tables in Supabase SQL Editor
- [x] T008 Create `updated_at` trigger function and apply to `vaults` and `entries` tables (SQL in `data-model.md`)
- [x] T009 [P] Create all DB indexes from `data-model.md` in Supabase SQL Editor
- [x] T010 Create `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [x] T011 Implement `lib/supabase/client.ts` — browser-side Supabase client using `createBrowserClient` from `@supabase/ssr`
- [x] T012 Implement `lib/supabase/server.ts` — server-side Supabase client using `createServerClient` with cookie store for App Router Server Components
- [x] T013 Implement `middleware.ts` at project root — session refresh on every request + redirect unauthenticated users away from protected routes (`/dashboard`, `/vault/*`)
- [x] T014 Define all TypeScript types in `types/index.ts`: `Vault`, `EntryType`, `PropertyDefinition`, `Entry`, `PropertyValue`, `EntryLink`, and their insert/update variants
- [x] T015 [P] Build `components/ui/EmptyState.tsx` — reusable empty state with icon, heading, description, optional CTA button
- [x] T016 [P] Build `components/ui/LoadingSkeleton.tsx` — skeleton variants: card, list-item, full-page
- [x] T017 [P] Build `components/ui/ConfirmDialog.tsx` — modal dialog with confirm/cancel, accepts title and message props

**Checkpoint**: DB schema live in Supabase, auth middleware active, shared UI components built

---

## Phase 3: User Story 1 — Vault Creation & Management (Priority: P1) 🎯 MVP

**Goal**: Users can register, log in, create vaults, and navigate into them from a dashboard.

**Independent Test**: Register → Login → Dashboard shows empty state → Create vault (≤ 3 steps) → Vault appears in list → Click into vault

### Implementation for User Story 1

- [x] T018 [US1] Implement `lib/db/vaults.ts`: functions `getVaultsByOwner`, `getVaultById`, `createVault`, `updateVault`, `deleteVault` — each returning typed results
- [x] T019 [P] [US1] Implement `app/api/vaults/route.ts`: `GET` (list owner vaults), `POST` (create vault) with validation per `contracts/api.md`
- [x] T020 [P] [US1] Implement `app/api/vaults/[id]/route.ts`: `GET`, `PATCH`, `DELETE` with ownership check and 403 on unauthorised access
- [x] T021 [US1] Build `app/(auth)/login/page.tsx` and `app/(auth)/signup/page.tsx` — email+password forms using Supabase Auth; redirect to `/dashboard` on success
- [x] T022 [P] [US1] Build `components/vault/VaultCard.tsx` — card showing vault name, description, cover image thumbnail, navigation link
- [x] T023 [US1] Build `app/dashboard/page.tsx` — grid of VaultCards, EmptyState when no vaults, "Create Vault" button that opens an inline form (name + description ≤ 3 steps to save)
- [x] T024 [US1] Build `app/vault/[vaultId]/page.tsx` — vault home shell: header with vault name, left sidebar placeholder for EntryTypeTree, main area with EntryGrid placeholder (empty state)

**Checkpoint**: Full US1 independently functional and testable

---

## Phase 4: User Story 2 — Entry Type System with Hierarchy & Custom Properties (Priority: P2)

**Goal**: Users can create hierarchical entry categories with custom property field definitions.

**Independent Test**: Create "Character" type → create "Police Officer" sub-type nested under it → add Birthday (date) and Height (number) fields → verify tree in sidebar and fields listed in settings — without creating any entries

### Implementation for User Story 2

- [x] T025 [US2] Implement `lib/db/entry-types.ts`: `getEntryTypesByVault`, `createEntryType`, `updateEntryType`, `deleteEntryType` — including parent validation (same vault, no circular chains)
- [x] T026 [P] [US2] Implement `lib/db/property-definitions.ts`: `getPropertiesByEntryType`, `createPropertyDefinition`, `updatePropertyDefinition`, `deletePropertyDefinition`
- [x] T027 [P] [US2] Implement `app/api/vaults/[vaultId]/entry-types/route.ts`: `GET` (full flat list), `POST` (create with parent validation)
- [x] T028 [P] [US2] Implement `app/api/vaults/[vaultId]/entry-types/[id]/route.ts`: `PATCH`, `DELETE` (child types → parent_id set to null on delete)
- [x] T029 [P] [US2] Implement `app/api/vaults/[vaultId]/entry-types/[id]/properties/route.ts`: `GET`, `POST`
- [x] T030 [P] [US2] Implement `app/api/vaults/[vaultId]/entry-types/[id]/properties/[propId]/route.ts`: `PATCH` (name/sort_order only; field_type immutable), `DELETE`
- [x] T031 [US2] Build `components/vault/EntryTypeTree.tsx` — recursive component that renders a hierarchical type list from a flat array using `parent_id`; each node is clickable to filter entries; colour dot from type's `color` field
- [x] T032 [US2] Build `app/vault/[vaultId]/settings/page.tsx` — type management UI: create/edit/delete entry types (name, parent, colour picker); property field management per type (add/reorder/delete fields); uses EntryTypeTree for preview
- [x] T033 [US2] Wire EntryTypeTree into `app/vault/[vaultId]/page.tsx` left sidebar — fetches types and passes to tree component

**Checkpoint**: Full US2 independently functional and testable

---

## Phase 5: User Story 3 — Entry Creation with Profile Image & Rich Text (Priority: P3)

**Goal**: Users can create entries of a given type, upload a profile image, fill custom property values, and write formatted rich-text content; can switch between editor and reader modes.

**Independent Test**: Create "Zhang Wei" (Character type) → upload profile image → fill Birthday and Height → write formatted content → switch to reader mode → all data visible and correctly formatted

### Implementation for User Story 3

- [x] T034 [US3] Implement `lib/db/entries.ts`: `getEntriesByVault` (with type filter + title search), `getEntryById` (includes property_values joined with definitions), `createEntry`, `updateEntry` (partial, upserts property_values), `deleteEntry`
- [x] T035 [P] [US3] Implement `app/api/vaults/[vaultId]/entries/route.ts`: `GET` (list with `type_id` + `search` + `limit` + `offset` params), `POST`
- [x] T036 [P] [US3] Implement `app/api/vaults/[vaultId]/entries/search/route.ts`: `GET` — lightweight title search for TipTap mention popup (returns id, title, entry_type_id only)
- [x] T037 [P] [US3] Implement `app/api/vaults/[vaultId]/entries/[id]/route.ts`: `GET` (full entry with property_values and related_entries joined), `PATCH` (partial update + upsert property_values), `DELETE`
- [x] T038 [P] [US3] Build `components/entry/EntryProfileImage.tsx` — upload image to Supabase Storage bucket `entry-images`, call PATCH to update `profile_image_url`, display via `next/image` with explicit width/height; show error toast on upload failure
- [x] T039 [P] [US3] Build `components/entry/PropertyForm.tsx` — dynamically renders input fields based on entry type's `PropertyDefinition` list; field types: text (input), number (input[type=number]), date (input[type=date]), url (input[type=url]); calls PATCH on save
- [x] T040 [US3] Build `components/editor/EditorToolbar.tsx` — buttons for Heading 1, Heading 2, Bold, Italic, Bullet List, Numbered List, Horizontal Rule; styled with Tailwind design tokens
- [x] T041 [US3] Build `components/editor/TipTapEditor.tsx` — lazy-loaded (exported for `next/dynamic` with `ssr: false`); integrates StarterKit + EditorToolbar; saves content as TipTap JSON via onBlur/explicit save button; renders as read-only when `editable=false`
- [x] T042 [P] [US3] Build `components/entry/EntryCard.tsx` — grid card showing profile image thumbnail (next/image), entry title, type colour dot; navigates to entry page on click
- [x] T043 [US3] Build `app/vault/[vaultId]/entries/new/page.tsx` — type selector dropdown → title input → save (≤ 3 steps); redirects to entry page on success
- [x] T044 [US3] Build `app/vault/[vaultId]/entries/[entryId]/page.tsx` — layout: top profile image (EntryProfileImage), property table (PropertyForm in reader/editor), TipTapEditor (editable or read-only), RelatedEntries placeholder; mode toggled by local React state; edit controls hidden when viewer is not owner
- [x] T045 [US3] Wire up `app/vault/[vaultId]/page.tsx` EntryGrid: fetch entries with type filter (from EntryTypeTree sidebar selection) and keyword search input; display EntryCard grid; show EmptyState when no entries

**Checkpoint**: Full US3 independently functional and testable

---

## Phase 6: User Story 4 — Entry Linking & Inline Navigation (Priority: P4)

**Goal**: Users can link entries manually (with labels), use `[[entry name]]` inline links in rich text, and see related entries listed at the bottom of each entry.

**Independent Test**: Create link between Zhang Wei and Li Mei with label "Mentor" → type `[[` in Zhang Wei's content and select Li Mei → save → switch to reader mode → inline link is clickable → Related Entries panel shows Li Mei

### Implementation for User Story 4

- [x] T046 [US4] Implement `lib/db/entry-links.ts`: `getLinksByVault` (for graph), `getRelatedEntries` (bidirectional query: `source_entry_id = id OR target_entry_id = id`), `createLink` (validate same vault + no self-link), `updateLinkLabel`, `deleteLink`
- [x] T047 [P] [US4] Implement `app/api/vaults/[vaultId]/links/route.ts`: `GET` (all vault links for graph), `POST` (create with duplicate/self-link validation, 409 on conflict)
- [x] T048 [P] [US4] Implement `app/api/vaults/[vaultId]/links/[linkId]/route.ts`: `PATCH` (label only), `DELETE`
- [x] T049 [US4] Build `components/editor/EntryMentionExtension.ts` — TipTap Mention extension: trigger on `[[`, debounced fetch to `/api/vaults/[id]/entries/search?q=`, popup list with entry title and type, insert `entryMention` node `{ entryId, title }` on select; reader mode renders as `<Link>` navigating to entry; deleted entry degrades to `[Deleted Entry]` span
- [x] T050 [US4] Build `components/entry/RelatedEntries.tsx` — fetches bidirectional links from GET entry response `related_entries`; displays list of EntryCards with optional link label; shows EmptyState with "Add Relationship" prompt when empty
- [x] T051 [US4] Add "Add Relationship" UI to `app/vault/[vaultId]/entries/[entryId]/page.tsx` in editor mode — searchable entry picker (calls `/entries/search`), optional label input, saves to POST `/links`; remove link button per related entry in editor mode

**Checkpoint**: Full US4 independently functional and testable

---

## Phase 7: User Story 5 — Relationship Graph Visualization (Priority: P5)

**Goal**: Users can view all vault entries as an interactive force-directed graph with type-coloured nodes and link edges; click a node to navigate to that entry.

**Independent Test**: With 5 entries and 4 links, open `/vault/[id]/graph` → all 5 nodes visible, coloured by type → 4 edges visible → zoom/pan works → click node → navigates to entry reader mode

### Implementation for User Story 5

- [x] T052 [US5] Build `components/graph/VaultGraph.tsx` — lazy-loaded react-force-graph (2D); accepts `{ nodes: Node[], links: Link[] }` props; node colour from entry type's `color` field (default `#94a3b8`); node label is entry title; click handler calls `router.push` to entry reader mode; supports zoom and pan; shows EmptyState when no links exist
- [x] T053 [US5] Build `app/vault/[vaultId]/graph/page.tsx` — fetches all entries (`GET /entries`) and all links (`GET /links`) in parallel; builds graphData object; renders VaultGraph; shows LoadingSkeleton during fetch

**Checkpoint**: Full US5 independently functional and testable

---

## Phase 8: User Story 6 — Public Vault Sharing (Priority: P6)

**Goal**: Vault owners can set their vault to public and share a link; visitors browse in read-only mode without logging in.

**Independent Test**: Set vault to public → copy URL → open in incognito (not logged in) → browse entries and graph → no edit controls visible anywhere

### Implementation for User Story 6

- [ ] T054 [US6] Verify RLS policies allow unauthenticated `SELECT` on `vaults` (where `is_public = true`), `entries`, `entry_types`, `property_definitions`, `property_values`, `entry_links` for the corresponding vault — test via Supabase table editor with no auth header
- [x] T055 [US6] Add `is_public` toggle to `app/vault/[vaultId]/settings/page.tsx` — switch with confirmation prompt; display shareable link (current page URL) when public; copy-to-clipboard button
- [x] T056 [US6] Audit `app/vault/[vaultId]/page.tsx`, `entries/[entryId]/page.tsx`, and `graph/page.tsx` — conditionally hide all edit controls, delete buttons, settings links when the viewer is not the vault owner (check via Supabase auth session in server component)

**Checkpoint**: Full US6 independently functional and testable

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Testing, performance validation, and final cleanup

- [ ] T057 Set up Jest + React Testing Library: `npm install -D jest @testing-library/react @testing-library/user-event jest-environment-jsdom`; configure `jest.config.ts` with jsdom environment
- [ ] T058 Create `.env.test.local` with test Supabase project credentials; run DB migrations on test project
- [ ] T059 [P] Write integration tests for `/api/vaults` routes against real test Supabase DB in `tests/integration/vaults.test.ts` — cover GET list, POST create, GET by id, PATCH, DELETE, and 403 on non-owner access
- [ ] T060 [P] Write integration tests for `/api/entries` routes in `tests/integration/entries.test.ts` — cover list with filters, create, get full entry (with property_values + related_entries), PATCH (partial + property upsert), DELETE
- [ ] T061 [P] Write component tests for `components/entry/PropertyForm.tsx` in `tests/components/PropertyForm.test.tsx` — cover text, number, date, URL field types; verify values save on submit
- [ ] T062 [P] Write component tests for `components/vault/EntryTypeTree.tsx` in `tests/components/EntryTypeTree.test.tsx` — verify recursive rendering, parent-child nesting, click-to-filter callback
- [ ] T063 Verify coverage ≥ 80% on `lib/db/` and `app/api/`: run `jest --coverage` and check report
- [ ] T064 [P] Run `next build` and check bundle size report — verify initial JS bundle ≤ 250KB gzipped; confirm TipTap and react-force-graph absent from initial chunk
- [ ] T065 Run quickstart.md end-to-end verification: follow all steps in `specs/001-vault-entry-system/quickstart.md` and tick off each verification checkbox
- [ ] T066 [P] Add Cloudflare Pages deploy configuration: `npm install -D @cloudflare/next-on-pages`; add `build` script `npx @cloudflare/next-on-pages`; verify preview deployment loads

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **BLOCKS all user stories**
- **US1 (Phase 3)**: Depends on Phase 2 — no other story dependencies
- **US2 (Phase 4)**: Depends on Phase 2 — no dependency on US1
- **US3 (Phase 5)**: Depends on US2 (needs entry types for property forms)
- **US4 (Phase 6)**: Depends on US3 (needs entries to link)
- **US5 (Phase 7)**: Depends on US4 (needs links to graph)
- **US6 (Phase 8)**: Depends on US3 (needs entries to browse)
- **Polish (Phase 9)**: Depends on all user stories complete

### User Story Dependencies

```
Phase 1 (Setup)
    ↓
Phase 2 (Foundational)
    ↓           ↓
  US1         US2
              ↓
            US3 ←── also needed by US6
            ↓
           US4
            ↓
           US5
```

US1 and US2 can run in **parallel** after Phase 2. US6 can run in parallel with US4/US5 after US3.

### Within Each User Story

- `lib/db/` functions before API routes
- API routes before page components
- Shared components before page components that use them

### Parallel Opportunities Per Story

**US1**: T019 and T020 (API routes) can run in parallel; T022 (VaultCard) can run in parallel with API work
**US2**: T026–T030 (API routes + DB functions) can all run in parallel
**US3**: T035–T038 (API routes + standalone components) can run in parallel; T040–T042 (editor, card) can run in parallel
**US4**: T047 and T048 (API routes) in parallel
**Polish**: T059–T062 (all test files) in parallel; T064 and T066 (build checks) in parallel

---

## Implementation Strategy

### MVP First (US1 + US2 + US3 only)

1. Complete Phase 1 (Setup) + Phase 2 (Foundational)
2. Complete Phase 3 (US1) — vault management
3. Complete Phase 4 (US2) — entry type system
4. Complete Phase 5 (US3) — entry core
5. **STOP AND VALIDATE**: Full entry lifecycle works end-to-end
6. Deploy to Cloudflare Pages preview for testing

### Incremental Delivery

- US1 → basic platform is usable (create vaults)
- US2+US3 → core daily-use loop (create and manage entries)
- US4 → differentiated feature (linking)
- US5 → signature visual (graph)
- US6 → growth loop (sharing)

---

## Notes

- `[P]` = different files, no dependency on incomplete sibling tasks — safe to run in parallel
- `[USn]` maps each task to its user story for traceability
- Each user story phase is a complete, independently testable increment
- Commit after each phase checkpoint
- Constitution gates (tsc + eslint + tests + Lighthouse) must pass before marking Polish phase complete
