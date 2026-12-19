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

describe("emails.send with an Uploaded Template", () => {
  it("returns the Uploaded Template version the send used", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(202, {
        ...queuedSend,
        source: {
          type: "template",
          templateId: "018f7a35-2222-7222-8222-222222222222",
          uploadedVersion: {
            id: "018f7a35-3333-7333-8333-333333333333",
            version: 3,
            renderer: "react-email",
          },
        },
      }),
    );
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    const sent = await client.emails.send({
      templateKey: "order-shipped",
      from: "Acme <orders@acme.example>",
      to: { email: "ada@example.com" },
      data: { firstName: "Ada", orderNumber: 1042 },
    });

    expect(requestAt(fetchMock, 0).body).toMatchObject({
      templateKey: "order-shipped",
      data: { firstName: "Ada", orderNumber: 1042 },
    });
    expect(sent.source).toMatchObject({
      type: "template",
      uploadedVersion: { version: 3, renderer: "react-email" },
    });
  });

  it("throws UnprocessableEntityError when data can't fill the Template", async () => {
    const problem = {
      code: "missing_value",
      path: "data.orderNumber",
      variable: "orderNumber",
      message:
        '"orderNumber" is required: send data.orderNumber, or give it a fallback when uploading.',
    };
    const fetchMock = createFetchMock(
      jsonResponse(422, {
        error: {
          code: "UPLOADED_TEMPLATE_DATA_INVALID",
          message: "data can't fill the Uploaded Template.",
          details: { problems: [problem] },
        },
      }),
    );
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    const error = await client.emails
      .send({
        templateKey: "order-shipped",
        from: "Acme <orders@acme.example>",
        to: { email: "ada@example.com" },
      })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(Segmentflow.UnprocessableEntityError);
    expect((error as Segmentflow.UnprocessableEntityError).body).toMatchObject({
      error: {
        code: Segmentflow.SegmentflowErrorCode.UploadedTemplateDataInvalid,
        details: { problems: [problem] },
      },
    });
    // A refused send is not retried.
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("forms.submit", () => {
  const FORM_ID = "018f7a35-2222-7222-8222-222222222222";
  const accepted = { status: "accepted", message: "Check your inbox." };

  it("posts the sign-up to the Form with the API key and an idempotency key", async () => {
    const fetchMock = createFetchMock(jsonResponse(202, accepted));
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    const result = await client.forms.submit({
      formId: FORM_ID,
      email: "ada@example.com",
      fields: { company: "Acme Motors" },
      consentGiven: true,
      pageUrl: "https://www.example.com/guide",
    });

    expect(result).toEqual(accepted);
    const request = requestAt(fetchMock, 0);
    expect(request.method).toBe("POST");
    expect(request.url).toBe(
      `https://api.segmentflow.ai/api/v1/forms/${FORM_ID}/submissions`,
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
      { formId: FORM_ID, email: "ada@example.com" },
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
      formId: FORM_ID,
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
        formId: FORM_ID,
        email: "ada@example.com",
      }),
    ).rejects.toBeInstanceOf(Segmentflow.NotFoundError);
  });
});

describe("profiles.upsert and profiles.batchUpsert", () => {
  const PROFILE_ID = "018f7a35-3333-7333-8333-333333333333";
  const upserted = {
    profileId: PROFILE_ID,
    created: true,
    subscriptionStatus: "subscribed",
    segment: { id: "seg-1", key: "trial-users", created: true, added: true },
  };

  it("pushes one of your app's users with the API key", async () => {
    const fetchMock = createFetchMock(jsonResponse(200, upserted));
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    const result = await client.profiles.upsert({
      email: "ada@example.com",
      firstName: "Ada",
      lastName: "Lovelace",
      externalCustomerId: "user_42",
      segment: "trial-users",
    });

    expect(result).toEqual(upserted);
    const request = requestAt(fetchMock, 0);
    expect(request.method).toBe("POST");
    expect(request.url).toBe("https://api.segmentflow.ai/api/v1/profiles/upsert");
    expect(request.headers.get("x-api-key")).toBe("sf_test_key");
    expect(request.body).toEqual({
      email: "ada@example.com",
      firstName: "Ada",
      lastName: "Lovelace",
      externalCustomerId: "user_42",
      segment: "trial-users",
    });
  });

  it("sends subscribed and startJourneys when the caller sets them", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(200, {
        ...upserted,
        subscriptionStatus: "not_subscribed",
        segment: null,
      }),
    );
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    await client.profiles.upsert({
      email: "ada@example.com",
      subscribed: false,
      startJourneys: false,
    });

    expect(requestAt(fetchMock, 0).body).toEqual({
      email: "ada@example.com",
      subscribed: false,
      startJourneys: false,
    });
  });

  it("pushes a batch and returns one result per person", async () => {
    const batch = {
      results: [
        { index: 0, status: "upserted", ...upserted },
        {
          index: 1,
          status: "rejected",
          code: "profile_erased",
          message: "This email address was erased from Segmentflow.",
        },
      ],
      summary: { upserted: 1, rejected: 1 },
    };
    const fetchMock = createFetchMock(jsonResponse(200, batch));
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    const result = await client.profiles.batchUpsert({
      profiles: [
        { email: "ada@example.com", firstName: "Ada", startJourneys: false },
        { email: "erased@example.com", startJourneys: false },
      ],
    });

    expect(result).toEqual(batch);
    const request = requestAt(fetchMock, 0);
    expect(request.url).toBe(
      "https://api.segmentflow.ai/api/v1/profiles/upsert/batch",
    );
    expect(request.body).toEqual({
      profiles: [
        { email: "ada@example.com", firstName: "Ada", startJourneys: false },
        { email: "erased@example.com", startJourneys: false },
      ],
    });
  });

  it("throws a typed error for a rule-based Segment", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(400, {
        errorCode: "BAD_REQUEST",
        message: 'Segment "big-spenders" is a rule-based Segment.',
      }),
    );
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    await expect(
      client.profiles.upsert({
        email: "ada@example.com",
        segment: "big-spenders",
      }),
    ).rejects.toBeInstanceOf(Segmentflow.BadRequestError);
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

const receivedEmailId = "018f7a35-2222-7222-8222-222222222222";
const attachmentId = "018f7a35-3333-7333-8333-333333333333";

const mailbox = {
  id: "018f7a35-4444-7444-8444-444444444444",
  name: "support",
  displayName: "Support",
};
const receivedSummary = {
  arrivals: [{ mailbox, address: "support@acme.example", tag: null }],
  id: receivedEmailId,
  from: "ada@example.com",
  fromName: "Ada Lovelace",
  to: ["support@acme.example"],
  cc: [],
  receivedFor: ["support@acme.example"],
  subject: "Where is my order?",
  snippet: "Hi, order 1042 hasn't arrived yet.",
  attachmentCount: 1,
  receivedAt: "2026-12-06T10:00:00.000Z",
  spam: false,
  autoReply: false,
  profileId: null,
};

const attachment = {
  id: attachmentId,
  filename: "receipt.pdf",
  contentType: "application/pdf",
  contentDisposition: "attachment",
  contentId: null,
  size: 2048,
  downloadUrl: "https://files.example/receipt.pdf?signature=abc",
  expiresAt: "2026-12-06T10:15:00.000Z",
};

describe("emails.receiving", () => {
  it("lists received emails with filters and a cursor", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(200, { data: [receivedSummary], nextCursor: "next-page" }),
    );
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    const page = await client.emails.receiving.list({
      mailboxId: mailbox.id,
      to: "support@acme.example",
      limit: 10,
      cursor: "this-page",
    });

    expect(page.data[0]?.subject).toBe("Where is my order?");
    expect(page.nextCursor).toBe("next-page");
    const url = new URL(requestAt(fetchMock, 0).url);
    expect(url.pathname).toBe("/api/v1/emails/receiving");
    expect(url.searchParams.get("mailboxId")).toBe(mailbox.id);
    expect(page.data[0]?.arrivals[0]?.mailbox?.name).toBe("support");
    expect(url.searchParams.get("to")).toBe("support@acme.example");
    expect(url.searchParams.get("limit")).toBe("10");
    expect(url.searchParams.get("cursor")).toBe("this-page");
    expect(requestAt(fetchMock, 0).headers.get("x-api-key")).toBe(
      "sf_test_key",
    );
  });

  it("reads one received email with its body and a link to the original", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(200, {
        ...receivedSummary,
        replyTo: [],
        sentAt: "2026-12-06T09:59:58.000Z",
        internetMessageId: "<abc@example.com>",
        text: "Hi, order 1042 hasn't arrived yet.",
        html: null,
        headers: [{ name: "Subject", value: "Where is my order?" }],
        authentication: { spf: "pass", dkim: "pass", dmarc: "pass" },
        spamVerdict: "pass",
        virusVerdict: "pass",
        answeredMessageId: queuedSend.id,
        repliesTo: {
          messageId: queuedSend.id,
          source: {
            type: "journey",
            id: "018f7a35-5555-7555-8555-555555555555",
            newsletterId: null,
            name: "Order follow-up",
          },
        },
        attachments: [
          {
            id: attachmentId,
            filename: "receipt.pdf",
            contentType: "application/pdf",
            contentDisposition: "attachment",
            contentId: null,
            size: 2048,
          },
        ],
        raw: {
          downloadUrl: "https://files.example/original.eml?signature=abc",
          expiresAt: "2026-12-06T10:15:00.000Z",
        },
        replies: [],
      }),
    );
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    const email = await client.emails.receiving.get({
      id: receivedEmailId,
      htmlFormat: "cid",
    });

    expect(email.text).toBe("Hi, order 1042 hasn't arrived yet.");
    expect(email.answeredMessageId).toBe(queuedSend.id);
    expect(email.repliesTo?.messageId).toBe(email.answeredMessageId);
    expect(email.repliesTo?.source?.type).toBe("journey");
    expect(email.authentication.dmarc).toBe("pass");
    expect(email.raw.downloadUrl).toContain("original.eml");
    const url = new URL(requestAt(fetchMock, 0).url);
    expect(url.pathname).toBe(`/api/v1/emails/receiving/${receivedEmailId}`);
    expect(url.searchParams.get("htmlFormat")).toBe("cid");
  });

  it("deletes a received email", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(200, { id: receivedEmailId, deleted: true }),
    );
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    await client.emails.receiving.delete({ id: receivedEmailId });

    const request = requestAt(fetchMock, 0);
    expect(request.method).toBe("DELETE");
    expect(request.url).toBe(
      `https://api.segmentflow.ai/api/v1/emails/receiving/${receivedEmailId}`,
    );
  });

  it("lists and reads attachments with short-lived download links", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(200, { data: [attachment] }),
      jsonResponse(200, attachment),
    );
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    const list = await client.emails.receiving.attachments.list({
      id: receivedEmailId,
    });
    const one = await client.emails.receiving.attachments.get({
      id: receivedEmailId,
      attachmentId,
    });

    expect(list.data[0]?.downloadUrl).toBe(attachment.downloadUrl);
    expect(one.filename).toBe("receipt.pdf");
    expect(requestAt(fetchMock, 0).url).toBe(
      `https://api.segmentflow.ai/api/v1/emails/receiving/${receivedEmailId}/attachments`,
    );
    expect(requestAt(fetchMock, 1).url).toBe(
      `https://api.segmentflow.ai/api/v1/emails/receiving/${receivedEmailId}/attachments/${attachmentId}`,
    );
  });

  it("lists the domains the store receives email at", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(200, {
        data: [
          { domain: "acme.inbound.example", status: "verified" },
        ],
      }),
    );
    const client = new SegmentflowClient({
      apiKey: "sf_test_key",
      fetch: fetchMock,
    });

    const domains = await client.emails.receiving.domains.list();

    expect(domains.data[0]?.domain).toBe("acme.inbound.example");
    expect(requestAt(fetchMock, 0).url).toBe(
      "https://api.segmentflow.ai/api/v1/emails/receiving/domains",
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

describe("mailboxes", () => {
  const saved: Segmentflow.Mailbox = {
    ...mailbox,
    publicAddress: "support@example.com",
    catchAll: false,
    inbox: false,
    replyTemplateId: null,
    createdAt: "2026-12-06T10:00:00.000Z",
    updatedAt: "2026-12-06T10:00:00.000Z",
  };
  const base = "https://api.segmentflow.ai/api/v1/mailboxes";

  it("creates an API-only mailbox and reads it back by id", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(201, saved),
      jsonResponse(200, { data: [saved], limit: 10 }),
      jsonResponse(200, saved),
    );
    const client = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });
    const input = {
      displayName: "Support",
      name: "support",
      publicAddress: saved.publicAddress,
      inbox: false,
    };
    const created = await client.mailboxes.create(input);
    const page = await client.mailboxes.list();
    const detail = await client.mailboxes.get({ id: created.id });

    expect(page.data).toEqual([detail]);
    expect(detail.inbox).toBe(false);
    expect(requestAt(fetchMock, 0)).toMatchObject({ method: "POST", url: base, body: input });
    expect(requestAt(fetchMock, 0).headers.get("x-api-key")).toBe("sf_test_key");
    expect(requestAt(fetchMock, 1)).toMatchObject({ method: "GET", url: base });
    expect(requestAt(fetchMock, 2)).toMatchObject({ method: "GET", url: `${base}/${mailbox.id}` });
  });

  it("clears a forwarding address, enables the inbox and deletes by id", async () => {
    const { id } = saved;
    const patch = { publicAddress: null, inbox: true };
    const fetchMock = createFetchMock(
      jsonResponse(200, { ...saved, ...patch }),
      jsonResponse(200, { id, deleted: true }),
    );
    const client = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });
    const updated = await client.mailboxes.update({ id, ...patch });
    expect(updated.publicAddress).toBeNull();
    expect(updated.inbox).toBe(true);
    expect((await client.mailboxes.delete({ id })).deleted).toBe(true);

    const url = `${base}/${id}`;
    expect(requestAt(fetchMock, 0)).toMatchObject({ method: "PATCH", url });
    expect(requestAt(fetchMock, 0).body).toEqual(patch);
    expect(requestAt(fetchMock, 1)).toMatchObject({ method: "DELETE", url });
  });

  it("sets a Reply Design and goes back to Plain", async () => {
    const { id } = saved;
    const replyTemplateId = "018f7a35-7777-7777-8777-777777777777";
    const fetchMock = createFetchMock(
      jsonResponse(200, { ...saved, replyTemplateId }),
      jsonResponse(200, saved),
    );
    const client = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });
    expect((await client.mailboxes.update({ id, replyTemplateId })).replyTemplateId).toBe(
      replyTemplateId,
    );
    expect((await client.mailboxes.update({ id, replyTemplateId: null })).replyTemplateId).toBeNull();

    expect(requestAt(fetchMock, 0).body).toEqual({ replyTemplateId });
    expect(requestAt(fetchMock, 1).body).toEqual({ replyTemplateId: null });
  });
});

it("enables receiving on a domain and lists email sender profiles", async () => {
  const id = "018f7a35-6666-7666-8666-666666666666";
  const domain = "mail.example.com";
  const fetchMock = createFetchMock(
    jsonResponse(200, {
      domainId: id,
      domain,
      status: "pending",
      sendingDomainVerified: true,
      mxRecord: { type: "MX", host: domain, value: "mx.example.com", priority: 10 },
      otherMxHosts: [],
      requestedAt: "2026-12-06T10:00:00.000Z",
      checkedAt: null,
      error: null,
    }),
    jsonResponse(200, { data: [] }),
  );
  const client = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });
  const receiving = await client.domains.setReceiving({ id, enabled: true });
  expect(receiving.mxRecord.host).toBe(domain);
  expect(requestAt(fetchMock, 0)).toMatchObject({
    method: "PUT",
    url: `https://api.segmentflow.ai/api/v1/domains/${id}/receiving`,
  });
  expect(requestAt(fetchMock, 0).body).toEqual({ enabled: true });
  await client.senderProfiles.list({ channel: "Email" });
  expect(requestAt(fetchMock, 1).url).toBe(
    "https://api.segmentflow.ai/api/v1/sender-profiles?channel=Email",
  );
});
