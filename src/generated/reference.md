# Reference
## Profiles
<details><summary><code>client.profiles.<a href="/src/api/resources/profiles/client/Client.ts">list</a>({ ...params }) -> Segmentflow.ProfileListResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Get paginated list of Profiles with optional filtering
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.profiles.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.ProfileListRequestInput` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ProfilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.profiles.<a href="/src/api/resources/profiles/client/Client.ts">batchDelete</a>({ ...params }) -> Segmentflow.BatchDeleteProfilesResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Delete multiple Profiles and cascade to related tables. By default (`mode: erase`) their email addresses are blocked from coming back; `mode: remove` blocks only those of people who unsubscribed.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.profiles.batchDelete({
    ids: ["ids"]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.BatchDeleteProfilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ProfilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.profiles.<a href="/src/api/resources/profiles/client/Client.ts">upsert</a>({ ...params }) -> Segmentflow.UpsertProfilesResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Push one of your app's users into Segmentflow, for example when they sign up. Segmentflow creates their Profile, or updates it when the email address or externalCustomerId is already known, so pushing the same person again never makes a duplicate. Send email, international phone or both. A number alone never selects an existing Profile. Include a stable externalCustomerId for retries. With email it defaults to subscribing them to your Newsletter subscription group, so your newsletters and Broadcasts reach them; a person who unsubscribed stays unsubscribed. With `segment`, it adds them to that static Segment, creating it the first time, and starts its Journeys. An API Key made for an AI assistant must set `startJourneys` to false; otherwise it gets 403 AI_ASSISTANT_KEY_CANNOT_SEND. Repeating a phone-only request without a linked customer ID returns a conflict.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.profiles.upsert();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.UpsertProfilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ProfilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.profiles.<a href="/src/api/resources/profiles/client/Client.ts">batchUpsert</a>({ ...params }) -> Segmentflow.BatchUpsertProfilesResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Push up to 100 of your app's users at once, for example to add the users you already have. Each person is handled like a single push, one by one in request order, with one result each: a person who can't be added is rejected without stopping the rest. Set `startJourneys` to false on each person when you backfill, or when the API Key was made for an AI assistant: otherwise that key gets 403 AI_ASSISTANT_KEY_CANNOT_SEND before anyone is written. A `segment` key that names a rule-based Segment refuses the whole batch with 400 before anyone is written. Sending a batch again is safe.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.profiles.batchUpsert({
    profiles: [{}]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.BatchUpsertProfilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ProfilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.profiles.<a href="/src/api/resources/profiles/client/Client.ts">get</a>({ ...params }) -> Segmentflow.Profile</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Get a single Profile by ID
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.profiles.get({
    profileId: "profileId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetProfilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ProfilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.profiles.<a href="/src/api/resources/profiles/client/Client.ts">delete</a>({ ...params }) -> Segmentflow.DeleteProfilesResponse | null</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Delete a single Profile and cascade to related tables. By default (`mode=erase`) its email address is blocked from coming back; `mode=remove` blocks it only if the person unsubscribed.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.profiles.delete({
    profileId: "profileId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.DeleteProfilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ProfilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.profiles.<a href="/src/api/resources/profiles/client/Client.ts">update</a>({ ...params }) -> Segmentflow.Profile</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Add a first email address to a phone-only Profile, or set a Profile's phone, language (BCP-47) or country (ISO 3166-1 alpha-2). Changing a phone number does not change marketing permissions. Manual language and country edits take priority over imports and syncs. Values can be changed but not cleared. Returns the updated Profile.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.profiles.update({
    profileId: "profileId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.UpdateProfilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ProfilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.profiles.<a href="/src/api/resources/profiles/client/Client.ts">editProperties</a>({ ...params }) -> Segmentflow.Profile</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Set or remove one Profile's own properties. Each value is saved as a manual edit, which later imports and integration syncs don't overwrite; a removed value is deleted. The same rules as a bulk edit apply: system, computed, identity and order properties can't be edited, language and country are changed with `PATCH /profiles/{profileId}`, and a new property is created only when a change sets `createProperty`. All changes apply together, or none do. The edit is applied at once and can't be undone. Returns the updated Profile.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.profiles.editProperties({
    profileId: "profileId",
    changes: [{
            type: "set",
            propertyName: "propertyName",
            value: "value"
        }]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.EditPropertiesProfilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ProfilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.profiles.<a href="/src/api/resources/profiles/client/Client.ts">getSubscriptions</a>({ ...params }) -> Segmentflow.ControlProfileSubscriptionsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Get subscription group statuses for a Profile
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.profiles.getSubscriptions({
    profileId: "profileId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetSubscriptionsProfilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ProfilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## SubscriptionGroups
<details><summary><code>client.subscriptionGroups.<a href="/src/api/resources/subscriptionGroups/client/Client.ts">list</a>() -> Segmentflow.ListSubscriptionGroupsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

List the email topics customers can join or leave on the email preferences page.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.subscriptionGroups.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `SubscriptionGroupsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.subscriptionGroups.<a href="/src/api/resources/subscriptionGroups/client/Client.ts">create</a>({ ...params }) -> Segmentflow.CreateSubscriptionGroupsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Create a subscription group. Nobody is subscribed to a new OptIn group until they join through a form or the email preferences page. Returns 400 when the name is taken, reserved for a default group, or Transactional.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.subscriptionGroups.create({
    name: "name"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.CreateSubscriptionGroupsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SubscriptionGroupsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.subscriptionGroups.<a href="/src/api/resources/subscriptionGroups/client/Client.ts">get</a>({ ...params }) -> Segmentflow.GetSubscriptionGroupsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieve one subscription group by id.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.subscriptionGroups.get({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetSubscriptionGroupsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SubscriptionGroupsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.subscriptionGroups.<a href="/src/api/resources/subscriptionGroups/client/Client.ts">update</a>({ ...params }) -> Segmentflow.UpdateSubscriptionGroupsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Update a subscription group's name, description, type or visibility. Returns 400 when the update would rename a default group or give another group a default group's name.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.subscriptionGroups.update({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.UpdateSubscriptionGroupsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SubscriptionGroupsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.subscriptionGroups.<a href="/src/api/resources/subscriptionGroups/client/Client.ts">delete</a>({ ...params }) -> void</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Delete a subscription group. Returns 400 for a default group, and 409 while a Scheduled, Running, Paused or Broadcast Journey uses it or it holds any subscribe or unsubscribe records. To retire a group that holds records, set isActive to false instead.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.subscriptionGroups.delete({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.DeleteSubscriptionGroupsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SubscriptionGroupsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Assets
<details><summary><code>client.assets.<a href="/src/api/resources/assets/client/Client.ts">list</a>() -> Segmentflow.ListAssetsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.assets.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `AssetsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.assets.<a href="/src/api/resources/assets/client/Client.ts">create</a>({ ...params }) -> Segmentflow.CreateAssetsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.assets.create({
    filename: "filename",
    s3Key: "s3Key",
    contentType: "contentType",
    size: 1.1
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.CreateAssetsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `AssetsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.assets.<a href="/src/api/resources/assets/client/Client.ts">getUploadUrl</a>({ ...params }) -> Segmentflow.GetUploadUrlAssetsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.assets.getUploadUrl({
    filename: "filename",
    contentType: "image/jpeg",
    size: 1.1
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetUploadUrlAssetsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `AssetsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.assets.<a href="/src/api/resources/assets/client/Client.ts">delete</a>({ ...params }) -> Segmentflow.DeleteAssetsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.assets.delete({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.DeleteAssetsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `AssetsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.assets.<a href="/src/api/resources/assets/client/Client.ts">updateMetadata</a>({ ...params }) -> Segmentflow.UpdateMetadataAssetsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.assets.updateMetadata({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.UpdateMetadataAssetsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `AssetsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.assets.<a href="/src/api/resources/assets/client/Client.ts">bulkEnrich</a>({ ...params }) -> Segmentflow.BulkEnrichAssetsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.assets.bulkEnrich({
    ids: ["ids"]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.BulkEnrichAssetsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `AssetsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.assets.<a href="/src/api/resources/assets/client/Client.ts">enrich</a>({ ...params }) -> Segmentflow.EnrichAssetsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.assets.enrich({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.EnrichAssetsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `AssetsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.assets.<a href="/src/api/resources/assets/client/Client.ts">requestUpload</a>({ ...params }) -> Segmentflow.RequestUploadAssetsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.assets.requestUpload({
    filename: "filename",
    contentType: "contentType",
    size: 1
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.RequestUploadAssetsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `AssetsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.assets.<a href="/src/api/resources/assets/client/Client.ts">finalize</a>({ ...params }) -> Segmentflow.FinalizeAssetsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.assets.finalize({
    assetId: "assetId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.FinalizeAssetsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `AssetsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## BackgroundJobs
<details><summary><code>client.backgroundJobs.<a href="/src/api/resources/backgroundJobs/client/Client.ts">status</a>({ ...params }) -> Segmentflow.StatusBackgroundJobsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Describe a Temporal-backed background job owned by the active organization using its native execution status.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.backgroundJobs.status({
    workflowId: "workflowId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.StatusBackgroundJobsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `BackgroundJobsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## BrandKits
<details><summary><code>client.brandKits.<a href="/src/api/resources/brandKits/client/Client.ts">list</a>() -> Segmentflow.ListBrandKitsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.brandKits.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `BrandKitsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.brandKits.<a href="/src/api/resources/brandKits/client/Client.ts">create</a>({ ...params }) -> Segmentflow.CreateBrandKitsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.brandKits.create({
    name: "name"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.CreateBrandKitsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `BrandKitsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.brandKits.<a href="/src/api/resources/brandKits/client/Client.ts">get</a>({ ...params }) -> Segmentflow.GetBrandKitsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.brandKits.get({
    brandId: "brandId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetBrandKitsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `BrandKitsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.brandKits.<a href="/src/api/resources/brandKits/client/Client.ts">update</a>({ ...params }) -> Segmentflow.UpdateBrandKitsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.brandKits.update({
    brandId: "brandId",
    expectedRevision: 3,
    saveId: "01936f4e-8c2a-7b3d-9e1f-2a3b4c5d6e7f",
    brandKit: {}
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.UpdateBrandKitsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `BrandKitsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.brandKits.<a href="/src/api/resources/brandKits/client/Client.ts">delete</a>({ ...params }) -> Segmentflow.DeleteBrandKitsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.brandKits.delete({
    brandId: "brandId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.DeleteBrandKitsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `BrandKitsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.brandKits.<a href="/src/api/resources/brandKits/client/Client.ts">rename</a>({ ...params }) -> Segmentflow.RenameBrandKitsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.brandKits.rename({
    brandId: "brandId",
    name: "name"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.RenameBrandKitsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `BrandKitsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.brandKits.<a href="/src/api/resources/brandKits/client/Client.ts">clear</a>({ ...params }) -> Segmentflow.ClearBrandKitsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.brandKits.clear({
    brandId: "brandId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.ClearBrandKitsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `BrandKitsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.brandKits.<a href="/src/api/resources/brandKits/client/Client.ts">setDefault</a>({ ...params }) -> Segmentflow.SetDefaultBrandKitsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.brandKits.setDefault({
    brandId: "brandId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.SetDefaultBrandKitsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `BrandKitsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.brandKits.<a href="/src/api/resources/brandKits/client/Client.ts">extractionProgress</a>({ ...params }) -> Segmentflow.ExtractionProgressBrandKitsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Query step-level progress for the brand kit extraction workflow. Returns the current step, completed steps, and completion/failure state. Falls back to a DB-derived summary when the workflow has completed and no longer exists in Temporal.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.brandKits.extractionProgress({
    brandId: "brandId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.ExtractionProgressBrandKitsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `BrandKitsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.brandKits.<a href="/src/api/resources/brandKits/client/Client.ts">extract</a>({ ...params }) -> Segmentflow.ExtractBrandKitsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.brandKits.extract({
    brandId: "brandId",
    websiteUrl: "websiteUrl"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.ExtractBrandKitsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `BrandKitsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.brandKits.<a href="/src/api/resources/brandKits/client/Client.ts">extractFromWebsite</a>({ ...params }) -> Segmentflow.ExtractFromWebsiteBrandKitsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.brandKits.extractFromWebsite({
    websiteUrl: "websiteUrl"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.ExtractFromWebsiteBrandKitsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `BrandKitsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## CatalogProducts
<details><summary><code>client.catalogProducts.<a href="/src/api/resources/catalogProducts/client/Client.ts">list</a>({ ...params }) -> Segmentflow.ExternalProductListResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.catalogProducts.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.ListCatalogProductsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CatalogProductsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.catalogProducts.<a href="/src/api/resources/catalogProducts/client/Client.ts">listUnmatchedOrderItems</a>() -> Segmentflow.ListUnmatchedOrderItemsCatalogProductsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Counts, per source, the recent order items that matched no catalog product, with the product IDs or SKUs the most of them named. An order item matches a product from the same source by your product ID, or by SKU when the item has no product ID. Unmatched items still count in order totals and revenue, but not in bestsellers or product picks. The count runs nightly over the last 90 days of orders, so after you add the missing products or fix the IDs, the next count matches past orders again.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.catalogProducts.listUnmatchedOrderItems();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `CatalogProductsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.catalogProducts.<a href="/src/api/resources/catalogProducts/client/Client.ts">get</a>({ ...params }) -> Segmentflow.GetCatalogProductsResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.catalogProducts.get({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetCatalogProductsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CatalogProductsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.catalogProducts.<a href="/src/api/resources/catalogProducts/client/Client.ts">batchEnrich</a>({ ...params }) -> Segmentflow.BatchEnrichCatalogProductsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Starts an AI job that fills in thin descriptions, categories and tags of up to 10 catalog products. Paid: each call costs 1 AI Credit, and fails with a 403 `AI_ALLOWANCE_EXHAUSTED` when none are left.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.catalogProducts.batchEnrich({
    ids: ["ids"]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.BatchEnrichCatalogProductsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CatalogProductsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.catalogProducts.<a href="/src/api/resources/catalogProducts/client/Client.ts">enrich</a>({ ...params }) -> Segmentflow.EnrichCatalogProductsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Starts an AI job that fills in a catalog product's thin description, category and tags. Paid: each call costs 1 AI Credit, and fails with a 403 `AI_ALLOWANCE_EXHAUSTED` when none are left. For several products, the batch call costs 1 AI Credit for up to 10.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.catalogProducts.enrich({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.EnrichCatalogProductsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CatalogProductsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.catalogProducts.<a href="/src/api/resources/catalogProducts/client/Client.ts">upsert</a>({ ...params }) -> Segmentflow.UpsertCatalogProductsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates the product, or replaces its fields when a product with this ID already exists. Fields you leave out are cleared, except `status`, which becomes `active`. Products are keyed by your store's own product ID within the API source, so sending the same ID again updates the product instead of adding another. Retries are safe.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.catalogProducts.upsert({
    externalId: "8812345",
    title: "title",
    price: "19.90",
    currency: "USD",
    productUrl: "productUrl"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.UpsertCatalogProductsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CatalogProductsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.catalogProducts.<a href="/src/api/resources/catalogProducts/client/Client.ts">archive</a>({ ...params }) -> Segmentflow.ArchiveCatalogProductsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Archives a product you sent through the API. Archived products leave the catalog and stop appearing in emails. Archiving an archived product succeeds.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.catalogProducts.archive({
    externalId: "8812345"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.ArchiveCatalogProductsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CatalogProductsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.catalogProducts.<a href="/src/api/resources/catalogProducts/client/Client.ts">batchUpsert</a>({ ...params }) -> Segmentflow.BatchUpsertCatalogProductsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates or updates up to 100 products by your product IDs. The batch is saved as a whole: when one product is invalid, none are saved. Products are keyed by your store's own product ID within the API source, so sending the same ID again updates the product instead of adding another. Retries are safe.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.catalogProducts.batchUpsert({
    products: [{
            title: "title",
            price: "19.90",
            currency: "USD",
            productUrl: "productUrl",
            externalId: "8812345"
        }]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.BatchUpsertCatalogProductsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CatalogProductsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.catalogProducts.<a href="/src/api/resources/catalogProducts/client/Client.ts">batchArchive</a>({ ...params }) -> Segmentflow.BatchArchiveCatalogProductsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Archives up to 100 products you sent through the API, by your product IDs. IDs with no product are reported as `not_found`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.catalogProducts.batchArchive({
    externalIds: ["8812345"]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.BatchArchiveCatalogProductsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `CatalogProductsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Templates
<details><summary><code>client.templates.<a href="/src/api/resources/templates/client/Client.ts">list</a>({ ...params }) -> Segmentflow.ListTemplatesResponseItem[]</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Get the organization's email templates
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.templates.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.ListTemplatesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TemplatesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.templates.<a href="/src/api/resources/templates/client/Client.ts">create</a>({ ...params }) -> Segmentflow.CreateTemplatesResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.templates.create({
    name: "name",
    type: "type"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.CreateTemplatesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TemplatesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.templates.<a href="/src/api/resources/templates/client/Client.ts">assignTemplateGroup</a>({ ...params }) -> Segmentflow.AssignTemplateGroupTemplatesResponse | null</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.templates.assignTemplateGroup({
    id: "id",
    assignment: null
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.AssignTemplateGroupTemplatesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TemplatesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.templates.<a href="/src/api/resources/templates/client/Client.ts">getByKey</a>({ ...params }) -> Segmentflow.GetByKeyTemplatesResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.templates.getByKey({
    templateKey: "templateKey"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetByKeyTemplatesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TemplatesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.templates.<a href="/src/api/resources/templates/client/Client.ts">upload</a>({ ...params }) -> Segmentflow.UploadTemplatesResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Save HTML you rendered in code (with jsx-email, React Email or any other tool) as an Uploaded Template under this key. Mark the values each send fills in with `{{data.<path>}}` placeholders; `emails.send({ templateKey, data })` fills them. Uploading again with the same key adds a version, or changes nothing when the content is the same, so you can upload on every deploy. Segmentflow never runs your code, and Uploaded Templates can't be edited in Segmentflow. A key that belongs to a template made in Segmentflow is refused with `409` `TEMPLATE_KEY_IN_USE`, a name another template uses in that language with `409` `TEMPLATE_NAME_IN_USE`, and an invalid upload with `400` listing every problem in `details.issues`.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.templates.upload({
    templateKey: "templateKey",
    name: "name",
    purpose: "Transactional",
    subject: "subject",
    html: "html"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.UploadTemplatesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TemplatesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.templates.<a href="/src/api/resources/templates/client/Client.ts">get</a>({ ...params }) -> Segmentflow.GetTemplatesResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.templates.get({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetTemplatesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TemplatesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.templates.<a href="/src/api/resources/templates/client/Client.ts">update</a>({ ...params }) -> Segmentflow.UpdateTemplatesResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Saves the template under the revision rule: send the `expectedRevision` the save started from and a `saveId`. Any change, a rename included, moves the revision; the answer carries the new `revision`. A save from an older revision writes nothing and is refused with 409 `STALE_REVISION`, naming the revision that is current, the save id that made it, when and who.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.templates.update({
    id: "id",
    expectedRevision: 3,
    saveId: "01936f4e-8c2a-7b3d-9e1f-2a3b4c5d6e7f"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.UpdateTemplatesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TemplatesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.templates.<a href="/src/api/resources/templates/client/Client.ts">delete</a>({ ...params }) -> Segmentflow.DeleteTemplatesResponse | null</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes the template. A template in a Template group leaves the group: when it is the group's fallback language, `nextFallbackLocale` or the first remaining language becomes the fallback, and when it is the group's last template the group is deleted too, unless a Journey, a Broadcast or sent emails use the group (409 `TEMPLATE_GROUP_IN_USE`). A template a Journey, Broadcast, Newsletter or campaign draft uses, the Calendar Template, or one emails were sent with is refused with 409 `TEMPLATE_IN_USE`; the message names what uses it. Archive it instead.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.templates.delete({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.DeleteTemplatesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TemplatesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.templates.<a href="/src/api/resources/templates/client/Client.ts">duplicate</a>({ ...params }) -> Segmentflow.DuplicateTemplatesResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Create an editable copy of an existing template in the current organization
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.templates.duplicate({
    id: "id",
    body: {}
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.DuplicateTemplatesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TemplatesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.templates.<a href="/src/api/resources/templates/client/Client.ts">archive</a>({ ...params }) -> Segmentflow.ArchiveTemplatesResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.templates.archive({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.ArchiveTemplatesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TemplatesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.templates.<a href="/src/api/resources/templates/client/Client.ts">unarchive</a>({ ...params }) -> Segmentflow.UnarchiveTemplatesResponse</code></summary>
<dl>
<dd>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.templates.unarchive({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.UnarchiveTemplatesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `TemplatesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Broadcasts
<details><summary><code>client.broadcasts.<a href="/src/api/resources/broadcasts/client/Client.ts">create</a>({ ...params }) -> Segmentflow.CreateBroadcastsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Create a Broadcast for a Segment. Inline content creates a saved Email Template first; templateId reuses an existing Template. Set send=true to send immediately, or combine send=true with scheduledAt to schedule. An API Key made for an AI assistant can only create drafts: send=true returns 403 AI_ASSISTANT_KEY_CANNOT_SEND.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.broadcasts.create();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.CreateBroadcastsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `BroadcastsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.broadcasts.<a href="/src/api/resources/broadcasts/client/Client.ts">get</a>({ ...params }) -> Segmentflow.GetBroadcastsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieve a read-safe Broadcast status handle by id.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.broadcasts.get({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetBroadcastsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `BroadcastsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.broadcasts.<a href="/src/api/resources/broadcasts/client/Client.ts">stats</a>({ ...params }) -> Segmentflow.StatsBroadcastsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieve aggregate delivery and engagement stats for a Broadcast.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.broadcasts.stats({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.StatsBroadcastsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `BroadcastsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Segments
<details><summary><code>client.segments.<a href="/src/api/resources/segments/client/Client.ts">get</a>({ ...params }) -> Segmentflow.GetSegmentsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Retrieve a read-safe Segment status and membership count by stable developer key.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.segments.get({
    segmentKey: "segmentKey"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetSegmentsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SegmentsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.segments.<a href="/src/api/resources/segments/client/Client.ts">preview</a>({ ...params }) -> Segmentflow.PreviewSegmentsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Preview the current matched profile count for a Segment by stable developer key.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.segments.preview({
    segmentKey: "segmentKey"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.PreviewSegmentsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SegmentsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Journeys
<details><summary><code>client.journeys.<a href="/src/api/resources/journeys/client/Client.ts">trigger</a>({ ...params }) -> Segmentflow.TriggerJourneysResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Trigger one active API-triggerable Journey by stable developer key and return a Journey enrollment handle. An API Key made for an AI assistant can't: it gets 403 AI_ASSISTANT_KEY_CANNOT_SEND.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.journeys.trigger({
    journeyKey: "journeyKey",
    profile: {
        profileId: "profileId"
    }
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.TriggerJourneysRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `JourneysClient.IdempotentRequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## JourneyEnrollments
<details><summary><code>client.journeyEnrollments.<a href="/src/api/resources/journeyEnrollments/client/Client.ts">get</a>({ ...params }) -> Segmentflow.GetJourneyEnrollmentsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Get the current status of a Journey enrollment.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.journeyEnrollments.get({
    enrollmentId: "enrollmentId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetJourneyEnrollmentsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `JourneyEnrollmentsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Emails
<details><summary><code>client.emails.<a href="/src/api/resources/emails/client/Client.ts">generate</a>({ ...params }) -> Segmentflow.GenerateEmailsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Select a saved Template for free (default), or explicitly create one email for one AI Credit with email-generation:write and an Idempotency-Key. Both modes preview with the saved Profile. Neither sends email. Keep personal details out of context.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.emails.generate({
    brandKitId: "brandKitId",
    profileId: "profileId",
    context: "context"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GenerateEmailsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EmailsClient.IdempotentRequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.emails.<a href="/src/api/resources/emails/client/Client.ts">send</a>({ ...params }) -> Segmentflow.SendEmailsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Create one EmailSend from either a saved email template or rendered JSX Email content and enqueue delivery. Rendered content must include a request subject.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.emails.send();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.SendEmailsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EmailsClient.IdempotentRequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.emails.<a href="/src/api/resources/emails/client/Client.ts">batchSend</a>({ ...params }) -> Segmentflow.BatchSendEmailsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Create or replay many independent EmailSend records. Each item has its own recipient identity, one-send data, idempotency key, and result; this is not a Broadcast, Bulk Operation, Carrier, or NewsletterIssue.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.emails.batchSend({
    items: [{
            idempotencyKey: "idempotencyKey"
        }]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.BatchSendEmailsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EmailsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.emails.<a href="/src/api/resources/emails/client/Client.ts">get</a>({ ...params }) -> Segmentflow.GetEmailsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Get the current status handle for an EmailSend.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.emails.get({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetEmailsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EmailsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Events
<details><summary><code>client.events.<a href="/src/api/resources/events/client/Client.ts">track</a>({ ...params }) -> Segmentflow.TrackEventsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Accept one server-side identified business event, persist a UserEvent, and trigger matching active Journeys.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.events.track({
    event: "event",
    profile: {}
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.TrackEventsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EventsClient.IdempotentRequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.events.<a href="/src/api/resources/events/client/Client.ts">trackOrderTransaction</a>({ ...params }) -> Segmentflow.TrackOrderTransactionEventsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Accept one order-transaction.v2 Order Transaction: a paid order with its products, or a refund of one. The source and orderId (plus refundId for a refund) identify it, so sending it again updates it instead of adding another. Orders marked historical never start a Journey.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.events.trackOrderTransaction({
    type: "order",
    source: "source",
    orderId: "orderId",
    occurredAt: "2024-01-15T09:30:00Z",
    currency: "currency",
    totals: {
        total: 1.1
    },
    customer: {}
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.TrackOrderTransactionEventsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EventsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.events.<a href="/src/api/resources/events/client/Client.ts">batchTrackOrderTransactions</a>({ ...params }) -> Segmentflow.BatchTrackOrderTransactionsEventsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Accept up to 100 order-transaction.v2 orders and refunds, one by one in request order, with one result each. Use it to import past orders marked historical. Sending a batch again is safe.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.events.batchTrackOrderTransactions({
    transactions: [{
            type: "order",
            source: "source",
            orderId: "orderId",
            occurredAt: "2024-01-15T09:30:00Z",
            currency: "currency",
            totals: {
                total: 1.1
            },
            customer: {}
        }]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.BatchTrackOrderTransactionsEventsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `EventsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Forms
<details><summary><code>client.forms.<a href="/src/api/resources/forms/client/Client.ts">submit</a>({ ...params }) -> Segmentflow.SubmitFormsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Sign a visitor up to a published Form from your server, as if they had filled in the Form on your site: Segmentflow creates or updates their Profile, records consent, adds them to the Form's Segment and starts its Journeys, such as its Sign-up email.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.forms.submit({
    formId: "formId",
    email: "email"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.SubmitFormsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `FormsClient.IdempotentRequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## PrivacyRequests
<details><summary><code>client.privacyRequests.<a href="/src/api/resources/privacyRequests/client/Client.ts">createExport</a>({ ...params }) -> Segmentflow.CreateExportPrivacyRequestsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Records an access request (GDPR Art. 15) for one Profile, found by profileId or email, and builds its data export in the background. Poll the request until its status is ready, then get a download link. Repeated requests: while the Profile already has an export pending or running, that request is returned with created false and no second export starts. Once it is ready, failed or expired, a new request starts a new export. Restricted to organization owners and admins, also while the subscription has lapsed.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.privacyRequests.createExport();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.CreateExportPrivacyRequestsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `PrivacyRequestsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.privacyRequests.<a href="/src/api/resources/privacyRequests/client/Client.ts">list</a>({ ...params }) -> Segmentflow.ListPrivacyRequestsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the organization's access (data export) and erasure requests, newest first, one page at a time. Pass nextCursor as cursor to read the next page. Restricted to organization owners and admins.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.privacyRequests.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.ListPrivacyRequestsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `PrivacyRequestsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.privacyRequests.<a href="/src/api/resources/privacyRequests/client/Client.ts">get</a>({ ...params }) -> Segmentflow.GetPrivacyRequestsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Returns one access or erasure request of the organization with its status. Restricted to organization owners and admins.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.privacyRequests.get({
    requestId: "requestId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetPrivacyRequestsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `PrivacyRequestsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.privacyRequests.<a href="/src/api/resources/privacyRequests/client/Client.ts">createDownloadLink</a>({ ...params }) -> Segmentflow.CreateDownloadLinkPrivacyRequestsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Issues a short-lived link (5 minutes) to a ready export's ZIP. Returns 409 while the export is pending or running, after it failed, once it expired (7 days after it was built), and when no data was held about the person (completed); the error's details.status says which. Returns 404 for an erasure request or another organization's request. Restricted to organization owners and admins.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.privacyRequests.createDownloadLink({
    requestId: "requestId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.CreateDownloadLinkPrivacyRequestsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `PrivacyRequestsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## WebhookEndpoints
<details><summary><code>client.webhookEndpoints.<a href="/src/api/resources/webhookEndpoints/client/Client.ts">list</a>() -> Segmentflow.ListWebhookEndpointsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the organization's webhook endpoints, oldest first, each with how many deliveries to it succeeded or failed in the last 24 hours. The signing secrets are never returned here.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.webhookEndpoints.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `WebhookEndpointsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.webhookEndpoints.<a href="/src/api/resources/webhookEndpoints/client/Client.ts">create</a>({ ...params }) -> Segmentflow.WebhookEndpointCreated</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Registers a URL to receive the listed Webhook Event types. The URL must be https:// on a public host, at most 2,048 characters, with no user name or password; its host must resolve only to public addresses. The response carries the endpoint's signing secret (`whsec_…`) once: store it to verify each request's `webhook-signature`. An organization can have 10 endpoints. Restricted to organization owners and admins.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.webhookEndpoints.create({
    url: "url",
    eventTypes: ["form.submitted"]
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.CreateWebhookEndpointsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `WebhookEndpointsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.webhookEndpoints.<a href="/src/api/resources/webhookEndpoints/client/Client.ts">get</a>({ ...params }) -> Segmentflow.WebhookEndpoint</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Returns one of the organization's webhook endpoints, without its signing secret.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.webhookEndpoints.get({
    endpointId: "endpointId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetWebhookEndpointsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `WebhookEndpointsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.webhookEndpoints.<a href="/src/api/resources/webhookEndpoints/client/Client.ts">delete</a>({ ...params }) -> Segmentflow.DeleteWebhookEndpointsResponse | null</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes the endpoint. Events not yet sent to it are dropped. Restricted to organization owners and admins.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.webhookEndpoints.delete({
    endpointId: "endpointId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.DeleteWebhookEndpointsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `WebhookEndpointsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.webhookEndpoints.<a href="/src/api/resources/webhookEndpoints/client/Client.ts">update</a>({ ...params }) -> Segmentflow.WebhookEndpoint</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Changes the endpoint's URL, description, event types or status; fields you leave out stay as they are. Send the endpoint's `revision` as `expectedRevision` to change it only if nobody else has since; otherwise the answer is a 409 `STALE_REVISION` and nothing changes. A new URL follows the same rules as on create. `disabled` stops new deliveries and ends pending ones as failed (`endpoint_disabled`). `enabled` turns the endpoint back on, including one Segmentflow disabled automatically; it then receives only events that happen from then on. Restricted to organization owners and admins.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.webhookEndpoints.update({
    endpointId: "endpointId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.UpdateWebhookEndpointsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `WebhookEndpointsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.webhookEndpoints.<a href="/src/api/resources/webhookEndpoints/client/Client.ts">rotateSecret</a>({ ...params }) -> Segmentflow.WebhookEndpointSecretRotated</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a new signing secret and returns it once. For 24 hours (until `previousSecretExpiresAt`) every request carries two `v1,` signatures in `webhook-signature`, one per secret, so a receiver verifies with either while you deploy the new one. After that only the new secret signs. Rotating again during the 24 hours drops the oldest secret at once. Restricted to organization owners and admins.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.webhookEndpoints.rotateSecret({
    endpointId: "endpointId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.RotateSecretWebhookEndpointsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `WebhookEndpointsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.webhookEndpoints.<a href="/src/api/resources/webhookEndpoints/client/Client.ts">test</a>({ ...params }) -> Segmentflow.WebhookTestEventResult</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Sends the endpoint one sample event of the given type at once, with fixed sample data and `test: true`, signed like any other event, and answers with what the endpoint answered: status, duration and up to 4 KB of the response. Any type in the catalog can be tested, whether or not the endpoint receives it, and so can a disabled endpoint. A test event is attempted once and never retried, never counts toward disabling a failing endpoint, and shows in the delivery log marked as a test. A failing endpoint is a result, not an error: the response is 200 with `status: failed`. Restricted to organization owners and admins.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.webhookEndpoints.test({
    endpointId: "endpointId",
    eventType: "form.submitted"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.TestWebhookEndpointsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `WebhookEndpointsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.webhookEndpoints.<a href="/src/api/resources/webhookEndpoints/client/Client.ts">listDeliveries</a>({ ...params }) -> Segmentflow.ListDeliveriesWebhookEndpointsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the endpoint's delivery log, newest first: each Webhook Event owed to it, with its type, event id, status, attempts and last response. Filter by `status` or `eventType`, or pass an `eventId` (the `webhook-id` your endpoint received) to find every delivery of one event. Pages with `cursor` and `limit`. Deliveries are kept for 30 days.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.webhookEndpoints.listDeliveries({
    endpointId: "endpointId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.ListDeliveriesWebhookEndpointsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `WebhookEndpointsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.webhookEndpoints.<a href="/src/api/resources/webhookEndpoints/client/Client.ts">getDelivery</a>({ ...params }) -> Segmentflow.WebhookDeliveryDetail</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Returns one delivery with the exact body it sent and every attempt: the headers sent (all but `webhook-signature`, which isn't kept), the status, duration and up to 4 KB of each response.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.webhookEndpoints.getDelivery({
    endpointId: "endpointId",
    deliveryId: "deliveryId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetDeliveryWebhookEndpointsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `WebhookEndpointsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.webhookEndpoints.<a href="/src/api/resources/webhookEndpoints/client/Client.ts">resendDelivery</a>({ ...params }) -> Segmentflow.WebhookDelivery</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Sends the delivery's event to the endpoint again, as a new delivery with the same event id and body and a fresh signature, retried on the usual schedule. The delivery you resend keeps its own attempts. If the event is already waiting to be sent to this endpoint, that delivery is returned and nothing is added. The endpoint must be enabled; test events can't be resent. Restricted to organization owners and admins.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.webhookEndpoints.resendDelivery({
    endpointId: "endpointId",
    deliveryId: "deliveryId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.ResendDeliveryWebhookEndpointsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `WebhookEndpointsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.webhookEndpoints.<a href="/src/api/resources/webhookEndpoints/client/Client.ts">resendFailed</a>({ ...params }) -> Segmentflow.WebhookDeliveryResendFailedResult</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Sends again every event whose delivery to the endpoint failed and was queued at or after `since`, at most 30 days ago: one new delivery per event, with the same event id and a fresh signature. Events already waiting to be sent or already delivered to this endpoint, and test events, are left out. Use it to catch up after an outage or after re-enabling an endpoint. The endpoint must be enabled. Restricted to organization owners and admins.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.webhookEndpoints.resendFailed({
    endpointId: "endpointId",
    since: "2024-01-15T09:30:00Z"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.ResendFailedWebhookEndpointsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `WebhookEndpointsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Domains
<details><summary><code>client.domains.<a href="/src/api/resources/domains/client/Client.ts">list</a>() -> Segmentflow.SendingDomainListResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

The organization's Sending Domains, each with its DNS records and verification status.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.domains.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `DomainsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.domains.<a href="/src/api/resources/domains/client/Client.ts">create</a>({ ...params }) -> Segmentflow.SendingDomain</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Adds a Sending Domain and answers it with the DNS records to add at your DNS provider. With `fromEmail` it also creates the domain's Email SenderProfile. `warmingMode` is required: `enabled` grows sends day by day once the domain is verified. An organization that must warm can't choose `disabled` or the `aggressive` preset (403 `WARMING_REQUIRED`). Adding a domain the organization already has answers 409.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.domains.create({
    domain: "domain",
    warmingMode: "enabled"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.CreateDomainsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `DomainsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.domains.<a href="/src/api/resources/domains/client/Client.ts">get</a>({ ...params }) -> Segmentflow.SendingDomain</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

One Sending Domain with its DNS records, verification status and DKIM and MAIL FROM status.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.domains.get({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetDomainsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `DomainsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.domains.<a href="/src/api/resources/domains/client/Client.ts">delete</a>({ ...params }) -> Segmentflow.DeleteDomainsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes the Sending Domain and removes it from the email provider.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.domains.delete({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.DeleteDomainsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `DomainsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.domains.<a href="/src/api/resources/domains/client/Client.ts">checkDns</a>({ ...params }) -> Segmentflow.SendingDomainDns</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Looks up the domain's DNS now and answers what is left to set up: the DNS zone and provider, each record with its name inside the zone and what DNS has instead, and a DMARC record to add when there is none. It never asks for verification; use the verify operation once the records are found.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.domains.checkDns({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.CheckDnsDomainsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `DomainsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.domains.<a href="/src/api/resources/domains/client/Client.ts">verify</a>({ ...params }) -> Segmentflow.SendingDomain</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Checks the domain's DNS records now and answers the domain with each record's status. A domain stays `Pending` until its records are found; DNS changes can take a while to show.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.domains.verify({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.VerifyDomainsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `DomainsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.domains.<a href="/src/api/resources/domains/client/Client.ts">getReceiving</a>({ ...params }) -> Segmentflow.SendingDomainReceiving</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Whether the domain receives email, the one MX record it needs, and the MX hosts it has now.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.domains.getReceiving({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetReceivingDomainsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `DomainsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.domains.<a href="/src/api/resources/domains/client/Client.ts">setReceiving</a>({ ...params }) -> Segmentflow.SendingDomainReceiving</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Turns receiving on or off. Receiving can be turned on only for a Verified Sending Domain that no other organization receives at (409); then add the MX record from the answer. Restricted to organization owners and admins: an API key needs a creator who is one.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.domains.setReceiving({
    id: "id",
    enabled: true
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.SetReceivingDomainsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `DomainsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.domains.<a href="/src/api/resources/domains/client/Client.ts">verifyReceiving</a>({ ...params }) -> Segmentflow.SendingDomainReceiving</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Looks up the domain's MX record now and answers receiving with its new status. Restricted to organization owners and admins: an API key needs a creator who is one.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.domains.verifyReceiving({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.VerifyReceivingDomainsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `DomainsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## SenderProfiles
<details><summary><code>client.senderProfiles.<a href="/src/api/resources/senderProfiles/client/Client.ts">list</a>({ ...params }) -> Segmentflow.SenderProfileListResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

The organization's SenderProfiles: who its emails come from. Lists Email senders unless `channel` names another. With `includeSegmentflowTestSenders`, the read-only Segmentflow Test Senders, usable for test sends only, come last.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.senderProfiles.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.ListSenderProfilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SenderProfilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.senderProfiles.<a href="/src/api/resources/senderProfiles/client/Client.ts">create</a>({ ...params }) -> Segmentflow.SenderProfile</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates an Email SenderProfile. It needs `domainId` and a `fromEmail` on that Sending Domain, and its `purpose` must fit the domain's purpose label. `isDefault` makes it the channel's default sender.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.senderProfiles.create({
    channel: "Email",
    name: "name"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.CreateSenderProfilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SenderProfilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.senderProfiles.<a href="/src/api/resources/senderProfiles/client/Client.ts">get</a>({ ...params }) -> Segmentflow.SenderProfile</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

One SenderProfile with its deliverability warnings.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.senderProfiles.get({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetSenderProfilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SenderProfilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.senderProfiles.<a href="/src/api/resources/senderProfiles/client/Client.ts">delete</a>({ ...params }) -> Segmentflow.DeleteSenderProfilesResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes the SenderProfile. A sender that Broadcasts, Newsletters, Journeys or the Campaigns defaults still use is refused with 409, naming them.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.senderProfiles.delete({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.DeleteSenderProfilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SenderProfilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.senderProfiles.<a href="/src/api/resources/senderProfiles/client/Client.ts">update</a>({ ...params }) -> Segmentflow.SenderProfile</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Changes the fields you send; the others stay as they are. Send the sender's `revision` as `expectedRevision` and a new UUIDv7 as `saveId`: when someone changed it since, the answer is a 409 `STALE_REVISION` and nothing changes. The same Sending Domain and purpose-label rules as on create apply. A Segmentflow Test Sender can't be changed.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.senderProfiles.update({
    id: "id",
    expectedRevision: 3,
    saveId: "01936f4e-8c2a-7b3d-9e1f-2a3b4c5d6e7f"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.UpdateSenderProfilesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `SenderProfilesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Mailboxes
<details><summary><code>client.mailboxes.<a href="/src/api/resources/mailboxes/client/Client.ts">list</a>() -> Segmentflow.MailboxListResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

The organization's Mailboxes, by name, and the most it may have. Only Mailboxes receive email. Mailboxes with their inbox off are listed too.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.mailboxes.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `MailboxesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.mailboxes.<a href="/src/api/resources/mailboxes/client/Client.ts">create</a>({ ...params }) -> Segmentflow.Mailbox</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Creates a Mailbox. Email to its name at any of the organization's Receiving Domains, or to `name+tag`, reaches it from then on, with the tag in the `email.received` Webhook Event. Set `inbox` to false for a Mailbox only your app reads. Restricted to organization owners and admins: an API key needs a creator who is one.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.mailboxes.create({
    displayName: "displayName",
    name: "name"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.CreateMailboxesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `MailboxesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.mailboxes.<a href="/src/api/resources/mailboxes/client/Client.ts">get</a>({ ...params }) -> Segmentflow.Mailbox</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

One Mailbox.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.mailboxes.get({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetMailboxesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `MailboxesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.mailboxes.<a href="/src/api/resources/mailboxes/client/Client.ts">delete</a>({ ...params }) -> Segmentflow.DeleteMailboxesResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes a Mailbox. Email to its address is dropped from then on. The email it already received stays. Restricted to organization owners and admins: an API key needs a creator who is one.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.mailboxes.delete({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.DeleteMailboxesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `MailboxesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.mailboxes.<a href="/src/api/resources/mailboxes/client/Client.ts">update</a>({ ...params }) -> Segmentflow.Mailbox</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Renames a Mailbox, or changes its name, public address, catch-all mark, inbox switch or Reply Design (`replyTemplateId`: an active Support Reply Template of the organization, or null for Plain). Fields left out stay as they are. Restricted to organization owners and admins: an API key needs a creator who is one.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.mailboxes.update({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.UpdateMailboxesRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `MailboxesClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Conversations
<details><summary><code>client.conversations.<a href="/src/api/resources/conversations/client/Client.ts">list</a>({ ...params }) -> Segmentflow.ExternalConversationListResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

The email threads in your Mailboxes, newest first, with cursor paging. Filter by Mailbox, status, spam or Profile, or search senders and subjects. Mailboxes with their inbox off are included.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.ListConversationsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ConversationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.conversations.<a href="/src/api/resources/conversations/client/Client.ts">get</a>({ ...params }) -> Segmentflow.ExternalConversation</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

One Conversation with the customer's emails and your store's replies, each oldest first. An email has its text, sanitized HTML, sender checks, spam verdict, attachments and a download link for the original message. A reply has its text, who sent it and its delivery. Reading a Conversation doesn't mark it read.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.get({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.GetConversationsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ConversationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.conversations.<a href="/src/api/resources/conversations/client/Client.ts">update</a>({ ...params }) -> Segmentflow.ExternalConversationSummary</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Mark as done or as needing a reply, move to spam or out of it, or mark read or unread for the whole organization. Fields left out stay as they are.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.update({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.UpdateConversationsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ConversationsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.conversations.<a href="/src/api/resources/conversations/client/Client.ts">reply</a>({ ...params }) -> Segmentflow.ExternalConversationReply</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Sends a plain-text reply to the customer, as a reply from the Inbox is sent: from the Mailbox's address, in its Reply Design, with its sign-off and the quoted email, in the same thread. The Conversation moves to Done, and the Inbox shows the reply as sent through the API with the key's name. You can't set the recipient, the sender or the subject. A reply is transactional: no unsubscribe link and no tracking. It counts toward the monthly email allowance and waits while the organization's email is paused or held.

Refused with status 409 when the customer has written again since `answersEmailId`, and with status 422 and a `details.reason` when the Conversation can't be answered: `auto_reply` (an automatic email, which only a Member can answer), `email_not_in_conversation`, `spam`, `mailbox_deleted`, `no_email`, `domain_not_verified` (with `details.domainToVerify`), `recipient_erased` or `empty_text`. Nothing is sent then, and the same key can be used again. An API Key made for an AI assistant can't reply: it gets 403 AI_ASSISTANT_KEY_CANNOT_SEND.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.conversations.reply({
    id: "id",
    text: "text"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.ReplyToConversationRequestInput` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ConversationsClient.IdempotentRequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Emails Receiving
<details><summary><code>client.emails.receiving.<a href="/src/api/resources/emails/resources/receiving/client/Client.ts">list</a>({ ...params }) -> Segmentflow.ReceivedEmailListResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the organization's received emails, newest first, with cursor paging. Filter by Mailbox, recipient, sender, subject, time or spam. Each email lists the Mailboxes it reached.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.emails.receiving.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.emails.ListReceivingRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ReceivingClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.emails.receiving.<a href="/src/api/resources/emails/resources/receiving/client/Client.ts">get</a>({ ...params }) -> Segmentflow.ReceivedEmail</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

One received email with its text, sanitized HTML, headers, authentication results, attachments and a download link for the original message.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.emails.receiving.get({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.emails.GetReceivingRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ReceivingClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.emails.receiving.<a href="/src/api/resources/emails/resources/receiving/client/Client.ts">delete</a>({ ...params }) -> Segmentflow.DeleteReceivingResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Deletes the received email with its attachments and stored files. Its `email.received` webhook event stays until it expires. Restricted to organization owners and admins.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.emails.receiving.delete({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.emails.DeleteReceivingRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `ReceivingClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Emails Receiving Domains
<details><summary><code>client.emails.receiving.domains.<a href="/src/api/resources/emails/resources/receiving/resources/domains/client/Client.ts">list</a>() -> Segmentflow.ReceivingDomainListResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

The domains the organization receives email at: each Sending Domain with receiving turned on, with its status. A Sending Domain receives once it is verified, receiving is turned on and its one MX record points at SES.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.emails.receiving.domains.list();

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**requestOptions:** `DomainsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

## Emails Receiving Attachments
<details><summary><code>client.emails.receiving.attachments.<a href="/src/api/resources/emails/resources/receiving/resources/attachments/client/Client.ts">list</a>({ ...params }) -> Segmentflow.ListAttachmentsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

The attachments, each with a download link that stops working within 15 minutes. Each request issues new links.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.emails.receiving.attachments.list({
    id: "id"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.emails.receiving.ListAttachmentsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `AttachmentsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

<details><summary><code>client.emails.receiving.attachments.<a href="/src/api/resources/emails/resources/receiving/resources/attachments/client/Client.ts">get</a>({ ...params }) -> Segmentflow.GetAttachmentsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

One attachment with a download link that stops working within 15 minutes. The file always downloads; it never opens inline.
</dd>
</dl>
</dd>
</dl>

#### 🔌 Usage

<dl>
<dd>

<dl>
<dd>

```typescript
await client.emails.receiving.attachments.get({
    id: "id",
    attachmentId: "attachmentId"
});

```
</dd>
</dl>
</dd>
</dl>

#### ⚙️ Parameters

<dl>
<dd>

<dl>
<dd>

**request:** `Segmentflow.emails.receiving.GetAttachmentsRequest` 
    
</dd>
</dl>

<dl>
<dd>

**requestOptions:** `AttachmentsClient.RequestOptions` 
    
</dd>
</dl>
</dd>
</dl>


</dd>
</dl>
</details>

