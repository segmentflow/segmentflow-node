# @segmentflow/node

Send email, Form sign-ups, your app's users and your store's products and
orders from your server with [SegmentFlow.ai](https://segmentflow.ai), start
Journeys, and verify the webhooks it sends you.

```bash
npm install @segmentflow/node
```

Needs Node.js 20 or later. Use it on your server only: an API Key can send
email as your Organization, so it must never reach a browser.

## Set up

1. In the Segmentflow dashboard, verify a Sending Domain and add a Sender
   Profile (Data & Integrations → Integrations → Sending domain). Every send
   names its sender with `from`, the Sender Profile's From Email.
2. Create an API Key (Settings → API Keys → Create API Key) with purpose
   **Unified API** and store it as `SEGMENTFLOW_API_KEY`. Only Organization
   owners and admins can create keys. Give it the scopes for what you call:
   `emails:write` and `emails:read` for sending and reading email, `templates:read` for
   reading Templates, `templates:write` for edits and uploads,
   `forms:write` for `forms.submit`, `events:write` for events and orders, and
   the matching read and write scopes for `profiles`, `brand-kit`,
   `catalog-products`, `journeys` and `conversations`.

```ts
import { SegmentflowClient } from "@segmentflow/node";

const segmentflow = new SegmentflowClient(); // reads SEGMENTFLOW_API_KEY
```

## Send with a saved Template

Design the email in the dashboard, then send it by its id: the last part of
its editor address, `dashboard.segmentflow.ai/templates/email/<id>`. A Template
created with a stable key can use `templateKey` instead. Profile details such as
first name fill in from the recipient's Profile; values for this one send go in
`data`, which the Template reads as `/data/<name>`.

```ts
const sent = await segmentflow.emails.send(
  {
    templateId: "018f7a35-2c2f-7e13-9b10-35f6d96d7a70",
    from: "Acme <orders@acme.com>",
    to: { email: "ada@example.com" },
    data: { orderNumber: "1042", total: "49.00" },
  },
  { idempotencyKey: "order-1042-receipt" },
);
```

`from` must exactly match the From Email of a Sender Profile on a verified
Sending Domain; pass `senderProfileId` instead if you prefer. Segmentflow
doesn't fall back to a sender saved on the Template, so a send with neither
fails with a `400`.

## Manage Brand Kits and editable Templates

Create a kit once. Save the returned ID and target it explicitly when you
extract branding from a website. Poll progress without starting another
extraction.

```ts
const { brandId } = await segmentflow.brandKits.create({ name: "Acme" });
if (!brandId) throw new Error("Brand Kit creation failed");
await segmentflow.brandKits.extract({ brandId, websiteUrl: "https://acme.example" });
const progress = await segmentflow.brandKits.extractionProgress({ brandId });
if (progress.isFailed) throw new Error(progress.error);
```

Use `brandKits.list`, `get`, `rename`, `update` and `delete` to manage kits.
For a full update, pass the edited `brandKit`, `brandId`, a fresh `saveId`
and the last `brandMeta.revision` as `expectedRevision`.

Once extraction completes, create a Template and edit it in the dashboard
or supply an editable `definition` through the SDK.

```ts
await segmentflow.templates.create({
  name: "Reminder", type: "Email", purpose: "Promotional",
  brandKitId: brandId, key: "service-reminder",
});
const saved = await segmentflow.templates.getByKey({ templateKey: "service-reminder" });
await segmentflow.templates.update({
  id: saved.id,
  name: "Service reminder",
  expectedRevision: saved.contentRevision,
  saveId: crypto.randomUUID(),
});
```

Reload before retrying a stale edit. `templates.delete({ id })` fails with
a conflict if the Template is still in use.

## Upload public assets and check jobs

With SDK 0.17.0 or later, use `assets:write` to publish marketing files.
Keep the upload URL private and use the returned headers for the PUT.
Use the final `asset.url` in an email. Never publish customer files here.

```ts
import { readFile } from "node:fs/promises";

const bytes = await readFile("hero.png");
const upload = await segmentflow.assets.requestUpload({
  filename: "hero.png",
  contentType: "image/png",
  size: bytes.length,
});
const put = await fetch(upload.uploadUrl, {
  method: "PUT",
  headers: upload.headers,
  body: bytes,
});
if (!put.ok) throw new Error(`Upload failed (${put.status})`);
const { asset } = await segmentflow.assets.finalize({
  assetId: upload.assetId,
  altText: "Our spring collection",
});
```

To analyze an image, call `const job = await segmentflow.assets.enrich({ id: asset.id })`.
This can use AI Credits. Check the job with `background-jobs:read` and
`await segmentflow.backgroundJobs.status({ workflowId: job.workflowId })`.

Use `templates.duplicate({ id: saved.id, body: { name: "Reminder copy" } })`,
`assignTemplateGroup`, `archive` and `unarchive` to manage editable Templates.
`brandKits.setDefault` selects a kit, `clear` removes its settings and
`extractFromWebsite` starts extraction without an explicit kit ID.

## Edit a Profile and preview a matching Template

Read a Profile and its properties with `profiles.get({ profileId })`. Use
`profiles.list` to search, `profiles.update` to set country or language and
`profiles.editProperties` for stored property values. Supply
`createProperty: true` only when a missing property should be created.
These are manual edits that later syncs and imports leave in place.
The response keys properties by ID. Look up a named field using its `name`.

```ts
await segmentflow.profiles.editProperties({
  profileId,
  changes: [
    { type: "set", propertyName: "vehicleModel", value: "RAV4", createProperty: true },
    { type: "set", propertyName: "recommendedService", value: "Tires", createProperty: true },
  ],
});

const { properties } = await segmentflow.profiles.get({ profileId });
const model = Object.values(properties).find((p) => p.name === "vehicleModel")?.value;

const preview = await segmentflow.emails.generate({
  profileId,
  brandKitId: brandId,
  context: "Customer deferred tires and asked for a written quote to review tonight.",
  personalize: true,
});
if (preview.status === "matched") {
  console.log(preview.templateId, preview.subject);
}
```

`emails.generate` requires `profiles:read`, `brand-kit:read` and `templates:read`.
By default it selects a saved Template for free and renders it with Profile
values. A match includes the subject, preheader, HTML and text.
If nothing fits, the status is `no_match`. Previewing sends nothing.

For one personalized paragraph, insert a **Send data** field named
`ai.personalMessage` once in the Template body and set its fallback text.
With personalization enabled, a match includes `preview.personalMessage` when
generation succeeds. Otherwise the template keeps its fallback. Previewing
does not save the message to the Profile or Template.

To clear one value, pass `{ type: "remove", propertyName: "recommendedService" }` in `changes`. Deleting a
whole Profile has different consequences. `profiles.delete({ profileId, mode: "remove" })`
allows a future signup, preserving existing unsubscribes. The default mode
`erase` permanently blocks the email address.

## Privacy requests and bulk deletion

Available in SDK 0.19.0 or later.

Use an owner or admin's API key with `privacy-requests:write` to request an
export and `privacy-requests:read` to check its status and get a private link.
Pass a Profile ID or an email address, never both. Check again later if the
request is pending or running. Links expire in five minutes.

```ts
const { request } = await segmentflow.privacyRequests.createExport({ profileId });
const current = await segmentflow.privacyRequests.get({ requestId: request.id });
if (current.status === "ready") {
  const link = await segmentflow.privacyRequests.createDownloadLink({ requestId: request.id });
  // Deliver link.url privately to the verified requester.
}
const page = await segmentflow.privacyRequests.list({ limit: 20 });
```

To delete 1–500 Profiles with `profiles:write`, call `profiles.batchDelete({ ids, mode: "remove" })`.
Omitting the mode defaults to `erase`, which permanently blocks the addresses.
The SDK disables retries for batch deletion and export mutations.

## Create and review a new email

Explicit `create` mode works without a saved Template. Add
`email-generation:write` to the read permissions above. Each successful
creation costs one AI Credit. Keep personal details out of the brief.
Segmentflow fills in Profile values when rendering the preview. The optional
booking link must be a real public HTTPS URL without credentials.

```ts
const draft = await segmentflow.emails.generate(
  {
    brandKitId: brandId,
    profileId,
    context: "Invite the customer to book tire replacement.",
    mode: "create",
    actionUrl: bookingUrl,
  },
  { idempotencyKey: "visit-42-preview-1" },
);
console.log(draft.subject, draft.preheader, draft.text);
```

A `created` result has no Template ID. Generation never saves a Template or
sends email. The SDK creates a key automatically for each call and reuses it
on retries. To retry across calls, pass the same key with identical input.
Use a fresh key for a new draft. A reused key with different input returns
a conflict. A 403 response can mean a missing permission
(`API_KEY_SCOPE_INSUFFICIENT`) or insufficient credits
(`AI_ALLOWANCE_EXHAUSTED`). Errors never switch modes.

After approval, send the reviewed content separately with `emails:write`,
a verified sender, a marketing Subscription Group and a distinct send key.

```ts
await segmentflow.emails.send(
  {
    profileId,
    senderProfileId,
    subscriptionGroupId,
    purpose: "marketing",
    subject: draft.subject,
    content: { type: "rendered", renderer: "jsx-email", html: draft.html, text: draft.text },
  },
  { idempotencyKey: "visit-42-send" },
);
```

## Send a jsx-email component

Write the email as a React component with
[jsx-email](https://jsx.email). Its variables are props. The SDK renders it on
your server and sends the HTML and plain text.

```bash
npm install jsx-email react react-dom
```

```tsx
import { Body, Html, Text } from "jsx-email";

function ReceiptEmail({
  name,
  orderNumber,
}: {
  name: string;
  orderNumber: string;
}) {
  return (
    <Html>
      <Body>
        <Text>Thanks, {name}!</Text>
        <Text>Order {orderNumber} is on its way.</Text>
      </Body>
    </Html>
  );
}

await segmentflow.emails.sendJsxEmail({
  jsxEmail: <ReceiptEmail name="Ada" orderNumber="1042" />,
  purpose: "transactional",
  subject: "Your order 1042",
  from: "Acme <orders@acme.com>",
  to: { email: "ada@example.com" },
});
```

`purpose` is `transactional` for receipts, password resets and other email a
person expects. `marketing` and `newsletter` need a `subscriptionGroupId`, and
Segmentflow adds the unsubscribe footer for you. `from` must be a sender on a
verified Sending Domain.

To render without sending, `renderJsxEmail(<ReceiptEmail … />)` returns the
`content` object that `emails.send` accepts.

## Send a React Email component

The same for [React Email](https://react.email): the SDK renders the
component with `@react-email/render` on your server, as Resend's SDK does.

```bash
npm install @react-email/components @react-email/render react react-dom
```

```tsx
await segmentflow.emails.sendReactEmail({
  react: <WelcomeEmail name="Ada" />,
  purpose: "transactional",
  subject: "Welcome to Acme",
  from: "Acme <hello@acme.com>",
  to: { email: "ada@example.com" },
});
```

`renderReactEmail(<WelcomeEmail … />)` renders without sending.

## Upload a component as a Template

Instead of rendering on every send, upload the component once, for example on
every deploy, and send it by its Template Key. The SDK renders it on your
machine (Segmentflow never runs your code) and saves it as an **Uploaded
Template**: Members see it in the dashboard with an "Uploaded" label, can
preview it and send themselves a test, but can't edit it.

Mark each value a send fills in with `data(name)`. It returns the placeholder
`{{data.name}}`, which each send replaces with `data.name`, HTML-escaped.
Give a variable a `fallback` for sends that leave it out (without one, it is
required), a `sample` for previews and test emails, and `sensitive: true` for
values such as password-reset links that Segmentflow shouldn't keep.

```tsx
const uploaded = await segmentflow.templates.uploadJsxEmail({
  templateKey: "order-shipped",
  name: "Order shipped",
  purpose: "Transactional",
  subject: ({ data }) => `Order ${data("orderNumber")} is on its way`,
  file: "emails/order-shipped.tsx",
  render: ({ data }) => (
    <OrderShipped
      firstName={data("firstName", { fallback: "there", sample: "Ada" })}
      orderNumber={data("orderNumber", { sample: "1042" })}
      trackingUrl={data("trackingUrl", { sample: "https://acme.com/t/1042" })}
    />
  ),
});
console.log(uploaded.result); // "created", "updated" or "unchanged"
```

`templates.uploadReactEmail` takes the same arguments for a React Email
component. Uploading the same key again adds a version, or changes nothing
when the email is the same, so it is safe to run on every deploy.

`purpose` is `"Transactional"`, `"Promotional"` or `"Newsletter"`. Sends of a
Promotional or Newsletter Template need a `subscriptionGroupId` and get
Segmentflow's unsubscribe footer.

Then send it like any Template:

```ts
await segmentflow.emails.send({
  templateKey: "order-shipped",
  from: "Acme <orders@acme.com>",
  to: { email: "ada@example.com" },
  data: {
    firstName: "Ada",
    orderNumber: "1042",
    trackingUrl: "https://acme.com/t/1042",
  },
});
```

A send whose `data` can't fill the Template (a required variable is missing,
a link variable gets a value that isn't an https, http, mailto or tel link, or
a value is an object or a list) throws `Segmentflow.UnprocessableEntityError`
with the code `UPLOADED_TEMPLATE_DATA_INVALID`; `error.body.details.problems`
lists every problem. Nothing is sent.

A placeholder is a value the component prints as it is. If a component
changes one (upper-cases it, cuts it short or formats it), the upload fails
and names the prop: send that email per send with `sendJsxEmail` or
`sendReactEmail` instead, as you would for lists and conditions. A variable
that doesn't appear in the email (a condition hid it) is left out with a
warning. Each send builds the plain text from the filled HTML.

Built your HTML some other way (MJML, your own build step)? Upload it with
`templates.upload({ templateKey, name, purpose, subject, html, variables })`,
writing the placeholders yourself.

## Check what happened

`send` returns straight away with status `Queued`. Read the status later with
the id:

```ts
const email = await segmentflow.emails.get({ id: sent.id });
// email.status: Queued | Processing | Sent | Failed | Skipped | DeliveryUnknown
// email.skippedReason, for example ProfileSuppressed or ProfileUnsubscribed
```

## Never send twice

Every `send` carries an idempotency key. If you pass none, the SDK creates one,
so its own retries (two by default, honouring `Retry-After`) never send a
second email. Pass your own key, such as `order-1042-receipt`, to stay safe
when your job restarts too: Segmentflow returns the first send instead of
sending again. Reusing a key with different content fails with a
`ConflictError`.

## Sign a visitor up to a Form

`forms.submit` sends a sign-up from your own form to a published Segmentflow
Form, as if the visitor had filled in the Form on your site: Segmentflow
creates or updates their Profile, adds them to the Form's Segment and starts its
Journeys, such as the email that delivers a lead magnet. `formId` is the Form's
ID, on the Form's page in the Segmentflow dashboard: open the Form, then its
**Connect your form** screen.

```ts
const result = await segmentflow.forms.submit(
  {
    formId: process.env.SEGMENTFLOW_FORM_ID!,
    email: "ada@example.com",
    fields: { company: "Acme Motors" }, // the Form's other fields, by name
    consentGiven: true,
    pageUrl: "https://www.example.com/guide",
  },
  { idempotencyKey: `signup-${signup.id}` }, // optional
);
// result.message: the Form's success message; result.redirectUrl when it redirects
```

Like `emails.send`, every call carries an idempotency key, so a retry never
signs the visitor up twice.

## Add your app's users

With SDK 0.20.0 or later, call `profiles.upsert` with an email address, a phone number with its country code,
or both. Include a stable `externalCustomerId` from the first call so a retry
can find the same person. Batches can mix all three kinds of contact.

```ts
const result = await segmentflow.profiles.upsert({
  email: "ada@example.com",
  firstName: "Ada",
  lastName: "Lovelace",
  externalCustomerId: "user_42", // optional: your app's user ID
  segment: "trial-users", // optional: a list, created the first time
});
// result.profileId, result.created, result.subscriptionStatus
```

For a phone-only Profile, reading the Profile returns `null` for email.
Saving a number grants no texting permission and creates no email subscription.
Omit `subscribed: true` when there is no email. A phone-only push for a number
already on file without a matching customer ID returns HTTP 409 or
`identity_conflict` for that batch item.

```ts
const saved = await segmentflow.profiles.upsert({
  phone: "+37255512345",
  externalCustomerId: "user_43",
});

// Add the first email later without subscribing the contact.
await segmentflow.profiles.update({
  profileId: saved.profileId,
  email: "sam@example.com",
});
```

An upsert with an email subscribes the contact to the Newsletter subscription
group unless you pass `subscribed: false`. An existing opt-out stays in effect.
Adding them to `segment` starts its Journeys. To add the users you already have, send up
to 100 at a time with `startJourneys: false`:

```ts
const result = await segmentflow.profiles.batchUpsert({
  profiles: users.slice(0, 100).map((user) => ({
    email: user.email,
    firstName: user.firstName,
    startJourneys: false,
  })),
});
// result.results: one per person, "upserted" or "rejected" with a code
```

## Send your store's products and orders

For a store that isn't on Shopify or WooCommerce. `catalogProducts` and
`events` require SDK version 0.13.0 or later. Send each product under your own
product ID; sending the same ID again updates it. Each call sends the whole
product: fields you leave out are cleared.

```ts
await segmentflow.catalogProducts.upsert({
  externalId: "8812345", // your product ID
  title: "Red mug",
  price: "27.50",
  currency: "EUR",
  productUrl: "https://shop.example.com/products/red-mug",
  imageUrl: "https://cdn.shop.example.com/red-mug.jpg",
});
await segmentflow.catalogProducts.archive({ externalId: "8812340" });
```

`catalogProducts.batchUpsert` and `batchArchive` take up to 100 products. Then
send each order once it is paid, with the same product IDs:

```ts
const result = await segmentflow.events.trackOrderTransaction({
  type: "order",
  source: "my-shop", // your store's name, the same every time
  orderId: "1001",
  occurredAt: "2026-11-20T10:00:00Z",
  currency: "EUR",
  totals: { total: 59.9 },
  customer: { email: "alex@example.com" },
  lineItems: [
    { productId: "8812345", title: "Red mug", quantity: 2, unitPrice: 27.5 },
  ],
});
// result.outcome: created | updated | unchanged
```

`source` and `orderId` identify the order, so sending it again updates it and
you need no idempotency key. For a refund, send `type: "refund"` with a
`refundId`. `events.batchTrackOrderTransactions` takes up to 100 orders and
refunds; mark past ones `historical: true` so they never start a Journey. Each
gets its own result, `accepted` or `rejected`.

`catalogProducts.listUnmatchedOrderItems` shows ordered items that match no
product. `catalogProducts.list` and `get` read the catalog, and `enrich` and
`batchEnrich` fill in thin product details with AI. **Enriching is paid:** each
call costs 1 AI Credit, for one product or a batch of up to 10.

## Track events and start Journeys

`events` and `journeys` require SDK version 0.13.0 or later. `events.track`
records something a known customer did, and starts the Journeys that listen for
it. The Profile must already exist.

```ts
await segmentflow.events.track(
  {
    event: "trial.started",
    profile: { externalCustomerId: "user_42" },
    data: { seats: 3 }, // the Journey's emails read it as /event/seats
  },
  { idempotencyKey: "trial.started:user_42" }, // optional
);
```

`journeys.trigger` starts one Journey for one Profile, by the Journey's key:

```ts
const { enrollmentId } = await segmentflow.journeys.trigger(
  {
    journeyKey: "onboarding",
    profile: { profileId }, // from profiles.upsert
    variables: { plan: "Pro" },
  },
  { idempotencyKey: "onboarding:user_42" }, // optional
);
const enrollment = await segmentflow.journeyEnrollments.get({ enrollmentId });
// enrollment.status: queued | running | completed | failed | exited
```

Like `emails.send`, both carry an idempotency key on every call, so a retry
never records the event or starts the Journey twice.

## Broadcasts, Segments and Subscription Groups

These methods require version 0.16.0 or later.

Preview a saved audience and create an unscheduled draft from a Template.
Use `segments:read`, `subscription-groups:read`, `broadcasts:write` and
`broadcasts:read` for this example.

```ts
const saved = await segmentflow.segments.get({ segmentKey: "vip" });
const count = await segmentflow.segments.preview({ segmentKey: "vip" });
const groups = await segmentflow.subscriptionGroups.list();
const draft = await segmentflow.broadcasts.create({
  segmentId: saved.id,
  templateKey: "product-launch",
});
const status = await segmentflow.broadcasts.get({ id: draft.id });
const stats = await segmentflow.broadcasts.stats({ id: draft.id });
```

To send immediately, include `send: true`, `from` and `topicId`. Add `scheduledAt`
to schedule instead. Use a configured sender and the intended email group's
ID. An AI assistant key can only draft. Broadcast creation has no idempotency
key and never retries automatically. Check the dashboard before repeating a
request that timed out.

Use `subscriptionGroups.get` to read one group. With
`subscription-groups:write`, use `create`, `update` and `delete` on the same
client. Hide a group with subscribers to preserve their choices. To see one
Profile's subscriptions, use `profiles.getSubscriptions` with `profiles:read`.

## Many emails at once

`emails.batchSend` takes up to 100 independent sends. Each item has its own
recipient, `data` and `idempotencyKey`.

```ts
await segmentflow.emails.batchSend({
  defaults: { templateKey: "weekly-digest", from: "Acme <news@acme.com>" },
  items: users.map((user) => ({
    idempotencyKey: `digest-2026-48-${user.id}`,
    to: { email: user.email },
    data: { unread: user.unreadCount },
  })),
});
```

## Manage webhook endpoints

Available in SDK 0.18.0 or later.

Reading endpoints and deliveries needs `webhooks:read`. Changes, tests and
resends need `webhooks:write` and an owner or admin's key.

```ts
const hooks = segmentflow.webhookEndpoints;
const endpoint = await hooks.create({
  url: "https://example.com/events",
  eventTypes: ["email.bounced"],
});
// Save endpoint.secret in your secret manager before testing.
const endpointId = endpoint.id;
const result = await hooks.test({ endpointId, eventType: "email.bounced" });
const failures = await hooks.listDeliveries({ endpointId, status: "failed" });
```

Use `list`, `get`, `update` and `delete` to manage endpoints. Pass the current
`expectedRevision` on updates. `rotateSecret` returns the new secret and
`previousSecretExpiresAt`. Inspect attempts with `getDelivery`, replay one
with `resendDelivery` or queue failures with `resendFailed({ endpointId, since })`
using an ISO timestamp.

Keep secrets, delivery payloads and receiver responses out of logs. A resend
keeps the event ID. Deduplicate by that ID. The SDK never automatically
retries webhook mutations, including secret rotation.

## Receive webhooks

Segmentflow POSTs an event to your Webhook Endpoint when something happens,
such as `form.submitted`, `email.bounced` or `profile.unsubscribed`. Add an
endpoint in the dashboard (Settings → Webhooks) and store its signing secret
(`whsec_…`) as `SEGMENTFLOW_WEBHOOK_SECRET`.

`verifyWebhook` checks the request's signature and timestamp and returns the
typed event. Pass the raw body exactly as received, before any JSON parsing.
It is async and uses Web Crypto only, so it also runs on edge runtimes
(Vercel Edge, Cloudflare Workers, Deno, Bun). It needs no API key.

```ts
import { verifyWebhook, WebhookVerificationError } from "@segmentflow/node";

// Next.js route handler
export async function POST(request: Request) {
  let event;
  try {
    event = await verifyWebhook(await request.text(), request.headers);
  } catch (error) {
    if (error instanceof WebhookVerificationError) {
      console.warn("Rejected webhook:", error.reason);
      return new Response(null, { status: 400 });
    }
    throw error;
  }

  switch (event.type) {
    case "form.submitted":
      await addLead(event.data.profile.email, event.data.fields);
      break;
    case "email.bounced":
      await flagAddress(event.data.profile.email, event.data.bounceType);
      break;
  }
  return new Response(null, { status: 204 });
}
```

With Express, read the raw body with `express.raw({ type: "application/json" })`
and pass `req.body` (a Buffer) and `req.headers`. A client you already have
works too: `await segmentflow.webhooks.verify(body, headers)`.

- **Errors:** `WebhookVerificationError.reason` is `missing_header`,
  `invalid_signature`, `timestamp_too_old`, `timestamp_in_future` or
  `invalid_payload`. Answer `400` and log it.
- **Timestamps:** a request signed more than 5 minutes before or after your
  server's clock is refused, so a captured request can't be replayed later.
- **Rotating the secret:** for 24 hours each request is signed with the new and
  the old secret. Pass both, `{ secret: [newSecret, oldSecret] }`, or just
  the new one.
- **Duplicates and order:** a retried event keeps its `id`; use it to skip
  events you've handled. Events can arrive out of order; compare `occurredAt`.
- **Types:** `WebhookEvent` is the union of every event, narrowed by `type`;
  `WebhookEventOf<"email.bounced">` is one event. An event type newer than
  your SDK version still verifies: ignore types you don't handle.

## Check a Sending Domain's DNS

`domains.checkDns` requires SDK version 0.12.0 or later. It looks up the
domain's DNS now and answers which records are left to add, without starting
verification.

```ts
const dns = await segmentflow.domains.checkDns({ id: domain.id });
console.log(dns.zone, dns.provider?.name);
for (const record of dns.records) {
  console.log(record.type, record.host ?? record.name, record.value, record.state);
}
```

Each record's `state` is `found`, `missing`, `different`, `misplaced` or
`unknown`. `different` means its name has another value: check what uses it
before you change it. `found` means the record is in DNS; the domain is ready
once its own `status` is `Verified` and [`canSend`](#check-that-a-domain-can-send)
is true. The API key needs `domains:read`. For a script that adds the records
at your DNS provider, see the
[sending domain guide](https://segmentflow.ai/docs/sending-domain#add-the-records-with-cloudflare).

## Check that a domain can send

A verified domain can still be stopped from sending. From SDK version 0.14.0,
every Sending Domain has `canSend`, and `cannotSendReason` with the first thing
that stops it.

```ts
const domain = await segmentflow.domains.get({ id: domainId });
if (!domain.canSend) {
  console.log(`${domain.domain} can't send: ${domain.cannotSendReason}`);
}
```

The reasons are `not_verified` (its DNS records aren't verified), `no_sender`
(no Sender Profile uses it), `paused` (its warm-up is paused) and
`under_review` (SegmentFlow.ai is reviewing your account; emails sent through
the API meanwhile are skipped). Daily limits, plan limits and consent aren't
part of the answer.

## Set up Mailboxes

Mailboxes and receiving email require SDK version 0.8.0 or later.

Use a verified Sending Domain you own. On a domain dedicated to receiving
email, call `domains.setReceiving({ id, enabled: true })`
and add the returned `mxRecord` in DNS. Then call
`domains.verifyReceiving({ id })` to check it. Changing MX records can
redirect all mail for a domain. If you already use a mail provider, see the
[forwarding guide](https://segmentflow.ai/docs/receiving#forward-an-address-you-already-have).

Create a mailbox once. It works on every receiving domain in your organization.
Only addresses that match a mailbox receive mail. Set `inbox: false` for a
mailbox your app reads through the API and webhooks. It stays out of the
dashboard inbox.

```ts
const mailbox = await segmentflow.mailboxes.create({
  name: "reply",
  displayName: "Order replies",
  inbox: false,
});
```

Use `mailboxes.list` and `mailboxes.get` to read mailboxes, `mailboxes.update`
to change one, and `mailboxes.delete` to remove one while keeping saved mail.
Use `domains` to manage sending domains and `senderProfiles` for sender
profiles. API keys need the matching read or write scope for each resource
(`mailboxes`, `domains`, or `sender-profiles`). For example, creating a mailbox
requires `mailboxes:write` and a key created by an owner or admin.

Reply Designs require SDK version 0.9.0 or later. Replies a Member writes in
the dashboard go out plain, like a mail app's, until you give the mailbox a
Reply Design: set `replyTemplateId` to one of your Support
Reply Templates. Set it to `null` to go back to plain. An archived template
sends plain.

```ts
await segmentflow.mailboxes.update({ id: mailbox.id, replyTemplateId: "<template id>" });
```

## Read email you receive

Saved mail has no automatic expiry. Listen for the `email.received` webhook or
filter incoming mail by mailbox ID. For mail sent to `reply+Order42@mail.example.com`,
the tag is `Order42`. The webhook includes each arrival in `event.data.mailboxes`.
The API returns the same details in `arrivals`. An arrival's `mailbox` can be
`null` after deletion.

```ts
const page = await segmentflow.emails.receiving.list({
  mailboxId: mailbox.id,
  limit: 20,
});
for (const email of page.data) {
  for (const arrival of email.arrivals) {
    if (arrival.mailbox?.id === mailbox.id) {
      console.log(email.id, arrival.address, arrival.tag);
    }
  }
}
// Pass page.nextCursor as cursor for the next page; null means no more.
// Pass spam: "exclude" to leave out spam, or spam: "only" to see just spam.
```

Read one email with its text and HTML bodies, headers and authentication
results. `event.data.receivedEmailId` in an `email.received` webhook is the id
to pass:

```ts
const email = await segmentflow.emails.receiving.get({
  id: event.data.receivedEmailId,
});
console.log(email.text ?? email.html);
// email.authentication.spf / dkim / dmarc: pass | fail | gray | ...
// email.raw.downloadUrl: the original message (.eml), for 15 minutes
```

Use `email.answeredMessageId` for the ID of the
message this email answers. `email.repliesTo` now returns a structured match or
`null`. Its optional `source` identifies the broadcast, newsletter issue, or
journey. On the webhook, `event.data.repliesTo` remains an optional message ID.
Receiving domains no longer have a `kind` field. Use `domain` and `status`.
The API also retired the `RECEIVING_NOT_AVAILABLE` error code.

Download attachments through short-lived links (15 minutes); ask again for a
fresh link:

```ts
const { data: attachments } = await segmentflow.emails.receiving.attachments.list({
  id: email.id,
});
for (const attachment of attachments) {
  const response = await fetch(attachment.downloadUrl);
  await saveFile(attachment.filename ?? attachment.id, await response.arrayBuffer());
}
```

`emails.receiving.delete({ id })` deletes a received email and its files, and
`emails.receiving.domains.list()` shows the domains you receive at and whether
each one is receiving. Received email is personal data: the API key needs the
`received-emails:read` scope, and `received-emails:write` to delete.

## Answer email you receive

To answer a customer from the Mailbox they wrote to, use
[`conversations.reply`](#read-and-answer-conversations). To choose the
template, sender and recipients yourself, send your own email:

Pass `inReplyTo` with a received email's id to send your answer in the same
thread: Segmentflow sets `In-Reply-To` and `References` from the email you're
answering. You still choose the recipients. An unknown or deleted id fails
with `UnprocessableEntityError`.

A Next.js route handler that answers each `email.received` webhook:

```ts
import { SegmentflowClient, verifyWebhook } from "@segmentflow/node";

const segmentflow = new SegmentflowClient();

export async function POST(request: Request) {
  const event = await verifyWebhook(await request.text(), request.headers);
  if (event.type !== "email.received" || event.data.spam || event.data.autoReply) {
    return new Response(null, { status: 204 });
  }

  const email = await segmentflow.emails.receiving.get({
    id: event.data.receivedEmailId,
  });
  await segmentflow.emails.send({
    templateKey: "support-reply",
    to: { email: email.from },
    inReplyTo: email.id,
    data: { question: email.text ?? "" },
  });
  return new Response(null, { status: 204 });
}
```

The same with Express. Read the raw body, not parsed JSON:

```ts
import express from "express";
import { SegmentflowClient, verifyWebhook } from "@segmentflow/node";

const segmentflow = new SegmentflowClient();
const app = express();

app.post(
  "/webhooks/segmentflow",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const event = await verifyWebhook(req.body, req.headers);
    if (event.type === "email.received" && !event.data.spam && !event.data.autoReply) {
      const email = await segmentflow.emails.receiving.get({
        id: event.data.receivedEmailId,
      });
      await segmentflow.emails.send({
        templateKey: "support-reply",
        to: { email: email.from },
        inReplyTo: email.id,
      });
    }
    res.sendStatus(204);
  },
);
```

Catch `WebhookVerificationError` and answer `400`, as in
[Receive webhooks](#receive-webhooks). Skip spam and automatic replies, such
as out-of-office messages, so two auto-responders don't answer each other.

## Read and answer Conversations

`conversations` requires SDK version 0.15.0 or later. A Conversation is one
email thread in one of your Mailboxes, with the customer's emails and your
replies, as your team sees it in the dashboard's Inbox. Each
`email.received` webhook names it in `event.data.mailboxes[].conversationId`.
Events recorded before the field was added don't have it.

A Next.js route handler that reads the Conversation and answers it:

```ts
import { Segmentflow, SegmentflowClient, verifyWebhook } from "@segmentflow/node";

const segmentflow = new SegmentflowClient();

export async function POST(request: Request) {
  const event = await verifyWebhook(await request.text(), request.headers);
  if (event.type !== "email.received" || event.test) {
    return new Response(null, { status: 204 });
  }
  // Never answer spam, or an automatic reply such as an out-of-office message.
  if (event.data.spam || event.data.autoReply) {
    return new Response(null, { status: 204 });
  }

  const id = event.data.mailboxes.find((mailbox) => mailbox.conversationId)?.conversationId;
  if (!id) return new Response(null, { status: 204 });

  // Done means nobody waits for an answer: your team replied, for example.
  const conversation = await segmentflow.conversations.get({ id });
  if (conversation.spam || conversation.status === "done") {
    return new Response(null, { status: 204 });
  }

  // `autoReply` is false for bulk mail, such as a newsletter. This header shows it.
  const answersEmailId = event.data.receivedEmailId;
  const email = conversation.emails.find((item) => item.id === answersEmailId);
  const precedence = email?.headers.find((header) => header.name.toLowerCase() === "precedence");
  if (["bulk", "junk", "list"].includes(precedence?.value.trim().toLowerCase() ?? "")) {
    return new Response(null, { status: 204 });
  }

  try {
    await segmentflow.conversations.reply(
      { id, text: await writeAnswer(conversation), answersEmailId },
      { idempotencyKey: `reply-${answersEmailId}` },
    );
  } catch (error) {
    if (error instanceof Segmentflow.UnprocessableEntityError) {
      // It can't be answered. Log why: it may be something to fix, such as a domain.
      console.warn(`No reply to Conversation ${id}:`, error.body.details?.reason);
    } else if (!(error instanceof Segmentflow.ConflictError)) {
      throw error;
    }
    // ConflictError: the customer has written again, or this email has its answer.
  }
  return new Response(null, { status: 204 });
}
```

`reply` sends plain text from the Mailbox's own address, in the same thread,
and moves the Conversation to Done. You can't set the recipient, the sender or
the subject. With `answersEmailId`, the email you read, it throws
`ConflictError` and sends nothing when the customer has written again since.
A Conversation that can't be answered throws `UnprocessableEntityError`, with
the cause in `error.body.details.reason`, such as `spam` or `auto_reply`. The
example logs it and answers `204`, so the webhook isn't sent again; the
Conversation keeps its status in the Inbox. Watch for `domain_not_verified`:
verify the domain, then answer the Conversation from the Inbox.

Like `emails.send`, every call carries an idempotency key. Pass your own, as
above, so a repeated webhook doesn't answer the customer twice.

```ts
const page = await segmentflow.conversations.list({ status: "needs_reply" });
// Pass page.nextCursor as cursor for the next page; null means no more.
await segmentflow.conversations.update({ id: conversationId, status: "done" });
```

`update` also takes `spam` and `read`. What you don't pass stays as it is.
`list` leaves out spam unless you pass `spam: "include"` or `"only"`. Reading
needs the `conversations:read` scope; `update` and `reply` need
`conversations:write`.

## Errors

Failed requests throw a typed error, such as `Segmentflow.BadRequestError` or
`Segmentflow.TooManyRequestsError`, each with `statusCode` and `body`.

```ts
import { Segmentflow } from "@segmentflow/node";

try {
  await segmentflow.emails.send({
    templateKey: "welcome",
    from: "Acme <hello@acme.com>",
    to: { email },
  });
} catch (error) {
  if (error instanceof Segmentflow.TooManyRequestsError) {
    // The daily sending limit or warming capacity is used up; try later.
  }
  throw error;
}
```

## Options

```ts
new SegmentflowClient({
  apiKey: "...", // defaults to SEGMENTFLOW_API_KEY
  timeoutInSeconds: 30,
  maxRetries: 2,
});
```

Guides: <https://segmentflow.ai/docs/sdks>. API reference:
<https://segmentflow.ai/docs/api-reference/overview>.
