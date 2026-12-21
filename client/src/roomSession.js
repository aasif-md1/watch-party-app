// Never put the tab's credential into an invite or a participant list.
export function readRoomSession(roomId, uid) {
  try {
    const saved = JSON.parse(sessionStorage.getItem("wp_session_" + roomId));
    if (saved?.uid && saved.uid !== uid) return null;
    if (typeof saved?.username !== "string" || !saved.username.trim() ||
        typeof saved.sessionToken !== "string" || !/^[\w-]{32}$/.test(saved.sessionToken)) return null;
    return { username: saved.username, sessionToken: saved.sessionToken };
  } catch {
    return null;
  }
}

export function saveRoomSession(roomId, uid, username, sessionToken) {
  sessionStorage.setItem("wp_session_" + roomId, JSON.stringify({ uid, username, sessionToken }));
}

export const roomErrors = {
  expired: "Room unavailable. Ask the host for a new invite.",
  rate: "Too many attempts. Please wait a minute and try again.",
  removed: "The host removed you from this room.",
  blocked: "The host set a 15-minute block for this room.",
  auth: "We couldn’t verify your Google sign-in. Please try again.",
  replaced: "This room session is active in another tab.",
  nickname: "Please choose a visible nickname of up to 25 characters.",
};
