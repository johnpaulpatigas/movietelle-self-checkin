# Development status

Last updated: Phase 2 — application shell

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
- [x] Verification pipeline: typecheck, oxlint, Biome format check, production
      build

## Partially implemented

- [ ] Administrator dashboard — shell ready, metrics and operations panels
      are next
- [ ] Guest portal — design foundation and public entry ready; booking lookup,
      registration workflow, and check-out flow are next

## Not yet implemented

- Reservations management
- Calendar and conflict detection
- Property and room management screens
- Guest directory and profiles
- Payment records
- Staff operations panels
- Guest self-check-in and self-check-out workflows
- Express backend integration
- Automated tests
- Accessibility audit with assistive technology

## Notes

`next.config.ts` enables `cacheComponents`. Calling `new Date()` while
prerendering a Server Component is rejected by Next.js 16; time-dependent
values must be generated in client components or behind an appropriate cache
boundary. Keep this in mind for future Server Components.
