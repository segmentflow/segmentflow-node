// Sends one real email through the built package (dist/) the way a customer's
// server would, then follows its status until Segmentflow finishes with it.
//
//   SEGMENTFLOW_API_KEY=... SMOKE_TO=you@example.com \
//   SMOKE_FROM="Acme <hello@mail.acme.com>" pnpm --filter @segmentflow/node smoke
//
// SMOKE_FROM must be a sender on a verified Sending Domain. Set
// SEGMENTFLOW_BASE_URL to try staging or a local API instead of production.
import { Body, Html, Text } from "jsx-email";
import { createElement } from "react";

import { Segmentflow, SegmentflowClient } from "../dist/index.mjs";

const FINAL_STATUSES = new Set([
  "Sent",
  "Failed",
  "Skipped",
  "DeliveryUnknown",
]);
const POLL_INTERVAL_MS = 2000;
const POLL_LIMIT_MS = 90_000;

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Set ${name} first. See the comment at the top of this script.`,
    );
  }
  return value;
}

function smokeEmail(sentAt) {
  return createElement(
    Html,
    null,
    createElement(
      Body,
      null,
      createElement(Text, null, "This email was sent with @segmentflow/node."),
      createElement(Text, null, `Sent at ${sentAt}.`),
    ),
  );
}

async function waitForFinalStatus(client, id) {
  const deadline = Date.now() + POLL_LIMIT_MS;
  let email = await client.emails.get({ id });
  while (!FINAL_STATUSES.has(email.status) && Date.now() < deadline) {
    console.log(`  status: ${email.status}`);
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
    email = await client.emails.get({ id });
  }
  return email;
}

const to = requireEnv("SMOKE_TO");
const from = requireEnv("SMOKE_FROM");
const client = new SegmentflowClient({
  baseUrl: process.env.SEGMENTFLOW_BASE_URL || undefined,
});
const sentAt = new Date().toISOString();

try {
  const sent = await client.emails.sendJsxEmail({
    jsxEmail: smokeEmail(sentAt),
    purpose: "transactional",
    subject: `@segmentflow/node smoke test ${sentAt}`,
    from,
    to: { email: to },
  });
  console.log(`Accepted: ${sent.id} (${sent.status})`);

  const email = await waitForFinalStatus(client, sent.id);
  console.log(`Final status: ${email.status}`);
  if (email.skippedReason)
    console.log(`  skippedReason: ${email.skippedReason}`);
  if (email.failureReason) {
    console.log(
      `  failureReason: ${email.failureReason} ${email.failureMessage ?? ""}`,
    );
  }
  process.exitCode = email.status === "Sent" ? 0 : 1;
} catch (error) {
  if (
    error instanceof Segmentflow.UnauthorizedError ||
    error instanceof Segmentflow.ForbiddenError
  ) {
    console.error(
      "The API key was refused. It needs the emails:write and emails:read scopes.",
    );
  }
  if (error?.body) console.error(JSON.stringify(error.body, null, 2));
  throw error;
}
