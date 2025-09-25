import { createClient } from "redis";

const redis = createClient();
try {
  await redis.connect();
} catch (err) {
  console.error("Failed to connect to Redis:", err);
  process.exit(1);
}

export { redis };
