import { PrivacyRequestsClient, ProfilesClient } from "./privacy-client";
import { WebhookEndpointsClient } from "./webhook-endpoints-client";
import { BroadcastsClient } from "./broadcasts-client";
import { ConversationsClient } from "./conversations-client";
import { EmailsClient } from "./emails-client";
import { EventsClient } from "./events-client";
import { FormsClient } from "./forms-client";
import { SegmentflowClient as GeneratedClient } from "./generated/Client";
import { SegmentflowError } from "./generated/errors/index";
import { JourneysClient } from "./journeys-client";
import { SDK_VERSION } from "./version";
import { TemplatesClient } from "./templates-client";
import { webhooks } from "./webhooks";

const API_KEY_ENV = "SEGMENTFLOW_API_KEY";

export type SegmentflowClientOptions = Omit<
  GeneratedClient.Options,
  "apiKey"
> & {
  /** Defaults to the `SEGMENTFLOW_API_KEY` environment variable. */
  apiKey?: string;
  /**
   * An API Key can send email as your Organization, so the client refuses to
   * run in a browser. Set this only if you understand that risk.
   */
  dangerouslyAllowBrowser?: boolean;
};

function readApiKeyFromEnv(): string | undefined {
  return globalThis.process?.env?.[API_KEY_ENV] || undefined;
}

function isBrowser(): boolean {
  return (
    typeof window !== "undefined" && typeof window.document !== "undefined"
  );
}

/**
 * Segmentflow API client for your server.
 *
 * ```ts
 * const segmentflow = new SegmentflowClient(); // reads SEGMENTFLOW_API_KEY
 * await segmentflow.emails.send({
 *   templateKey: "receipt",
 *   from: "Acme <orders@acme.com>",
 *   to: { email },
 *   data: { orderId },
 * });
 * ```
 */
export class SegmentflowClient extends GeneratedClient {
  private privacyClient: PrivacyRequestsClient | undefined;
  private profileClient: ProfilesClient | undefined;
  private webhookEndpointsClient: WebhookEndpointsClient | undefined;
  private broadcastsClient: BroadcastsClient | undefined;
  private conversationsClient: ConversationsClient | undefined;
  private emailsClient: EmailsClient | undefined;
  private eventsClient: EventsClient | undefined;
  private formsClient: FormsClient | undefined;
  private journeysClient: JourneysClient | undefined;
  private templatesClient: TemplatesClient | undefined;

  public constructor(options: SegmentflowClientOptions = {}) {
    const {
      apiKey = readApiKeyFromEnv(),
      dangerouslyAllowBrowser,
      ...rest
    } = options;
    if (!apiKey) {
      throw new SegmentflowError({
        message: `Missing Segmentflow API key. Pass { apiKey } or set ${API_KEY_ENV}.`,
      });
    }
    if (isBrowser() && !dangerouslyAllowBrowser) {
      throw new SegmentflowError({
        message:
          "SegmentflowClient runs on your server only: an API Key in browser code lets anyone send email as your Organization. Call Segmentflow from a server route instead.",
      });
    }
    super({
      ...rest,
      apiKey,
      headers: { "X-Segmentflow-Sdk": `node/${SDK_VERSION}`, ...rest.headers },
    });
  }

  public override get privacyRequests(): PrivacyRequestsClient {
    this.privacyClient ??= new PrivacyRequestsClient(this._options);
    return this.privacyClient;
  }

  public override get profiles(): ProfilesClient {
    this.profileClient ??= new ProfilesClient(this._options);
    return this.profileClient;
  }

  public override get webhookEndpoints(): WebhookEndpointsClient {
    this.webhookEndpointsClient ??= new WebhookEndpointsClient(this._options);
    return this.webhookEndpointsClient;
  }

  public override get broadcasts(): BroadcastsClient {
    this.broadcastsClient ??= new BroadcastsClient(this._options);
    return this.broadcastsClient;
  }

  public override get conversations(): ConversationsClient {
    this.conversationsClient ??= new ConversationsClient(this._options);
    return this.conversationsClient;
  }

  public override get emails(): EmailsClient {
    this.emailsClient ??= new EmailsClient(this._options);
    return this.emailsClient;
  }

  public override get events(): EventsClient {
    this.eventsClient ??= new EventsClient(this._options);
    return this.eventsClient;
  }

  public override get forms(): FormsClient {
    this.formsClient ??= new FormsClient(this._options);
    return this.formsClient;
  }

  public override get journeys(): JourneysClient {
    this.journeysClient ??= new JourneysClient(this._options);
    return this.journeysClient;
  }

  public override get templates(): TemplatesClient {
    this.templatesClient ??= new TemplatesClient(this._options);
    return this.templatesClient;
  }

  /**
   * `webhooks.verify(body, headers)` checks a webhook request's signature and
   * timestamp and returns the typed event. It needs no API key: servers that
   * only receive webhooks can import `verifyWebhook` instead.
   */
  public get webhooks(): typeof webhooks {
    return webhooks;
  }
}
