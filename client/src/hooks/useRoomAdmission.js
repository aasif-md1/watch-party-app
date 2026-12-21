import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { nanoid } from "nanoid";
import { auth } from "../firebase";

// Shared across tabs, never used for host rights or included in invites.
function browserToken() {
  try {
    const stored = localStorage.getItem("wp_moderation");
    if (stored && /^[\w-]{32}$/.test(stored)) return stored;
    const token = nanoid(32);
    localStorage.setItem("wp_moderation", token);
    return token;
  } catch {
    // Storage can be disabled. Session and network checks still apply.
    return undefined;
  }
}

export function useRoomAdmission(socket, roomId, roomType, username, sessionToken) {
  const navigate = useNavigate();
  useEffect(() => {
    let active = true;
    const exit = ({ roomId: id, reason, until } = {}) => {
      if (!active || (id && id !== roomId)) return;
      active = false;
      const params = new URLSearchParams({ action: "join", reason: reason || "expired" });
      if (reason === "blocked") params.set("id", roomId);
      navigate("/room?" + params, { replace: true, state: { until } });
    };
    const kicked = data => exit({ ...data, reason: data?.reason === "blocked" ? "blocked" : "removed" });
    const join = async () => {
      const connection = socket.id;
      let idToken;
      try {
        // Never send an identity token over a plain HTTP development LAN.
        if (window.isSecureContext) idToken = await auth?.currentUser?.getIdToken();
      } catch {
        if (socket.id === connection) exit({ reason: "auth" });
        return;
      }
      if (active && socket.connected && socket.id === connection) {
        socket.emit("join_room", { roomId, roomType, username, sessionToken, browserToken: browserToken(), idToken });
      }
    };
    socket.on("room_unavailable", exit);
    socket.on("kicked_from_room", kicked);
    socket.on("connect", join);
    if (socket.connected) join();
    return () => {
      active = false;
      socket.off("connect", join);
      socket.off("room_unavailable", exit);
      socket.off("kicked_from_room", kicked);
      if (socket.connected) socket.emit("leave_room", roomId);
    };
  }, [socket, roomId, roomType, username, sessionToken, navigate]);
}
