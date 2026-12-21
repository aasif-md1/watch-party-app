// Only the video ID needs to travel from the public guide to the room form.
export function youtubeVideoId(input) {
  if (typeof input !== "string") return null;
  const raw = input.trim();
  if (!raw || /[\s\\]/.test(raw)) return null;
  let url;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : "https://" + raw);
  } catch {
    return null;
  }
  if (url.username || url.password || url.port) return null;
  const host = url.hostname.replace(/^www\./, "");
  const path = url.pathname.replace(/\/$/, "");
  let id;
  if (host === "youtu.be") {
    id = path.slice(1);
  } else if (host === "youtube.com" || host === "m.youtube.com") {
    id = path === "/watch" ? url.searchParams.get("v") : path.match(/^\/(?:shorts|embed)\/([^/]+)$/)?.[1];
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}
