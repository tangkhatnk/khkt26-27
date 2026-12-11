# Contributing to Viễn Du

Thanks for helping. This guide covers the essentials. [AGENTS.md](AGENTS.md) holds the full working rules; they apply to people and coding agents alike.

## Before you start

- For a bug, a feature, or anything that touches authentication, privacy, the API contract, or the database schema, open or find an issue first. Use the issue templates.
- Small documentation fixes and test-only changes can go straight to a pull request.
- Report security problems privately, as described in [SECURITY.md](SECURITY.md).
- Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## Set up

Use Node.js 24 and npm 11. The root app, backend, and desktop package each have their own dependencies:

```bash
npm ci
npm --prefix backend ci
npm --prefix backend run db:generate
npm start
```

`npm start` runs the local API, database, and web app at `http://localhost:8084`. See the [README](README.md) for details.

## Make a change

1. Branch from an up-to-date `main` with a typed name: `fix/…`, `feat/…`, `docs/…`, `test/…`, `ci/…`, `refactor/…`, or `chore/…`.
2. Keep the change small and focused on one problem. Don't reformat or refactor unrelated code.
3. Write commits in Conventional Commit style, for example `fix: keep reviewed material after note edits`.
4. Add or update tests for behaviour you change.
5. Use synthetic data in tests, fixtures, screenshots, and issues.

## Check your work

Run the checks for the area you touched:

```bash
# Web app
npm run lint
npm run typecheck
npm run test:web
npm run build:web

# Backend
npm --prefix backend run typecheck
npm --prefix backend test
npm --prefix backend run build

# Desktop
npm --prefix desktop run typecheck
npm --prefix desktop test
```

For UI changes, look at the result at desktop, tablet, and phone widths, in both light and dark themes.

## Open a pull request

- Use a Conventional Commit title, which CI checks.
- Fill in the template: what changed, why, the linked issue, and the checks you actually ran.
- CI must pass before merge.
