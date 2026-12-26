import type * as Segmentflow from "./generated/api/index";
import { PrivacyRequestsClient as Privacy } from "./generated/api/resources/privacyRequests/client/Client";
import { ProfilesClient as Profiles } from "./generated/api/resources/profiles/client/Client";

/** An export can finish before a retry and a second call starts a new one. */
export class PrivacyRequestsClient extends Privacy {
  /** Supply exactly one of profileId or email. */
  public override createExport(
    request: Segmentflow.CreateExportPrivacyRequestsRequest,
    options?: Privacy.RequestOptions,
  ) {
    return super.createExport(request, { ...options, maxRetries: 0 });
  }

  public override createDownloadLink(
    request: Segmentflow.CreateDownloadLinkPrivacyRequestsRequest,
    options?: Privacy.RequestOptions,
  ) {
    return super.createDownloadLink(request, { ...options, maxRetries: 0 });
  }
}

export class ProfilesClient extends Profiles {
  /** Delete 1–500 Profiles once. The default mode permanently suppresses their addresses. */
  public override batchDelete(
    request: Segmentflow.BatchDeleteProfilesRequest,
    options?: Profiles.RequestOptions,
  ) {
    return super.batchDelete(request, { ...options, maxRetries: 0 });
  }
}
