# @segmentflow/node

Send email and Form sign-ups from your server with
[Segmentflow](https://segmentflow.ai).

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
   `emails:write` and `emails:read` for `emails.*`, `templates:read` for
   `templates.*`, `forms:write` for `forms.submit`.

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
Journeys, such as the email that delivers a lead magnet. `websiteFormId` is the
`data-sf-form-id` value in the Form's embed code (open the Form, then **Form actions** → **Embed code**).

```ts
const result = await segmentflow.forms.submit(
  {
    websiteFormId: "018f7a35-2c2f-7e13-9b10-35f6d96d7a70",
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
