const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const { randomBytes } = require("node:crypto");
const { createRequire } = require("node:module");
const { resolve } = require("node:path");
const { io: connect } = createRequire(resolve(__dirname, "../client/package.json"))("socket.io-client");
const { limiter } = require("./roomAccess");
const { server, io } = require("./index");

before(async () => {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
});
after(() => io.close());

const token = () => randomBytes(24).toString("base64url");
const waitFor = (socket, event) => once(socket, event, { signal: AbortSignal.timeout(4000) }).then(([data]) => data);
async function client(t) {
  const socket = connect("http://127.0.0.1:" + server.address().port, {
    transports: ["websocket"], reconnection: false,
    extraHeaders: { Origin: "https://watchparty.website" },
  });
  t.after(() => socket.disconnect());
  await waitFor(socket, "connect");
  return socket;
}

async function create(host, roomType) {
  const sessionToken = token();
  const { roomId } = await host.timeout(3000).emitWithAck("create_room", {
    sessionToken, roomType, videoId: "abcdefghijk",
  });
  return { roomId, roomType, sessionToken, username: "A" };
}
function join(socket, session, event = "room_state") {
  const pending = waitFor(socket, event);
  socket.emit("join_room", session);
  return pending;
}

test("guest room supports invites, reconnect and session-bound moderation", async t => {
  const host = await client(t);
  const guest = await client(t);
  const session = await create(host, "youtube");
  const { roomId } = session;
  const info = await guest.timeout(3000).emitWithAck("lookup_room", roomId);
  assert.deepEqual(info, { roomType: "youtube" });
  const state = await join(host, session);
  assert.equal(state.hostId, state.userId);
  assert.equal(state.videoUrl, "https://www.youtube.com/watch?v=abcdefghijk");
  const friend = { roomId, ...info, username: "B", sessionToken: token() };
  const members = waitFor(host, "room_users_update");
  const guestState = await join(guest, friend);
  assert.notEqual(guestState.userId, state.hostId);
  const list = await members;
  assert.equal(list.count, 2);
  assert.ok(!JSON.stringify([list, guestState]).includes(session.sessionToken));
  const received = waitFor(host, "receive_message");
  guest.emit("send_message", { room: roomId, message: "Hello" });
  const chat = await received;
  assert.equal(chat.author, "B");
  assert.equal(chat.userId, guestState.userId);
  const playback = waitFor(guest, "video_state_update");
  host.emit("video_state_change", { room: roomId, seekTime: 9, playing: true });
  assert.equal((await playback).seekTime, 9);
  host.disconnect();
  const refreshed = await client(t);
  assert.equal((await join(refreshed, session)).userId, state.hostId);
  const kicked = waitFor(guest, "kicked_from_room");
  refreshed.emit("kick_user", { roomId, targetUserId: guestState.userId });
  await kicked;
  assert.equal((await join(guest, friend, "room_unavailable")).reason, "removed");
});

test("only joined members participate in a screen session and the active presenter retains control", async t => {
  const host = await client(t);
  const guest = await client(t);
  const observer = await client(t);
  const session = await create(host, "screenshare");
  const room = session.roomId;
  await join(host, session);
  assert.deepEqual(await host.timeout(2000).emitWithAck("get_turn_servers", { room }), []);
  await join(guest, { ...session, sessionToken: token(), username: "B" });
  assert.deepEqual(await observer.timeout(2000).emitWithAck("get_turn_servers", { room }), []);
  const started = waitFor(host, "screen_share_started");
  guest.emit("start_screen_share", { room });
  assert.equal((await started).presenterId, guest.id);
  const busy = waitFor(host, "share_busy");
  host.emit("start_screen_share", { room });
  assert.equal((await busy).presenterId, guest.id);
  const viewer = waitFor(guest, "viewer_joined");
  host.emit("request_screen_share", { room, session: "view" });
  assert.equal((await viewer).viewerId, host.id);
  const stopped = waitFor(host, "screen_share_stopped");
  guest.emit("stop_screen_share", { room });
  await stopped;
});

test("request quotas are independent and expire", () => {
  const allowed = limiter(1, 5000);
  assert.ok(allowed("first", 0));
  assert.ok(!allowed("first", 1000));
  assert.ok(allowed("second", 1000));
  assert.ok(allowed("first", 5000));
});

test("guests cannot moderate and chat is limited to the sender's room", async t => {
  const host = await client(t);
  const guest = await client(t);
  const friend = await client(t);
  const other = await client(t);
  const session = await create(host, "youtube");
  const { roomId } = session;
  await join(host, session);
  await join(guest, { ...session, sessionToken: token(), username: "B" });
  const target = await join(friend, { ...session, sessionToken: token(), username: "C" });
  await join(other, await create(other, "youtube"));
  const received = [];
  friend.on("receive_message", data => received.push(data.message));
  guest.emit("kick_user", { roomId, targetUserId: target.userId });
  await guest.timeout(2000).emitWithAck("lookup_room", roomId);
  other.emit("send_message", { room: roomId, message: "Wrong room" });
  await other.timeout(2000).emitWithAck("lookup_room", roomId);
  const echo = waitFor(friend, "receive_message");
  friend.emit("send_message", { room: roomId, message: "Still here" });
  await echo;
  assert.deepEqual(received, ["Still here"]);
});
