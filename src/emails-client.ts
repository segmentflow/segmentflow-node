import type * as Segmentflow from "./generated/api/index";
import { EmailsClient as GeneratedEmailsClient } from "./generated/api/resources/emails/client/Client";
import type * as core from "./generated/core/index";
import { renderJsxEmail, type JsxEmailElement } from "./jsx-email";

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

/**
 * Email sends. `send` creates an idempotency key when you pass none, so the
 * SDK's automatic retries never send the same email twice. Pass your own key
 * (for example `order-1042-receipt`) to stay safe across process restarts too.
 */
export class EmailsClient extends GeneratedEmailsClient {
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
}
