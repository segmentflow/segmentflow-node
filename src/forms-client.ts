import type * as Segmentflow from "./generated/api/index";
import { FormsClient as GeneratedFormsClient } from "./generated/api/resources/forms/client/Client";
import type * as core from "./generated/core/index";

type SubmitRequest = Segmentflow.SubmitFormsRequest;
type SubmitOptions = GeneratedFormsClient.IdempotentRequestOptions;
type SubmitResponse = core.HttpResponsePromise<Segmentflow.SubmitFormsResponse>;

/**
 * Form sign-ups sent from your server. `submit` creates an idempotency key
 * when you pass none, so the SDK's automatic retries never sign a visitor up
 * twice. Pass your own key (for example the ID of your own sign-up record) to
 * stay safe across process restarts too.
 */
export class FormsClient extends GeneratedFormsClient {
  public override submit(
    request: SubmitRequest,
    requestOptions?: SubmitOptions,
  ): SubmitResponse {
    return super.submit(request, {
      ...requestOptions,
      idempotencyKey: requestOptions?.idempotencyKey ?? crypto.randomUUID(),
    });
  }
}
