// Run against an isolated local stack with mail capture and two test Profiles.
// The saved Template should use vehicleModel and recommendedService with fallbacks.
import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { SegmentflowClient } from "../dist/index.mjs";

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Set ${name} first`);
  return value;
}

const base = new URL(required("SEGMENTFLOW_BASE_URL"));
assert(
  base.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname),
  "Use the local API with local mail capture only",
);
const client = new SegmentflowClient({ baseUrl: base.origin });
const envelope = {
  templateKey: required("TEMPLATE_KEY"),
  senderProfileId: required("SENDER_PROFILE_ID"),
  subscriptionGroupId: required("SUBSCRIPTION_GROUP_ID"),
};
const a = required("PROFILE_A_ID");
const b = required("PROFILE_B_ID");
assert.notEqual(a, b, "Use two different test Profiles");

async function checkSend(profileId, vehicleModel, recommendedService) {
  await client.profiles.editProperties({
    profileId,
    changes: [
      { type: "set", propertyName: "vehicleModel", value: vehicleModel },
      recommendedService
        ? { type: "set", propertyName: "recommendedService", value: recommendedService }
        : { type: "remove", propertyName: "recommendedService" },
    ],
  });
  const { properties } = await client.profiles.get({ profileId });
  const values = Object.values(properties);
  assert.equal(values.find((p) => p.name === "vehicleModel")?.value, vehicleModel);
  assert.equal(values.find((p) => p.name === "recommendedService")?.value, recommendedService);

  const { id } = await client.emails.send({ ...envelope, profileId });
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    const { status } = await client.emails.get({ id });
    if (status === "Sent") {
      console.log(id, vehicleModel, recommendedService ?? "fallback", status);
      return;
    }
    if (["Failed", "Skipped", "DeliveryUnknown"].includes(status)) {
      throw new Error(`Email ${id}: ${status}`);
    }
    await delay(1000);
  }
  throw new Error(`Timed out waiting for ${id}`);
}

await checkSend(a, "RAV4", "Tires");
await checkSend(b, "Camry", "Brakes");
await checkSend(b, "Camry");
