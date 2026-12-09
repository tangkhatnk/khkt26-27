// Vercel Function entry: runs the same Fastify app as backend/dist/server.js, without listen().
// backend/dist is produced by scripts/vercel-build.mjs before Vercel bundles this function.
import { buildApp } from "../backend/dist/app.js";

let app;

export default async function handler(req, res) {
  app ??= buildApp().then(async (instance) => {
    await instance.ready();
    return instance;
  });
  try {
    (await app).server.emit("request", req, res);
  } catch (error) {
    app = undefined; // retry startup on the next request instead of caching the failure
    console.error("Backend startup failed:", error);
    res.statusCode = 503;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ error: "Service unavailable" }));
  }
}
