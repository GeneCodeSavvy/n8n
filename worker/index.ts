import { createClient } from "redis";
import { ExecNodeFunction } from "./exec";
import { publishUpdates, setOutput } from "./redis";
import type { RedisClient } from "./types";

const redis = createClient();
redis.connect();

const processNodeExecution = async (
  redis: RedisClient,
  workflowId: string,
  nodeId: string,
  success: boolean,
  error?: string
) => {
  const status = success ? "completed" : "error";
  
  await publishUpdates(redis, workflowId, nodeId, status);
  
  await redis.publish(
    `execution-results:${workflowId}`,
    JSON.stringify({ nodeId, success, status, error })
  );
  
  console.log(`[${workflowId}] Node ${nodeId} execution ${status}`);
};

redis.on("connect", async () => {
  console.log("---Worker started--------");
  while (true) {
    const data = await redis.blPop("tasks", 0);
    if (!data) continue;
    const rawData: string = "element" in data ? data.element : data[1];

    let parseData;
    try {
      parseData = JSON.parse(rawData);
    } catch (err) {
      console.error("Invalid JSON task:", rawData, err);
      continue;
    }

    const { workflowId, nodeId } = parseData;

    try {
      const successfull = await ExecNodeFunction({ redis, node: parseData });

      await processNodeExecution(redis, workflowId, nodeId, successfull);

      await new Promise((r) => setTimeout(r, 1500));
    } catch (err) {
      console.error("Error processing node execution:", err);

      await processNodeExecution(redis, workflowId, nodeId, false, err?.toString?.());
    }
  }
});
