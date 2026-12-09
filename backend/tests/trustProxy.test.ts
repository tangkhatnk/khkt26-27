import { afterEach, expect, it } from "vitest";
import type { PrismaClient } from "@prisma/client";
import type { Redis } from "ioredis";
import RedisMock from "ioredis-mock";
import { buildApp } from "../src/app.js";
import { config } from "../src/config.js";

const originalTrust = config.TRUST_PROXY;
let close: (() => Promise<void>) | undefined;
afterEach(async () => {
  config.TRUST_PROXY = originalTrust;
  await close?.();
  close = undefined;
});

async function perIpQuotaBuckets(trustProxy: boolean) {
  config.TRUST_PROXY = trustProxy;
  const redis = new RedisMock();
  await redis.flushall(); // ioredis-mock instances share one in-memory store
  const app = await buildApp({ db: {} as PrismaClient, redis: redis as unknown as Redis, logger: false });
  await app.ready();
  close = async () => { await app.close(); redis.disconnect(); };
  for (const ip of ["203.0.113.10", "203.0.113.20"]) {
    const response = await app.inject({
      method: "POST", url: "/api/v1/ai/guest/credential", payload: {}, headers: { "x-forwarded-for": ip },
    });
    expect(response.statusCode).toBe(201);
  }
  return (await redis.keys("guest-ai:quota:credential-ip:*")).length;
}

it("keys per-IP guest quotas on the forwarded client address when proxy trust is enabled", async () => {
  expect(await perIpQuotaBuckets(true)).toBe(2);
});

it("ignores X-Forwarded-For by default so clients cannot choose their quota bucket", async () => {
  expect(await perIpQuotaBuckets(false)).toBe(1);
});
