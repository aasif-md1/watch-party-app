const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const { randomBytes } = require("node:crypto");
const { createRequire } = require("node:module");
const { resolve } = require("node:path");
const { io: connect } = createRequire(resolve(__dirname, "../client/package.json"))("socket.io-client");
const { limiter, moderationKeys, blockParticipant, blockedUntil } = require("./roomAccess");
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
  const beforeSend = Date.now();
  guest.emit("send_message", { room: roomId, message: "Hello", sentAt: 123, time: "05:58 PM" });
  const chat = await received;
  assert.ok(Number.isSafeInteger(chat.sentAt) && chat.sentAt >= beforeSend && chat.sentAt <= Date.now());
  assert.equal(chat.time, undefined);
  assert.equal(chat.author, "B");
  assert.equal(chat.userId, guestState.userId);
  const playback = waitFor(guest, "video_state_update");
  host.emit("video_state_change", { room: roomId, seekTime: 9, playing: true });
  assert.equal((await playback).seekTime, 9);
  host.disconnect();
  const refreshed = await client(t);
  const history = waitFor(refreshed, "chat_history");
  assert.equal((await join(refreshed, session)).userId, state.hostId);
  assert.equal((await history)[0].sentAt, chat.sentAt);
  const kicked = waitFor(guest, "kicked_from_room");
  const announcement = waitFor(refreshed, "receive_message");
  refreshed.emit("kick_user", { roomId, targetUserId: guestState.userId });
  await kicked;
  assert.ok((await announcement).sentAt >= chat.sentAt);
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

test("only the active host can block, and a block survives new sessions in this room only", async t => {
  const host = await client(t);
  const guest = await client(t);
  const peer = await client(t);
  const session = await create(host, "screenshare");
  const { roomId } = session;
  const hostState = await join(host, session);
  const friend = { ...session, username: "Guest", browserToken: token(), sessionToken: token() };
  const guestState = await join(guest, friend);
  const peerSession = { ...session, username: "Peer", browserToken: token(), sessionToken: token() };
  const update = waitFor(peer, "room_users_update");
  await join(peer, peerSession);
  const list = await update;
  assert.equal(list.count, 3);
  assert.deepEqual(Object.keys(list.users[1]).sort(), ["isHost", "socketId", "userId", "username"]);
  const request = { roomId, targetUserId: guestState.userId, targetSocketId: guest.id };
  const block = (socket, data) => socket.timeout(2000).emitWithAck("block_user", data);
  assert.equal((await block(peer, { ...request, userId: hostState.userId })).ok, false);
  assert.equal((await block(host, { ...request, targetSocketId: peer.id })).ok, false);
  assert.equal((await block(host, { roomId, targetUserId: hostState.userId, targetSocketId: host.id })).ok, false);

  const started = waitFor(host, "screen_share_started");
  guest.emit("start_screen_share", { room: roomId });
  await started;
  const stopped = waitFor(host, "screen_share_stopped");
  const disabled = waitFor(host, "peer_video_chat_disabled");
  const kicked = waitFor(guest, "kicked_from_room");
  const changed = waitFor(host, "room_users_update");
  const start = Date.now();
  assert.equal((await block(host, { ...request, duration: 1 })).ok, true);
  const result = await kicked;
  assert.equal(result.reason, "blocked");
  assert.ok(result.until >= start + 900000 && result.until <= Date.now() + 900000);
  assert.equal((await stopped).presenterId, guest.id);
  assert.equal((await disabled).peerId, guest.id);
  assert.equal((await changed).count, 2);
  assert.equal((await join(guest, friend, "room_unavailable")).until, result.until);
  const retry = await client(t);
  const renamed = { ...friend, sessionToken: token(), username: "Changed" };
  assert.equal((await join(retry, renamed, "room_unavailable")).reason, "blocked");
  assert.equal((await join(retry, { ...renamed, browserToken: token() }, "room_unavailable")).until, result.until);
  assert.equal((await join(host, session)).userId, hostState.userId);
  assert.equal((await join(peer, peerSession)).roomType, "screenshare");
  const otherRoom = await create(peer, "youtube");
  assert.equal((await join(guest, { ...friend, roomId: otherRoom.roomId, roomType: "youtube" })).roomType, "youtube");
});

test("15-minute blocks match verified account, browser or guest network and expire exactly once", () => {
  const browser = token();
  const keys = (device, uid, address) => moderationKeys("room", device, uid, { handshake: { address, headers: {} } });
  const target = { userId: "a", ...keys(browser, "account", "192.0.2.1") };
  const secondTab = { userId: "b", ...keys(browser, null, "192.0.2.1") };
  const room = { hostId: "host", blocks: new Map(), users: new Map([["a", target], ["b", secondTab]]) };
  const start = 5000;
  const end = start + 900000;
  assert.deepEqual(blockParticipant(room, target, start), [target, secondTab]);
  const returning = [
    { userId: "a" },
    keys(browser, null, "192.0.2.2"),
    keys(token(), "account", "192.0.2.3"),
    keys(token(), null, "192.0.2.1"),
  ];
  for (const match of returning) assert.equal(blockedUntil(room, match, end - 1), end);
  assert.equal(blockedUntil(room, keys(token(), "other", "192.0.2.1"), start), 0);
  assert.equal(blockedUntil(room, keys(token(), null, "192.0.2.2"), start), 0);
  for (const match of returning) assert.equal(blockedUntil(room, match, end), 0);
  assert.equal(room.blocks.size, 0);
});

test("a verified account stays blocked in a new browser and rejected credentials cannot join", async t => {
  const originalProject = process.env.FIREBASE_PROJECT_ID;
  process.env.FIREBASE_PROJECT_ID = "room-test";
  t.after(() => {
    if (originalProject === undefined) delete process.env.FIREBASE_PROJECT_ID;
    else process.env.FIREBASE_PROJECT_ID = originalProject;
  });
  t.mock.method(require("./turn"), "verifyUser", async (idToken, project) => {
    assert.equal(project, "room-test");
    if (idToken === "invalid") throw new Error("Invalid sign-in");
    return idToken === "other" ? "second-account" : "first-account";
  });
  const host = await client(t);
  const guest = await client(t);
  const session = await create(host, "youtube");
  await join(host, session);
  const viewer = idToken => ({ ...session, sessionToken: token(), browserToken: token(), idToken });
  const account = await join(guest, viewer("original"));
  const result = await host.timeout(2000).emitWithAck("block_user", {
    roomId: session.roomId, targetUserId: account.userId, targetSocketId: guest.id,
  });
  assert.ok(result.ok);
  const retry = await client(t);
  assert.equal((await join(retry, viewer("invalid"), "room_unavailable")).reason, "auth");
  assert.equal((await join(retry, viewer("refreshed"), "room_unavailable")).reason, "blocked");
  assert.equal((await join(retry, viewer("other"))).roomType, "youtube");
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
