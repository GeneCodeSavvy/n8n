import type { ExecEdge, ExecNode } from "../helper/serializenodes";
import { db } from "../prisma/db";
import { redis } from "./redis";

export type Workflow = { id: string; nodes: ExecNode[]; edges: ExecEdge[] };

export class WorkFlowExecutor {
  private nodeMap: Map<string, ExecNode>;
  private childMap: Map<string, string[]>;
  private parentMap: Map<string, string[]>;
  private workflowId: string;

  constructor(workflow: Workflow) {
    this.workflowId = workflow.id;
    this.nodeMap = new Map(workflow.nodes.map((n) => [n.id, n]));
    this.childMap = new Map();
    this.parentMap = new Map();

    workflow.edges.forEach(({ source, target }) => {
      if (!this.childMap.has(source)) this.childMap.set(source, []);
      this.childMap.get(source)!.push(target);

      if (!this.parentMap.has(target)) this.parentMap.set(target, []);
      this.parentMap.get(target)!.push(source);
    });
  }

  async run(startNodeId: string) {
    const queue: { nodeId: string }[] = [];
    queue.push({ nodeId: startNodeId });

    while (queue.length > 0) {
      const { nodeId } = queue.shift()!;
      await this.createExecutionRecord(nodeId, "running");
      await this.enqueueNodeExecution(nodeId);

      const children = this.childMap.get(nodeId) || [];
      for (const childId of children) {
        queue.push({ nodeId: childId });
      }
    }
  }

  private async createExecutionRecord(nodeId: string, status: string, error?: string) {
    try {
      await db.executions.create({
        data: {
          workflowId: this.workflowId,
          nodeId,
          status,
          error,
        },
      });
      console.log(`[${this.workflowId}] ✅ Created execution record for node ${nodeId} - status: ${status}`);
    } catch (e) {
      console.error(`[${this.workflowId}] ❌ Failed to create execution record for node ${nodeId}:`, e);
    }
  }

  private async enqueueNodeExecution(nodeId: string) {
    const node = this.nodeMap.get(nodeId);
    if (!node) throw new Error(`Node ${nodeId} not found`);

    const credentialId = node.data.formData?.find(
      (f) => f.name === "credentials"
    )?.value;

    let credentials: { service: string; info: { name: string; value: string }[] }[] = [];
    if (credentialId) {
      const credRecord = await db.credentials.findUnique({
        where: { id: credentialId },
      });
      if (credRecord) {
        credentials = [
          {
            service: credRecord.service,
            info: credRecord.credentials as { name: string; value: string }[],
          },
        ];
        console.log(`[${this.workflowId}] 🔑 Resolved credential "${credRecord.name}" (${credRecord.service}) for node ${nodeId}`);
      } else {
        console.warn(`[${this.workflowId}] ⚠️  Credential ID "${credentialId}" not found in DB for node ${nodeId}`);
      }
    } else {
      console.log(`[${this.workflowId}] ℹ️  No credential configured for node ${nodeId} (type: ${node.type})`);
    }

    const parents = this.parentMap.get(nodeId) || [];

    const payload = {
      workflowId: this.workflowId,
      nodeId,
      parents,
      type: node.type,
      data: {
        formData: node.data.formData ?? [],
        credentials,
      },
    };

    await redis.rPush("tasks", JSON.stringify(payload));

    console.log(`[${this.workflowId}] 📤 Enqueued node ${nodeId}`);
  }


}
