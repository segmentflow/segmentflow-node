import type * as Segmentflow from "./generated/api/index";
import { ConversationsClient as GeneratedConversationsClient } from "./generated/api/resources/conversations/client/Client";
import type * as core from "./generated/core/index";

type ReplyRequest = Segmentflow.ReplyToConversationRequestInput;
type ReplyOptions = GeneratedConversationsClient.IdempotentRequestOptions;
type ReplyResponse =
  core.HttpResponsePromise<Segmentflow.ExternalConversationReply>;

/**
 * The email threads in your Mailboxes. `reply` creates an idempotency key when
 * you pass none, so the SDK's automatic retries never answer a customer twice.
 * Pass your own key (for example the received email's id) to stay safe across
 * process restarts and repeated webhooks too.
 */
export class ConversationsClient extends GeneratedConversationsClient {
  public override reply(
    request: ReplyRequest,
    requestOptions?: ReplyOptions,
  ): ReplyResponse {
    return super.reply(request, {
      ...requestOptions,
      idempotencyKey: requestOptions?.idempotencyKey ?? crypto.randomUUID(),
    });
  }
}
