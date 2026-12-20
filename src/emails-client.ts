import type * as Segmentflow from "./generated/api/index";
import { EmailsClient as GeneratedEmailsClient } from "./generated/api/resources/emails/client/Client";
import type * as core from "./generated/core/index";
import { renderJsxEmail, type JsxEmailElement } from "./jsx-email";
import { renderReactEmail, type ReactEmailElement } from "./react-email";

type GenerateRequest = Segmentflow.GenerateEmailsRequest;
type GenerateResponse = Segmentflow.GenerateEmailsResponse;
type Selection = Exclude<GenerateResponse, { status: "created" }>;
type SendRequest = Segmentflow.SendEmailsRequest;
type SendOptions = GeneratedEmailsClient.IdempotentRequestOptions;
type SendResponse = core.HttpResponsePromise<Segmentflow.SendEmailsResponse>;

export type SendJsxEmailRequest = Omit<
  SendRequest,
  "content" | "purpose" | "subject" | "templateId" | "templateKey"
> & {
  /** The email component, with its variables as props: `<Receipt order={order} />`. */
  jsxEmail: JsxEmailElement;
  /** `transactional` for receipts and password resets; `marketing` and `newsletter` need `subscriptionGroupId`. */
  purpose: NonNullable<SendRequest["purpose"]>;
  subject: string;
};

export type SendReactEmailRequest = Omit<SendJsxEmailRequest, "jsxEmail"> & {
  /** The email component, with its variables as props: `<Welcome name={name} />`. */
  react: ReactEmailElement;
};

/**
 * Email sends. `send` creates an idempotency key when you pass none, so the
 * SDK's automatic retries never send the same email twice. Pass your own key
 * (for example `order-1042-receipt`) to stay safe across process restarts too.
 */
export class EmailsClient extends GeneratedEmailsClient {
  /** Select a saved Template by default, or explicitly create a one-credit preview. */
  public override generate(
    request: GenerateRequest & { mode: "create" },
    requestOptions?: SendOptions,
  ): core.HttpResponsePromise<Segmentflow.GenerateEmailsResponse.Created>;
  public override generate(
    request: GenerateRequest & { mode?: "select" },
    requestOptions?: GeneratedEmailsClient.RequestOptions,
  ): core.HttpResponsePromise<Selection>;
  public override generate(
    request: GenerateRequest,
    requestOptions?: SendOptions,
  ): core.HttpResponsePromise<GenerateResponse>;
  public override generate(
    request: GenerateRequest,
    requestOptions?: SendOptions,
  ): core.HttpResponsePromise<GenerateResponse> {
    if (request.mode !== "create") return super.generate(request, requestOptions);
    return super.generate(request, {
      ...requestOptions,
      timeoutInSeconds: requestOptions?.timeoutInSeconds ?? this._options.timeoutInSeconds ?? 150,
      idempotencyKey: requestOptions?.idempotencyKey ?? crypto.randomUUID(),
    });
  }

  public override send(
    request: SendRequest = {},
    requestOptions?: SendOptions,
  ): SendResponse {
    return super.send(request, {
      ...requestOptions,
      idempotencyKey: requestOptions?.idempotencyKey ?? crypto.randomUUID(),
    });
  }

  /** Renders a jsx-email component on your server and sends the result. */
  public async sendJsxEmail(
    request: SendJsxEmailRequest,
    requestOptions?: SendOptions,
  ): Promise<Segmentflow.SendEmailsResponse> {
    const { jsxEmail, ...envelope } = request;
    const content = await renderJsxEmail(jsxEmail);
    return this.send({ ...envelope, content }, requestOptions);
  }

  /**
   * Renders a React Email component on your server with `@react-email/render`
   * and sends the result, for emails with lists or conditions that an
   * Uploaded Template's placeholders can't express.
   */
  public async sendReactEmail(
    request: SendReactEmailRequest,
    requestOptions?: SendOptions,
  ): Promise<Segmentflow.SendEmailsResponse> {
    const { react, ...envelope } = request;
    const content = await renderReactEmail(react);
    return this.send({ ...envelope, content }, requestOptions);
  }
}
