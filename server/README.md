# server

Express 5 API server — handles workflow storage, credential management, execution orchestration, and real-time WebSocket updates.

## Stack

- **Runtime**: Bun
- **Framework**: Express 5
- **Database**: PostgreSQL via Prisma ORM
- **Queue**: Redis (pushes tasks to `tasks` list)
- **Real-time**: `ws` WebSocket library
- **Validation**: Zod

## Setup

```bash
bun install
```

Create `server/.env`:
```env
DATABASE_URL="postgresql://myuser:mysecretpassword@localhost:5432/mydb"
RESEND_API_KEY=your_resend_api_key
PORT=8000
```

Start PostgreSQL:
```bash
docker compose up -d
```

Push schema and generate Prisma client:
```bash
npx prisma db push
npx prisma generate
```

> Always use `prisma db push` — not `prisma migrate dev`.

## Run

```bash
bun index.ts
```

Server starts at `http://localhost:8000`.

## Key Files

| File | Role |
|------|------|
| `index.ts` | All route handlers |
| `execution/index.ts` | `WorkFlowExecutor` — BFS traversal, enqueues nodes to Redis |
| `websocket.ts` | `WebSocketManager` — subscribes to Redis pub/sub and forwards status to frontend |
| `helper/serializenodes.ts` | Converts raw React Flow nodes to execution format |
| `prisma/schema.prisma` | DB models: `WorkFlows`, `Credentials`, `Executions` |
| `validations/` | Zod schemas for all request bodies |

## Execution Flow

1. `POST /workflow/execute/:id` is called
2. `WorkFlowExecutor` does a BFS traversal over nodes and edges
3. For each node it resolves credentials by ID from `formData`, then calls `redis.rPush("tasks", payload)`
4. Worker pops tasks and publishes status to `updates:<workflowId>`
5. `WebSocketManager` subscribes to that channel and broadcasts to connected frontend clients
