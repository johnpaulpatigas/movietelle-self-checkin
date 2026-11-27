# Movietelle self check-in

npm workspaces monorepo for the Movietelle self check-in app.

## Workspaces

| Workspace                        | Description              |
| -------------------------------- | ------------------------ |
| [`@movietelle/client`](./client) | Next.js frontend         |
| [`@movietelle/server`](./server) | Express + TypeScript API |

## Getting started

```sh
npm install
npm run dev
```

`npm run dev` starts both the client and the server with hot reload.

## Root scripts

- `npm run dev` — run both workspaces in development mode
- `npm run dev:client` / `npm run dev:server` — run a single workspace
- `npm run build` — build all workspaces
- `npm run lint` — lint all workspaces with oxlint
- `npm run format` / `npm run format:check` — format or check formatting with Biome
- `npm run typecheck` — type-check all workspaces
- `npm run check` — lint, check formatting, and type-check

Linting is configured in `.oxlintrc.json` and formatting in `biome.json` at the repo root.

To run a script in one workspace directly:

```sh
npm run <script> --workspace=@movietelle/<workspace>
```
