# worker

Bun process that consumes tasks from a Redis queue and executes workflow node functions.

## Stack

- **Runtime**: Bun
- **Queue**: Redis (`BLPOP` on `tasks` list)
- **AI**: LangChain + `@langchain/google-genai` (Gemini)
- **Email**: Resend SDK
- **Telegram**: Axios + Telegram Bot API

## Setup

```bash
bun install
```

Create `worker/.env`:
```env
GOOGLE_API_KEY=your_google_api_key   # required only for AI agent nodes
REDIS_URL=redis://localhost:6379
```

> `GOOGLE_API_KEY` is only needed if your workflows use the AI Agent node. Telegram and Gmail nodes work without it.

## Run

```bash
bun index.ts
```

## How It Works

1. Connects to Redis and starts a `BLPOP` loop on the `tasks` list
2. For each task, calls `ExecNodeFunction` which routes by `node.type`
3. Publishes status updates to `updates:<workflowId>` (Redis pub/sub)
4. Also publishes to `execution-results:<workflowId>` for server-side tracking

## Node Handlers

| Node type | Handler | File |
|-----------|---------|------|
| `manual` | No-op | `exec/functions/configs.ts` |
| `telegram` | `ExecTelegram` | `exec/functions/functions.ts` |
| `gmail` | `ExecGmail` | `exec/functions/functions.ts` |
| `ai` | `ExecAgentWrapper` → `RunAgent` | `exec/agent/index.ts` |

## Adding a Node Handler

1. Add the execution function to `exec/functions/functions.ts`
2. Register it in `exec/functions/configs.ts` under the node's type key
