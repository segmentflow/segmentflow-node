import type * as Segmentflow from "./generated/api/index";
import { JourneysClient as GeneratedJourneysClient } from "./generated/api/resources/journeys/client/Client";
import type * as core from "./generated/core/index";

type TriggerRequest = Segmentflow.TriggerJourneysRequest;
type TriggerOptions = GeneratedJourneysClient.IdempotentRequestOptions;
type TriggerResponse =
  core.HttpResponsePromise<Segmentflow.TriggerJourneysResponse>;

/**
 * Journeys started from your server. `trigger` creates an idempotency key when
 * you pass none, so the SDK's automatic retries never start the same Journey
 * twice. Pass your own key (for example `onboarding:user_42`) to stay safe
 * across process restarts too.
 */
export class JourneysClient extends GeneratedJourneysClient {
  public override trigger(
    request: TriggerRequest,
    requestOptions?: TriggerOptions,
  ): TriggerResponse {
    return super.trigger(request, {
      ...requestOptions,
      idempotencyKey: requestOptions?.idempotencyKey ?? crypto.randomUUID(),
    });
  }
}
