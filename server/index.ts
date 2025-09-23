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
import { saveCredentialSchema } from "./validations/credentials";
import { saveSchema } from "./validations/save";
import { renameWorkflowSchema } from "./validations/save";
import { createCredentialSchema, listExecutionsSchema } from "./validations/credentials";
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
  if (!workFlowId) res.status(400).json({ message: "WorkFlowId required" });

  const workFlowData = await db.workFlows.findFirst({
    where: {
      id: workFlowId,
    },
    select: {
      id: true,
      name: true,
      createdAt: true,
      updatedAt: true,
      nodes: true,
      edges: true,
    },
  });
  console.log(workFlowData);

  res.json(workFlowData);
});

app.put("/workflows/:id/name", async (req, res) => {
  const { data, success, error } = renameWorkflowSchema.safeParse(req.body);

  if (!success) {
    console.log(error);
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
    console.log(error);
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
    console.log(error);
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
    if (!startNodeId) throw new Error();
    await executor.run(startNodeId);
    res.json({ message: "executed successfully" });
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/credentials", async (_, res) => {
  try {
    const credentials = await db.credentials.findMany({
      select: {
        id: true,
        name: true,
        service: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(credentials);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/credentials/:workflowId", async (req, res) => {
  const workflowId = req.params.workflowId as string;

  if (!workflowId) {
    return res.status(400).json({ message: "Workflow ID is required" });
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
      return res.json([]);
    }

    res.json(credentials);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/credentials", async (req, res) => {
  const { data, success, error } = createCredentialSchema.safeParse(req.body);

  if (!success) {
    console.log(error);
    res.status(400).json({ message: "bad request" });
    return;
  }

  try {
    await db.credentials.create({
      data: {
        name: data.name,
        workFlowId: data.workflowId,
        service: data.service,
        credentials: data.credentials,
      },
    });
    res.json({ message: "Credential created successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to create credential" });
  }
});

app.post("/credentials/new", async (req, res) => {
  const { workflowid, credentials } = req.body;

  if (!workflowid) {
    res.status(400).json({ message: "workflowid is required" });
    return;
  }

  try {
    await db.credentials.upsert({
      where: {
        workFlowId: workflowid,
      },
      update: {
        credentials: credentials,
      },
      create: {
        workFlowId: workflowid,
        credentials: credentials,
        name: "default",
        service: "default",
      },
    });
    res.json({ message: "Credentials saved successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to save credentials" });
  }
});

app.put("/credentials/:id", async (req, res) => {
  const { data, success, error } = saveCredentialSchema.safeParse(req.body);

  if (!success) {
    console.log(error);
    res.status(400).json({ message: "bad request" });
    return;
  }

  try {
    await db.credentials.update({
      where: {
        id: req.params.id,
      },
      data: {
        name: data.name,
      },
    });
    res.json({ message: "Credential updated successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update credential" });
  }
});

app.delete("/credentials/:id", async (req, res) => {
  try {
    await db.credentials.delete({
      where: {
        id: req.params.id,
      },
    });
    res.json({ message: "Credential deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete credential" });
  }
});

app.get("/executions", async (req, res) => {
  const { data, success, error } = listExecutionsSchema.safeParse(req.query);

  if (!success) {
    console.log(error);
    res.status(400).json({ message: "bad request" });
    return;
  }

  const limit = data.limit;

  try {
    const executions = await db.executions.findMany({
      orderBy: {
        startedAt: "desc",
      },
      take: limit,
    });

    res.json(executions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch executions" });
  }
});

app.get("/executions/:workflowId", async (req, res) => {
  const workflowId = req.params.workflowId;

  if (!workflowId) {
    return res.status(400).json({ message: "Workflow ID is required" });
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
