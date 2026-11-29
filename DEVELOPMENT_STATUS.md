# Development status

Last updated: Phase 8 — settings and full admin navigation coverage

## Completed

- [x] Custom design tokens, Tailwind v4 theme, global styles, typography
- [x] Reusable UI primitives: buttons, fields, inputs, selects, textareas,
      badges, cards, dialogs, drawers, dropdowns, tables, tabs, toasts,
      tooltips, progress, checkboxes, switches, file dropzone, empty states
- [x] Domain TypeScript interfaces for properties, rooms, guests,
      registrations, reservations, payments, check-in/out records, tasks, and
      settings
- [x] Realistic Philippine mock dataset with dynamic arrival/departure dates
- [x] Mock data provider with reducer, localStorage persistence, and typed
      operational actions
- [x] Future Express API contract and simulated API implementation
- [x] Root public entry page with demo guest links
- [x] Responsive admin shell: sidebar, mobile navigation, header, global
      search, property selector, notification menu, user menu
- [x] Administrator dashboard: operational metrics, 14-day occupancy/revenue
      chart, arrivals and departures, recent activity, staff task readiness
- [x] Shared check-in operations queue with search, status filters, property
      scoping, registration progress, and detail drawer
- [x] Simulated staff actions: mark under review, approve and release manual
      access, confirm arrival, complete check-out, send reminder
- [x] Safe time access via mounted `TodayProvider` (required by Next.js 16
      Cache Components)
- [x] Guest portal shell, booking lookup with React Query validation, and
      static property QR landing page
- [x] Five-step guest registration: primary guest, occupants, identification,
      agreements, review and submit; Zod validation, save/resume drafts,
      privacy messaging, and submission confirmation
- [x] Registration/arrival separation surfaced in the UI: submission never
      checks in a guest; manual access stays locked until release conditions
      are met
- [x] Guest self check-out lookup, token flow, departure checklist, and
      confirmation
- [x] Reservations management with global-search deep links, filters, detail
      dialog, token-link sharing, and cancellation confirmation
- [x] Dedicated check-in operations desk with registration/arrival guidance
- [x] Dedicated check-out operations desk with departure records and staff
      completion actions
- [x] Calendar with month navigation, arrival/in-house/departure markers, date
      detail dialog, and room overlap detection
- [x] Property cards, detail view, editable manager details, house rules, and
      access release conditions
- [x] Room list with status counts, filters, detail editing, and quick status
      changes
- [x] Admin shell URL reads moved behind Suspense so dynamic admin routes can
      prerender with Cache Components
- [x] Guest directory with identity filters, stay history, profile drawer, and
      editable contact details
- [x] Shared guest/payment selectors and reservation balance sync for payment
      edits
- [x] Payment ledger with status/method filters, editable records, quick status
      changes, refund tracking, and balance summary
- [x] Settings with Zod-validated save/reset flows, notification preferences,
      policy messaging, and guarded demo-data restoration
- [x] Verification pipeline: typecheck, oxlint, Biome format check, production
      build

## Partially implemented

- [ ] Check-in queue — dashboard preview, dedicated desk, and shared actions
      implemented; bulk actions and pagination are not included
- [ ] Reservations — list, filters, detail dialog, and cancellation work;
      editing booking dates and room assignment is not yet available

## Not yet implemented

- Staff operations foundation beyond dashboard tasks
- Express backend integration
- Automated tests
- Accessibility audit with assistive technology

## Notes

`next.config.ts` enables `cacheComponents`. Calling `new Date()` while
prerendering a Server Component is rejected by Next.js 16; time-dependent
values must be generated in client components or behind an appropriate cache
boundary. `TodayProvider` reads the date after mount and components render
placeholders until it is available.
