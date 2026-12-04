# Movietelle

Movietelle is a short-term rental operations platform centered on a public
booking website, digital guest self check-in, and staff operations. This
repository contains a Next.js frontend prototype and an Express + TypeScript
server scaffold. The backend is **not** implemented yet; all current data,
bookings, payments, and workflows are simulated locally.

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

Open <http://localhost:3000>. The root page is the customer-facing booking
website; staff tools live under the dashboard and guest self check-in remains at
`/check-in`.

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
│   ├── (public)/                # Public booking website (`/`, properties, search, checkout)
│   ├── (guest)/                 # Guest self check-in and check-out portal
│   ├── (admin)/                 # Staff routes + admin shell layout
│   ├── globals.css              # Tailwind v4 theme + global styles
│   └── layout.tsx               # Root layout and providers
├── components/
│   ├── layout/
│   │   ├── admin/               # Sidebar, nav, header, menu, switcher, mobile
│   │   ├── public/              # Public header, content, footer
│   │   ├── guest/               # Header, content, footer
│   │   └── ...                  # Search, page header, brand, nav config
│   ├── providers/               # Toast, mock data, property filter, today
│   ├── public/                  # Booking search, property cards, checkout, confirmation
│   ├── ui/                      # Custom UI primitives (no component library)
│   └── ...                      # Feature-specific components
├── hooks/                       # Today, pagination, hold countdown
├── lib/                         # Formatting, dates, class utilities
├── services/
│   ├── booking/                 # Availability, pricing, holds/attempts, payment boundary
│   ├── contracts.ts             # Future Express API contract
│   └── mock/                    # Seed data, simulated API, state reducer
├── types/domain.ts              # Domain interfaces
```

All pages are Server Components; interactivity lives in imported Client
Components. The public booking website uses one `PublicShell`, the guest portal
uses `GuestShell`, and staff routes use `AdminShell`. `PageHeader` is the shared
heading for staff views.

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
- Public checkout is simulated. A `BookingAttempt` and temporary `BookingHold`
  are created before payment; a real `Reservation` is written only after the
  simulated payment succeeds. Failed or cancelled payments release the hold and
  leave no reservation.
- Public availability is calculated from overlapping confirmed reservations,
  active holds, and date-based room blocks. Room status and booking lifecycle
  are separate concepts.
- New public bookings, payments, and refund transactions flow through the same
  mock reducer and appear in the staff reservations, calendar, and payments
  views. There is no second reservation store.
- Static property QR codes initiate booking lookup; they do not grant access.
- `autoReleaseAccess` is a saved preference only; release always requires staff
  confirmation in this prototype.

## Public booking workflows

- `/` is the customer-facing landing page with property highlights and a
  date/party availability search.
- `/properties` and `/properties/[slug]` browse the collection, room types,
  amenities, house rules, and property contact details.
- `/search` compares room types for the selected dates and party size, including
  capacity, nightly rate, taxes, deposit, and availability.
- `/book/[roomId]` collects guest details, payment option, and a simulated
  payment method. It shows a persisted hold countdown and supports successful,
  failed, cancelled, and refreshed payment attempts without duplicate bookings.
- `/booking/confirmation/[token]` shows the booking reference, assigned physical
  room, pricing/payment snapshots, remaining balance, cancellation policy, and
  the private guest portal link.
- Deposit policy, hold duration, tax rate, and cancellation policy are editable
  in `/settings`; confirmed reservations keep the snapshot captured at booking
  time.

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
- `/admin/properties` and `/admin/properties/[propertyId]` manage property
  details and release conditions.
- `/rooms` tracks room readiness and supports status changes.
- `/guests` filters guest profiles by identity status and stay history, and
  edits contact metadata without exposing documents.
- `/payments` filters records by status and method, edits amounts and refunds,
  recalculates reservation balances, and shows charge/refund transactions.
- `/settings` saves local workspace preferences, supports form reset, and offers
  a confirmed restore of the seed dataset.
- Property scoping in the header applies across the staff views.

## Current limitations

- No authentication, authorization, or server-side validation.
- No real file uploads, payment processing, smart locks, or email/SMS delivery.
- Payment methods and outcomes are simulated; no card details are collected.
- Property photos are styled placeholders until real imagery is approved.
- Identification files are represented by filename metadata only.
- The Express server is a scaffold and is not used by the frontend yet.

See [`DEVELOPMENT_STATUS.md`](./DEVELOPMENT_STATUS.md) for milestone-level
progress and [`DEVELOPMENT_REPORT.md`](./DEVELOPMENT_REPORT.md) for the final
handoff report.
