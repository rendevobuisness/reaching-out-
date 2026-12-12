import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL;

if (!redisUrl && process.env.NODE_ENV === "production") {
  throw new Error("REDIS_URL must be configured in production.");
}

export const redis = new Redis(redisUrl ?? "redis://localhost:6379", {
  maxRetriesPerRequest: null,
  lazyConnect: true,
  enableReadyCheck: true,
});
