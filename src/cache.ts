import { createClient } from "redis";
import { config } from "./config";

export const cache = createClient({ url: config.redisUrl });

export async function initCache() {
  await cache.connect();
}
