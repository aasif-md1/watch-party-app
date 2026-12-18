import { auth } from "./firebase";

const stun = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
];

export async function getIceConfig(socket, room) {
  // Local development can also be opened over plain HTTP on another device.
  // Never send a Firebase bearer token over an insecure LAN connection.
  if (!window.isSecureContext && import.meta.env.DEV) return { iceServers: stun };
  try {
    const token = await auth.currentUser?.getIdToken();
    if (token && socket.connected) {
      const servers = await socket.timeout(9000).emitWithAck("get_turn_servers", { room, token });
      if (servers?.length) return { iceServers: [...stun, ...servers] };
    }
  } catch {
    // Keep direct calls working when the relay service is temporarily unavailable.
  }
  console.warn("TURN unavailable. Trying a direct WebRTC connection.");
  return { iceServers: stun };
}
