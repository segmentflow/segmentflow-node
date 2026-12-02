# Developing @segmentflow/node

npm gets only `dist`, `LICENSE` and `README.md`; everything else here stays in
the repository.

Development needs Node.js 22.18 or later (for tsdown); the published package
supports Node.js 20 and later.

```bash
pnpm install
pnpm check   # TypeScript
pnpm test    # Vitest
pnpm build   # tsdown, then publint and attw on the package
```

## How the code is laid out

- `src/generated/` is the API client that Fern generates from
  `fern/openapi.json`. Never edit it by hand.
- `src/client.ts`, `src/emails-client.ts`, `src/forms-client.ts`,
  `src/jsx-email.ts` and `src/index.ts` are the hand-written wrapper customers
  use: the API key from `SEGMENTFLOW_API_KEY`, the browser guard, automatic
  idempotency keys on `emails.send` and `forms.submit`, and
  `emails.sendJsxEmail`.

## Update the API client

`fern/openapi.json` is a copy of Segmentflow's customer API spec, which the
segmentflow-ai monorepo generates from its API routes. When the API changes:

```bash
pnpm update-spec ~/git-projects/segmentflow-ai
```

That copies the spec and regenerates `src/generated` with Fern's open-source
generator in Docker (Docker must be running; no Fern account is needed).
`pnpm generate` regenerates without copying a new spec.

`fern/openapi-overrides.yml` decides which operations the SDK has and their
names. Fern generates every operation without `x-fern-ignore: true`, so each
new operation in the spec needs an entry: a group and method name, or
`x-fern-ignore: true`. `fern/openapi-overlay.yml`
turns the `Idempotency-Key` header into a request option.

Stay on `fern/generators.yml`: Fern's `sdk-config.yml` needs generator 4.x,
which Fern runs only on its own servers.

## Try a real send

`pnpm smoke` builds, sends one email through `dist/` and follows it to `Sent`.
Its environment variables are at the top of `scripts/smoke-send.mjs`. Set
`SEGMENTFLOW_BASE_URL` to try a local or staging API.

## Release

1. Set `version` in `package.json` and `SDK_VERSION` in `src/version.ts` to
   the new version (a test checks they match), and merge to `main`.
2. Tag the release and push the tag:

   ```bash
   git tag v0.1.1 && git push origin v0.1.1
   ```

3. The Release workflow checks, tests, builds and publishes to npm with
   provenance. It authenticates through npm trusted publishing: in the
   package's settings on npmjs.com, add this repository and
   `.github/workflows/release.yml` as a trusted publisher. Until that is set
   up, add an npm automation token as the `NPM_TOKEN` repository secret.

To publish by hand instead: `npm login`, then `pnpm publish --access public`.
