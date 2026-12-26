import type * as Segmentflow from "./generated/api/index";
import { BroadcastsClient as GeneratedBroadcastsClient } from "./generated/api/resources/broadcasts/client/Client";

/** The API cannot deduplicate Broadcast creation, including scheduled sends. */
export class BroadcastsClient extends GeneratedBroadcastsClient {
  public override create(
    request: Segmentflow.CreateBroadcastsRequest,
    options?: GeneratedBroadcastsClient.RequestOptions,
  ) {
    return super.create(request, { ...options, maxRetries: 0 });
  }
}
