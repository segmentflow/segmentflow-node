# Agent guide: @segmentflow/node

This is the public TypeScript SDK for sending email with Segmentflow,
published to npm as `@segmentflow/node`. Its sibling is the Python SDK,
`segmentflow/segmentflow-python`. The API itself and its customer spec live in
the private `segmentflow/segmentflow-main` repository (`segmentflow-ai`
checkout), whose `segmentflow-sdks` skill covers the full workflow.
`DEVELOPING.md` has every command.

## Rules

- **Never edit `src/generated/`.** It is Fern output. Change
  `fern/openapi-overrides.yml` or `fern/openapi-overlay.yml` and run
  `pnpm generate`, or refresh the spec with
  `pnpm update-spec ~/git-projects/segmentflow-ai`. Regenerating on a clean
  tree must produce no diff.
- **Generate locally only.** Fern's open-source generator in Docker, pinned in
  `fern/generators.yml` (CLI `5.254.0`, generator `3.111.0`). No Fern account,
  no hosted generation or dashboard, no `sdk-config.yml` migration.
- **Keep the Python SDK in step.** `fern/openapi-overrides.yml` and
  `fern/openapi-overlay.yml` are identical in both repositories; change them
  together, with the same operation names.
- **The hand-written wrapper is `src/broadcasts-client.ts`, `src/client.ts`,
  `src/conversations-client.ts`, `src/emails-client.ts`,
  `src/events-client.ts`, `src/forms-client.ts`, `src/journeys-client.ts`,
  `src/templates-client.ts`, `src/jsx-email.ts`, `src/react-email.ts`,
  `src/placeholders.ts`, `src/webhooks.ts`, `src/index.ts`.** Keep: API key
  from `SEGMENTFLOW_API_KEY`, the browser guard, an idempotency key on every
  send, `conversations.reply`, Form sign-up, `events.track` and `journeys.trigger`,
  `emails.sendJsxEmail` / `sendReactEmail`, `templates.uploadJsxEmail` /
  `uploadReactEmail` (render locally; `src/placeholders.ts` matches the API's
  placeholder scan), `webhooks.verify` on Web Crypto only (it must run on
  edge runtimes), and no runtime dependencies (`jsx-email` and
  `@react-email/render` are optional peers).
- Broadcast creation has no idempotency key. Keep automatic retries disabled
  for this operation, including scheduled sends.
- **Before committing:** `pnpm check && pnpm test && pnpm build` (the build
  runs publint and attw). Development needs Node 22.18+; the package supports
  Node 20+.
- **This repository is public.** Never commit API keys (even revoked ones),
  tokens, local paths or personal emails; scan the diff before pushing.
- **Release only when the user asks.** Set `version` in `package.json` and
  `SDK_VERSION` in `src/version.ts`, commit `release: X.Y.Z`, push `main`.
  Until npm trusted publishing is set up, the user publishes from the app's
  Terminal panel: `pnpm publish --access public` (npm asks for 2FA). Don't push
  a `v*` tag before that: the Release workflow would fail without npm trust.
- **Docs** are at `https://segmentflow.ai/docs` (built from
  `segmentflow-main`'s `docs/mintlify`). Update `sdks.mdx`, `emails.mdx`,
  `templates.mdx` and `forms.mdx` there when the SDK surface changes.
- Commits here use `git commit --no-verify` only because a global git template
  adds a `pre-commit` stub that errors when the tool is missing; this
  repository has no pre-commit config.
