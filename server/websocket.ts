import { WebSocketServer, WebSocket } from "ws";
import { IncomingMessage } from "http";
import { createClient } from "redis";
import { db } from "./prisma/db";

class WebSocketManager {
  private wss: WebSocketServer;
  private clients: Map<string, WebSocket> = new Map();
  private redisSub;

  constructor(server: any) {
    this.wss = new WebSocketServer({ server });
    this.redisSub = createClient({ url: process.env.REDIS_URL });
    this.redisSub.on("error", (error) => console.error("Redis subscriber error:", error.message));
    this.initializeRedis();
    this.setupWebSocketServer();
  }

  private async initializeRedis() {
    try {
      await this.redisSub.connect();
      console.log("Redis subscriber connected");
    } catch (error) {
      console.error("Redis connection error:", error);
    }
  }

  private setupWebSocketServer() {
    this.wss.on("connection", async (ws: WebSocket, req: IncomingMessage) => {
      const url = new URL(req.url!, `https://${req.headers.host}`);
      const workflowId = url.searchParams.get("workflowId");

      if (workflowId) {
        this.clients.set(workflowId, ws);
        console.log(`Client connected for workflow: ${workflowId}`);

        // Subscribe for updates from Redis
        try {
          await this.redisSub.subscribe(`updates:${workflowId}`, (message) => {
            try {
              const parsed = JSON.parse(message);
              console.log(`Received Redis message for ${workflowId}:`, parsed);

              // Send the message directly to the connected client
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(
                  JSON.stringify({
                    workflowId,
                    nodeId: parsed.nodeId,
                    status: parsed.status, // Make sure this matches what you're sending
                    timestamp: Date.now(), // Include any other fields
                  })
                );
                console.log(
                  `Sent update to frontend for node ${parsed.nodeId}: ${parsed.status}`
                );
              }

              // Update the specific node's execution record on terminal states
              if (
                parsed.nodeId &&
                (parsed.status === "completed" || parsed.status === "error")
              ) {
                db.executions
                  .updateMany({
                    where: { workflowId, nodeId: parsed.nodeId, status: "running" },
                    data: {
                      status: parsed.status,
                      completedAt: new Date(),
                      ...(parsed.error ? { error: parsed.error } : {}),
                    },
                  })
                  .catch((err: unknown) => {
                    console.error("Failed to update execution status:", err);
                  });
              }
            } catch (parseError) {
              console.error("Error parsing Redis message:", parseError);
            }
          });
        } catch (error) {
          console.error(
            `Error subscribing to Redis channel for workflow ${workflowId}:`,
            error
          );
        }
      }

      ws.on("close", async () => {
        if (workflowId) {
          this.clients.delete(workflowId);
          try {
            await this.redisSub.unsubscribe(`updates:${workflowId}`);
            console.log(
              `Unsubscribed from Redis channel for workflow: ${workflowId}`
            );
          } catch (error) {
            console.error(
              `Error unsubscribing from Redis channel for workflow ${workflowId}:`,
              error
            );
          }
          console.log(`Client disconnected for workflow: ${workflowId}`);
        }
      });

      ws.on("error", (error) => {
        console.error("WebSocket error:", error);
        if (workflowId) {
          this.clients.delete(workflowId);
        }
      });
    });
  }

  // Clean up Redis connection
  public async cleanup() {
    try {
      await this.redisSub.disconnect();
      console.log("Redis subscriber disconnected");
    } catch (error) {
      console.error("Error disconnecting Redis subscriber:", error);
    }
  }
}

export default WebSocketManager;
