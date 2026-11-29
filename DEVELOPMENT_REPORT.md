# Development report

Date: 29 November 2026  
Status: Frontend prototype complete; refinement pass complete

This report is organized as an A–P handoff: project context, implementation,
shared architecture, verification, limitations, and the complete commit trail.
Milestone-level progress is kept separately in `DEVELOPMENT_STATUS.md`.

## A. Project overview

Movietelle Self Check-in is a production-quality frontend prototype for a
short-term rental management platform. It centers on guest self-service while
giving staff clear operational visibility.

The delivered prototype includes:

- A public guest portal for booking lookup, five-step registration, QR entry,
  and self check-out.
- A desktop-first administrator workspace with every requested navigation
  destination implemented.
- A foundation for staff operations through dashboard readiness, check-in and
  check-out desks, tasks, and confirmation records.
- Realistic Philippine mock data, PHP formatting, and local persistence.
- One shared shell per audience, a single custom primitive library, and no
  duplicated page chrome or ad-hoc loading/stat/button styling.

The Express workspace remains a scaffold. No backend was implemented or wired
into the client. This refinement pass was frontend-only and introduced no new
runtime dependencies.

## B. Scope and deliverables

Delivered routes:

| Route                      | Purpose                                            |
| -------------------------- | -------------------------------------------------- |
| `/`                        | Public entry point with staff and demo guest links |
| `/check-in`                | Guest booking-token and email lookup               |
| `/check-in/[token]`        | Five-step registration with save/resume            |
| `/check-out`               | Guest departure lookup                             |
| `/check-out/[token]`       | Departure checklist and confirmation               |
| `/qr/[propertyId]`         | Static property QR landing page                    |
| `/dashboard`               | Operational overview                               |
| `/reservations`            | Reservation list, filters, details, cancellation   |
| `/admin/check-in`          | Registration review and arrival desk               |
| `/admin/check-out`         | Departure desk and staff completion                |
| `/calendar`                | Occupancy calendar and conflict detection          |
| `/properties`              | Property cards and portfolio access                |
| `/properties/[propertyId]` | Property details, rules, release conditions        |
| `/rooms`                   | Room readiness, filters, and status changes        |
| `/guests`                  | Guest directory, profiles, and contact edits       |
| `/payments`                | Payment ledger, edits, refunds, and balances       |
| `/settings`                | Workspace preferences and demo-data restoration    |

No routes were added or removed during refinement. `/` moved into the guest
route group so it inherits the same shell as the other public pages.

Guest registration and arrival are intentionally separate events. Submission
never checks in a guest; manual access remains conditional on registration,
identity review, payment status, property release windows, and staff review.
A static property QR code only starts a lookup and never grants access.

## C. Repository and workspace layout

The existing npm workspaces monorepo was preserved:

```text
client/   Next.js App Router frontend (implemented)
server/   Express + TypeScript scaffold (unused)
```

The client is organized as:

```text
app/
  (admin)/        Staff routes with shared admin shell layout
  (guest)/        Public guest portal routes (including `/`)
  globals.css     Design tokens and global styles
  layout.tsx      Root layout and providers
components/
  layout/
    admin/        Shell composition, sidebar, navigation, header,
                  user menu, property switcher, mobile navigation
    guest/        Shell composition, header, content, footer
    nav-config.ts Shared navigation metadata
    header-search.tsx, page-header.tsx, brand.tsx
  providers/      Query, toast, today, mock data, property scope
  ui/             Custom primitives (see section L)
  ...             Feature-specific dashboard, guest, and admin views
hooks/            useToday
lib/              Dates, formatting, class utility
services/
  contracts.ts    Future Express API contract
  mock/           Seed data, simulated API, reducer
types/domain.ts   Canonical domain interfaces
```

All pages under `client/app` remain Server Components; interactivity lives in
imported Client Components.

## D. Technology stack

- Next.js 16.4.6 App Router with Cache Components and partial prefetching enabled
- React 19.3.0 and strict TypeScript
- Tailwind CSS v4 with Turbopack
- Lucide React icons
- Recharts for the dashboard occupancy/revenue chart
- React Hook Form, Zod, and `@hookform/resolvers`
- TanStack Query for simulated booking verification
- oxlint for linting and Biome for formatting

No shadcn/ui, MUI, Ant Design, Chakra, Mantine, DaisyUI, or other component
library is used. Every UI primitive was implemented in `client/components/ui/`.

## E. Design system

Design tokens are defined in `client/app/globals.css` and exposed as Tailwind
utilities:

| Token     | Value     | Example                      |
| --------- | --------- | ---------------------------- |
| Primary   | `#334B3B` | `bg-primary`, `text-primary` |
| Secondary | `#687D68` | `text-secondary`             |
| Canvas    | `#F6F5F0` | `bg-canvas`                  |
| Surface   | `#FFFFFF` | `bg-surface`                 |
| Ink       | `#242B25` | `text-ink`                   |
| Muted     | `#777D75` | `text-muted`                 |
| Line      | `#E7E7DF` | `border-line`                |
| Success   | `#38845B` | `text-success`               |
| Warning   | `#C28A3D` | `text-warning`               |
| Danger    | `#C45D55` | `text-danger`                |

Typography uses Geist Sans with an Inter fallback. The visual language uses
subtle borders, restrained shadows, 8px control radii, 12px card radii, and a
consistent 4px spacing rhythm. The guest portal is mobile-first; the admin
workspace is desktop-first with a responsive mobile navigation drawer.

The Recharts chart previously bypassed these tokens with literal hex colors. It
now consumes the CSS custom properties (`--m-primary`, `--m-line`, `--m-muted`,
`--m-surface`, `--m-shadow-raised`) for strokes, ticks, gradient stops, active
dots, and tooltip styling.

## F. Domain model and mock data

`client/types/domain.ts` defines properties, rooms, guests, occupants,
registrations, reservations, payments, check-in/out records, activities, staff
tasks, and workspace settings. `client/services/mock/seed.ts` provides the
Philippine dataset with dynamic arrival/departure dates and fictional tokens,
emails, IDs, and addresses.

Shared selectors in `client/services/selectors.ts` provide:

- Reservation filtering and enrichment
- Registration progress
- Access eligibility evaluation
- Occupancy/revenue series
- Room overlap detection
- Guest directory enrichment
- Payment ledger enrichment

`client/services/mock/api.ts` implements the future API contract with simulated
latency for booking verification and registration submission. The Express
contract lives in `client/services/contracts.ts` for later backend work.

Demo hints are derived from seed data rather than duplicated in views: the
navigation badge comes from the property-scoped `needs_attention` count, the
notification feed comes from recent mock activity, and both the global search
and booking-lookup hints come from `demoTokens[0]`.

## G. Guest workflows

`/check-in` validates a booking reference and email through TanStack Query
before revealing any booking details. `/check-in/[token]` runs five validated
steps:

1. Primary guest details
2. Occupants
3. Identification metadata
4. Agreements and privacy consent
5. Review and submit

Drafts are saved per token in `localStorage` and can be resumed. Submitted
registrations show a confirmation state but do not activate access.

`/check-out` and `/check-out/[token]` support departure lookup, a two-item
checklist, and confirmation. Guest check-out is only available after a
reservation is `checked_in`. The lookup form adapts its submit label and demo
hint to the selected registration or check-out flow.

`/qr/[propertyId]` is a static landing page that starts the lookup flow. It
does not authenticate a guest or release access.

## H. Administrator workflows

The responsive shell provides global search, property scoping, notifications,
and a user menu. All requested navigation destinations are implemented.

Key flows:

- Dashboard metrics, 14-day occupancy/revenue chart, arrivals, departures,
  activity, staff readiness, and an operations queue.
- Reservations with filters, detail dialog, guest-link copying, and
  cancellation confirmation.
- Check-in desk following a `submitted` → `under_review` →
  `ready_for_arrival` → `checked_in` sequence.
- Check-out desk with departure records and staff completion.
- Calendar with month navigation, movement markers, date detail dialog, and
  room overlap detection.
- Property detail editing for manager details, house rules, and access release
  conditions.
- Room list with status counts, filters, editing, and quick status changes.
- Guest directory with identity filters, booking history, and profile edits
  that never expose registration documents.
- Payment ledger with status/method filters, record edits, quick updates,
  refunds, and reservation balance recalculation.
- Settings with Zod-validated save/reset flows, notification preferences,
  policy messaging, and a confirmed seed-data restoration.

## I. State, services, and persistence

Mock state is separated from UI in a reducer provider. Persistence keys:

- `movietelle:prototype-data:v1` — all prototype records
- `movietelle:selected-property:v1` — global property scope
- `movietelle:registration-draft:${token}` — per-booking registration draft

The provider exposes typed actions for registration submission, review,
approval, arrival confirmation, check-out, cancellation, guest/profile edits,
property and room edits, payment updates, task updates, settings updates, and
demo-data reset. Payment updates also synchronize the linked reservation
balance and payment status.

Hydration and time reads happen after mount to keep prerendering safe.

## J. Security and prototype boundaries

- There is no authentication or authorization layer.
- Frontend validation is illustrative and must not replace server-side
  authorization.
- Manual access instructions require `accessReleasedAt` and satisfied release
  conditions.
- Registration, identity approval, access release, arrival confirmation, and
  check-out are separate events.
- Static property QR codes never grant access.
- Identification files are represented by filename metadata only.
- No real payments, smart locks, email, or SMS delivery are connected.
- `autoReleaseAccess` is persisted in workspace settings but has no consuming
  logic. It is labeled as a saved preference only; the prototype always
  requires staff confirmation. It is not presented as a working feature.

These boundaries are surfaced in the UI and documented in `README.md`.

## K. Shared application shells

Two shell families replace page-owned chrome. Each audience now renders one
consistent structure.

**Admin shell** (`components/layout/admin/`): `admin-shell.tsx` composes
`admin-sidebar.tsx`, `admin-navigation.tsx`, `admin-header.tsx`,
`admin-user-menu.tsx`, `property-switcher.tsx`, and `mobile-navigation.tsx`.
Navigation metadata lives in `nav-config.ts`. The previously hardcoded
check-in badge (`9`) is derived from the property-scoped `needs_attention`
reservation count, hardcoded notifications are replaced by the three most
recent records in mock state, and the fixed administrator identity is replaced
by the configured workspace name plus an explicit "Demo workspace" label. The
header queue action now opens `/admin/check-in` rather than the guest portal,
and a skip link was added for keyboard users.

**Guest shell** (`components/layout/guest/`): `guest-shell.tsx` composes
`guest-header.tsx`, `guest-content.tsx`, and `guest-footer.tsx`. `/` was moved
into `(guest)` so every public route inherits the same header, content
container, and footer. Page-level `<header>`, `<main>`, and `<footer>` markup
was removed from all guest pages and flow components. The dead
`/booking/mv-7c4a91e38b2d` link was replaced with a working booking-lookup
link, and the footer now carries one honest prototype disclosure.
`GuestShell` accepts `showHeader`/`showFooter` flags for future layout variants.

`PageHeader` remains the single heading component for all admin views.

## L. Shared UI primitives

`components/ui/` is the only source of interface primitives. The refinement
pass strengthened the existing set and added reusable patterns so views no
longer restyle them locally:

- `Button` and `buttonStyles` — six variants, four sizes, loading state with
  `aria-busy`, and reusable classes for `<Link>` elements. Seven local
  link-button constants and all remaining ad-hoc `h-8`/`h-9`/`h-11` button
  markup were removed.
- `StatCard` — six tones, KPI and `compact` layouts, optional click-to-filter
  with `aria-pressed`, and `aria-hidden` icons. It replaced seven hand-rolled
  stat layouts and the deleted duplicate `dashboard/metric-card.tsx`.
- `Skeleton` / `PageSkeleton` — accessible loading placeholders with
  `contentClassName` for layout-specific fallbacks. All 37 inline
  `animate-pulse` blocks, including Server Component Suspense fallbacks, now
  use them.
- Overlays: `Dialog`, `Drawer`, `Dropdown`, `Tabs`, `Tooltip`, and a shared
  `useOverlayFocus` hook.
- Forms and feedback: `Field`, `FormControls`, `Input`/`SearchInput`/`Select`/
  `Textarea`, `FileDropzone`, `Progress`, `Toast`, `Badge`/`StatusBadge`,
  `Card`, `Table`, `Avatar`, and `EmptyState`.

Content that used to be embedded in views is now derived or explicitly labeled
as prototype data, including search hints, notification events, navigation
counts, and empty states.

## M. Accessibility and responsive behavior

Accessibility improvements made during refinement:

- `useOverlayFocus` moves focus into `Dialog`/`Drawer`, traps Tab, closes on
  Escape, locks body scroll, and restores focus to the trigger. `Drawer` also
  wires `aria-describedby`.
- `Tabs` and `Dropdown` support arrow, Home, and End keys with roving tabindex
  and `aria-expanded`/`aria-controls` linkage; icon-only dropdown triggers
  accept `ariaLabel`.
- `Switch` exposes `role="switch"`, `aria-checked`, and disabled styling;
  `SearchInput` uses `type="search"` with a default label; error and warning
  toasts are assertive; `Button` exposes `aria-busy`; the file dropzone has
  programmatic descriptions and alert semantics; and tooltip visibility is
  consistent for hover and focus.
- Filterable `StatCard`s expose `aria-pressed`; skeletons and decorative icons
  are hidden from assistive technology; the admin shell adds a skip link.

Responsive improvements:

- Guest portal is mobile-first; the admin workspace is desktop-first with a
  mobile navigation drawer.
- Tables use horizontal overflow containers; the calendar month grid is
  wrapped in a scroll container with a minimum width so narrow viewports no
  longer compress day cells.
- Loading, empty, and error states share the same primitives across views.

No automated accessibility suite or assistive-technology audit was added, and
rendered output could not be visually inspected in this environment (see
section N).

## N. Verification and QA

Final verification commands and results:

```text
npm run format:check
Checked 114 files. No fixes applied.

npm run typecheck --workspace=@movietelle/client
Passed with strict TypeScript.

npm run lint
Passed for client and server workspaces.

npm run build --workspace=@movietelle/client
Compiled successfully; 20 routes generated with Cache Components enabled.
```

Production smoke checks returned HTTP 200 for `/`, `/dashboard`,
`/reservations`, `/admin/check-in`, `/admin/check-out`, `/calendar`,
`/properties`, a sampled property detail route, `/rooms`, `/guests`,
`/payments`, `/settings`, `/check-in`, `/check-out`, sampled registration and
check-out token routes, and a sampled QR route. Rendered HTML checks confirmed
that admin and guest routes emit one `<main>` and one shell header, and that
guest routes emit exactly one header/footer with no dead booking link.

Next.js 16 constraints handled during implementation:

- Dynamic route `params` values are promises and are awaited behind
  `<Suspense>`.
- URL reads in the admin shell were moved behind `<Suspense>` so static shells
  can prerender.
- Time is read only after mount through `TodayProvider`.
- Stale `.next/types` from route moves required clearing `client/.next` before
  verification.

No automated test suite or assistive-technology audit has been added. Browser
and screenshot tooling is not exposed in this environment, so visual
verification is limited to source review, route inventory, rendered HTML
checks, and build output. Hydrated values and interactive states were not
visually confirmed; this limitation is stated honestly rather than claiming a
visual pass.

## O. Known limitations and next steps

Current limitations:

- Express server remains a scaffold; no API integration exists.
- No auth, RBAC, server validation, or audit trail.
- No real file uploads, payment processing, smart locks, or notifications.
- `autoReleaseAccess` is a saved preference with no automation behind it.
- Bulk operations and pagination are not implemented.
- Reservation date and room reassignment editing is not yet available.
- Staff task assignment beyond dashboard visibility is not implemented.
- Prototype state is local to one browser via `localStorage`.
- No automated tests or formal accessibility audit.

Recommended next steps:

1. Implement the Express endpoints described in `client/services/contracts.ts`.
2. Add authentication and role-based authorization before exposing real data.
3. Move access release, identity review, and payment settlement behind the API.
4. Add automated unit, integration, and end-to-end tests.
5. Replace filename-only ID metadata with secure document handling.
6. Run a formal accessibility audit with assistive technology.
7. Add pagination, bulk actions, and editable booking dates/room assignment.

## P. Handoff and commit history

Each refinement milestone was committed independently after its own verification
pass. The complete commit trail is:

```text
c506ad3 chore: scaffold Next.js client app
64c1ef8 chore: scaffold Express + TypeScript server
56a4a4a refactor: restructure project as npm workspaces
321cf74 chore: adopt oxlint and Biome across workspaces
5196e92 chore(client): install frontend dependencies and add typecheck script
995b789 feat(ui): establish custom design system and mock data foundation
2879e7f feat(layout): implement responsive admin shell and public entry
71d3f41 feat(dashboard): add operational overview and check-in queue
bae36ca feat(guest): add registration and self-checkout flows
5b2ac24 feat(admin): add reservations and operations desks
00dc7f8 feat(calendar): add occupancy calendar and overlap detection
55fb9fe feat(portfolio): add property and room management
fb55800 feat(guests): add guest directory and profile editing
7c65d11 feat(payments): add payment ledger and balance sync
450df46 feat(settings): add workspace settings and demo data restore
062d46a docs: add frontend development handoff report
d324150 docs: audit frontend architecture for refinement
2b1fd78 refactor(layout): modularize admin application shell
963f483 refactor(layout): modularize guest application shell
df22785 refactor(ui): standardize shared interface components
590dc18 refactor(features): apply shared interface primitives
1985b6c style(ui): refine application visual consistency
HEAD docs: expand frontend development report and finalize verification
```

Start the prototype with `npm run dev:client` and open
<http://localhost:3000>. The root page links to the staff workspace and demo
guest check-in links. Use `DEVELOPMENT_STATUS.md` for milestone-level status
and this report for the final handoff.
