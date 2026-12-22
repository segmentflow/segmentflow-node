import type * as Segmentflow from "./generated/api/index";
import { EventsClient as GeneratedEventsClient } from "./generated/api/resources/events/client/Client";
import type * as core from "./generated/core/index";

type TrackRequest = Segmentflow.TrackEventsRequest;
type TrackOptions = GeneratedEventsClient.IdempotentRequestOptions;
type TrackResponse = core.HttpResponsePromise<Segmentflow.TrackEventsResponse>;

/**
 * Business events, orders and refunds from your server. `track` creates an
 * idempotency key when you pass none, so the SDK's automatic retries never
 * record the same event twice. Pass your own key (for example
 * `trial.started:user_42`) to stay safe across process restarts too. Orders
 * need no key: their `source` and `orderId` (plus `refundId`) identify them.
 */
export class EventsClient extends GeneratedEventsClient {
  public override track(
    request: TrackRequest,
    requestOptions?: TrackOptions,
  ): TrackResponse {
    return super.track(request, {
      ...requestOptions,
      idempotencyKey: requestOptions?.idempotencyKey ?? crypto.randomUUID(),
    });
  }
}
