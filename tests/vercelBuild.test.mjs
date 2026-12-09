import assert from "node:assert/strict";
import test from "node:test";
import { vercelBuildSteps } from "../scripts/vercel-build.mjs";

const commands = ({ steps }) => steps.map(([, args]) => args.join(" "));

test("preview builds never migrate or seed the database", () => {
  for (const VERCEL_ENV of ["preview", "development", undefined]) {
    const plan = commands(vercelBuildSteps({ VERCEL_ENV, DATABASE_URL: "postgresql://pooled.example/db" }));
    assert.ok(!plan.some((step) => step.includes("db:migrate") || step.includes("db:seed")), String(VERCEL_ENV));
  }
});

test("production builds migrate and seed through the unpooled connection", () => {
  const plan = vercelBuildSteps({
    VERCEL_ENV: "production",
    DATABASE_URL: "postgresql://pooled.example/db",
    DATABASE_URL_UNPOOLED: "postgresql://direct.example/db",
  });
  const migrate = plan.steps.find(([, args]) => args.includes("db:migrate"));
  const seed = plan.steps.find(([, args]) => args.includes("db:seed"));
  assert.equal(migrate[2].DATABASE_URL, "postgresql://direct.example/db");
  assert.equal(seed[2].DATABASE_URL, "postgresql://direct.example/db");
  assert.ok(plan.steps.indexOf(migrate) > plan.steps.findIndex(([, args]) => args.includes("build")));
  assert.equal(plan.env.DATABASE_URL, "postgresql://pooled.example/db");
});
