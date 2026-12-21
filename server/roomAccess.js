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

module.exports = { memberId, validRoomId, nickname, clientAddress, limiter };
