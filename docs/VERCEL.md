# Deploy Viễn Du to Vercel

Vercel serves the built web app from its CDN and runs the Fastify API as one Vercel Function (`api/index.mjs`) on the same origin. `vercel.json` routes `/api/*`, `/health`, `/metrics` and `/files/*` to the function and every other extensionless path to `index.html`.

The build (`scripts/vercel-build.mjs`) builds the web app and the backend. Only production deployments (`VERCEL_ENV=production`) run `prisma migrate deploy` and the topic seed, and they use `DATABASE_URL_UNPOOLED` when it is set. Preview deployments never migrate, so give the Preview environment its own Neon branch, migrated once by hand, and set its `DATABASE_URL` and `DATABASE_URL_UNPOOLED` for Preview only. Otherwise previews read and write production data.

## Services

Create these from the Vercel Marketplace and connect them to the project:

- **Neon** (Postgres). The integration sets `DATABASE_URL` (pooled, used at runtime) and `DATABASE_URL_UNPOOLED` (used for migrations).
- **Upstash Redis.** Set `REDIS_URL` to its `rediss://` URL if the integration names it differently.
- **Vercel Blob** (private store), for AI document reading of files larger than the function request limit.

## Environment variables

| Variable | Value |
| --- | --- |
| `JWT_SECRET` | Same value as the Railway service while both run, so existing sessions stay valid |
| `STORAGE_DRIVER` | `disabled` (the backend default is `s3`) |
| `TRUST_PROXY` | `true`. Vercel overwrites `X-Forwarded-For`, so guest quotas key on the real client IP |
| `ADMIN_USER_IDS`, `METRICS_TOKEN`, `GEMINI_*`, `GUEST_AI_*` | Copy from Railway |

`NODE_ENV` is `production` on Vercel. Leave `WEB_DIST_DIR`, `HOST` and `PORT` unset.

## Moving data from Railway

Copy the data before the first production deployment runs migrations against Neon. Until then the project's Ignored Build Step is `[ "$VERCEL_ENV" = "production" ]`, so merges to `main` don't deploy or migrate.

1. Stop the Railway service so no writes land during the copy.
2. Import the Railway database into Neon with Neon's import tool, or `pg_dump --no-owner --no-acl` and `pg_restore` into `DATABASE_URL_UNPOOLED`. The dump includes `_prisma_migrations`, so the next `migrate deploy` only applies newer migrations.
3. Point Railway's `DATABASE_URL` at Neon's **unpooled** URL (`DATABASE_URL_UNPOOLED`) and `REDIS_URL` at Upstash, then start it again. Railway migrates on startup, and the migration lock needs a direct connection. Installed Windows builds call `viendu.up.railway.app` and keep working.
4. Clear the Ignored Build Step (`vercel project update viendu --ignore-command ""`), deploy production on Vercel and check `/health`.

Keep the old Railway Postgres until the Vercel deployment has been checked, so it can serve as a rollback. Redis data is not copied: guest AI credentials and decks in progress expire, and guests get a new credential on their next AI request.

## Limits

- Function requests are capped at 4.5 MB, so files for AI reading go through Vercel Blob.
- Functions run for at most 300 seconds on Hobby with Fluid compute. AI reading waits up to 115 seconds.
- The `/ws/v1` WebSocket route is not routed on Vercel. The web and desktop clients do not use it.
