import type { RedisClientType } from "redis";

export const setOutput = async (
  redis: RedisClientType,
  nodeId: string,
  data: unknown
) => {
  const key = `output:nodeId:${nodeId}`;
  const serializedOutput = JSON.stringify(data);
  try {
    await redis.set(key, serializedOutput, {
      expiration: {
        type: "EX",
        value: 120,
      },
    });
    console.log(`Added output for node: ${nodeId}`);
  } catch (e) {
    console.log(e);
  }
};

export const publishUpdates = async (
  redis: RedisClientType,
  workflowId: string,
  nodeId: string,
  status: string
) => {
  await redis.publish(
    `updates:${workflowId}`,
    JSON.stringify({ nodeId, status })
  );
};
