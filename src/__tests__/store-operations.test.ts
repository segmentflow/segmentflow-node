import { afterEach, describe, expect, it, vi } from "vitest";

import { Segmentflow, SegmentflowClient, SDK_VERSION } from "../index";

const API = "https://api.segmentflow.ai/api/v1";
const PRODUCT_ID = "018f7a35-6666-7666-8666-666666666666";
const PROFILE_ID = "018f7a35-5555-7555-8555-555555555555";
const ENROLLMENT_ID = "018f7a35-7777-7777-8777-777777777777";
const CONVERSATION_ID = "018f7a35-8888-7888-8888-888888888888";
const RECEIVED_EMAIL_ID = "018f7a35-9999-7999-8999-999999999999";
const MAILBOX_ID = "018f7a35-4444-7444-8444-444444444444";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const tote = {
  title: "Canvas Tote",
  price: "24.90",
  currency: "EUR",
  productUrl: "https://shop.example.com/products/canvas-tote",
} as const;

const order = {
  type: "order",
  source: "my-shop",
  orderId: "1001",
  occurredAt: "2026-11-20T10:00:00.000Z",
  currency: "EUR",
  totals: { total: 59.9, shipping: 4.9 },
  customer: { email: "alex@example.com", marketingConsent: "subscribed" },
  lineItems: [
    { productId: "8812345", title: "Red mug", quantity: 2, unitPrice: 27.5 },
  ],
} as const;

const refund = {
  type: "refund",
  source: "my-shop",
  orderId: "1001",
  refundId: "re_1",
  occurredAt: "2026-11-22T09:00:00.000Z",
  currency: "EUR",
  amount: 27.5,
} as const;

function response(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "retry-after": "0" },
  });
}

function setup(...responses: Response[]) {
  const fetchMock = vi.fn<typeof fetch>();
  for (const next of responses) fetchMock.mockResolvedValueOnce(next);
  const client = new SegmentflowClient({
    apiKey: "sf_test_key",
    fetch: fetchMock,
  });
  const requests = () =>
    fetchMock.mock.calls.map(([input, init]) => ({
      url: String(input),
      method: init?.method,
      headers: new Headers(init?.headers),
      body: typeof init?.body === "string" ? JSON.parse(init.body) : undefined,
    }));
  return { client, requests };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

type Call = {
  name: string;
  run: (client: SegmentflowClient) => Promise<unknown>;
  method: string;
  path: string;
  body?: unknown;
  idempotent?: true;
};

const GROUP_ID = "018f7a35-3333-7333-8333-333333333333";
const BROADCAST_ID = "018f7a35-2222-7222-8222-222222222222";
const scheduled = {
  segmentKey: "vip",
  templateKey: "launch",
  from: "hello@example.com",
  topicId: GROUP_ID,
  send: true,
  scheduledAt: "in 1 hour",
};

it("propagates the assistant key restriction on sends", async () => {
  const { client, requests } = setup(
    response(403, {
      errorCode: "AI_ASSISTANT_KEY_CANNOT_SEND",
      message: "Drafts only.",
    }),
  );
  await expect(client.broadcasts.create(scheduled)).rejects.toBeInstanceOf(
    Segmentflow.ForbiddenError,
  );
  expect(requests()).toHaveLength(1);
});

it("never retries a Broadcast creation on a server error", async () => {
  const { client, requests } = setup(
    response(500, {}),
    response(201, { id: BROADCAST_ID }),
  );
  await expect(
    client.broadcasts.create(scheduled, { maxRetries: 2 }),
  ).rejects.toThrow();
  expect(requests()).toHaveLength(1);
});

it("deletes a single unused group with an empty response", async () => {
  const { client, requests } = setup(new Response(null, { status: 204 }));
  await client.subscriptionGroups.delete({ id: GROUP_ID });
  expect(requests()[0]).toMatchObject({
    method: "DELETE",
    url: `${API}/subscription-groups/${GROUP_ID}`,
  });
});

const CONTENT_ID = "018f7a35-1111-7111-8111-111111111111";
const endpointId = "018f7a35-1111-7111-8111-222222222222";
const deliveryId = "018f7a35-1111-7111-8111-333333333333";
const hooks = "/webhook-endpoints";
const hook = `${hooks}/${endpointId}`;
const log = `${hook}/deliveries`;
const destination: Segmentflow.CreateWebhookEndpointsRequest = {
  url: "https://example.com/events",
  eventTypes: ["email.sent"],
};
const since = "2026-11-20T10:00:00Z";

it("does not rotate twice when the first response fails", async () => {
  const { client, requests } = setup(response(500, {}), response(200, {}));
  await expect(
    client.webhookEndpoints.rotateSecret({ endpointId }, { maxRetries: 2 }),
  ).rejects.toThrow();
  expect(requests()).toHaveLength(1);
});

it("returns a new signing secret and accepts a bodyless delete", async () => {
  const { client } = setup(
    response(201, { id: endpointId, secret: "test-only" }),
    new Response(null, { status: 204 }),
  );
  const created = await client.webhookEndpoints.create(destination);
  expect(created.secret).toBe("test-only");
  await client.webhookEndpoints.delete({ endpointId: created.id });
});

const requestId = "018f7a35-1111-7111-8111-444444444444";
const privacyPath = "/privacy-requests";
const ids = [PROFILE_ID, "018f7a35-5555-7555-8555-555555555556"];

it("returns an existing export and preserves the not-ready error", async () => {
  const { client } = setup(
    response(202, { created: false, request: { id: requestId } }),
    response(409, { errorCode: "CONFLICT", message: "Still running." }),
  );
  const result = await client.privacyRequests.createExport({
    profileId: PROFILE_ID,
  });
  expect(result.created).toBe(false);
  await expect(
    client.privacyRequests.createDownloadLink({ requestId: result.request.id }),
  ).rejects.toBeInstanceOf(Segmentflow.ConflictError);
});

it("does not repeat privacy mutations on an ambiguous failure", async () => {
  const { client, requests } = setup(
    response(500, {}),
    response(500, {}),
    response(500, {}),
  );
  const options = { maxRetries: 2 };
  await expect(client.profiles.batchDelete({ ids }, options)).rejects.toThrow();
  await expect(
    client.privacyRequests.createExport({ profileId: PROFILE_ID }, options),
  ).rejects.toThrow();
  await expect(
    client.privacyRequests.createDownloadLink({ requestId }, options),
  ).rejects.toThrow();
  expect(requests()).toHaveLength(3);
});

const calls: Call[] = [
  {
    name: "profiles.batchDelete",
    method: "DELETE",
    path: "/profiles",
    body: { ids, mode: "remove" },
    run: (c) => c.profiles.batchDelete({ ids, mode: "remove" }),
  },
  {
    name: "profiles.batchDelete default",
    method: "DELETE",
    path: "/profiles",
    body: { ids },
    run: (c) => c.profiles.batchDelete({ ids }),
  },
  {
    name: "privacyRequests.createExport",
    method: "POST",
    path: `${privacyPath}/exports`,
    body: { profileId: PROFILE_ID },
    run: (c) => c.privacyRequests.createExport({ profileId: PROFILE_ID }),
  },
  {
    name: "privacyRequests.createExport by email",
    method: "POST",
    path: `${privacyPath}/exports`,
    body: { email: "alex@example.com" },
    run: (c) => c.privacyRequests.createExport({ email: "alex@example.com" }),
  },
  {
    name: "privacyRequests.list",
    method: "GET",
    path: `${privacyPath}?cursor=${requestId}&limit=5`,
    run: (c) => c.privacyRequests.list({ cursor: requestId, limit: 5 }),
  },
  {
    name: "privacyRequests.get",
    method: "GET",
    path: `${privacyPath}/${requestId}`,
    run: (c) => c.privacyRequests.get({ requestId }),
  },
  {
    name: "privacyRequests.createDownloadLink",
    method: "POST",
    path: `${privacyPath}/${requestId}/download-link`,
    run: (c) => c.privacyRequests.createDownloadLink({ requestId }),
  },
  {
    name: "webhookEndpoints.list",
    method: "GET",
    path: hooks,
    run: (c) => c.webhookEndpoints.list(),
  },
  {
    name: "webhookEndpoints.create",
    method: "POST",
    path: hooks,
    body: destination,
    run: (c) => c.webhookEndpoints.create(destination),
  },
  {
    name: "webhookEndpoints.get",
    method: "GET",
    path: hook,
    run: (c) => c.webhookEndpoints.get({ endpointId }),
  },
  {
    name: "webhookEndpoints.update",
    method: "PATCH",
    path: hook,
    body: { description: null, status: "disabled", expectedRevision: 2 },
    run: (c) =>
      c.webhookEndpoints.update({
        endpointId,
        description: null,
        status: "disabled",
        expectedRevision: 2,
      }),
  },
  {
    name: "webhookEndpoints.delete",
    method: "DELETE",
    path: hook,
    run: (c) => c.webhookEndpoints.delete({ endpointId }),
  },
  {
    name: "webhookEndpoints.rotateSecret",
    method: "POST",
    path: hook + "/rotate-secret",
    run: (c) => c.webhookEndpoints.rotateSecret({ endpointId }),
  },
  {
    name: "webhookEndpoints.test",
    method: "POST",
    path: hook + "/test",
    body: { eventType: "email.sent" },
    run: (c) =>
      c.webhookEndpoints.test({ endpointId, eventType: "email.sent" }),
  },
  {
    name: "webhookEndpoints.listDeliveries",
    method: "GET",
    path:
      log +
      "?status=failed&eventType=email.sent&cursor=" +
      deliveryId +
      "&limit=5",
    run: (c) =>
      c.webhookEndpoints.listDeliveries({
        endpointId,
        status: "failed",
        eventType: "email.sent",
        cursor: deliveryId,
        limit: 5,
      }),
  },
  {
    name: "webhookEndpoints.getDelivery",
    method: "GET",
    path: log + "/" + deliveryId,
    run: (c) => c.webhookEndpoints.getDelivery({ endpointId, deliveryId }),
  },
  {
    name: "webhookEndpoints.resendDelivery",
    method: "POST",
    path: log + "/" + deliveryId + "/resend",
    run: (c) => c.webhookEndpoints.resendDelivery({ endpointId, deliveryId }),
  },
  {
    name: "webhookEndpoints.resendFailed",
    method: "POST",
    path: log + "/resend-failed",
    body: { since },
    run: (c) => c.webhookEndpoints.resendFailed({ endpointId, since }),
  },
  {
    name: "templates.duplicate",
    method: "POST",
    path: `/templates/${CONTENT_ID}/duplicate`,
    run: (c) =>
      c.templates.duplicate({ id: CONTENT_ID, body: { name: "Copy" } }),
    body: { name: "Copy" },
  },
  {
    name: "templates.archive",
    method: "POST",
    path: `/templates/${CONTENT_ID}/archive`,
    run: (c) => c.templates.archive({ id: CONTENT_ID }),
  },
  {
    name: "templates.unarchive",
    method: "POST",
    path: `/templates/${CONTENT_ID}/unarchive`,
    run: (c) => c.templates.unarchive({ id: CONTENT_ID }),
  },
  {
    name: "templates.assignTemplateGroup",
    method: "PUT",
    path: `/templates/${CONTENT_ID}/template-group`,
    run: (c) =>
      c.templates.assignTemplateGroup({ id: CONTENT_ID, assignment: null }),
    body: { assignment: null },
  },
  {
    name: "brandKits.clear",
    method: "POST",
    path: `/brand-kit/${CONTENT_ID}/clear`,
    run: (c) => c.brandKits.clear({ brandId: CONTENT_ID }),
  },
  {
    name: "brandKits.setDefault",
    method: "POST",
    path: `/brand-kit/${CONTENT_ID}/set-default`,
    run: (c) => c.brandKits.setDefault({ brandId: CONTENT_ID }),
  },
  {
    name: "brandKits.extractFromWebsite",
    method: "POST",
    path: "/brand-kit/extract",
    run: (c) =>
      c.brandKits.extractFromWebsite({ websiteUrl: "https://example.com" }),
    body: { websiteUrl: "https://example.com" },
  },
  {
    name: "assets.list",
    method: "GET",
    path: "/assets",
    run: (c) => c.assets.list(),
  },
  {
    name: "assets.create",
    method: "POST",
    path: "/assets",
    run: (c) =>
      c.assets.create({
        filename: "hero.png",
        contentType: "image/png",
        size: 512,
        s3Key: "upload/hero.png",
      }),
    body: {
      filename: "hero.png",
      contentType: "image/png",
      size: 512,
      s3Key: "upload/hero.png",
    },
  },
  {
    name: "assets.getUploadUrl",
    method: "POST",
    path: "/assets/upload-url",
    run: (c) =>
      c.assets.getUploadUrl({
        filename: "hero.png",
        contentType: "image/png",
        size: 512,
      }),
    body: { filename: "hero.png", contentType: "image/png", size: 512 },
  },
  {
    name: "assets.requestUpload",
    method: "POST",
    path: "/assets/upload-request",
    run: (c) =>
      c.assets.requestUpload({
        filename: "hero.png",
        contentType: "image/png",
        size: 512,
      }),
    body: { filename: "hero.png", contentType: "image/png", size: 512 },
  },
  {
    name: "assets.finalize",
    method: "POST",
    path: `/assets/${CONTENT_ID}/finalize`,
    run: (c) => c.assets.finalize({ assetId: CONTENT_ID, altText: "Tea" }),
    body: { altText: "Tea" },
  },
  {
    name: "assets.updateMetadata",
    method: "PATCH",
    path: `/assets/${CONTENT_ID}`,
    run: (c) => c.assets.updateMetadata({ id: CONTENT_ID, tags: ["tea"] }),
    body: { tags: ["tea"] },
  },
  {
    name: "assets.enrich",
    method: "POST",
    path: `/assets/${CONTENT_ID}/enrich`,
    run: (c) => c.assets.enrich({ id: CONTENT_ID }),
  },
  {
    name: "assets.bulkEnrich",
    method: "POST",
    path: "/assets/enrich",
    run: (c) => c.assets.bulkEnrich({ ids: [CONTENT_ID] }),
    body: { ids: [CONTENT_ID] },
  },
  {
    name: "assets.delete",
    method: "DELETE",
    path: `/assets/${CONTENT_ID}`,
    run: (c) => c.assets.delete({ id: CONTENT_ID }),
  },
  {
    name: "backgroundJobs.status",
    method: "GET",
    path: "/background-jobs/job-1/status",
    run: (c) => c.backgroundJobs.status({ workflowId: "job-1" }),
  },

  {
    name: "segments.get",
    run: (client) => client.segments.get({ segmentKey: "vip" }),
    method: "GET",
    path: "/segments/vip",
  },
  {
    name: "segments.preview",
    run: (client) => client.segments.preview({ segmentKey: "vip" }),
    method: "GET",
    path: "/segments/vip/preview",
  },
  {
    name: "subscriptionGroups.list",
    run: (client) => client.subscriptionGroups.list(),
    method: "GET",
    path: "/subscription-groups",
  },
  {
    name: "subscriptionGroups.create",
    run: (client) => client.subscriptionGroups.create({ name: "VIP" }),
    method: "POST",
    path: "/subscription-groups",
    body: { name: "VIP" },
  },
  {
    name: "subscriptionGroups.get",
    run: (client) => client.subscriptionGroups.get({ id: GROUP_ID }),
    method: "GET",
    path: `/subscription-groups/${GROUP_ID}`,
  },
  {
    name: "subscriptionGroups.update",
    run: (client) =>
      client.subscriptionGroups.update({ id: GROUP_ID, isActive: false }),
    method: "PUT",
    path: `/subscription-groups/${GROUP_ID}`,
    body: { isActive: false },
  },
  {
    name: "profiles.getSubscriptions",
    run: (client) =>
      client.profiles.getSubscriptions({ profileId: PROFILE_ID }),
    method: "GET",
    path: `/profiles/${PROFILE_ID}/subscriptions`,
  },
  {
    name: "broadcasts.create draft",
    run: (client) =>
      client.broadcasts.create({ segmentKey: "vip", templateKey: "launch" }),
    method: "POST",
    path: "/broadcasts",
    body: { segmentKey: "vip", templateKey: "launch" },
  },
  {
    name: "broadcasts.create scheduled",
    run: (client) => client.broadcasts.create(scheduled),
    method: "POST",
    path: "/broadcasts",
    body: scheduled,
  },
  {
    name: "broadcasts.get",
    run: (client) => client.broadcasts.get({ id: BROADCAST_ID }),
    method: "GET",
    path: `/broadcasts/${BROADCAST_ID}`,
  },
  {
    name: "broadcasts.stats",
    run: (client) => client.broadcasts.stats({ id: BROADCAST_ID }),
    method: "GET",
    path: `/broadcasts/${BROADCAST_ID}/stats`,
  },
  {
    name: "events.track",
    run: (client) =>
      client.events.track({
        event: "trial.started",
        profile: { externalCustomerId: "user_42", properties: { plan: "Pro" } },
        data: { seats: 3 },
        occurredAt: "2026-11-20T10:00:00.000Z",
      }),
    method: "POST",
    path: "/events",
    body: {
      event: "trial.started",
      profile: { externalCustomerId: "user_42", properties: { plan: "Pro" } },
      data: { seats: 3 },
      occurredAt: "2026-11-20T10:00:00.000Z",
    },
    idempotent: true,
  },
  {
    name: "events.trackOrderTransaction with an order",
    run: (client) =>
      client.events.trackOrderTransaction({
        ...order,
        lineItems: [...order.lineItems],
      }),
    method: "POST",
    path: "/events/order-transactions",
    body: order,
  },
  {
    name: "events.trackOrderTransaction with a phone-only customer",
    run: (client) =>
      client.events.trackOrderTransaction({
        ...order,
        lineItems: [...order.lineItems],
        customer: { phone: "+37255512345" },
      }),
    method: "POST",
    path: "/events/order-transactions",
    body: { ...order, customer: { phone: "+37255512345" } },
  },
  {
    name: "events.trackOrderTransaction with a refund",
    run: (client) => client.events.trackOrderTransaction(refund),
    method: "POST",
    path: "/events/order-transactions",
    body: refund,
  },
  {
    name: "events.batchTrackOrderTransactions",
    run: (client) =>
      client.events.batchTrackOrderTransactions({
        transactions: [
          { ...order, lineItems: [...order.lineItems], historical: true },
          refund,
        ],
      }),
    method: "POST",
    path: "/events/order-transactions/batch",
    body: { transactions: [{ ...order, historical: true }, refund] },
  },
  {
    name: "journeys.trigger",
    run: (client) =>
      client.journeys.trigger({
        journeyKey: "onboarding",
        profile: { profileId: PROFILE_ID },
        variables: { plan: "Pro" },
      }),
    method: "POST",
    path: "/journeys/onboarding/trigger",
    body: { profile: { profileId: PROFILE_ID }, variables: { plan: "Pro" } },
    idempotent: true,
  },
  {
    name: "journeyEnrollments.get",
    run: (client) =>
      client.journeyEnrollments.get({ enrollmentId: ENROLLMENT_ID }),
    method: "GET",
    path: `/journey-enrollments/${ENROLLMENT_ID}`,
  },
  {
    name: "catalogProducts.list",
    run: (client) =>
      client.catalogProducts.list({
        source: "api",
        status: "active",
        missingImage: "true",
        limit: 50,
      }),
    method: "GET",
    path: "/catalog-products?limit=50&source=api&status=active&missingImage=true",
  },
  {
    name: "catalogProducts.get",
    run: (client) => client.catalogProducts.get({ id: PRODUCT_ID }),
    method: "GET",
    path: `/catalog-products/${PRODUCT_ID}`,
  },
  {
    name: "catalogProducts.upsert",
    run: (client) =>
      client.catalogProducts.upsert({
        externalId: "8812345",
        ...tote,
        compareAtPrice: null,
        tags: ["canvas"],
      }),
    method: "PUT",
    path: "/catalog-products/by-external-id/8812345",
    body: { ...tote, compareAtPrice: null, tags: ["canvas"] },
  },
  {
    name: "catalogProducts.batchUpsert",
    run: (client) =>
      client.catalogProducts.batchUpsert({
        products: [{ externalId: "8812345", ...tote }],
      }),
    method: "POST",
    path: "/catalog-products/batch",
    body: { products: [{ externalId: "8812345", ...tote }] },
  },
  {
    name: "catalogProducts.archive",
    run: (client) => client.catalogProducts.archive({ externalId: "8812345" }),
    method: "POST",
    path: "/catalog-products/by-external-id/8812345/archive",
  },
  {
    name: "catalogProducts.batchArchive",
    run: (client) =>
      client.catalogProducts.batchArchive({ externalIds: ["1", "2"] }),
    method: "POST",
    path: "/catalog-products/batch-archive",
    body: { externalIds: ["1", "2"] },
  },
  {
    name: "catalogProducts.enrich",
    run: (client) => client.catalogProducts.enrich({ id: PRODUCT_ID }),
    method: "POST",
    path: `/catalog-products/${PRODUCT_ID}/enrich`,
  },
  {
    name: "catalogProducts.batchEnrich",
    run: (client) => client.catalogProducts.batchEnrich({ ids: [PRODUCT_ID] }),
    method: "POST",
    path: "/catalog-products/enrich",
    body: { ids: [PRODUCT_ID] },
  },
  {
    name: "catalogProducts.listUnmatchedOrderItems",
    run: (client) => client.catalogProducts.listUnmatchedOrderItems(),
    method: "GET",
    path: "/catalog-products/unmatched-order-items",
  },
  {
    name: "conversations.list",
    run: (client) =>
      client.conversations.list({
        status: "needs_reply",
        spam: "exclude",
        mailboxId: MAILBOX_ID,
        profileId: PROFILE_ID,
        search: "order 1042",
        cursor: "next-page",
        limit: 50,
      }),
    method: "GET",
    path: `/conversations?limit=50&cursor=next-page&mailboxId=${MAILBOX_ID}&status=needs_reply&spam=exclude&search=order%201042&profileId=${PROFILE_ID}`,
  },
  {
    name: "conversations.get",
    run: (client) => client.conversations.get({ id: CONVERSATION_ID }),
    method: "GET",
    path: `/conversations/${CONVERSATION_ID}`,
  },
  {
    name: "conversations.update",
    run: (client) =>
      client.conversations.update({
        id: CONVERSATION_ID,
        status: "done",
        spam: false,
        read: true,
      }),
    method: "PATCH",
    path: `/conversations/${CONVERSATION_ID}`,
    body: { status: "done", spam: false, read: true },
  },
  {
    name: "conversations.reply",
    run: (client) =>
      client.conversations.reply({
        id: CONVERSATION_ID,
        text: "It ships today.",
        answersEmailId: RECEIVED_EMAIL_ID,
      }),
    method: "POST",
    path: `/conversations/${CONVERSATION_ID}/replies`,
    body: { text: "It ships today.", answersEmailId: RECEIVED_EMAIL_ID },
    idempotent: true,
  },
];

describe("store, Journey and Conversation operations", () => {
  it.each(calls)(
    "$name sends the request the API expects",
    async ({ run, method, path, body, idempotent }) => {
      const answer = { ok: true };
      const { client, requests } = setup(response(200, answer));

      expect(await run(client)).toEqual(answer);

      const [request, ...others] = requests();
      expect(others).toEqual([]);
      expect(request?.method).toBe(method);
      const url = new URL(request!.url);
      const expected = new URL(`${API}${path}`);
      expect(url.origin + url.pathname).toBe(
        expected.origin + expected.pathname,
      );
      expect(Object.fromEntries(url.searchParams)).toEqual(
        Object.fromEntries(expected.searchParams),
      );
      expect(request?.headers.get("x-api-key")).toBe("sf_test_key");
      expect(request?.headers.get("x-segmentflow-sdk")).toBe(
        `node/${SDK_VERSION}`,
      );
      expect(request?.body).toEqual(body);
      const key = request?.headers.get("idempotency-key");
      if (idempotent) expect(key).toMatch(UUID_PATTERN);
      else expect(key).toBeNull();
    },
  );
});

describe("idempotency keys on events.track, journeys.trigger and conversations.reply", () => {
  const event = { event: "trial.started", profile: { email: "a@example.com" } };
  const trigger = {
    journeyKey: "onboarding",
    profile: { profileId: PROFILE_ID },
  };
  const operations = [
    {
      name: "events.track",
      run: (client: SegmentflowClient, idempotencyKey?: string) =>
        client.events.track(event, idempotencyKey ? { idempotencyKey } : {}),
    },
    {
      name: "journeys.trigger",
      run: (client: SegmentflowClient, idempotencyKey?: string) =>
        client.journeys.trigger(
          trigger,
          idempotencyKey ? { idempotencyKey } : {},
        ),
    },
    {
      name: "conversations.reply",
      run: (client: SegmentflowClient, idempotencyKey?: string) =>
        client.conversations.reply(
          { id: CONVERSATION_ID, text: "It ships today." },
          idempotencyKey ? { idempotencyKey } : {},
        ),
    },
  ];

  it.each(operations)("$name uses the caller's key", async ({ run }) => {
    const { client, requests } = setup(response(202, {}));

    await run(client, "trial:user_42");

    expect(requests()[0]?.headers.get("idempotency-key")).toBe("trial:user_42");
  });

  it.each(operations)(
    "$name keeps its key on a retry and takes a new one per call",
    async ({ run }) => {
      const { client, requests } = setup(
        response(500, {}),
        response(202, {}),
        response(202, {}),
      );

      await run(client);
      await run(client);

      const keys = requests().map(({ headers }) =>
        headers.get("idempotency-key"),
      );
      expect(keys).toHaveLength(3);
      expect(keys[1]).toBe(keys[0]);
      expect(keys[2]).not.toBe(keys[0]);
    },
  );
});

describe("public content", () => {
  it("uses the issued asset ID when finalizing an upload", async () => {
    const file = { filename: "hero.png", contentType: "image/png", size: 512 };
    const asset = {
      ...file,
      id: CONTENT_ID,
      url: "https://cdn.example.com/hero.png",
      width: 64,
      height: 64,
      createdAt: "2026-12-01T00:00:00.000Z",
    };
    const { client, requests } = setup(
      response(200, {
        assetId: CONTENT_ID,
        uploadUrl: "https://upload.example.com/hero.png",
        headers: { "content-type": file.contentType },
        expiresAt: "2026-12-01T00:15:00.000Z",
      }),
      response(201, { asset }),
    );

    const upload = await client.assets.requestUpload(file);
    expect(upload.headers["content-type"]).toBe("image/png");
    const saved = await client.assets.finalize({ assetId: upload.assetId });
    expect(saved.asset.url).toBe(asset.url);
    expect(requests()[1]?.url).toBe(`${API}/assets/${CONTENT_ID}/finalize`);
  });

  it("checks a Brand Kit extraction without starting another workflow", async () => {
    const workflowId = "brand:extract-1";
    const { client, requests } = setup(
      response(202, { success: true, workflowId, message: "Started" }),
      response(200, {
        workflowId,
        workflowType: "brandKitExtraction",
        status: "RUNNING",
        startTime: "2026-12-01T00:00:00.000Z",
      }),
    );

    const job = await client.brandKits.extractFromWebsite({
      websiteUrl: "https://shop.example.com",
    });
    const status = await client.backgroundJobs.status({
      workflowId: job.workflowId,
    });
    expect(status.status).toBe("RUNNING");
    expect(requests().map(({ method }) => method)).toEqual(["POST", "GET"]);
    expect(requests()[1]?.url).toBe(
      `${API}/background-jobs/brand%3Aextract-1/status`,
    );
  });
});

describe("catalog product IDs", () => {
  it("keeps an ID with reserved characters in one path segment", async () => {
    const { client, requests } = setup(response(200, {}), response(200, {}));

    await client.catalogProducts.upsert({ externalId: "MUG/1#red ?", ...tote });
    await client.catalogProducts.archive({ externalId: "MUG/1#red ?" });

    expect(requests().map(({ url }) => url)).toEqual([
      `${API}/catalog-products/by-external-id/MUG%2F1%23red%20%3F`,
      `${API}/catalog-products/by-external-id/MUG%2F1%23red%20%3F/archive`,
    ]);
  });
});

describe("replies the API refuses", () => {
  it("throws ConflictError without a retry when the customer has written again", async () => {
    const { client, requests } = setup(
      response(409, {
        errorCode: "CONFLICT",
        message: "The customer has written again.",
        details: { reason: "conversation_changed" },
      }),
    );

    await expect(
      client.conversations.reply({
        id: CONVERSATION_ID,
        text: "It ships today.",
        answersEmailId: RECEIVED_EMAIL_ID,
      }),
    ).rejects.toBeInstanceOf(Segmentflow.ConflictError);
    expect(requests()).toHaveLength(1);
  });
});

describe("store operation errors and results", () => {
  it("tells accepted and rejected batch orders apart by status", async () => {
    const { client } = setup(
      response(202, {
        results: [
          {
            index: 0,
            status: "accepted",
            eventId: ENROLLMENT_ID,
            profileId: PROFILE_ID,
            outcome: "created",
            matchedJourneys: 0,
            enrolledJourneys: 0,
            skippedJourneys: 0,
          },
          {
            index: 1,
            status: "rejected",
            code: "order_not_found",
            message: "The order isn't stored.",
          },
        ],
        summary: { accepted: 1, rejected: 1 },
      }),
    );

    const { results } = await client.events.batchTrackOrderTransactions({
      transactions: [
        { ...order, lineItems: [...order.lineItems] },
        { ...refund, orderId: "unknown" },
      ],
    });

    expect(
      results.map((result) =>
        result.status === "accepted" ? result.outcome : result.code,
      ),
    ).toEqual(["created", "order_not_found"]);
  });

  it("throws ForbiddenError when no AI Credits are left to enrich a product", async () => {
    const { client } = setup(
      response(403, {
        errorCode: "AI_ALLOWANCE_EXHAUSTED",
        message: "No AI Credits left.",
      }),
    );

    await expect(
      client.catalogProducts.enrich({ id: PRODUCT_ID }),
    ).rejects.toBeInstanceOf(Segmentflow.ForbiddenError);
  });

  it("throws NotFoundError for a Journey key that doesn't exist", async () => {
    const { client } = setup(
      response(404, { errorCode: "NOT_FOUND", message: "Journey not found" }),
    );

    await expect(
      client.journeys.trigger({
        journeyKey: "missing",
        profile: { profileId: PROFILE_ID },
      }),
    ).rejects.toBeInstanceOf(Segmentflow.NotFoundError);
  });
});
