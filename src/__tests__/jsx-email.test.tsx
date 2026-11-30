import { Body, Html, Text } from "jsx-email";
import { describe, expect, it, vi } from "vitest";

import { renderJsxEmail, SegmentflowClient } from "../index";

function ReceiptEmail({
  firstName,
  orderNumber,
}: {
  firstName: string;
  orderNumber: string;
}) {
  return (
    <Html>
      <Body>
        <Text>Thanks, {firstName}!</Text>
        <Text>Order {orderNumber} is on its way.</Text>
      </Body>
    </Html>
  );
}

describe("renderJsxEmail", () => {
  it("renders the component's props into HTML and plain text", async () => {
    const content = await renderJsxEmail(
      <ReceiptEmail firstName="Ada" orderNumber="1042" />,
    );

    expect(content.type).toBe("rendered");
    expect(content.renderer).toBe("jsx-email");
    expect(content.html).toContain("Thanks, Ada!");
    expect(content.html).toContain("<html");
    expect(content.text).toContain("Order 1042 is on its way.");
    expect(content.text).not.toContain("<");
  });
});

describe("emails.sendJsxEmail", () => {
  it("sends the rendered component with the envelope fields", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(
      new Response(JSON.stringify({ id: "send-1", status: "Queued" }), {
        status: 202,
        headers: { "content-type": "application/json" },
      }),
    );
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    await client.emails.sendJsxEmail(
      {
        jsxEmail: <ReceiptEmail firstName="Ada" orderNumber="1042" />,
        purpose: "transactional",
        subject: "Your order 1042",
        from: "Acme <orders@acme.example>",
        to: { email: "ada@example.com" },
      },
      { idempotencyKey: "order-1042-receipt" },
    );

    const init = fetchMock.mock.calls[0]?.[1];
    const body: unknown =
      typeof init?.body === "string" ? JSON.parse(init.body) : undefined;
    expect(body).toMatchObject({
      purpose: "transactional",
      subject: "Your order 1042",
      from: "Acme <orders@acme.example>",
      to: { email: "ada@example.com" },
      content: { type: "rendered", renderer: "jsx-email" },
    });
    expect(body).not.toHaveProperty("jsxEmail");
    expect(JSON.stringify(body)).toContain("Thanks, Ada!");
    expect(new Headers(init?.headers).get("idempotency-key")).toBe(
      "order-1042-receipt",
    );
  });
});
