import {
  Body as ReactEmailBody,
  Button as ReactEmailButton,
  Html as ReactEmailHtml,
  Text as ReactEmailText,
} from "@react-email/components";
import {
  Body as JsxEmailBody,
  Button as JsxEmailButton,
  Html as JsxEmailHtml,
  Text as JsxEmailText,
} from "jsx-email";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SDK_VERSION, SegmentflowClient } from "../index";

interface ShippedProps {
  firstName: string;
  orderNumber: string;
  trackingUrl: string;
  giftNote?: string;
}

function JsxEmailShipped({
  firstName,
  orderNumber,
  trackingUrl,
  giftNote,
}: ShippedProps) {
  return (
    <JsxEmailHtml>
      <JsxEmailBody>
        <JsxEmailText>Hi {firstName}!</JsxEmailText>
        <JsxEmailText>Order {orderNumber} is on its way.</JsxEmailText>
        {giftNote ? <JsxEmailText>{giftNote}</JsxEmailText> : null}
        <JsxEmailButton href={trackingUrl} width={200} height={40}>
          Track it
        </JsxEmailButton>
      </JsxEmailBody>
    </JsxEmailHtml>
  );
}

function ReactEmailShipped({
  firstName,
  orderNumber,
  trackingUrl,
  giftNote,
}: ShippedProps) {
  return (
    <ReactEmailHtml>
      <ReactEmailBody>
        <ReactEmailText>Hi {firstName}!</ReactEmailText>
        <ReactEmailText>Order {orderNumber} is on its way.</ReactEmailText>
        {giftNote ? <ReactEmailText>{giftNote}</ReactEmailText> : null}
        <ReactEmailButton href={trackingUrl}>Track it</ReactEmailButton>
      </ReactEmailBody>
    </ReactEmailHtml>
  );
}

const UPLOADED = {
  result: "created",
  template: { id: "tmpl-1", key: "order-shipped" },
  version: { id: "ver-1", number: 1 },
  variables: [],
};

function harness() {
  const fetchMock = vi.fn<typeof fetch>(
    async () =>
      new Response(JSON.stringify(UPLOADED), {
        status: 201,
        headers: { "content-type": "application/json" },
      }),
  );
  const client = new SegmentflowClient({
    apiKey: "sf_test_key",
    fetch: fetchMock,
  });
  const request = (index = 0) => {
    const [url, init] = fetchMock.mock.calls[index] ?? [];
    const body: Record<string, unknown> =
      typeof init?.body === "string" ? JSON.parse(init.body) : {};
    return { url: String(url), method: init?.method, body };
  };
  return { client, fetchMock, request };
}

const COMPONENTS = {
  jsxEmail: { upload: "uploadJsxEmail", Shipped: JsxEmailShipped },
  reactEmail: { upload: "uploadReactEmail", Shipped: ReactEmailShipped },
} as const;

afterEach(() => {
  vi.doUnmock("jsx-email");
  vi.doUnmock("@react-email/render");
  vi.resetModules();
});

describe("templates.uploadJsxEmail and uploadReactEmail", () => {
  it.each([
    ["jsxEmail", "jsx-email", "3.2.1"],
    ["reactEmail", "react-email", "2.3.1"],
  ] as const)(
    "%s renders locally and uploads the placeholders, variables and source",
    async (component, renderer, rendererVersion) => {
      const { client, request } = harness();
      const { upload, Shipped } = COMPONENTS[component];

      const result = await client.templates[upload]({
        templateKey: "order-shipped",
        name: "Order shipped",
        purpose: "Transactional",
        subject: ({ data }) => `Order ${data("orderNumber")} is on its way`,
        language: "en-GB",
        file: "emails/order-shipped.tsx",
        render: ({ data }) => (
          <Shipped
            firstName={data("firstName", { fallback: "there", sample: "Ada" })}
            orderNumber={data("orderNumber", { sample: "1042" })}
            trackingUrl={data("trackingUrl", { sensitive: true })}
          />
        ),
      });

      expect(result).toMatchObject({ result: "created" });
      const { url, method, body } = request();
      expect(method).toBe("PUT");
      expect(url).toBe(
        "https://api.segmentflow.ai/api/v1/templates/key/order-shipped/upload",
      );
      expect(body).toMatchObject({
        name: "Order shipped",
        purpose: "Transactional",
        subject: "Order {{data.orderNumber}} is on its way",
        language: "en-GB",
        variables: {
          firstName: { fallback: "there", sample: "Ada" },
          orderNumber: { sample: "1042" },
          trackingUrl: { sensitive: true },
        },
        source: {
          renderer,
          rendererVersion,
          sdkName: "@segmentflow/node",
          sdkVersion: SDK_VERSION,
          fileName: "emails/order-shipped.tsx",
        },
      });
      expect(body.html).toMatch(/Hi (<!-- -->)?\{\{data\.firstName\}\}/);
      expect(body.html).toContain("{{data.orderNumber}}");
      expect(body.html).toContain('href="{{data.trackingUrl}}"');
      expect(body.html).toContain("<html");
      // Renderers upper-case headings in plain text, so each send builds it.
      expect(body).not.toHaveProperty("text");
    },
  );

  it.each(["jsxEmail", "reactEmail"] as const)(
    "%s fails, naming the prop, when the component upper-cases a placeholder",
    async (component) => {
      const { client, fetchMock } = harness();
      const { upload, Shipped } = COMPONENTS[component];

      await expect(
        client.templates[upload]({
          templateKey: "order-shipped",
          name: "Order shipped",
          purpose: "Transactional",
          subject: "Your order is on its way",
          render: ({ data }) => (
            <Shipped
              firstName={data("firstName").toUpperCase()}
              orderNumber={data("orderNumber")}
              trackingUrl={data("trackingUrl")}
            />
          ),
        }),
      ).rejects.toThrow(
        /changed the placeholder for data\("firstName"\): the email has "\{\{DATA\.FIRSTNAME\}\}"/,
      );
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it("names the prop a component cut short", async () => {
    const { client, fetchMock } = harness();

    await expect(
      client.templates.uploadJsxEmail({
        templateKey: "order-shipped",
        name: "Order shipped",
        purpose: "Transactional",
        subject: "Your order is on its way",
        render: ({ data }) => (
          <JsxEmailShipped
            firstName="Ada"
            orderNumber={data("orderNumber").slice(0, 10)}
            trackingUrl="https://example.com/track"
          />
        ),
      }),
    ).rejects.toThrow(/data\("orderNumber"\)/);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("warns about and drops a variable that didn't appear", async () => {
    const { client, request } = harness();
    const onWarning = vi.fn();

    await client.templates.uploadReactEmail({
      templateKey: "order-shipped",
      name: "Order shipped",
      purpose: "Transactional",
      subject: "Your order is on its way",
      onWarning,
      render: ({ data }) => {
        // A condition the placeholder can't satisfy hides the gift note.
        data("giftNote", { fallback: "Enjoy!" });
        return (
          <ReactEmailShipped
            firstName={data("firstName", { fallback: "there" })}
            orderNumber="1042"
            trackingUrl="https://example.com/track"
          />
        );
      },
    });

    expect(onWarning).toHaveBeenCalledTimes(1);
    expect(onWarning).toHaveBeenCalledWith(
      expect.stringContaining(`data("giftNote") doesn't appear`),
    );
    expect(request().body.variables).toEqual({
      firstName: { fallback: "there" },
    });
  });

  it("refuses a variable name that isn't a placeholder path", async () => {
    const { client, fetchMock } = harness();

    await expect(
      client.templates.uploadJsxEmail({
        templateKey: "order-shipped",
        name: "Order shipped",
        purpose: "Transactional",
        subject: "Hi",
        render: ({ data }) => (
          <JsxEmailShipped
            firstName={data("first name")}
            orderNumber="1"
            trackingUrl="https://example.com"
          />
        ),
      }),
    ).rejects.toThrow(/data\("first name"\)/);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["uploadJsxEmail", "jsx-email", "npm install jsx-email"],
    ["uploadReactEmail", "@react-email/render", "npm install @react-email/render"],
  ] as const)(
    "%s names the package to install when it is missing",
    async (upload, packageName, install) => {
      vi.resetModules();
      vi.doMock(packageName, () => {
        throw new Error(`Cannot find package '${packageName}'`);
      });
      const { SegmentflowClient: FreshClient } = await import("../index");
      const fetchMock = vi.fn<typeof fetch>();
      const client = new FreshClient({ apiKey: "sf_test_key", fetch: fetchMock });

      await expect(
        client.templates[upload]({
          templateKey: "order-shipped",
          name: "Order shipped",
          purpose: "Transactional",
          subject: "Hi",
          render: () => <p>Hi</p>,
        }),
      ).rejects.toThrow(install);
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );
});

describe("templates.upload", () => {
  it("uploads ready-made HTML with the SDK as its source", async () => {
    const { client, request } = harness();

    await client.templates.upload({
      templateKey: "receipt",
      name: "Receipt",
      purpose: "Transactional",
      subject: "Receipt {{data.orderNumber}}",
      html: "<p>Thanks for order {{data.orderNumber}}</p>",
      variables: { orderNumber: { sample: "1042" } },
    });

    expect(request().body).toEqual({
      name: "Receipt",
      purpose: "Transactional",
      subject: "Receipt {{data.orderNumber}}",
      html: "<p>Thanks for order {{data.orderNumber}}</p>",
      variables: { orderNumber: { sample: "1042" } },
      source: {
        renderer: "html",
        sdkName: "@segmentflow/node",
        sdkVersion: SDK_VERSION,
      },
    });
  });
});

describe("marketing purposes", () => {
  it.each([
    ["uploadJsxEmail", "Promotional"],
    ["uploadReactEmail", "Newsletter"],
  ] as const)(
    "%s uploads a %s Template with its sensitive variables",
    async (upload, purpose) => {
      const { client, request } = harness();
      const Shipped =
        upload === "uploadJsxEmail" ? JsxEmailShipped : ReactEmailShipped;

      await client.templates[upload]({
        templateKey: "spring-sale",
        name: "Spring sale",
        purpose,
        subject: "Spring sale",
        render: ({ data }) => (
          <Shipped
            firstName={data("firstName", { fallback: "there" })}
            orderNumber={data("code", { sample: "SPRING10" })}
            trackingUrl={data("offerUrl", { sensitive: true })}
          />
        ),
      });

      expect(request().body).toMatchObject({
        purpose,
        variables: {
          firstName: { fallback: "there" },
          code: { sample: "SPRING10" },
          offerUrl: { sensitive: true },
        },
      });
    },
  );

  it("uploads ready-made HTML as a Newsletter Template", async () => {
    const { client, request } = harness();

    await client.templates.upload({
      templateKey: "weekly",
      name: "Weekly",
      purpose: "Newsletter",
      subject: "This week",
      html: '<a href="{{data.resetUrl}}">Read</a>',
      variables: { resetUrl: { sensitive: true } },
    });

    expect(request().body).toMatchObject({
      purpose: "Newsletter",
      variables: { resetUrl: { sensitive: true } },
    });
  });
});

describe("emails.sendReactEmail", () => {
  it("renders HTML and text with @react-email/render and sends react-email content", async () => {
    const { client, request } = harness();

    await client.emails.sendReactEmail(
      {
        react: (
          <ReactEmailShipped
            firstName="Ada"
            orderNumber="1042"
            trackingUrl="https://example.com/track/1042"
          />
        ),
        purpose: "transactional",
        subject: "Your order 1042",
        from: "Acme <orders@acme.example>",
        to: { email: "ada@example.com" },
      },
      { idempotencyKey: "order-1042-shipped" },
    );

    const { url, body } = request();
    expect(url).toBe("https://api.segmentflow.ai/api/v1/emails");
    expect(body).toMatchObject({
      purpose: "transactional",
      subject: "Your order 1042",
      content: { type: "rendered", renderer: "react-email" },
    });
    expect(body).not.toHaveProperty("react");
    const content = body.content as { html: string; text: string };
    expect(content.html).toContain("Order <!-- -->1042");
    expect(content.html).toContain("https://example.com/track/1042");
    expect(content.text).toContain("Order 1042 is on its way.");
    expect(content.text).not.toContain("<");
  });
});
