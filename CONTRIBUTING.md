# Contributing to DevLaunch

1. Fork or branch from `main`.
2. Ensure Node.js >= 22 is installed.
3. Add or update unit/integration tests in `apps/server/src/app.test.ts` for any new endpoints or services.
4. Run `npm run build` and `npm --workspace=@devlaunch/server run test` before submitting changes.
5. Never add unverified package IDs, fabricated download URLs, or unapproved shell execution paths.
