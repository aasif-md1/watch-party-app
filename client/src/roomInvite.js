export function inviteLink(id) {
  const url = new URL("/room", window.location.origin);
  url.searchParams.set("action", "join");
  url.searchParams.set("id", id);
  return url.href;
}

export function parseInvite(input) {
  const value = input.trim();
  const valid = id => /^[\w-]{6,64}$/.test(id || "") ? id : "";
  if (valid(value)) return value;
  try {
    const url = new URL(value, window.location.origin);
    if (url.origin !== window.location.origin) return "";
    if (url.pathname === "/room") return valid(url.searchParams.get("id"));
    return valid(url.pathname.match(/^\/(?:screen|stream)\/([\w-]+)\/?$/)?.[1]);
  } catch {
    return "";
  }
}
