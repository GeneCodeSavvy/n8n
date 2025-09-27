import cors from "cors";
import express from "express";
import { createServer } from "http";
import { WorkFlowExecutor } from "./execution";
import {
  extractExecNE,
  type RawEdge,
  type RawNode,
} from "./helper/serializenodes";
import { db } from "./prisma/db";
import { createCredentialSchema } from "./validations/credentials";
import { saveSchema } from "./validations/save";
import { renameWorkflowSchema } from "./validations/save";
import WebSocketManager from "./websocket";

const app = express();
const server = createServer(app);

const wsManager = new WebSocketManager(server);
app.use(express.json());
app.use(
  cors({
    origin: ["http://localhost:3000"],
  })
);

app.get("/", (_, res) => {
  res.send("Healthy");
});

app.post("/workflows", async (_, res) => {
  try {
    const id = crypto.randomUUID();
    await db.workFlows.create({
      data: {
        id,
        name: "Untitled Workflow",
        nodes: [],
        edges: [],
      },
    });
    res.json({ id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/workflows", async (_, res) => {
  try {
    const workflows = await db.workFlows.findMany({
      select: {
        id: true,
        name: true,
        createdAt: true,
        updatedAt: true,
        nodes: true,
        edges: true,
      },
    });
    res.json(workflows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch workflows" });
  }
});

app.get("/workflow/:id", async (req, res) => {
  const workFlowId = req.params.id;
  if (!workFlowId) {
    res.status(400).json({ message: "WorkFlowId required" });
    return;
  }

  try {
    const workFlowData = await db.workFlows.findFirst({
      where: {
        id: workFlowId,
      },
      select: {
        nodes: true,
        edges: true,
      },
    });

    if (!workFlowData) {
      res.status(404).json({ message: "Workflow not found" });
      return;
    }
    res.json(workFlowData);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.put("/workflows/:id/name", async (req, res) => {
  const { data, success, error } = renameWorkflowSchema.safeParse(req.body);

  if (!success) {
    console.error(error);
    res.status(400).json({ message: "bad request" });
    return;
  }

  try {
    await db.workFlows.update({
      where: {
        id: req.params.id,
      },
      data: {
        name: data.name,
      },
    });
    res.json({ message: "Workflow renamed successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to rename workflow" });
  }
});

app.put("/workflows/:id", async (req, res) => {
  const { data, success, error } = saveSchema.safeParse(req.body);

  if (!success) {
    console.error(error);
    res.status(400).json({ message: "bad request" });
    return;
  }

  try {
    await db.workFlows.upsert({
      where: {
        id: data.id,
      },
      update: {
        name: data.name,
        nodes: data.nodes,
        edges: data.edges,
        updatedAt: new Date(),
      },
      create: {
        id: data.id,
        name: data.name,
        nodes: data.nodes,
        edges: data.edges,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
    res.json({ message: "Workflow saved successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to save workflow" });
  }
});

app.post("/workflows/:id", async (req, res) => {
  const { data, success, error } = saveSchema.safeParse(req.body);

  if (!success) {
    console.error(error);
    res.status(400).json({ message: "bad request" });
    return;
  }

  try {
    await db.workFlows.upsert({
      where: {
        id: data.id,
      },
      update: {
        name: data.name,
        nodes: data.nodes,
        edges: data.edges,
        updatedAt: new Date(),
      },
      create: {
        id: data.id,
        name: data.name,
        nodes: data.nodes,
        edges: data.edges,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
    res.json({ message: "Workflow saved successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to save workflow" });
  }
});

app.post("/workflow/execute/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const data = await db.workFlows.findFirst({
      where: { id },
      select: { nodes: true, edges: true },
    });
    if (!data) {
      res.status(404).json({ message: "Workflow not found" });
      return;
    }
    const nodes = data.nodes as RawNode[];
    const edges = data.edges as RawEdge[];
    const {
      edges: execEdges,
      nodes: execNodes,
      runnerId,
    } = extractExecNE(nodes, edges);
    if (!runnerId) {
      res.status(400).json({ message: "runner node required" });
      return;
    }
    const executor = new WorkFlowExecutor({
      id,
      nodes: execNodes,
      edges: execEdges,
    });
    const startNodeId = execNodes.find((n) => n.type === "manual")?.id;
    if (!startNodeId) throw new Error("No manual trigger node found in workflow");
    await executor.run(startNodeId);
    res.json({ message: "executed successfully" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.put("/workflow/save", async (req, res) => {
  const { data, success, error } = saveSchema.safeParse(req.body);

  if (!success) {
    console.error(error);
    res.status(402).json({ message: "bad request" });
    return;
  }

  try {
    await db.workFlows.upsert({
      where: {
        id: data.id,
      },
      update: {
        nodes: data.nodes,
        edges: data.edges,
      },
      create: {
        id: data.id,
        nodes: data.nodes,
        edges: data.edges,
      },
    });
    res.json({ message: "Workflow saved successfully" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.delete("/workflows/:id", async (req, res) => {
  const id = req.params.id;
  if (!id) {
    res.status(400).json({ message: "Workflow ID is required" });
    return;
  }
  try {
    await db.workFlows.delete({
      where: { id },
    });
    res.json({ message: "Workflow deleted" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/credentials", async (_, res) => {
  try {
    const credentials = await db.credentials.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, service: true, createdAt: true },
    });
    res.json(credentials);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/credentials", async (req, res) => {
  const { name, service, credentials } = req.body;
  if (!name || !service || !Array.isArray(credentials)) {
    res.status(400).json({ message: "name, service, and credentials are required" });
    return;
  }
  try {
    const created = await db.credentials.create({
      data: {
        workFlowId: crypto.randomUUID(),
        name,
        service,
        credentials,
      },
    });
    res.json(created);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.put("/credentials/:id", async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  if (!name) {
    res.status(400).json({ message: "name is required" });
    return;
  }
  try {
    const updated = await db.credentials.update({
      where: { id },
      data: { name },
    });
    res.json(updated);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.delete("/credentials/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.credentials.delete({ where: { id } });
    res.json({ message: "Credential deleted" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/credentials/:workflowId", async (req, res) => {
  const workflowId = req.params.workflowId;

  if (!workflowId) {
    res.status(400).json({ message: "Workflow ID is required" });
    return;
  }

  try {
    const credentials = await db.credentials.findFirst({
      where: {
        workFlowId: workflowId,
      },
      select: {
        credentials: true,
      },
    });

    if (!credentials) {
      res.json([]);
      return;
    }

    res.json(credentials.credentials);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/credentials/new", async (req, res) => {
  const { data, success, error } = createCredentialSchema.safeParse(req.body);

  if (!success) {
    console.error(error);
    res.status(402).json({ message: "bad request" });
    return;
  }
  try {
    await db.credentials.upsert({
      where: {
        workFlowId: data.workflowid,
      },
      update: {
        credentials: data.credentials,
      },
      create: {
        workFlowId: data.workflowid,
        credentials: data.credentials,
      },
    });
    res.json({ message: "credentials saved successfully" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/executions", async (_, res) => {
  try {
    const executions = await db.executions.findMany({
      orderBy: { startedAt: "desc" },
    });
    res.json(executions);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/executions/:workflowId", async (req, res) => {
  const workflowId = req.params.workflowId;

  if (!workflowId) {
    res.status(400).json({ message: "Workflow ID is required" });
    return;
  }

  try {
    const executions = await db.executions.findMany({
      where: {
        workflowId,
      },
      orderBy: {
        startedAt: "desc",
      },
      take: 100,
    });

    res.json(executions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch executions" });
  }
});

export { wsManager };

server.listen(8000, "0.0.0.0", () => {
  console.log("n8n backend up with WebSocket support");
});
