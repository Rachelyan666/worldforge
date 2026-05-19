<!--
SYNC IMPACT REPORT
==================
Version change: (unversioned template) → 1.0.0
Bump rationale: MAJOR — first concrete ratification, all placeholders resolved.

Modified principles: N/A (first version)
Added sections:
  - I. Code Quality Standards
  - II. Testing Standards
  - III. User Experience Consistency
  - IV. Performance Requirements
  - Performance Budgets & Constraints
  - Development Workflow & Quality Gates

Templates requiring updates:
  ✅ .specify/templates/plan-template.md — Constitution Check gates align with principles below
  ✅ .specify/templates/spec-template.md — Success Criteria section aligned with SC-001/SC-002 perf targets
  ✅ .specify/templates/tasks-template.md — Test tasks reflect Principle II testing standards

Deferred TODOs: none
-->

# WorldForge Constitution

## Core Principles

### I. Code Quality Standards

Every module and component MUST meet the following non-negotiable quality rules:

- **TypeScript strict mode** is enforced across the entire codebase (`strict: true` in `tsconfig.json`). No `any` types without an explicit suppression comment explaining why.
- **Single responsibility**: Each file/component has one clear purpose. Components that render UI do not fetch data directly — data fetching belongs in server components, hooks, or service functions in `lib/`.
- **No dead code**: Unused imports, variables, and functions MUST be removed before merge. ESLint `no-unused-vars` is non-negotiable.
- **Consistent naming**: React components in `PascalCase`, functions and variables in `camelCase`, database columns and API params in `snake_case`, constants in `UPPER_SNAKE_CASE`.
- **Explicit over implicit**: Prefer explicit return types on all exported functions. Avoid relying on inference for public API surfaces.
- **Complexity ceiling**: No function exceeds 50 lines; no file exceeds 300 lines. Violations MUST be justified in the PR description.

**Rationale**: A multi-user platform with rich data relationships (entries, types, properties, links) will grow complex quickly. Strict quality gates prevent entropy from compounding.

### II. Testing Standards

- **Integration tests are mandatory** for all API route handlers (`app/api/**`). Unit tests alone are insufficient — every endpoint MUST have at least one integration test that exercises the real Supabase schema via a test project or seed.
- **Component tests** (using React Testing Library) are required for all interactive UI components: forms, editors, and graph interactions.
- **Test naming** follows the pattern: `[unit under test] — [scenario] — [expected outcome]`.
- **No mocking the database** in integration tests. Use a dedicated Supabase test project with seed data. Mocked DB tests are permitted only for unit-testing pure transformation logic.
- **Acceptance tests** derived from spec user stories MUST be written and confirmed to fail before implementation begins (Red phase of Red-Green-Refactor).
- **Test coverage target**: ≥80% line coverage on `lib/db/` and `app/api/`. Coverage reports run in CI.

**Rationale**: The platform's correctness depends on data integrity across linked entries, RLS policies, and property value schemas. Real-database integration tests are the only way to catch RLS misconfigurations and schema drift before production.

### III. User Experience Consistency

- **Design system first**: All UI MUST use the shared Tailwind design tokens (colors, spacing, typography) defined in `tailwind.config.ts`. One-off inline styles are not permitted.
- **Loading states are mandatory**: Every async operation (data fetch, image upload, save) MUST show a loading indicator. Skeleton screens are preferred over spinners for content-heavy views.
- **Error states are mandatory**: Every async operation MUST handle failure gracefully with a user-visible error message. Silent failures are not permitted.
- **3-step creation rule**: Creating any primary entity (vault, entry) MUST be completable in ≤3 user interactions from the triggering action.
- **Editor/Reader parity**: Reader mode MUST display all information visible in Editor mode (profile image, properties, rich text, related entries). No information is hidden in read-only view.
- **Keyboard navigability**: All primary navigation paths (vault list → vault → entry → back) MUST be keyboard-accessible.
- **Consistent empty states**: Every list/grid view MUST render a non-empty, actionable empty state (not a blank screen) when no data exists.

**Rationale**: WorldForge competes with tools like Notion and World Anvil. UX inconsistency is the fastest way to lose writers who will otherwise invest significant time populating their vaults.

### IV. Performance Requirements

- **Page load**: All page routes MUST achieve Time to First Contentful Paint (FCP) ≤ 2 seconds on a 4G connection (Lighthouse throttled).
- **Graph rendering**: The force-graph MUST render and become interactive within 3 seconds for vaults with ≤ 100 entries. Vaults with > 100 entries MAY show a progressive loading indicator.
- **API response times**: All API route handlers MUST respond within 500ms at p95 for standard CRUD operations (single-entry read/write, list up to 50 items).
- **Image optimization**: All uploaded profile images MUST be served via Next.js `<Image>` with `width`/`height` specified. Raw `<img>` tags are not permitted for user-uploaded content.
- **Bundle size**: The client-side JS bundle MUST remain under 250KB gzipped for the initial page load (excluding TipTap and react-force-graph which are lazy-loaded).
- **Lazy loading**: TipTap editor and react-force-graph MUST be loaded via `next/dynamic` with `ssr: false`. They are never included in the initial bundle.

**Rationale**: Writers use WorldForge during active creative sessions. Slow tools break flow. Performance is a feature, not an afterthought.

## Performance Budgets & Constraints

| Metric | Budget | Enforcement |
|--------|--------|-------------|
| FCP (4G throttled) | ≤ 2s | Lighthouse CI gate |
| API p95 (CRUD) | ≤ 500ms | Integration test assertion |
| Graph interactive (≤100 nodes) | ≤ 3s | Manual QA checklist |
| Initial JS bundle (gzipped) | ≤ 250KB | `next build` bundle analyzer |
| TipTap / force-graph load | Lazy only | ESLint import rule |
| Image format | WebP via Next.js Image | ESLint no-raw-img rule |

## Development Workflow & Quality Gates

**Every feature branch MUST pass all gates before merge:**

1. **Constitution Check** — Review this document and confirm the feature aligns with all four principles. Document any violations in the plan's Complexity Tracking table with justification.
2. **Type check** — `tsc --noEmit` passes with zero errors.
3. **Lint** — `eslint .` passes with zero errors (warnings allowed, must be documented).
4. **Tests** — All integration tests pass against the Supabase test project. Coverage ≥ 80% on `lib/db/` and `app/api/`.
5. **Lighthouse** — FCP ≤ 2s on the Vercel preview URL (throttled 4G).
6. **PR description** — Must reference the feature spec, list affected routes/components, and note any Complexity Tracking violations.

**Amendment procedure**: Any principle change requires a PR with rationale, approval from Rachel, and a version bump per semantic versioning. Breaking changes (removal/redefinition) require a MAJOR bump and migration notes.

## Governance

This constitution supersedes all other development practices for WorldForge. When a practice conflicts with a principle here, the constitution wins.

- All PRs MUST include a Constitution Check section confirming compliance or documenting justified violations.
- Complexity MUST be justified. Adding a new abstraction layer, dependency, or architectural pattern without justification is a constitution violation.
- Amendments are versioned per semantic versioning: MAJOR for breaking changes, MINOR for additions, PATCH for clarifications.
- Compliance is reviewed at every PR. The author is responsible for self-certification; reviewers verify.

**Version**: 1.0.0 | **Ratified**: 2026-04-17 | **Last Amended**: 2026-04-17
