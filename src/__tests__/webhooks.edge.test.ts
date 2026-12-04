// @vitest-environment edge-runtime
//
// The same checks inside Vercel's edge runtime (no Node.js built-ins), where
// Next.js middleware, Vercel Edge Functions and similar runtimes run.

import { afterEach, describe, expect, it, vi } from "vitest";

import { verifyWebhook, WebhookVerificationError } from "../webhooks";
import { verificationVectors } from "./webhook-fixtures";

afterEach(() => {
  vi.useRealTimers();
});

describe("webhooks.verify on an edge runtime", () => {
  it("runs without Node.js globals", () => {
    expect(typeof (globalThis as { EdgeRuntime?: unknown }).EdgeRuntime).toBe(
      "string",
    );
  });

  it.each(verificationVectors)("$name", async (vector) => {
    vi.useFakeTimers({ now: vector.nowSeconds * 1000 });
    const request = new Request("https://example.com/webhooks", {
      method: "POST",
      headers: vector.headers,
      body: vector.body,
    });
    const verifying = verifyWebhook(
      new Uint8Array(await request.arrayBuffer()),
      request.headers,
      { secret: vector.secrets },
    );

    if (vector.expected.ok) {
      expect(await verifying).toEqual(JSON.parse(vector.body));
    } else {
      await expect(verifying).rejects.toBeInstanceOf(WebhookVerificationError);
      await expect(verifying).rejects.toMatchObject({
        reason: vector.expected.reason,
      });
    }
  });
});
