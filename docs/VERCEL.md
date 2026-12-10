# Deploy Viễn Du to Vercel

Vercel serves the built web app from its CDN and runs the Fastify API as one Vercel Function (`api/index.mjs`) on the same origin. `vercel.json` routes `/api/*`, `/health`, `/metrics` and `/files/*` to the function and every other extensionless path to `index.html`.

The build (`scripts/vercel-build.mjs`) builds the web app and the backend. Only production deployments (`VERCEL_ENV=production`) run `prisma migrate deploy` and the topic seed, and they use `DATABASE_URL_UNPOOLED` when it is set. Preview deployments never migrate; see [Preview database](#preview-database).

## Services

Create these from the Vercel Marketplace and connect them to the project:

- **Neon** (Postgres). The integration is connected to Production and Development only, and sets `DATABASE_URL` (pooled, used at runtime) and `DATABASE_URL_UNPOOLED` (used for migrations).
- **Upstash Redis.** Set `REDIS_URL` to its `rediss://` URL if the integration names it differently.
- **Vercel Blob** (private store), for AI document reading of files larger than the function request limit.

## Environment variables

| Variable | Value |
| --- | --- |
| `JWT_SECRET` | Random, at least 32 characters. Use a different value for Preview |
| `STORAGE_DRIVER` | `disabled` (the backend default is `s3`) |
| `TRUST_PROXY` | `true`. Vercel overwrites `X-Forwarded-For`, so guest quotas key on the real client IP |
| `GEMINI_API_KEY` | Google AI Studio key, for Production and Preview |
| `ADMIN_USER_IDS`, `METRICS_TOKEN`, other `GEMINI_*` and `GUEST_AI_*` | Optional; see `backend/.env.example` |

`NODE_ENV` is `production` on Vercel. Leave `WEB_DIST_DIR`, `HOST` and `PORT` unset.

## Production

Production is `https://viendu.vercel.app`, and Windows builds call `https://viendu.vercel.app/api/v1`. Deployment Protection covers previews and per-deployment URLs only, so the production domain is public.

Production started with an empty Neon database on 2026-12-10. The earlier Railway deployment had been down since October 2026, and its data was not copied. Railway is no longer used.

Every production build applies pending Prisma migrations and the topic seed to Neon, so don't migrate the production database by hand. To pause that during maintenance, set the Ignored Build Step to `[ "$VERCEL_ENV" = "production" ]` and clear it afterwards.

## Preview database

Previews use a separate database, `viendu_preview`, on the same Neon project. Preview's `DATABASE_URL` and `DATABASE_URL_UNPOOLED` are project variables scoped to Preview: the same Neon host and role as production, with the database name changed. Don't connect the Neon integration to Preview again, or previews will share the production database.

The preview build never migrates, so the preview schema stays where it was last migrated. When a pull request adds a migration, apply it to `viendu_preview` before checking the preview. The Preview variables are sensitive and can't be pulled, so start from production's `DATABASE_URL_UNPOOLED` (`vercel env pull --environment production`) and change the database name at the end of the URL to `viendu_preview`:

```bash
DATABASE_URL="<production DATABASE_URL_UNPOOLED, database viendu_preview>" npm --prefix backend run db:migrate
```

Keep the `VERCEL_ENV=production` guard in `scripts/vercel-build.mjs`, so a preview build never migrates any database.

## Limits

- Function requests are capped at 4.5 MB, so files for AI reading go through Vercel Blob.
- Functions run for at most 300 seconds on Hobby with Fluid compute. AI reading waits up to 115 seconds.
- The `/ws/v1` WebSocket route is not routed on Vercel. The web and desktop clients do not use it.
