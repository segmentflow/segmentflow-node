import type * as Segmentflow from "./generated/api/index";
import { WebhookEndpointsClient as GeneratedClient } from "./generated/api/resources/webhookEndpoints/client/Client";

/** Never replay a mutation after an ambiguous result, especially a secret rotation. */
export class WebhookEndpointsClient extends GeneratedClient {
  public override create(
    request: Segmentflow.CreateWebhookEndpointsRequest,
    options?: GeneratedClient.RequestOptions,
  ) {
    return super.create(request, { ...options, maxRetries: 0 });
  }

  public override update(
    request: Segmentflow.UpdateWebhookEndpointsRequest,
    options?: GeneratedClient.RequestOptions,
  ) {
    return super.update(request, { ...options, maxRetries: 0 });
  }

  public override delete(
    request: Segmentflow.DeleteWebhookEndpointsRequest,
    options?: GeneratedClient.RequestOptions,
  ) {
    return super.delete(request, { ...options, maxRetries: 0 });
  }

  public override rotateSecret(
    request: Segmentflow.RotateSecretWebhookEndpointsRequest,
    options?: GeneratedClient.RequestOptions,
  ) {
    return super.rotateSecret(request, { ...options, maxRetries: 0 });
  }

  public override test(
    request: Segmentflow.TestWebhookEndpointsRequest,
    options?: GeneratedClient.RequestOptions,
  ) {
    return super.test(request, { ...options, maxRetries: 0 });
  }

  public override resendDelivery(
    request: Segmentflow.ResendDeliveryWebhookEndpointsRequest,
    options?: GeneratedClient.RequestOptions,
  ) {
    return super.resendDelivery(request, { ...options, maxRetries: 0 });
  }

  public override resendFailed(
    request: Segmentflow.ResendFailedWebhookEndpointsRequest,
    options?: GeneratedClient.RequestOptions,
  ) {
    return super.resendFailed(request, { ...options, maxRetries: 0 });
  }
}
