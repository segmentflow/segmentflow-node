import samples from "./fixtures/webhook-event-samples.json";
import vectors from "./fixtures/webhook-signature-vectors.json";

/**
 * The webhook fixtures, copied from the segmentflow-ai monorepo by
 * `pnpm update-spec`: the API signer's own test vectors, and one sample of
 * every Webhook Event type (the data a dashboard test event carries).
 */
export { samples, vectors };

export type VerificationVector = Omit<
  (typeof vectors.verification)[number],
  "headers" | "expected"
> & {
  headers: Record<string, string>;
  expected: { ok: boolean; reason?: string };
};

export const verificationVectors =
  vectors.verification as readonly VerificationVector[];

/** Signs like the API does, so a test can sign any body. */
export async function signWebhook(input: {
  secret: string;
  id: string;
  timestamp: number;
  body: string;
}): Promise<string> {
  const encoded = input.secret.replace(/^whsec_/, "");
  const key = await crypto.subtle.importKey(
    "raw",
    Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0)),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`${input.id}.${input.timestamp}.${input.body}`),
  );
  return `v1,${btoa(String.fromCharCode(...new Uint8Array(mac)))}`;
}
