# web

Next.js 15 frontend — visual workflow editor and dashboard.

## Stack

- **Framework**: Next.js 15 (App Router)
- **UI**: React 19, Tailwind CSS v4, shadcn/ui, Radix UI
- **Canvas**: React Flow (`@xyflow/react`)
- **State**: Zustand (node data), TanStack Query (server state)
- **Real-time**: WebSocket (custom `useWebSocket` hook)

## Setup

```bash
bun install
```

Create `web/.env.local`:
```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000
```

## Run

```bash
bun dev
```

Frontend starts at `http://localhost:3000`.

## Key Files

| File | Role |
|------|------|
| `app/dashboard/page.tsx` | Workflow list — create, delete, duplicate |
| `app/dashboard/credentials/page.tsx` | Credential management |
| `app/workflow/[id]/page.tsx` | Workflow editor page |
| `components/WorkFlowEditor.tsx` | Main React Flow canvas, save/run logic |
| `components/nodes/NodeForm.tsx` | Node configuration panel (credentials, formFields, mode) |
| `components/nodes/NodesLibrary.tsx` | Left-side node picker |
| `lib/nodes.ts` | Node type registry — defines credentials, formFields, modes per type |
| `store/nodedata.ts` | Zustand store for unsaved node form data |
| `hooks/useWebSocket.ts` | WebSocket connection — receives execution status updates |
| `helper/embeddFormData.ts` | Merges Zustand store data into nodes before saving |
| `helper/http.ts` | Typed API helpers (`saveWorkflow`, `getWorkflow`, etc.) |

## Save vs Run

- **Save**: Embeds form data from the Zustand store into node objects, then `PUT /workflow/save`. Always save before running.
- **Run**: `POST /workflow/execute/:id` — executes the last saved version.
- There are two Run triggers: the toolbar **Run** button and the play button on the Manual node. Both call the same handler.
