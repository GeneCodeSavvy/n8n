import type { RedisClient } from "./types.ts";

export const setOutput = async (
  redis: RedisClient,
  nodeId: string,
  data: unknown
) => {
  const key = `output:nodeId:${nodeId}`;

  const serializedOutput = JSON.stringify(data);
  try {
    //can configure later
    await redis.set(key, serializedOutput, {
      expiration: {
        type: "EX",
        value: 120,
      },
    });
    console.log(`added output for node: ${nodeId}`);
  } catch (e) {
    console.error(e);
  }
};

export const publishUpdates = async (
  redis: RedisClient,
  workflowId: string,
  nodeId: string,
  status: string,
  error?: string
) => {
  await redis.publish(
    `updates:${workflowId}`,
    JSON.stringify({ nodeId, workflowId, status, ...(error ? { error } : {}) })
  );
};

export const getContext = async (redis: RedisClient, nodes: string[]) => {
  if (nodes.length === 0) {
    // Return an empty array
    return [];
  }
  const keys = nodes.map((id) => `output:nodeId:${id}`);

  let rawOutputs: (string | null)[];

  try {
    rawOutputs = await redis.mGet(keys);
  } catch (e) {
    console.error("error in getting outputs:", e);
    return [];
  }

  const result: (any | null)[] = rawOutputs.map((rawData, index) => {
    if (rawData === null) {
      return null;
    }

    try {
      return JSON.parse(rawData);
    } catch (e) {
      const nodeId = nodes[index];
      console.error(`error parsing context data for ${nodeId}`, e);
      return rawData;
    }
  });

  return result;
};
