# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A visual workflow automation platform (n8n-inspired) — monorepo with three packages: `server`, `web`, `worker`.

## Development Commands

### Start all services
```bash
bun run dev:all          # server + worker + web concurrently
bun run dev:backend      # server + worker only
bun run dev:server       # cd server && bun index.ts
bun run dev:worker       # cd worker && bun index.ts
bun run dev:web          # cd web && bun dev (Next.js Turbopack)
```

### Database (run from `server/`)
```bash
npx prisma db push       # Apply schema changes (preferred — avoids migration drift)
npx prisma generate      # Regenerate Prisma client after schema changes
npx prisma studio        # Visual DB browser
docker compose up -d     # Start PostgreSQL (port 5432)
```

### Type checking
```bash
cd server && npx tsc --noEmit
cd web && npx tsc --noEmit
cd worker && npx tsc --noEmit
```

### Infrastructure
- PostgreSQL: `docker compose up -d` from `server/`
- Redis: must be running locally (default port 6379)

## Architecture

### Service Communication

```
Web (Next.js :3000)
  ↕ HTTP REST → Server (Express :8000)
  ↕ WebSocket  ↑
               ↓ Redis "tasks" queue (BLPOP)
           Worker (Bun)
               ↓ Redis pub/sub "updates:workflowId"
               ↑ Server WebSocketManager → Web
               ↓
           PostgreSQL (via Server/Prisma)
```

### Execution Flow

1. User clicks Execute in Web → `POST /workflow/execute/:id`
2. `server/execution/index.ts` — `WorkFlowExecutor` does BFS traversal over nodes/edges
3. Each node is enqueued to Redis `tasks` list
4. `worker/index.ts` pops tasks via `blPop`, dispatches to `exec/index.ts`
5. Worker publishes status to `updates:<workflowId>` pub/sub channel
6. `server/websocket.ts` — `WebSocketManager` subscribes and broadcasts to the frontend

### Key Files

| File | Role |
|------|------|
| `server/index.ts` | Express API — all route handlers |
| `server/execution/index.ts` | `WorkFlowExecutor` — BFS execution orchestration |
| `server/websocket.ts` | `WebSocketManager` — real-time status to frontend |
| `server/prisma/schema.prisma` | DB models: `WorkFlows`, `Credentials`, `Executions` |
| `worker/index.ts` | Redis consumer loop (1.5s poll) |
| `worker/exec/index.ts` | `ExecNodeFunction` — routes to specific node handler |
| `worker/exec/agent/index.ts` | LangChain/LangGraph AI agent node |
| `web/components/WorkFlowEditor.tsx` | React Flow canvas — drag/drop workflow builder |
| `web/lib/nodes.ts` | Node type registry (manual, telegram, gmail, ai) |
| `web/store/` | Zustand stores for workflow state |

### Node Types

Defined in `web/lib/nodes.ts` and executed in `worker/exec/functions/functions.ts`:
- `manual` — trigger, no credentials
- `telegram` — send/receive messages (requires Bot Token credential)
- `gmail` — send email via Resend API (requires Resend API Key)
- `ai` — LangChain agent with Google Gemini tool calling

### Adding a New Node Type

1. Add node config to `web/lib/nodes.ts` (type, label, credential fields)
2. Add execution handler in `worker/exec/functions/functions.ts`
3. Add a node component in `web/components/nodes/`
4. Register it in the nodes library (`web/components/nodes/NodesLibrary.tsx`)

## Database

- **Always use `prisma db push`** over `prisma migrate dev` — shadow DB and migration drift are recurring issues
- After any schema change: `npx prisma generate` to update the client
- Schema lives in `server/prisma/schema.prisma`

## Environment Variables

Required in `server/.env`:
```
DATABASE_URL="postgresql://myuser:mysecretpassword@localhost:5432/mydb"
RESEND_API_KEY=
PORT=8000
```

Required in `web/.env.local`:
```
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000
```

Required in `worker/.env`:
```
GOOGLE_API_KEY=
REDIS_URL=redis://localhost:6379
```

## Tech Stack

| Layer | Stack |
|-------|-------|
| Frontend | Next.js 15 + React 19 + Tailwind v4 + React Flow (`@xyflow/react`) |
| State | Zustand + TanStack Query |
| Backend | Express 5 on Bun |
| Worker | Bun runtime, LangChain + Google Gemini |
| DB | PostgreSQL + Prisma |
| Queue | Redis (list for tasks, pub/sub for updates) |
| Real-time | `ws` WebSocket library |
| Validation | Zod (server) |
| UI | Radix UI + shadcn/ui components |
