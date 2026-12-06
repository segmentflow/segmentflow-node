# Reference
## Profiles
<details><summary><code>client.profiles.<a href="/src/api/resources/profiles/client/Client.ts">upsert</a>({ ...params }) -> Segmentflow.UpsertProfilesResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Push one of your app's users into Segmentflow, for example when they sign up. Segmentflow creates their Profile, or updates it when the email address or externalCustomerId is already known, so pushing the same person again never makes a duplicate. By default it subscribes them to your Newsletter subscription group, so your newsletters and Broadcasts reach them; a person who unsubscribed stays unsubscribed. With `segment`, it adds them to that static Segment, creating it the first time, and starts its Journeys. Sending the same request again is safe.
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
await client.profiles.upsert({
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

Push up to 100 of your app's users at once, for example to add the users you already have. Each person is handled like a single push, one by one in request order, with one result each: a person who can't be added is rejected without stopping the rest. Set `startJourneys` to false on each person when you backfill. A `segment` key that names a rule-based Segment refuses the whole batch with 400 before anyone is written. Sending a batch again is safe.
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
    profiles: [{
            email: "email"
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

## Templates
<details><summary><code>client.templates.<a href="/src/api/resources/templates/client/Client.ts">list</a>({ ...params }) -> Segmentflow.ListTemplatesResponseItem[]</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Get all templates for the organization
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

## Emails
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

## Forms
<details><summary><code>client.forms.<a href="/src/api/resources/forms/client/Client.ts">submit</a>({ ...params }) -> Segmentflow.SubmitFormsResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Sign a visitor up to a published Form from your server, as if they had filled in the Form on your site: Segmentflow creates or updates their Profile, records consent, adds them to the Form's Segment and starts its Journeys, such as the lead magnet delivery email.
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

## Emails Receiving
<details><summary><code>client.emails.receiving.<a href="/src/api/resources/emails/resources/receiving/client/Client.ts">list</a>({ ...params }) -> Segmentflow.ReceivedEmailListResponse</code></summary>
<dl>
<dd>

#### 📝 Description

<dl>
<dd>

<dl>
<dd>

Lists the organization's received emails, newest first, with cursor paging. Filter by recipient, sender, subject, time or spam.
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

The domains the organization receives email at: its Hosted Receiving Domain, which needs no DNS work, and each Sending Domain with receiving turned on, with its status.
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

