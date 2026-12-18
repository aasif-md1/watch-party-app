// Only the backend knows the permanent Cloudflare TURN key.
const TTL_SECONDS = 4 * 60 * 60;
let firebaseKeys;

async function verifyUser(token, project) {
  const { createRemoteJWKSet, jwtVerify } = await import("jose");
  firebaseKeys ??= createRemoteJWKSet(new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
  ), { timeoutDuration: 3000 });
  const { payload } = await jwtVerify(token, firebaseKeys, {
    algorithms: ["RS256"],
    audience: project,
    issuer: `https://securetoken.google.com/${project}`,
    requiredClaims: ["sub", "exp", "iat", "auth_time"],
    maxTokenAge: "1h",
  });
  if (!payload.sub || !(payload.auth_time <= Date.now() / 1000)) throw new Error("Invalid user");
  return payload.sub;
}

function createTurnService(env, verify = verifyUser, request = fetch) {
  const { TURN_KEY_ID, TURN_KEY_API_TOKEN, FIREBASE_PROJECT_ID } = env;
  const cache = new Map();
  if (!TURN_KEY_ID || !TURN_KEY_API_TOKEN || !FIREBASE_PROJECT_ID) {
    console.warn("TURN unavailable. Set TURN_KEY_ID, TURN_KEY_API_TOKEN and FIREBASE_PROJECT_ID.");
    return async () => [];
  }

  async function generate() {
    const response = await request(
      `https://rtc.live.cloudflare.com/v1/turn/keys/${encodeURIComponent(TURN_KEY_ID)}/credentials/generate-ice-servers`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${TURN_KEY_API_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify({ ttl: TTL_SECONDS }),
        signal: AbortSignal.timeout(4000),
      }
    );
    if (!response.ok) throw new Error("TURN request failed");
    const { iceServers } = await response.json();
    const relays = iceServers.flatMap(({ urls, username, credential }) => {
      if (!username || !credential) return [];
      const turn = [urls].flat().filter(url => /^turns?:turn\.cloudflare\.com:\d+(\?transport=(tcp|udp))?$/.test(url));
      return turn.length ? [{ urls: turn, username, credential }] : [];
    });
    if (!relays.length) throw new Error("Missing TURN servers");
    return relays;
  }

  return async function getServers(token) {
    if (typeof token !== "string" || !token || token.length > 8192) return [];
    let uid;
    try {
      uid = await verify(token, FIREBASE_PROJECT_ID);
    } catch {
      console.warn("TURN access denied. Check Firebase sign-in and project ID.");
      return [];
    }
    // Reuse one grant for simultaneous viewers, reconnects and camera calls.
    const existing = cache.get(uid);
    if (existing?.until > Date.now()) return existing.result;
    if (cache.size >= 1000) cache.delete(cache.keys().next().value);
    const entry = { until: Date.now() + 30 * 60 * 1000 };
    entry.result = generate().catch(() => {
      console.warn("Cloudflare TURN unavailable. Check the TURN key and provider status.");
      entry.until = Date.now() + 5000;
      return [];
    });
    cache.set(uid, entry);
    return entry.result;
  };
}

module.exports = { createTurnService };
