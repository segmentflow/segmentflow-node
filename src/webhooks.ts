import type * as Segmentflow from "./generated/api/index";
import { SegmentflowError } from "./generated/errors/index";

/**
 * Webhook verification. Segmentflow signs every webhook request with the
 * Standard Webhooks scheme (https://www.standardwebhooks.com): the
 * `webhook-signature` header holds `v1,` plus the base64 HMAC-SHA256 of
 * `${webhook-id}.${webhook-timestamp}.${body}`, keyed with the endpoint's
 * signing secret. During a secret rotation it holds one signature per secret,
 * separated by spaces.
 *
 * Built on Web Crypto only, so it runs on Node.js 20+ and on edge runtimes
 * (Vercel Edge, Cloudflare Workers, Deno, Bun).
 */

/** Any event Segmentflow sends to a Webhook Endpoint, discriminated on `type`. */
export type WebhookEvent = Segmentflow.WebhookEvent;
/** A Webhook Event type, such as `form.submitted`. */
export type WebhookEventType = WebhookEvent["type"];
/** The event of one type: `WebhookEventOf<"email.bounced">`. */
export type WebhookEventOf<TType extends WebhookEventType> = Extract<
  WebhookEvent,
  { type: TType }
>;

/** The raw request body, exactly as received: never a parsed object. */
export type WebhookBody = string | Uint8Array | ArrayBuffer;

/**
 * The request headers: a Fetch `Headers` object (Next.js, Hono, edge
 * runtimes) or a plain object (Express, Fastify and Node's `req.headers`).
 * Names are matched case-insensitively.
 */
export type WebhookHeaders =
  | { get(name: string): string | null | undefined }
  | Readonly<Record<string, string | readonly string[] | undefined>>;

export interface VerifyWebhookOptions {
  /**
   * The endpoint's signing secret (`whsec_…`), or several during a secret
   * rotation. Defaults to the `SEGMENTFLOW_WEBHOOK_SECRET` environment
   * variable.
   */
  secret?: string | readonly string[];
}

export type WebhookVerificationErrorReason =
  | "missing_header"
  | "invalid_signature"
  | "timestamp_too_old"
  | "timestamp_in_future"
  | "invalid_payload";

/**
 * The request didn't come from Segmentflow, was changed on the way, is too
 * old or too new to trust, or isn't a Webhook Event. Answer `400` and log
 * `reason`.
 */
export class WebhookVerificationError extends Error {
  public override readonly name = "WebhookVerificationError";
  public readonly reason: WebhookVerificationErrorReason;

  public constructor(reason: WebhookVerificationErrorReason, message: string) {
    super(message);
    this.reason = reason;
  }
}

export const WEBHOOK_SECRET_ENV = "SEGMENTFLOW_WEBHOOK_SECRET";
/** Requests more than 5 minutes from this server's clock are refused. */
export const WEBHOOK_TIMESTAMP_TOLERANCE_SECONDS = 5 * 60;

const SECRET_PREFIX = "whsec_";
const SIGNATURE_PREFIX = "v1,";
const HEADER_NAMES = ["webhook-id", "webhook-timestamp", "webhook-signature"];

const encoder = new TextEncoder();

/**
 * Checks that a webhook request came from Segmentflow and returns its event.
 *
 * ```ts
 * import { verifyWebhook } from "@segmentflow/node";
 *
 * // Next.js route handler: verify the raw body before parsing it.
 * export async function POST(request: Request) {
 *   const event = await verifyWebhook(await request.text(), request.headers);
 *   if (event.type === "form.submitted") {
 *     console.log(event.data.profile.email);
 *   }
 *   return new Response(null, { status: 204 });
 * }
 * ```
 *
 * Throws a {@link WebhookVerificationError} when the signature doesn't match
 * any secret, the timestamp is more than 5 minutes off, a header is missing or
 * the body isn't a Webhook Event.
 */
export async function verifyWebhook(
  body: WebhookBody,
  headers: WebhookHeaders,
  options: VerifyWebhookOptions = {},
): Promise<WebhookEvent> {
  const bodyBytes = toBytes(body);
  const keys = await Promise.all(resolveSecrets(options.secret).map(importKey));

  const [id, timestamp, signatureHeader] = HEADER_NAMES.map((name) =>
    readHeader(headers, name),
  );
  if (!id || !timestamp || !signatureHeader) {
    const missing = HEADER_NAMES.filter((name) => !readHeader(headers, name));
    throw new WebhookVerificationError(
      "missing_header",
      `The request has no ${missing.join(", ")} header. Is it a Segmentflow webhook?`,
    );
  }

  if (!/^\d+$/.test(timestamp)) {
    throw new WebhookVerificationError(
      "invalid_signature",
      "The webhook-timestamp header is not a Unix time in seconds.",
    );
  }
  const sentAt = Number(timestamp);
  const now = Math.floor(Date.now() / 1000);
  if (now - sentAt > WEBHOOK_TIMESTAMP_TOLERANCE_SECONDS) {
    throw new WebhookVerificationError(
      "timestamp_too_old",
      "The webhook was signed more than 5 minutes ago. Check this server's clock, or a replayed request.",
    );
  }
  if (sentAt - now > WEBHOOK_TIMESTAMP_TOLERANCE_SECONDS) {
    throw new WebhookVerificationError(
      "timestamp_in_future",
      "The webhook is signed more than 5 minutes in the future. Check this server's clock.",
    );
  }

  const signedContent = concatBytes(
    encoder.encode(`${id}.${sentAt}.`),
    bodyBytes,
  );
  const signatures = signatureHeader
    .split(" ")
    .filter((part) => part.startsWith(SIGNATURE_PREFIX))
    .map((part) => decodeBase64(part.slice(SIGNATURE_PREFIX.length)))
    .filter((signature) => signature !== undefined);

  let verified = false;
  for (const key of keys) {
    for (const signature of signatures) {
      // HMAC verify compares in constant time.
      if (await crypto.subtle.verify("HMAC", key, signature, signedContent)) {
        verified = true;
      }
    }
  }
  if (!verified) {
    throw new WebhookVerificationError(
      "invalid_signature",
      "No signature matches the signing secret. Check the secret, and verify the raw body exactly as received, before any parsing.",
    );
  }

  return parseEvent(body, bodyBytes);
}

/**
 * The standalone helpers, for servers that only receive webhooks and have no
 * API key: `await webhooks.verify(body, headers)`.
 */
export const webhooks = { verify: verifyWebhook } as const;

function resolveSecrets(secret: VerifyWebhookOptions["secret"]): string[] {
  const env = globalThis.process?.env?.[WEBHOOK_SECRET_ENV] || undefined;
  const secrets = (
    typeof secret === "string" ? [secret] : (secret ?? [])
  ).filter((value) => value.length > 0);
  if (secrets.length === 0 && env) secrets.push(env);
  if (secrets.length === 0) {
    throw new SegmentflowError({
      message: `Missing webhook signing secret. Pass { secret } or set ${WEBHOOK_SECRET_ENV}.`,
    });
  }
  return secrets;
}

async function importKey(secret: string): Promise<CryptoKey> {
  const encoded = secret.startsWith(SECRET_PREFIX)
    ? secret.slice(SECRET_PREFIX.length)
    : secret;
  const key = decodeBase64(encoded);
  if (!key || key.length === 0) {
    throw new SegmentflowError({
      message:
        "The webhook signing secret is not valid. Copy it again from the endpoint's page: it starts with whsec_.",
    });
  }
  return crypto.subtle.importKey(
    "raw",
    key,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
}

function readHeader(headers: WebhookHeaders, name: string): string | undefined {
  if (typeof headers.get === "function") {
    return (
      (headers.get as (name: string) => string | null | undefined)(name) ??
      undefined
    );
  }
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() !== name || value === undefined) continue;
    const joined = typeof value === "string" ? value : value.join(" ");
    return joined || undefined;
  }
  return undefined;
}

function toBytes(body: WebhookBody): Uint8Array<ArrayBuffer> {
  if (typeof body === "string") return encoder.encode(body);
  if (body instanceof ArrayBuffer) return new Uint8Array(body);
  if (body instanceof Uint8Array) return Uint8Array.from(body);
  throw new TypeError(
    "verifyWebhook needs the raw request body as a string, Buffer, Uint8Array or ArrayBuffer, not a parsed object.",
  );
}

function concatBytes(
  first: Uint8Array,
  second: Uint8Array,
): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(first.length + second.length);
  bytes.set(first);
  bytes.set(second, first.length);
  return bytes;
}

function decodeBase64(value: string): Uint8Array<ArrayBuffer> | undefined {
  try {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }
    return bytes;
  } catch {
    return undefined;
  }
}

function parseEvent(body: WebhookBody, bodyBytes: Uint8Array): WebhookEvent {
  let event: unknown;
  try {
    const text =
      typeof body === "string"
        ? body
        : new TextDecoder("utf-8", { fatal: true }).decode(bodyBytes);
    event = JSON.parse(text);
  } catch {
    throw new WebhookVerificationError(
      "invalid_payload",
      "The signed body is not JSON.",
    );
  }
  if (!isWebhookEvent(event)) {
    throw new WebhookVerificationError(
      "invalid_payload",
      "The signed body is not a Segmentflow Webhook Event.",
    );
  }
  return event;
}

/**
 * Checks the envelope every event shares. An event type newer than this SDK
 * passes too, so a new subscription never breaks verification: switch on
 * `type` and ignore types you don't handle.
 */
function isWebhookEvent(value: unknown): value is WebhookEvent {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const event = value as Record<string, unknown>;
  return (
    typeof event.id === "string" &&
    typeof event.type === "string" &&
    typeof event.version === "number" &&
    typeof event.occurredAt === "string" &&
    typeof event.organizationId === "string" &&
    typeof event.test === "boolean" &&
    typeof event.data === "object" &&
    event.data !== null
  );
}
