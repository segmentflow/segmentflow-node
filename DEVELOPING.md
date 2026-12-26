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
- `src/client.ts`, `src/conversations-client.ts`, `src/emails-client.ts`,
  `src/events-client.ts`, `src/forms-client.ts`, `src/journeys-client.ts`,
  `src/templates-client.ts`, `src/jsx-email.ts`, `src/react-email.ts`,
  `src/placeholders.ts`, `src/webhooks.ts` and `src/index.ts` are the hand-written wrapper customers
  use: the API key from `SEGMENTFLOW_API_KEY`, the browser guard, automatic
  idempotency keys on `emails.send`, `conversations.reply`, `forms.submit`,
  `events.track` and `journeys.trigger`, `emails.sendJsxEmail` and `sendReactEmail`,
  `templates.uploadJsxEmail` and `uploadReactEmail`, and `webhooks.verify`.

## Uploaded Templates

`templates.uploadJsxEmail` and `uploadReactEmail` render the component
locally with the optional peer (`jsx-email` or `@react-email/render`),
scan the HTML for `{{data.<path>}}` placeholders with the same rules as the
API (`src/placeholders.ts`), fail naming the prop when a component changed a
placeholder, warn about and drop variables that didn't appear, and upload
the HTML (never the renderers' plain text, which upper-cases headings) with
the source details. The tests render real components of both libraries,
which are dev dependencies.

## Privacy requests and bulk deletion

`src/privacy-client.ts` keeps bulk deletion, export creation and download
link creation single-attempt. A duplicate export request can start a new
export once the first finishes. Never log or persist a private download URL.

## Webhooks

`src/webhook-endpoints-client.ts` wraps Fern's `webhookEndpoints` resource. Keep
automatic retries off for mutations. Repeating a rotation can invalidate the
previous secret, and repeating a test or replay can deliver twice. Keep
signature verification separate so receivers can use it without an API key.

`src/webhooks.ts` verifies Standard Webhooks signatures with Web Crypto only
(no `node:` imports), so it runs on Node.js 20+ and edge runtimes. Its event
types are Fern's, generated from the spec's `WebhookEvent` component: no
operation references that component, so `fern/openapi-overrides.yml` declares
a webhook (`x-fern-webhook`) whose payload it is, plus a discriminator on
`type`.

The tests use two fixtures in `src/__tests__/fixtures/` that
`pnpm update-spec` copies from the monorepo with the spec:

- `webhook-signature-vectors.json`, the API signer's own test vectors
  (`packages/node/shared/fixtures/`);
- `webhook-event-samples.json`, one sample of every event type
  (`packages/node/api-schemas/fixtures/`), the data a dashboard test event
  carries.

A test checks that every event type in `fern/openapi.json` has a sample and
an entry in its type map, so a new event type in the spec fails the tests
until both are there. `src/__tests__/webhooks.edge.test.ts` runs the vectors
in Vercel's edge runtime (`@edge-runtime/vm`).

## Update the API client

`fern/openapi.json` is a copy of Segmentflow's customer API spec, which the
segmentflow-ai monorepo generates from its API routes. When the API changes:

```bash
pnpm update-spec ~/git-projects/segmentflow-ai
```

That copies the spec and the webhook test fixtures, and regenerates `src/generated` with Fern's open-source
generator in Docker (Docker must be running; no Fern account is needed).
`pnpm generate` regenerates without copying a new spec.

`fern/openapi-overrides.yml` decides which operations the SDK has and their
names. Fern generates every operation without `x-fern-ignore: true`, so each
new operation in the spec needs an entry: a group and method name, or
`x-fern-ignore: true`. `fern/openapi-overlay.yml`
turns the `Idempotency-Key` header into a request option.

If generation stalls at "Executing generator", Docker is probably pulling the
generator image through Docker Desktop's credential helper, which can hang
waiting for the keychain. Pull the image once without it, then generate again:

```bash
mkdir -p /tmp/fern-docker && echo '{}' > /tmp/fern-docker/config.json
DOCKER_CONFIG=/tmp/fern-docker docker pull fernapi/fern-typescript-sdk:3.111.0
```

Fern's Python generator turns a property typed only as `null` into invalid
code. If the API adds one, give it a nullable type in
`fern/openapi-overrides.yml` in both SDKs. Remove the override once the API
specifies a concrete type.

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

### Test saved Template personalization locally

Run `pnpm build` and then `node scripts/smoke-profile-template.mjs` against a
local stack with mail capture. Set `SEGMENTFLOW_BASE_URL` to the loopback
API origin and use a local `SEGMENTFLOW_API_KEY` with Profile and email
read/write scopes. Supply a `SENDER_PROFILE_ID`, a `SUBSCRIPTION_GROUP_ID`,
two consenting test Profiles (`PROFILE_A_ID`, `PROFILE_B_ID`) and a
`TEMPLATE_KEY` whose body references `vehicleModel` and `recommendedService`
with fallback text. The script changes the test Profiles and sends three
messages. Compare local captures for RAV4/Tires, Camry/Brakes and Camry
with fallback text.
