# Server

Express + TypeScript API for the Movietelle self check-in app.

## Scripts

- `npm run dev` — run the server with hot reload (tsx watch)
- `npm run build` — compile TypeScript to `dist/`
- `npm start` — run the compiled server
- `npm run typecheck` — type-check without emitting files
- `npm run lint` / `npm run format` — lint with oxlint / format with Biome

## Configuration

Copy `.env.example` to `.env` and adjust as needed.

| Variable | Default | Description                                                  |
| -------- | ------- | ------------------------------------------------------------ |
| `PORT`   | `3001`  | Port the HTTP server listens on (3000 is used by the client) |
