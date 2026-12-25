import { readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  SegmentflowClient,
  SegmentflowError,
  verifyWebhook,
  webhooks,
  WebhookVerificationError,
  type WebhookEvent,
  type WebhookEventType,
} from "../index";
import {
  samples,
  signWebhook,
  vectors,
  verificationVectors,
} from "./webhook-fixtures";

const [signed] = vectors.signing.filter(
  (vector) => vector.name === "form.submitted envelope",
);
if (!signed) throw new Error("The signing vectors lost form.submitted");

function headersOf(signature: string, timestamp = signed!.timestamp) {
  return {
    "webhook-id": signed!.id,
    "webhook-timestamp": String(timestamp),
    "webhook-signature": signature,
  };
}

async function rejection(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error("Expected verification to fail");
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("webhooks.verify against the API's signing vectors", () => {
  it.each(verificationVectors)("$name", async (vector) => {
    vi.useFakeTimers({ now: vector.nowSeconds * 1000 });
    const verifying = verifyWebhook(vector.body, vector.headers, {
      secret: vector.secrets,
    });

    if (vector.expected.ok) {
      expect(await verifying).toEqual(JSON.parse(vector.body));
    } else {
      const error = await rejection(verifying);
      expect(error).toBeInstanceOf(WebhookVerificationError);
      expect((error as WebhookVerificationError).reason).toBe(
        vector.expected.reason,
      );
    }
  });

  it.each(vectors.signing)("signs $name the same way", async (vector) => {
    expect(await signWebhook(vector)).toBe(vector.signature);
  });
});

describe("webhooks.verify inputs", () => {
  it("takes the body as a Buffer, Uint8Array or ArrayBuffer", async () => {
    vi.useFakeTimers({ now: signed.timestamp * 1000 });
    const bytes = new TextEncoder().encode(signed.body);
    const headers = headersOf(signed.signature);

    for (const body of [Buffer.from(signed.body), bytes, bytes.buffer]) {
      await expect(
        verifyWebhook(body, headers, { secret: signed.secret }),
      ).resolves.toMatchObject({ type: "form.submitted" });
    }
  });

  it("reads Fetch Headers and Node headers in any case", async () => {
    vi.useFakeTimers({ now: signed.timestamp * 1000 });
    const fetchHeaders = new Headers(headersOf(signed.signature));
    const nodeHeaders = {
      "Webhook-Id": signed.id,
      "WEBHOOK-TIMESTAMP": String(signed.timestamp),
      "webhook-signature": [signed.signature],
      "content-type": "application/json",
    };

    for (const headers of [fetchHeaders, nodeHeaders]) {
      await expect(
        verifyWebhook(signed.body, headers, { secret: signed.secret }),
      ).resolves.toMatchObject({ id: signed.id });
    }
  });

  it("reads the secret from SEGMENTFLOW_WEBHOOK_SECRET", async () => {
    vi.useFakeTimers({ now: signed.timestamp * 1000 });
    vi.stubEnv("SEGMENTFLOW_WEBHOOK_SECRET", signed.secret);

    await expect(
      verifyWebhook(signed.body, headersOf(signed.signature)),
    ).resolves.toMatchObject({ type: "form.submitted" });
  });

  it("refuses to run without a secret, or with one that isn't a secret", async () => {
    vi.stubEnv("SEGMENTFLOW_WEBHOOK_SECRET", "");
    const headers = headersOf(signed.signature);

    await expect(verifyWebhook(signed.body, headers)).rejects.toThrow(
      /SEGMENTFLOW_WEBHOOK_SECRET/,
    );
    await expect(
      verifyWebhook(signed.body, headers, { secret: "whsec_not base64!" }),
    ).rejects.toBeInstanceOf(SegmentflowError);
  });

  it("refuses a parsed body", async () => {
    await expect(
      verifyWebhook(
        JSON.parse(signed.body) as unknown as string,
        headersOf(signed.signature),
        { secret: signed.secret },
      ),
    ).rejects.toThrow(/raw request body/);
  });

  it("treats a timestamp that isn't a number as an invalid signature", async () => {
    const error = await rejection(
      verifyWebhook(signed.body, headersOf(signed.signature, "soon" as never), {
        secret: signed.secret,
      }),
    );
    expect((error as WebhookVerificationError).reason).toBe(
      "invalid_signature",
    );
  });

  it.each([
    ["a body that isn't JSON", "not json"],
    ["JSON that isn't an event", '{"hello":"world"}'],
    ["a JSON array", "[]"],
  ])("rejects %s with invalid_payload", async (_name, body) => {
    vi.useFakeTimers({ now: signed.timestamp * 1000 });
    const signature = await signWebhook({ ...signed, body });

    const error = await rejection(
      verifyWebhook(body, headersOf(signature), { secret: signed.secret }),
    );
    expect(error).toMatchObject({
      name: "WebhookVerificationError",
      reason: "invalid_payload",
    });
  });
});

/** Every type, at compile time: adding one to the spec breaks this map. */
const HANDLED: Record<WebhookEventType, true> = {
  "form.submitted": true,
  "email.sent": true,
  "email.failed": true,
  "email.skipped": true,
  "email.delivery_unknown": true,
  "profile.suppressed": true,
  "profile.suppression_released": true,
  "email.bounced": true,
  "email.complained": true,
  "broadcast.sent": true,
  "broadcast.failed": true,
  "profile.subscribed": true,
  "profile.unsubscribed": true,
  "email.delivery_delayed": true,
  "journey.enrollment.completed": true,
  "journey.enrollment.exited": true,
  "journey.enrollment.failed": true,
  "email.suppressed": true,
  "email.delivered": true,
  "email.received": true,
};

/** Narrowing on `type` reaches each event's own data. */
function describeEvent(event: WebhookEvent): string {
  switch (event.type) {
    case "form.submitted":
      return event.data.profile.email;
    case "email.bounced":
      return event.data.bounceType;
    case "email.received":
      return event.data.receivedEmailId;
    case "profile.subscribed":
      return event.data.scope;
    default:
      return event.type;
  }
}

describe("typed events", () => {
  it("has a sample for every event in the spec, and types for each", () => {
    const spec = JSON.parse(
      readFileSync(new URL("../../fern/openapi.json", import.meta.url), "utf8"),
    ) as {
      components: {
        schemas: Record<
          string,
          {
            oneOf?: { $ref: string }[];
            properties?: { type?: { enum?: string[] } };
          }
        >;
      };
    };
    const schemas = spec.components.schemas;
    const specTypes = (schemas.WebhookEvent?.oneOf ?? []).flatMap(
      ({ $ref }) =>
        schemas[$ref.split("/").at(-1)!]?.properties?.type?.enum ?? [],
    );

    expect(specTypes.length).toBeGreaterThan(0);
    const sorted = (values: string[]) => [...values].sort();
    expect(sorted(samples.map((sample) => sample.type))).toEqual(
      sorted(specTypes),
    );
    expect(sorted(Object.keys(HANDLED))).toEqual(sorted(specTypes));
  });

  it.each(samples)("verifies and parses $type", async (sample) => {
    vi.useFakeTimers({ now: signed.timestamp * 1000 });
    const body = JSON.stringify(sample);
    const signature = await signWebhook({ ...signed, id: sample.id, body });

    const event = await webhooks.verify(
      body,
      { ...headersOf(signature), "webhook-id": sample.id },
      { secret: signed.secret },
    );

    expect(event).toEqual(sample);
    expect(describeEvent(event)).toBeTruthy();
  });

  it("is a method on the client too", async () => {
    vi.useFakeTimers({ now: signed.timestamp * 1000 });
    const client = new SegmentflowClient({ apiKey: "test-key" });

    await expect(
      client.webhooks.verify(signed.body, headersOf(signed.signature), {
        secret: signed.secret,
      }),
    ).resolves.toMatchObject({ type: "form.submitted" });
  });
});

describe("answering email you receive", () => {
  async function verifyReceived(
    change: (mailbox: { conversationId?: string }) => void = () => {},
  ) {
    vi.useFakeTimers({ now: signed.timestamp * 1000 });
    const found = samples.find((candidate) => candidate.type === "email.received");
    if (!found) throw new Error("The samples lost email.received");
    const sample = structuredClone(found);
    for (const mailbox of sample.data.mailboxes ?? []) change(mailbox);
    const body = JSON.stringify(sample);
    const signature = await signWebhook({ ...signed, id: sample.id, body });
    const event = await verifyWebhook(
      body,
      { ...headersOf(signature), "webhook-id": sample.id },
      { secret: signed.secret },
    );
    if (event.type !== "email.received") throw new Error("Wrong event type");
    return event;
  }

  it("types the Conversation each Mailbox filed the email in", async () => {
    const event = await verifyReceived();
    const conversationId: string | null | undefined =
      event.data.mailboxes[0]?.conversationId;

    expect(conversationId).toBe("00000000-0000-4000-8000-000000000504");
  });

  it("verifies an event recorded before conversationId was added", async () => {
    const event = await verifyReceived((mailbox) => {
      delete mailbox.conversationId;
    });

    expect(event.data.mailboxes[0]?.tag).toBe("order-1042");
    expect(event.data.mailboxes[0]?.conversationId).toBeUndefined();
  });

  it("verifies email.received, reads the email and replies with inReplyTo", async () => {
    const event = await verifyReceived();
    expect(event.data.mailboxes[0]?.tag).toBe("order-1042");
    expect(event.data.mailboxes[0]?.mailbox?.name).toBe("reply");
    const receivedEmailId = event.data.receivedEmailId;

    const fetchMock = vi.fn<typeof fetch>();
    fetchMock
      .mockResolvedValueOnce(
        Response.json({
          id: receivedEmailId,
          arrivals: event.data.mailboxes,
          answeredMessageId: null,
          repliesTo: null,
          from: event.data.from,
          subject: event.data.subject,
          text: "Where is my order?",
        }),
      )
      .mockResolvedValueOnce(
        Response.json(
          { id: "018f7a35-1111-7111-8111-111111111111", status: "Queued" },
          { status: 202 },
        ),
      );
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    const email = await client.emails.receiving.get({ id: receivedEmailId });
    expect(email.arrivals[0]?.tag).toBe("order-1042");
    await client.emails.send({
      templateKey: "support-reply",
      to: { email: email.from },
      inReplyTo: email.id,
    });

    const [url, init] = fetchMock.mock.calls[1] ?? [];
    expect(String(url)).toBe("https://api.segmentflow.ai/api/v1/emails");
    expect(JSON.parse(String(init?.body))).toMatchObject({
      to: { email: event.data.from },
      inReplyTo: receivedEmailId,
    });
  });
});
