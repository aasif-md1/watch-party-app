const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createTurnService } = require("./turn");

const env = {
  TURN_KEY_ID: "test-id",
  TURN_KEY_API_TOKEN: "test-only",
  FIREBASE_PROJECT_ID: "test-project",
};

test("requires configured TURN keys and a valid Firebase user", async () => {
  let calls = 0;
  const request = () => calls++;
  const reject = async () => { throw new Error("invalid token"); };
  assert.deepEqual(await createTurnService({}, reject, request)("token"), []);
  const service = createTurnService(env, reject, request);
  assert.deepEqual(await service(""), []);
  assert.deepEqual(await service("invalid"), []);
  assert.equal(calls, 0);
});

test("relays use temporary credentials and retain UDP, TCP and TLS routes", async () => {
  const relay = {
    urls: ["turn:turn.cloudflare.com:3478?transport=udp", "turn:turn.cloudflare.com:3478?transport=tcp", "turns:turn.cloudflare.com:443?transport=tcp"],
    username: "short-lived",
    credential: "temporary",
  };
  const calls = [];
  const service = createTurnService(env, async token => token, async (url, options) => {
    calls.push({ url, options });
    return { ok: true, json: async () => ({
      iceServers: [{ urls: ["stun:stun.cloudflare.com:3478"] }, { ...relay, extra: "private" }],
    }) };
  });
  const responses = await Promise.all([service("alice"), service("alice"), service("bob")]);
  assert.equal(calls.length, 2);
  assert.match(calls[0].url, /\/test-id\/credentials\/generate-ice-servers$/);
  assert.equal(calls[0].options.headers.Authorization, "Bearer test-only");
  for (const response of responses) assert.deepEqual(response, [relay]);
});

test("a failed provider request leaves direct connections available", async () => {
  const service = createTurnService(env, async () => "user", async () => ({ ok: false }));
  assert.deepEqual(await service("token"), []);
});

test("guest grants are time-limited, cached by participant and charged once", async () => {
  let issued = 0;
  const service = createTurnService(env, async () => { throw new Error(); }, async (_, options) => {
    issued++;
    assert.equal(JSON.parse(options.body).ttl, 10800);
    return { ok: true, json: async () => ({ iceServers: [
      { urls: ["turn:turn.cloudflare.com:3478"], username: "test", credential: "temporary" },
    ] }) };
  });
  assert.deepEqual(await service.forGuest("one", () => false), []);
  assert.equal((await service.forGuest("one", () => true)).length, 1);
  assert.equal((await service.forGuest("one", () => false)).length, 1);
  assert.deepEqual(await service.forGuest("two", () => false), []);
  assert.equal(issued, 1);
});
