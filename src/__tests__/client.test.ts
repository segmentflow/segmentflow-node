import { readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  Segmentflow,
  SegmentflowClient,
  SegmentflowError,
  SDK_VERSION,
} from "../index";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const queuedSend = {
  id: "018f7a35-1111-7111-8111-111111111111",
  status: "Queued",
};

function jsonResponse(
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

function createFetchMock(...responses: Response[]) {
  const fetchMock = vi.fn<typeof fetch>();
  for (const response of responses) {
    fetchMock.mockResolvedValueOnce(response);
  }
  return fetchMock;
}

function requestAt(
  fetchMock: ReturnType<typeof createFetchMock>,
  index: number,
) {
  const call = fetchMock.mock.calls[index];
  if (!call) {
    throw new Error(`No request number ${index + 1} was made`);
  }
  const [input, init] = call;
  return {
    url: String(input),
    method: init?.method,
    headers: new Headers(init?.headers),
    body: typeof init?.body === "string" ? JSON.parse(init.body) : undefined,
  };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("emails.send", () => {
  it("posts the send to the production API with the API key and an idempotency key", async () => {
    const fetchMock = createFetchMock(jsonResponse(202, queuedSend));
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    const sent = await client.emails.send({
      templateKey: "order-receipt",
      to: { email: "ada@example.com" },
      data: { orderNumber: "1042" },
    });

    expect(sent).toEqual(queuedSend);
    const request = requestAt(fetchMock, 0);
    expect(request.url).toBe("https://api.segmentflow.ai/api/v1/emails");
    expect(request.method).toBe("POST");
    expect(request.headers.get("x-api-key")).toBe("sf_test_key");
    expect(request.headers.get("x-segmentflow-sdk")).toBe(
      `node/${SDK_VERSION}`,
    );
    expect(request.headers.get("idempotency-key")).toMatch(UUID_PATTERN);
    expect(request.body).toEqual({
      templateKey: "order-receipt",
      to: { email: "ada@example.com" },
      data: { orderNumber: "1042" },
    });
  });

  it("uses the idempotency key the caller passes", async () => {
    const fetchMock = createFetchMock(jsonResponse(202, queuedSend));
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    await client.emails.send(
      { templateKey: "order-receipt", to: { email: "ada@example.com" } },
      { idempotencyKey: "order-1042-receipt" },
    );

    expect(requestAt(fetchMock, 0).headers.get("idempotency-key")).toBe(
      "order-1042-receipt",
    );
  });

  it("gives each send its own idempotency key", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(202, queuedSend),
      jsonResponse(202, queuedSend),
    );
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    await client.emails.send({
      templateKey: "a",
      to: { email: "ada@example.com" },
    });
    await client.emails.send({
      templateKey: "a",
      to: { email: "ada@example.com" },
    });

    expect(requestAt(fetchMock, 0).headers.get("idempotency-key")).not.toBe(
      requestAt(fetchMock, 1).headers.get("idempotency-key"),
    );
  });

  it("retries a failed request with the same idempotency key, so the email is sent once", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(503, { error: "unavailable" }, { "retry-after": "0" }),
      jsonResponse(202, queuedSend),
    );
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    const sent = await client.emails.send({
      templateKey: "order-receipt",
      to: { email: "ada@example.com" },
    });

    expect(sent).toEqual(queuedSend);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const firstKey = requestAt(fetchMock, 0).headers.get("idempotency-key");
    expect(firstKey).toMatch(UUID_PATTERN);
    expect(requestAt(fetchMock, 1).headers.get("idempotency-key")).toBe(
      firstKey,
    );
  });

  it("throws a typed error for a rate-limited send once retries run out", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(429, { error: { code: "RATE_LIMITED" } }),
    );
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
      maxRetries: 0,
    });

    await expect(
      client.emails.send({
        templateKey: "a",
        to: { email: "ada@example.com" },
      }),
    ).rejects.toBeInstanceOf(Segmentflow.TooManyRequestsError);
  });
});

describe("forms.submit", () => {
  const WEBSITE_FORM_ID = "018f7a35-2222-7222-8222-222222222222";
  const accepted = { status: "accepted", message: "Check your inbox." };

  it("posts the sign-up to the Form with the API key and an idempotency key", async () => {
    const fetchMock = createFetchMock(jsonResponse(202, accepted));
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    const result = await client.forms.submit({
      websiteFormId: WEBSITE_FORM_ID,
      email: "ada@example.com",
      fields: { company: "Acme Motors" },
      consentGiven: true,
      pageUrl: "https://www.example.com/guide",
    });

    expect(result).toEqual(accepted);
    const request = requestAt(fetchMock, 0);
    expect(request.method).toBe("POST");
    expect(request.url).toBe(
      `https://api.segmentflow.ai/api/v1/forms/${WEBSITE_FORM_ID}/submissions`,
    );
    expect(request.headers.get("x-api-key")).toBe("sf_test_key");
    expect(request.headers.get("idempotency-key")).toMatch(UUID_PATTERN);
    expect(request.body).toEqual({
      email: "ada@example.com",
      fields: { company: "Acme Motors" },
      consentGiven: true,
      pageUrl: "https://www.example.com/guide",
    });
  });

  it("uses the idempotency key the caller passes", async () => {
    const fetchMock = createFetchMock(jsonResponse(202, accepted));
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    await client.forms.submit(
      { websiteFormId: WEBSITE_FORM_ID, email: "ada@example.com" },
      { idempotencyKey: "signup-42" },
    );

    expect(requestAt(fetchMock, 0).headers.get("idempotency-key")).toBe(
      "signup-42",
    );
  });

  it("retries a failed sign-up with the same idempotency key, so the visitor signs up once", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(503, { error: "unavailable" }, { "retry-after": "0" }),
      jsonResponse(202, accepted),
    );
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    await client.forms.submit({
      websiteFormId: WEBSITE_FORM_ID,
      email: "ada@example.com",
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(requestAt(fetchMock, 1).headers.get("idempotency-key")).toBe(
      requestAt(fetchMock, 0).headers.get("idempotency-key"),
    );
  });

  it("throws a typed error for a Form it can't find", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(404, {
        errorCode: "NOT_FOUND",
        message: "Form not found or not published.",
      }),
    );
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    await expect(
      client.forms.submit({
        websiteFormId: WEBSITE_FORM_ID,
        email: "ada@example.com",
      }),
    ).rejects.toBeInstanceOf(Segmentflow.NotFoundError);
  });
});

describe("emails.get and templates.getByKey", () => {
  it("reads an EmailSend by id", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(200, { ...queuedSend, status: "Sent" }),
    );
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    const send = await client.emails.get({ id: queuedSend.id });

    expect(send.status).toBe("Sent");
    expect(requestAt(fetchMock, 0).url).toBe(
      `https://api.segmentflow.ai/api/v1/emails/${queuedSend.id}`,
    );
  });

  it("reads a Template by its key", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(200, { id: "t1", templateKey: "order-receipt" }),
    );
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    await client.templates.getByKey({ templateKey: "order-receipt" });

    expect(requestAt(fetchMock, 0).url).toBe(
      "https://api.segmentflow.ai/api/v1/templates/key/order-receipt",
    );
  });
});

describe("SegmentflowClient options", () => {
  it("reads the API key from SEGMENTFLOW_API_KEY", async () => {
    vi.stubEnv("SEGMENTFLOW_API_KEY", "sf_env_key");
    const fetchMock = createFetchMock(jsonResponse(202, queuedSend));
    const client = new SegmentflowClient({ fetch: fetchMock });

    await client.emails.send({
      templateKey: "a",
      to: { email: "ada@example.com" },
    });

    expect(requestAt(fetchMock, 0).headers.get("x-api-key")).toBe("sf_env_key");
  });

  it("refuses to start without an API key", () => {
    vi.stubEnv("SEGMENTFLOW_API_KEY", "");

    expect(() => new SegmentflowClient()).toThrow(SegmentflowError);
    expect(() => new SegmentflowClient()).toThrow(/SEGMENTFLOW_API_KEY/);
  });

  it("refuses to run in a browser unless told to", () => {
    vi.stubGlobal("window", { document: {} });

    expect(() => new SegmentflowClient({ apiKey: "sf_test_key" })).toThrow(
      /server only/,
    );
    expect(
      () =>
        new SegmentflowClient({
          apiKey: "sf_test_key",
          dangerouslyAllowBrowser: true,
        }),
    ).not.toThrow();
  });
});

describe("SDK_VERSION", () => {
  it("matches the package version, so requests name the release that sent them", () => {
    const packageJson: unknown = JSON.parse(
      readFileSync(new URL("../../package.json", import.meta.url), "utf8"),
    );

    expect(packageJson).toMatchObject({ version: SDK_VERSION });
  });
});
