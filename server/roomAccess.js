const { randomBytes, createHmac } = require("node:crypto");
const { isIP } = require("node:net");

// The tab keeps a private random credential. Only the room-scoped public ID
// goes into member lists, chat, moderation events and presenter state.
const sessionKey = randomBytes(32);
function memberId(roomId, token) {
  if (typeof token !== "string" || !/^[\w-]{32}$/.test(token)) return null;
  return createHmac("sha256", sessionKey).update(roomId + "." + token).digest("base64url");
}

function validRoomId(id) {
  return typeof id === "string" && /^[\w-]{22}$/.test(id);
}

function nickname(value) {
  if (typeof value !== "string") return "";
  const name = value.trim();
  if (name.length > 25 || /[\p{Cc}\p{Bidi_Control}]/u.test(name) || !/[^\p{Cf}\s]/u.test(name)) return "";
  return name;
}

// Keep counters bounded, including for reconnects. Only trust the edge
// header on Render, never arbitrary client-supplied X-Forwarded-For chains.
function clientAddress(socket) {
  const edge = socket.handshake.headers["cf-connecting-ip"];
  return process.env.RENDER === "true" && typeof edge === "string" && isIP(edge)
    ? edge : socket.handshake.address;
}

// Keep private identifiers out of the public member list and unlinkable
// between rooms. Only a verified Firebase subject can supply the account key.
function moderationKeys(roomId, browserToken, uid, socket) {
  const key = (type, value) => value ? createHmac("sha256", sessionKey)
    .update(JSON.stringify([roomId, type, value])).digest("base64url") : null;
  const address = clientAddress(socket);
  // Never treat a shared Render reverse proxy as a visitor.
  const trusted = process.env.RENDER !== "true" || address === socket.handshake.headers["cf-connecting-ip"];
  return {
    browser: key("browser", typeof browserToken === "string" && /^[\w-]{32}$/.test(browserToken) && browserToken),
    account: key("account", uid),
    network: key("network", trusted && isIP(address) && address),
  };
}

const BLOCK_MS = 15 * 60 * 1000;

function blockParticipant(room, target, now = Date.now()) {
  const until = now + BLOCK_MS;
  const targets = [];
  const networks = new Map();
  for (const member of room.users.values()) {
    if (member.userId === room.hostId) continue;
    if (member === target || (target.account && member.account === target.account) ||
        (target.browser && member.browser === target.browser)) {
      targets.push(member);
      if (member.network) networks.set(member.network, new Set());
    }
  }
  // Only preserve sessions of unrelated peers already sharing this address.
  for (const peer of room.users.values()) networks.get(peer.network)?.add(peer.userId);
  for (const member of targets) {
    networks.get(member.network)?.delete(member.userId);
    for (const key of [member.userId, member.browser, member.account]) {
      if (key) room.blocks.set(key, { until });
    }
  }
  for (const [network, peers] of networks) room.blocks.set(network, { until, peers });
  return targets;
}

function blockedUntil(room, member, now = Date.now()) {
  // Use the server clock. Retrying a join never extends the block.
  for (const [key, entry] of room.blocks) {
    if (entry.until <= now) room.blocks.delete(key);
  }
  if (member.userId === room.hostId) return 0;
  const network = room.blocks.get(member.network);
  return Math.max(...[member.userId, member.browser, member.account].map(key => room.blocks.get(key)?.until || 0),
    network && !member.account && !network.peers.has(member.userId) ? network.until : 0);
}

function limiter(limit, windowMs) {
  const buckets = new Map();
  return (key, now = Date.now()) => {
    // All buckets have the same lifetime and are inserted in expiry order.
    for (const [id, bucket] of buckets) {
      if (bucket.until > now) break;
      buckets.delete(id);
    }
    if (!buckets.has(key)) {
      if (buckets.size >= 10000) return false;
      buckets.set(key, { until: now + windowMs, count: 0 });
    }
    return ++buckets.get(key).count <= limit;
  };
}

module.exports = { memberId, validRoomId, nickname, clientAddress, limiter, moderationKeys, blockParticipant, blockedUntil };
