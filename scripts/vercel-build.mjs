import { pathToFileURL } from "node:url";
import { runChildProcess } from "./start-production.mjs";

/** Build steps for Vercel. Only production deployments migrate and seed the shared database. */
export function vercelBuildSteps(env) {
  const steps = [
    ["npm", ["run", "build:web"]],
    ["npm", ["--prefix", "backend", "run", "db:generate"]],
    ["npm", ["--prefix", "backend", "run", "build"]],
  ];
  if (env.VERCEL_ENV !== "production") return { steps, env };
  // Migrations must bypass Neon's transaction pooler; the runtime keeps the pooled URL.
  const migrateEnv = { ...env, DATABASE_URL: env.DATABASE_URL_UNPOOLED?.trim() || env.DATABASE_URL };
  return {
    steps: [
      ...steps,
      ["npm", ["--prefix", "backend", "run", "db:migrate"], migrateEnv],
      ["npm", ["--prefix", "backend", "run", "db:seed"], migrateEnv],
    ],
    env,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { steps, env } = vercelBuildSteps(process.env);
    for (const [command, args, stepEnv = env] of steps) {
      console.log(`Vercel build: ${command} ${args.join(" ")}`);
      await runChildProcess(command, args, { cwd: process.cwd(), env: stepEnv });
    }
  } catch (error) {
    console.error("Vercel build failed:", error);
    process.exitCode = 1;
  }
}
