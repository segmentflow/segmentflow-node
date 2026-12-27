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

  it("keeps email absent on a phone-only push and supports mixed batches", async () => {
    const phoneOnly = { phone: "+37255512345", externalCustomerId: "user_42" };
    const profiles = [
      phoneOnly,
      { email: "ada@example.com" },
      { email: "pat@example.com", phone: "+37255512346", subscribed: false },
    ];
    const saved = { ...upserted, subscriptionStatus: "not_subscribed", segment: null };
    const fetchMock = createFetchMock(
      jsonResponse(200, saved),
      jsonResponse(200, {
        results: profiles.map((_, index) => ({ ...saved, index, status: "upserted" })),
        summary: { upserted: 3, rejected: 0 },
      }),
    );
    const client = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });
    expect((await client.profiles.upsert(phoneOnly)).subscriptionStatus).toBe("not_subscribed");
    expect(requestAt(fetchMock, 0).body).toEqual(phoneOnly);
    expect((await client.profiles.batchUpsert({ profiles })).summary.upserted).toBe(3);
    expect(requestAt(fetchMock, 1).body).toEqual({ profiles });
  });

  it("reads null email and adds the first address by Profile ID", async () => {
    const phone = "+37255512345";
    const email = "ada@example.com";
    const fetchMock = createFetchMock(
      jsonResponse(200, { id: PROFILE_ID, phone, email: null }),
      jsonResponse(200, { id: PROFILE_ID, phone, email }),
    );
    const { profiles } = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });
    const saved = await profiles.get({ profileId: PROFILE_ID });
    expect(saved.email).toBeNull();
    expect(saved.phone).toBe(phone);
    await profiles.update({ profileId: saved.id, email });
    expect(requestAt(fetchMock, 1)).toMatchObject({ method: "PATCH", body: { email } });
  });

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

describe("domains.checkDns", () => {
  const id = "018f7a35-6666-7666-8666-666666666666";
  const url = `https://api.segmentflow.ai/api/v1/domains/${id}/dns-check`;

  it("reads what is left to set up in the domain's DNS", async () => {
    const dns = {
      domainId: id,
      domain: "mail.example.com",
      zone: "example.com",
      provider: { name: "Cloudflare", url: "https://dash.cloudflare.com/" },
      dmarc: "missing",
      records: [
        {
          type: "MX",
          name: "send.mail.example.com",
          host: "send.mail",
          value: "feedback-smtp.example.net",
          priority: 10,
          use: "mail_from",
          required: true,
          state: "different",
          currentValues: ["10 mx.other.example"],
          foundAt: null,
        },
        {
          type: "TXT",
          name: "_dmarc.mail.example.com",
          host: "_dmarc.mail",
          value: "v=DMARC1; p=none",
          use: "dmarc",
          required: false,
          state: "missing",
          currentValues: [],
          foundAt: null,
        },
      ],
    };
    const fetchMock = createFetchMock(jsonResponse(200, dns));
    const client = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });

    const checked: Segmentflow.SendingDomainDns = await client.domains.checkDns({ id });

    expect(checked).toEqual(dns);
    expect(requestAt(fetchMock, 0)).toMatchObject({ method: "GET", url });
    expect(requestAt(fetchMock, 0).body).toBeUndefined();
    expect(requestAt(fetchMock, 0).headers.get("x-api-key")).toBe("sf_test_key");
  });

  it("throws NotFoundError for a domain the organization doesn't have", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(404, { errorCode: "NOT_FOUND", message: "Domain not found" }),
    );
    const client = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });

    await expect(client.domains.checkDns({ id })).rejects.toBeInstanceOf(
      Segmentflow.NotFoundError,
    );
    expect(fetchMock).toHaveBeenCalledOnce();
  });
});

describe("domains.get", () => {
  const ready = {
    id: "018f7a35-6666-7666-8666-666666666666",
    domain: "mail.example.com",
    senderProfileId: "018f7a35-7777-7777-8777-777777777777",
    fromEmail: "hello@mail.example.com",
    fromName: "Example",
    replyTo: null,
    status: "Verified",
    dnsRecords: [],
    lastVerifiedAt: "2026-12-22T10:00:00.000Z",
    verificationError: null,
    isCustomDomain: true,
    isPrimary: true,
    purpose: null,
    warmingMode: "enabled",
    canSend: true,
    cannotSendReason: null,
    createdAt: "2026-12-22T09:00:00.000Z",
    updatedAt: "2026-12-22T10:00:00.000Z",
  };

  it("says whether a verified domain can send, and why not", async () => {
    const paused = { ...ready, canSend: false, cannotSendReason: "paused" };
    const fetchMock = createFetchMock(jsonResponse(200, ready), jsonResponse(200, paused));
    const client = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });

    const canSend: Segmentflow.SendingDomain = await client.domains.get({ id: ready.id });
    const cannotSend = await client.domains.get({ id: ready.id });

    expect(requestAt(fetchMock, 0)).toMatchObject({
      method: "GET",
      url: `https://api.segmentflow.ai/api/v1/domains/${ready.id}`,
    });
    expect([canSend.canSend, canSend.cannotSendReason]).toEqual([true, null]);
    expect(cannotSend.status).toBe("Verified");
    expect(cannotSend.canSend).toBe(false);
    expect(cannotSend.cannotSendReason).toBe(Segmentflow.SendingDomain.CannotSendReason.Paused);
  });
});

describe("Brand Kits, editable Templates and Profile Properties", () => {
  const base = "https://api.segmentflow.ai/api/v1";
  const brandId = "018f7a35-3333-7333-8333-333333333333";
  const profileId = "018f7a35-4444-7444-8444-444444444444";
  const saveId = "018f7a35-5555-7555-8555-555555555555";

  it("extracts into the selected kit and polls without starting another extraction", async () => {
    const primary = "018f7a35-6666-7666-8666-666666666666";
    const websiteUrl = "https://service.example";
    const fetchMock = createFetchMock(
      jsonResponse(201, { success: true, brandId }),
      jsonResponse(200, { brandKits: [{ id: primary }, { id: brandId }] }),
      jsonResponse(202, { success: true, brandId, workflowId: "extract" }),
      jsonResponse(200, { isFailed: false, isComplete: false }),
      jsonResponse(200, { isFailed: true, error: "Website unavailable" }),
    );
    const { brandKits } = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });
    const kit = await brandKits.create({ name: "Service" });
    expect(kit.brandId).toBe(brandId);
    expect((await brandKits.list()).brandKits).toHaveLength(2);
    await brandKits.extract({ brandId, websiteUrl });
    expect((await brandKits.extractionProgress({ brandId })).isComplete).toBe(false);
    expect((await brandKits.extractionProgress({ brandId })).error).toBe("Website unavailable");

    const url = `${base}/brand-kit`;
    expect(requestAt(fetchMock, 0)).toMatchObject({ method: "POST", url, body: { name: "Service" } });
    expect(requestAt(fetchMock, 1)).toMatchObject({ method: "GET", url });
    expect(requestAt(fetchMock, 2)).toMatchObject({ method: "POST", url: `${url}/${brandId}/extract` });
    expect(requestAt(fetchMock, 2).body).toEqual({ websiteUrl });
    for (const index of [3, 4]) {
      expect(requestAt(fetchMock, index)).toMatchObject({
        method: "GET",
        url: `${url}/${brandId}/extraction-progress`,
      });
    }
  });

  it("reads, revises, renames and deletes a kit and reports stale saves", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(200, { brandKit: { name: "Acme" }, brandMeta: { revision: 1 } }),
      jsonResponse(200, { brandMeta: { revision: 2 } }),
      jsonResponse(409, { code: "STALE_REVISION" }),
      jsonResponse(200, { name: "Acme East" }),
      jsonResponse(200, { templatesReassigned: 2 }),
    );
    const { brandKits } = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });
    const saved = await brandKits.get({ brandId });
    expect(saved.brandMeta?.revision).toBe(1);
    const edit = { saveId, expectedRevision: 1, brandKit: { ...saved.brandKit, tagline: "Hello" } };
    expect((await brandKits.update({ brandId, ...edit })).brandMeta?.revision).toBe(2);
    await expect(brandKits.update({ brandId, ...edit })).rejects.toBeInstanceOf(Segmentflow.ConflictError);
    await brandKits.rename({ brandId, name: "Acme East" });
    expect((await brandKits.delete({ brandId })).templatesReassigned).toBe(2);

    const url = `${base}/brand-kit/${brandId}`;
    expect(requestAt(fetchMock, 0)).toMatchObject({ method: "GET", url });
    expect(requestAt(fetchMock, 1)).toMatchObject({ method: "PUT", url });
    expect(requestAt(fetchMock, 1).body).toEqual(edit);
    expect(requestAt(fetchMock, 3)).toMatchObject({ method: "PATCH", url, body: { name: "Acme East" } });
    expect(requestAt(fetchMock, 4)).toMatchObject({ method: "DELETE", url });
  });

  it("saves an editable Template by revision and preserves the Profile field and kit", async () => {
    const id = "018f7a35-1111-7111-8111-111111111111";
    const input = { type: "Email", name: "Reminder", key: "reminder", brandKitId: brandId };
    const definition = {
      type: "Email",
      purpose: "Promotional",
      codeFormat: "json",
      emailContentsType: "Code",
      body: { specVersion: "email-spec.v4", root: "frame", elements: {} },
      defaultBody: {
        type: "doc",
        content: [
          { type: "personalization", attrs: { usage: { $personalization: {
            source: "profile", ref: "/profile/properties/vehicleModel", fallback: "your car",
          } } } },
        ],
      },
    } satisfies Segmentflow.CreateTemplatesRequest.Definition;
    const saved = { id, ...input, definition, contentRevision: 1 };
    const updated = { ...saved, name: "Service reminder", contentRevision: 2 };
    const fetchMock = createFetchMock(
      jsonResponse(200, saved),
      jsonResponse(200, saved),
      jsonResponse(200, updated),
      jsonResponse(200, updated),
      jsonResponse(409, { code: "STALE_REVISION" }),
      jsonResponse(409, { code: "TEMPLATE_IN_USE" }),
      new Response(null, { status: 204 }),
    );
    const { templates } = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });
    const created = await templates.create({ ...input, definition });
    expect(created.id).toBe(id);
    const original = await templates.getByKey({ templateKey: input.key });
    const edit = { saveId, expectedRevision: original.contentRevision, name: updated.name };
    await templates.update({ id, ...edit });
    expect(await templates.get({ id })).toEqual(updated);
    await expect(templates.update({ id, ...edit })).rejects.toBeInstanceOf(Segmentflow.ConflictError);
    await expect(templates.delete({ id })).rejects.toBeInstanceOf(Segmentflow.ConflictError);
    await templates.delete({ id });

    const url = `${base}/templates/${id}`;
    expect(requestAt(fetchMock, 0)).toMatchObject({
      method: "POST", url: `${base}/templates`, body: { ...input, definition },
    });
    expect(requestAt(fetchMock, 2)).toMatchObject({ method: "PUT", url });
    expect(requestAt(fetchMock, 2).body).toEqual(edit);
    expect(requestAt(fetchMock, 6)).toMatchObject({ method: "DELETE", url });
  });

  it("lists, updates and removes a Profile with an explicit delete mode", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(200, { profiles: [{ id: profileId }], profileCount: 1 }),
      jsonResponse(200, { id: profileId, country: "EE", language: "et" }),
      new Response(null, { status: 204 }),
    );
    const { profiles } = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });
    const filters = { profileIds: [profileId], limit: 1 };
    const edit = { country: "EE", language: "et" };
    expect((await profiles.list(filters)).profiles[0].id).toBe(profileId);
    expect((await profiles.update({ profileId, ...edit })).country).toBe("EE");
    await profiles.delete({ profileId, mode: "remove" });

    const url = `${base}/profiles/${profileId}`;
    expect(requestAt(fetchMock, 0)).toMatchObject({ method: "POST", url: `${base}/profiles`, body: filters });
    expect(requestAt(fetchMock, 1)).toMatchObject({ method: "PATCH", url });
    expect(requestAt(fetchMock, 1).body).toEqual(edit);
    expect(requestAt(fetchMock, 2)).toMatchObject({ method: "DELETE", url: `${url}?mode=remove` });
  });

  it("creates, reads, changes and removes property values and surfaces protected fields", async () => {
    const changes: Segmentflow.EditPropertiesProfilesRequestChangesItem[] = [
      { type: "set", propertyName: "vehicleModel", value: "RAV4", createProperty: true },
      { type: "set", propertyName: "recommendedService", value: "Tires" },
    ];
    const edits: Segmentflow.EditPropertiesProfilesRequestChangesItem[] = [
      { type: "set", propertyName: "vehicleModel", value: "Camry" },
      { type: "remove", propertyName: "recommendedService" },
    ];
    const vehicleId = "018f7a35-7777-7777-8777-777777777777";
    const serviceId = "018f7a35-8888-7888-8888-888888888888";
    const edit = { source: "manual_edit", platform: null, computedAt: null } as const;
    const properties = {
      [vehicleId]: { ...edit, name: "vehicleModel", value: "RAV4" },
      [serviceId]: { ...edit, name: "recommendedService", value: "Tires" },
    } satisfies Segmentflow.Profile["properties"];
    const profile = { id: profileId, properties };
    const fetchMock = createFetchMock(
      jsonResponse(200, profile),
      jsonResponse(200, profile),
      jsonResponse(200, {
        id: profileId,
        properties: { [vehicleId]: { ...properties[vehicleId], value: "Camry" } },
      }),
      jsonResponse(400, { error: { code: "INVALID_PROPERTY" } }),
    );
    const { profiles } = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });
    await profiles.editProperties({ profileId, changes });
    expect((await profiles.get({ profileId })).properties).toEqual(profile.properties);
    const result = await profiles.editProperties({ profileId, changes: edits });
    const values = Object.values(result.properties);
    expect(values.find((p) => p.name === "vehicleModel")?.value).toBe("Camry");
    expect(values.find((p) => p.name === "recommendedService")).toBeUndefined();
    await expect(profiles.editProperties({
      profileId, changes: [{ type: "remove", propertyName: "email" }],
    })).rejects.toBeInstanceOf(Segmentflow.BadRequestError);

    const url = `${base}/profiles/${profileId}`;
    expect(requestAt(fetchMock, 0)).toMatchObject({ method: "PATCH", url: `${url}/properties` });
    expect(requestAt(fetchMock, 0).body).toEqual({ changes });
    expect(requestAt(fetchMock, 1)).toMatchObject({ method: "GET", url });
    expect(requestAt(fetchMock, 2).body).toEqual({ changes: edits });
  });
});

describe("emails.generate", () => {
  const input = {
    brandKitId: "018f7a35-3333-7333-8333-333333333333",
    profileId: "018f7a35-4444-7444-8444-444444444444",
    context: "Customer declined tire replacement.",
  };

  it("returns a selected Template preview or no match without sending", async () => {
    const preview = {
      status: "matched",
      templateId: "018f7a35-1111-7111-8111-111111111111",
      templateKey: "service-reminder",
      subject: "Your service visit",
      preheader: "A note about your car",
      html: "<p>Hi Ada</p>",
      text: "Hi Ada",
    };
    const fetchMock = createFetchMock(
      jsonResponse(200, preview),
      jsonResponse(200, { status: "no_match" }),
    );
    const { emails } = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });
    const result = await emails.generate(input);
    expect(result).toEqual(preview);
    if (result.status !== "no_match") expect(result.templateKey).toBe("service-reminder");
    const unrelated = { ...input, mode: "select", context: "Opening times" } as const;
    expect(await emails.generate(unrelated)).toEqual({ status: "no_match" });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    for (const [i, request] of [input, unrelated].entries()) {
      const actual = requestAt(fetchMock, i);
      expect(actual.url).toBe("https://api.segmentflow.ai/api/v1/emails/generate");
      expect(actual.method).toBe("POST");
      expect(actual.headers.get("x-api-key")).toBe("sf_test_key");
      expect(actual.headers.has("idempotency-key")).toBe(false);
      expect(actual.body).toEqual(request);
    }
  });

  const draft = {
    status: "created",
    subject: "Your service visit",
    preheader: "A note about your car",
    html: "<p>Hi Ada</p>",
    text: "Hi Ada",
  };

  it("retries the same creation once and assigns a fresh key to a new preview", async () => {
    const fetchMock = createFetchMock(
      jsonResponse(503, { error: "unavailable" }, { "retry-after": "0" }),
      jsonResponse(200, draft),
      jsonResponse(200, draft),
    );
    const { emails } = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });
    const request = { ...input, mode: "create", actionUrl: "https://acmeroasters.co/service" } as const;
    const result = await emails.generate(request);
    const status: "created" = result.status;
    expect(status).toBe("created");
    expect(result).toEqual(draft);
    await emails.generate(request);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    const firstKey = requestAt(fetchMock, 0).headers.get("idempotency-key");
    expect(firstKey).toMatch(UUID_PATTERN);
    expect(requestAt(fetchMock, 1).headers.get("idempotency-key")).toBe(firstKey);
    expect(requestAt(fetchMock, 2).headers.get("idempotency-key")).not.toBe(firstKey);
    for (const i of [0, 1, 2]) {
      const actual = requestAt(fetchMock, i);
      expect(actual.url).toBe("https://api.segmentflow.ai/api/v1/emails/generate");
      expect(actual.body).toEqual(request);
    }
  });

  it("allows a two-minute write and respects a shorter caller timeout", async () => {
    vi.useFakeTimers();
    try {
      const fetchMock = vi.fn<typeof fetch>().mockImplementation(async (_input, init) => {
        vi.advanceTimersByTime(121_000);
        if (init?.signal?.aborted) throw init.signal.reason;
        return jsonResponse(200, draft);
      });
      const { emails } = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });
      const request = { ...input, mode: "create" } as const;
      expect(await emails.generate(request)).toEqual(draft);
      await expect(emails.generate(request, { timeoutInSeconds: 45, maxRetries: 0 })).rejects.toThrow();
    } finally {
      vi.useRealTimers();
    }
  });

  it.each([
    [400, "BAD_REQUEST", Segmentflow.BadRequestError],
    [403, "API_KEY_SCOPE_INSUFFICIENT", Segmentflow.ForbiddenError],
    [403, "AI_ALLOWANCE_EXHAUSTED", Segmentflow.ForbiddenError],
    [409, "IDEMPOTENCY_KEY_REUSED", Segmentflow.ConflictError],
  ] as const)("propagates %i %s without switching modes", async (status, errorCode, error) => {
    const fetchMock = createFetchMock(jsonResponse(status, { errorCode, message: "Denied" }));
    const { emails } = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });
    const request = { ...input, mode: "create" } as const;
    const result = emails.generate(request, { idempotencyKey: "draft-42", maxRetries: 0 });
    await expect(result).rejects.toBeInstanceOf(error);
    await expect(result).rejects.toMatchObject({ body: { errorCode } });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(requestAt(fetchMock, 0).body).toEqual(request);
    expect(requestAt(fetchMock, 0).headers.get("idempotency-key")).toBe("draft-42");
  });

  it("opts into a personal message for this preview only", async () => {
    const preview = {
      status: "matched", templateId: "service", personalMessage: "Thanks for sharing your plans.",
      subject: "Your visit", preheader: "", html: "<p>Thanks for sharing your plans.</p>",
      text: "Thanks for sharing your plans.",
    };
    const fetchMock = createFetchMock(jsonResponse(200, preview));
    const client = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });
    const result = await client.emails.generate({ ...input, personalize: true });
    expect(requestAt(fetchMock, 0).body).toEqual({ ...input, personalize: true });
    expect(result.status === "matched" && result.personalMessage).toBe(preview.personalMessage);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("distinguishes an inaccessible Profile or kit from no matching Template", async () => {
    const fetchMock = createFetchMock(jsonResponse(404, { error: { code: "NOT_FOUND" } }));
    const client = new SegmentflowClient({ apiKey: "sf_test_key", fetch: fetchMock });
    await expect(client.emails.generate(input)).rejects.toBeInstanceOf(Segmentflow.NotFoundError);
  });
});
