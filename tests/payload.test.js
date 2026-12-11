import test from "node:test";
import assert from "node:assert/strict";
import { buildPayload } from "../assets/js/logic.js";

const fields = {
  email: "ada@example.com",
  phone: "Pixel 8",
  botcheck: false,
};
const accessKey = "11111111-2222-3333-4444-555555555555";

test("carries the key, the fixed subject and sender, and the email and phone", () => {
  const payload = buildPayload({ accessKey, ...fields });
  assert.equal(payload.access_key, accessKey);
  assert.equal(payload.subject, "Dorf beta request");
  assert.equal(payload.from_name, "lanternrot.com");
  assert.equal(payload.email, "ada@example.com");
  assert.equal(payload.phone, "Pixel 8");
});

test("carries the email and phone and nothing more", () => {
  const payload = buildPayload({ accessKey, ...fields });
  const answers = Object.keys(payload).filter(key => !["access_key", "subject", "from_name"].includes(key));
  assert.deepEqual(answers, ["email", "phone"]);
});

test("a ticked honeypot passes through as botcheck", () => {
  const payload = buildPayload({ accessKey, ...fields, botcheck: true });
  assert.equal(payload.botcheck, true);
});

test("an unticked honeypot is left out, as a native checkbox would be", () => {
  const payload = buildPayload({ accessKey, ...fields, botcheck: false });
  assert.equal("botcheck" in payload, false);
});

test("trims stray whitespace from the answers", () => {
  const payload = buildPayload({
    accessKey,
    ...fields,
    email: "  ada@example.com ",
    phone: " Pixel 8\n",
  });
  assert.equal(payload.email, "ada@example.com");
  assert.equal(payload.phone, "Pixel 8");
});
