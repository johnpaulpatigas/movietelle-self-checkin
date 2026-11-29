# Development status

Last updated: 29 November 2026 — frontend refinement, Milestone 0 audit

## Current state

The repository is clean on `main` at `062d46a`. Baseline verification passes:

- `npm run format:check`
- `npm run typecheck --workspace=@movietelle/client`
- `npm run lint`
- `npm run build --workspace=@movietelle/client` (verified previously; re-run at each milestone)

This is a frontend-only refinement. The Express workspace stays a scaffold and
no new runtime dependencies are planned.

## Milestone 0 — repository audit (complete)

### Architecture findings

- All 17 routes are Server Components in `client/app`; interactivity lives in
  imported Client Components. `cacheComponents` and `partialPrefetching` are
  enabled, so URL reads remain inside `<Suspense>`.
- The 11 admin routes all inherit `app/(admin)/layout.tsx`, but
  `components/layout/admin-shell.tsx` is a 269-line component that owns the
  sidebar, navigation, mobile drawer, header, search, notifications, property
  switcher, user menu, and content container.
- The 6 guest routes inherit `app/(guest)/layout.tsx`, which hand-writes its own
  header and footer. `/` is outside that group and writes a third header.
- `PageHeader` is already shared by all 11 admin views. Guest flows and `/`
  re-implement the eyebrow/title/description pattern inline.
- The guest header links to `/booking/mv-7c4a91e38b2d`, a route that does not
  exist. The admin header's "Open check-in queue" button navigates to the
  guest portal (`/check-in`) rather than `/admin/check-in`.
- `nav-config.ts` hardcodes a `Check-in` badge of `9`; the admin identity,
  role, and three notification entries are also hardcoded in the shell.

### UI findings

- Custom Tailwind v4 tokens live in `app/globals.css`; there is no Tailwind
  config file and no component library.
- The `components/ui/` set covers buttons, fields, inputs, badges, cards,
  dialogs, drawers, dropdowns, tables, tabs, toasts, and more, but pages bypass
  it: seven local button-style constants, seven hand-rolled stat-card layouts,
  37 inline skeletons, and several ad-hoc pills/empty states.
- Accessibility gaps: `Dialog`/`Drawer` lack focus trap and focus restore;
  `Drawer` does not wire `aria-describedby`; `Switch` has no `role="switch"`;
  `Tabs` and `DropdownMenu` lack arrow-key navigation and id linkage;
  `SearchInput` is not `type="search"` and has no default label; error toasts
  are not assertive; `Button` loading state lacks `aria-busy`.
- Design tokens are bypassed by direct hex values in the Recharts chart, by
  `shadow-[var(--m-shadow-raised)]` instead of `shadow-raised`, and by a very
  wide range of ad-hoc font sizes and alpha values.

### Business-rule and data findings

- Selectors are centralized in `services/selectors.ts`; the mock API, reducer,
  and provider keep seed data and simulated state out of presentation.
- Registration submission, access release, and arrival check-in remain
  distinct. Manual release is gated by `accessEligibility` and staff action;
  static property QR codes only start booking lookup.
- Payment balance recalculation is centralized in `services/mock/store.ts`.
- Some status-bucket logic is duplicated in views, and a few decisions (draft
  persistence, step gating, check-out eligibility) still live in guest
  components. These are presentation-adjacent; they must keep their behavior.
- `autoReleaseAccess` is stored in settings but has no consuming logic. This
  will be reported honestly rather than presented as a working feature.

### Prototype content to address

- Hardcoded admin identity/role, notification events, and the static nav badge
  count should be derived from mock state or clearly identified as demo data.
- `/booking/...` dead link must go. Demo booking hints are acceptable when
  visibly labeled as prototype links and centralized in seed data.

## Milestone 1 — admin shell (complete)

- Split `admin-shell.tsx` into `layout/admin/admin-shell.tsx`,
  `admin-sidebar.tsx`, `admin-navigation.tsx`, `admin-header.tsx`,
  `admin-user-menu.tsx`, `property-switcher.tsx`, and
  `mobile-navigation.tsx`. `app/(admin)/layout.tsx` composes only the shell.
- Replaced the hardcoded `9` badge with the property-scoped `needs_attention`
  reservation count from `filterReservations`.
- Replaced fixed notification events with the three most recent records in
  mock state; removed the fixed administrator identity and role in favor of
  the workspace name from settings and an explicit "Demo workspace" label.
- Fixed the header action to open `/admin/check-in` instead of the guest
  portal, removed the duplicate wordmark, and added a skip link.
- Added `ariaLabel` support to `DropdownMenu` for icon-only triggers.

Verification: format, typecheck, lint, and production build pass. All 15
static routes and 3 dynamic routes returned HTTP 200 from the built server;
rendered `/dashboard` HTML contains the shell landmarks and none of the
removed hardcoded content.

## Milestone 2 — guest shell (complete)

- Added `layout/guest/guest-shell.tsx`, `guest-header.tsx`,
  `guest-content.tsx`, and `guest-footer.tsx`. `(guest)/layout.tsx` now only
  composes the shell.
- Moved `/` into the guest route group so the entry page uses the same header,
  content container, and footer as every other public route.
- Removed every page-level `<header>`, `<footer>`, and `<main>` from guest
  pages and flow components; they now compose inside `GuestContent`.
- Replaced the dead `/booking/mv-7c4a91e38b2d` link with a working booking
  lookup link and reduced the footer to one honest prototype disclosure.
- `GuestShell` exposes `showHeader`/`showFooter` for future layout variants.

Verification: build, typecheck, lint, and format pass. All six guest routes
returned HTTP 200; rendered HTML has exactly one header, one main, and one
footer per route, with no dead booking link.

## Milestone 3 — shared component standardization (complete)

- Added a shared `useOverlayFocus` hook used by `Dialog` and `Drawer`: focus
  moves into the panel, Tab is trapped, Escape closes, body scroll is locked,
  and focus returns to the trigger. `Drawer` now wires `aria-describedby`.
- Added arrow/Home/End navigation and roving tabindex to `Tabs` and
  `DropdownMenu`, with menu id/expanded/controls linkage.
- Fixed `Switch` (`role="switch"` + `aria-checked` + disabled styling),
  `SearchInput` (`type="search"`, default label), `Button` (`aria-busy`,
  shared `buttonStyles` for link buttons), assertive error/warning toasts,
  `StatusBadge` tone coverage, file-dropzone descriptions/alert, and tooltip
  visibility semantics.
- Added reusable `StatCard` and `PageSkeleton` primitives to replace the
  hand-rolled variants during feature refinement.

Verification: format, typecheck, lint, and production build pass. No lint
suppressions were added.

## Milestone 4 — shared primitives applied to features (complete)

- Removed the duplicate `dashboard/metric-card.tsx` and converted every KPI and
  filterable stat row to `StatCard`, including a `compact` variant for the
  horizontal icon/value rows. Filter rows retain click-to-filter and
  `aria-pressed` state.
- Replaced all seven local link-button style constants and the remaining
  ad-hoc `h-8`/`h-9`/`h-11` button markup with `buttonStyles` from
  `components/ui/button.tsx`.
- Replaced all inline `animate-pulse` blocks with `Skeleton` /
  `PageSkeleton`, including Server Component Suspense fallbacks.
- No business logic, selectors, provider actions, or workflow steps changed.

Verification: format, typecheck, lint, and production build pass. All 17
routes returned HTTP 200 from the built server. No ad-hoc button/skeleton/stat
styles remain outside the shared primitives. Hydrated stat values could not be
visually inspected because no browser tooling is available; SSR correctly
renders the shared skeleton state.

## Milestone 5 — visual consistency (complete)

- Replaced every hardcoded hex color in the Recharts chart with the CSS design
  tokens (`--m-primary`, `--m-line`, `--m-muted`, `--m-surface`,
  `--m-shadow-raised`), including the tooltip background and shadow.
- Derived the global search demo hint from `demoTokens[0]` and labelled it as
  demo data; replaced its two ad-hoc empty messages with `EmptyState`.
- Derived the booking-lookup reference hint/placeholder from `demoTokens[0]`
  and made the submit label match the chosen flow (registration vs check-out).
- Replaced the calendar's ad-hoc arrival pill with `Badge` and made the month
  grid horizontally scrollable on narrow viewports instead of compressing.
- Clarified that `autoReleaseAccess` is a saved preference with no wired
  automation; no behavior changed.

Verification: format, format:check, typecheck, lint, and production build pass.
All 11 sampled routes returned HTTP 200. Hydrated UI details remain visually
unverified because browser tooling is unavailable.

## Planned milestones

1. `refactor(layout): modularize admin application shell` — split the shell
   into focused sidebar/navigation/header/menu/switcher/mobile components;
   derive the check-in count; fix the queue link; verify all 11 admin routes.
2. `refactor(layout): modularize guest application shell` — extract
   guest shell/header/content/footer; move `/` into the guest route group so
   every public page inherits one shell; remove the dead booking link.
3. `refactor(ui): standardize shared interface components` — strengthen the
   primitives' accessibility and states, add shared stat-card and page-skeleton
   patterns, remove duplicated button/style implementations.
4. Feature groups — refine dashboard/reservations/check-in/check-out and
   registration first, then calendar/properties/rooms/guests/payments/settings,
   with separate focused commits and no behavior changes.
5. `style(ui): refine application visual consistency` — typography, spacing,
   density, responsive behavior, loading/empty/error states, and interaction
   feedback.
6. `chore(quality): complete frontend refinement and verification` — remove
   dead code and misleading content, run all checks, update the report.

## Preserved business rules

- Guest booking lookup by reference/email and by token.
- Token-based five-step registration with Zod validation and draft save/resume.
- Registration completion is never an arrival; staff confirms arrival and
  check-out separately.
- Manual access release stays gated by registration, identity, payment,
  arrival-window, and staff confirmation conditions.
- Property QR pages only start a lookup and never grant room access.
- Calendar occupancy and room-overlap detection.
- Payment edits keep reservation balances synchronized.
- Guarded settings save/reset and demo-data restoration.

## Verification log

| Check                                              | Result                                       |
| -------------------------------------------------- | -------------------------------------------- |
| `npm run format:check`                             | pass (baseline)                              |
| `npm run typecheck --workspace=@movietelle/client` | pass (baseline)                              |
| `npm run lint`                                     | pass (baseline)                              |
| `npm run build --workspace=@movietelle/client`     | pass before refinement; re-run per milestone |

Browser/screenshot tooling is not exposed in this environment, so visual
verification is limited to source review, route inventory, and build output.
This limitation will be stated in the final report.
