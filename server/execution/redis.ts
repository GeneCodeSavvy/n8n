import { createClient } from "redis";
import { upstashRedis } from "../lib/redis";

const redis = createClient({ url: process.env.REDIS_URL });

if (!upstashRedis) {
  redis.on("error", (error) => console.error("Redis queue connection error:", error.message));
  await redis.connect();
}

export async function enqueueTask(payload: object) {
  if (upstashRedis) {
    await upstashRedis.rpush("tasks", payload);
  } else {
    await redis.rPush("tasks", JSON.stringify(payload));
  }
}
