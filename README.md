# ToolShare API

Backend API for a community tool-lending library. Members borrow tools for a set period and return them when they're done.

## Requirements

- Node.js 18 or newer
- npm

## Getting started

```bash
npm install
npm run dev
```

The API listens on http://localhost:3000 and restarts when you change a file.

| Script          | What it does                               |
| --------------- | ------------------------------------------ |
| `npm run dev`   | Start the server in watch mode             |
| `npm test`      | Run the test suite                         |
| `npm run build` | Compile TypeScript to `dist/`              |
| `npm start`     | Run the compiled build (run `build` first) |

## Configuration

| Variable  | Default         | Purpose                                    |
| --------- | --------------- | ------------------------------------------ |
| `PORT`    | `3000`          | Port to listen on                          |
| `API_KEY` | `dev-local-key` | Key required by endpoints that change data |

## Authentication

Endpoints marked with a lock below need an `x-api-key` header containing the API key. Read-only endpoints are open.

## Endpoints

| Method | Path                | Auth | Description                                                              |
| ------ | ------------------- | ---- | ------------------------------------------------------------------------ |
| GET    | `/health`           |      | Health check                                                             |
| GET    | `/tools`            |      | List tools. Optional `category`, `page`, and `pageSize` query parameters |
| GET    | `/tools/:id`        |      | Get one tool                                                             |
| POST   | `/tools`            | 🔒   | Add a tool. Body: `name`, `category`, `condition` (good/fair/poor)       |
| GET    | `/members`          |      | List members                                                             |
| GET    | `/members/:id`      |      | Get one member                                                           |
| GET    | `/loans`            |      | List loans. Optional `memberId` and `active=true` query parameters       |
| GET    | `/loans/:id`        |      | Get one loan                                                             |
| POST   | `/loans`            | 🔒   | Borrow a tool. Body: `toolId`, `memberId`, optional `days` (1-28)        |
| POST   | `/loans/:id/return` | 🔒   | Return a tool                                                            |

## Data

Data is held in memory and seeded when the server starts, so restarting the server resets everything. Seed loan dates are relative to the moment the server starts.
