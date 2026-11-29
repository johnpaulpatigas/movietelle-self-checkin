# Movietelle

Movietelle is a short-term rental operations platform centered on digital guest
self check-in and self check-out. This repository contains a Next.js frontend
prototype and an Express + TypeScript server scaffold. The backend is **not**
implemented yet; all current data and workflows are simulated locally.

## Workspaces

| Workspace                        | Description                             |
| -------------------------------- | --------------------------------------- |
| [`@movietelle/client`](./client) | Next.js App Router frontend (prototype) |
| [`@movietelle/server`](./server) | Express + TypeScript API scaffold       |

## Getting started

```sh
npm install
npm run dev
```

`npm run dev` starts both workspaces. To run only the frontend:

```sh
npm run dev:client
```

Open <http://localhost:3000>. The root page links to the staff workspace and
to demo guest check-in links.

## Root scripts

- `npm run dev` — run both workspaces in development mode
- `npm run dev:client` / `npm run dev:server` — run a single workspace
- `npm run build` — build all workspaces
- `npm run lint` — lint all workspaces with oxlint
- `npm run format` / `npm run format:check` — format or check with Biome
- `npm run typecheck` — type-check all workspaces
- `npm run check` — lint, check formatting, and type-check

## Frontend architecture

```text
client/
├── app/
│   ├── (admin)/                 # Staff routes + admin shell layout
│   ├── (guest)/                 # Public routes (including `/`) + guest shell
│   ├── globals.css              # Tailwind v4 theme + global styles
│   └── layout.tsx               # Root layout and providers
├── components/
│   ├── layout/
│   │   ├── admin/               # Sidebar, nav, header, menu, switcher, mobile
│   │   ├── guest/               # Header, content, footer
│   │   └── ...                  # Search, page header, brand, nav config
│   ├── providers/               # Toast, mock data, property filter, today
│   ├── ui/                      # Custom UI primitives (no component library)
│   └── ...                      # Feature-specific components
├── lib/                         # Formatting, dates, class utilities
├── services/
│   ├── contracts.ts             # Future Express API contract
│   └── mock/                    # Seed data, simulated API, state reducer
├── types/domain.ts              # Domain interfaces
```

All pages are Server Components; interactivity lives in imported Client
Components. Every public route, including `/`, inherits one `GuestShell`, and
every staff route inherits one `AdminShell`. `PageHeader` is the shared heading
for staff views.

All reusable UI components (buttons, inputs, dialogs, drawers, tables, tabs,
badges, toasts, tooltips, form controls, `StatCard`, and `Skeleton`/
`PageSkeleton`) are built from scratch. Use `buttonStyles` from
`components/ui/button.tsx` for link buttons. No shadcn/ui, Material UI, Ant
Design, Chakra, Mantine, or DaisyUI is used.

## Design system

Tokens are defined in `client/app/globals.css` and exposed through Tailwind v4
utilities:

| Token          | Value     | Utility examples             |
| -------------- | --------- | ---------------------------- |
| Primary        | `#334B3B` | `bg-primary`, `text-primary` |
| Secondary      | `#687D68` | `text-secondary`             |
| Background     | `#F6F5F0` | `bg-canvas`                  |
| Surface        | `#FFFFFF` | `bg-surface`                 |
| Primary text   | `#242B25` | `text-ink`                   |
| Secondary text | `#777D75` | `text-muted`                 |
| Border         | `#E7E7DF` | `border-line`                |
| Success        | `#38845B` | `text-success`               |
| Warning        | `#C28A3D` | `text-warning`               |
| Error          | `#C45D55` | `text-danger`                |

Typography uses Geist Sans with an Inter fallback. Component styles favor
subtle borders, restrained shadows, 8px control radii, 12px card radii, and a
consistent 4px spacing rhythm.

## Prototype behavior

- Mock data lives in `client/services/mock/seed.ts`, never inside components.
- `MockDataProvider` keeps simulated state and persists changes to
  `localStorage`.
- `mockApi` implements the future API contract with simulated latency for
  booking verification and registration submission.
- Booking tokens, IDs, addresses, and emails are fictional examples.
- Time-dependent values are read after mount through `TodayProvider` because
  Next.js 16 Cache Components rejects `new Date()` during prerendering.
- Registration completion never marks a guest as checked in. Arrival
  confirmation, check-in activation, and check-out are separate staff actions.
- Static property QR codes initiate booking lookup; they do not grant access.
- `autoReleaseAccess` is a saved preference only; release always requires staff
  confirmation in this prototype.

## Guest workflows

- `/check-in` verifies a booking reference and email before revealing any
  booking details.
- `/check-in/[token]` runs the five-step registration with React Hook Form,
  Zod, save/resume drafts in `localStorage`, and a submission confirmation.
- `/qr/[propertyId]` is a static property QR landing page. It starts a booking
  lookup and never grants access.
- `/check-out/[token]` records departure after a two-item checklist.
- Registration, arrival confirmation, manual access release, and check-out are
  distinct events. UI validation never replaces server authorization.

## Staff routes

- `/dashboard` is the operational overview.
- `/reservations` supports search, status filters, deep links from global
  search, guest-link copying, and cancellation.
- `/admin/check-in` is the registration review and arrival desk. The public
  guest portal remains at `/check-in`; the two flows intentionally use separate
  paths.
- `/admin/check-out` tracks departures and records staff-confirmed check-outs.
- `/calendar` shows occupancy, movement markers, and room conflicts.
- `/properties` and `/properties/[propertyId]` manage property details and
  release conditions.
- `/rooms` tracks room readiness and supports status changes.
- `/guests` filters guest profiles by identity status and stay history, and
  edits contact metadata without exposing documents.
- `/payments` filters records by status and method, edits amounts and refunds,
  and recalculates reservation balances in mock state.
- `/settings` saves local workspace preferences, supports form reset, and offers
  a confirmed restore of the seed dataset.
- Property scoping in the header applies across the staff views.

## Current limitations

- No authentication, authorization, or server-side validation.
- No real file uploads, payment processing, smart locks, or email/SMS delivery.
- Identification files are represented by filename metadata only.
- The Express server is a scaffold and is not used by the frontend yet.

See [`DEVELOPMENT_STATUS.md`](./DEVELOPMENT_STATUS.md) for milestone-level
progress and [`DEVELOPMENT_REPORT.md`](./DEVELOPMENT_REPORT.md) for the final
handoff report.
