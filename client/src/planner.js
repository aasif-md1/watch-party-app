export const lengths = [60, 90, 120, 150, 180];
const pad = n => String(n).padStart(2, "0");

export function localInput(date) {
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join("-")
    + "T" + pad(date.getHours()) + ":" + pad(date.getMinutes());
}

export function localStart(value) {
  const date = new Date(value);
  // A clock change can silently move an unavailable time forward by an hour.
  return Number.isFinite(+date) && localInput(date) === value && validYear(date) ? date : null;
}

const validYear = d => d.getUTCFullYear() >= 2020 && d.getUTCFullYear() < 2100;

export function readPlan(hash) {
  const match = /^#at=(\d{10})&min=(\d{2,3})$/.exec(hash);
  if (!match || !lengths.includes(+match[2])) return null;
  const start = new Date(Number(match[1]) * 1000);
  return validYear(start) && start.getUTCSeconds() === 0 ? { start, minutes: +match[2] } : null;
}

export function planHash(start, minutes) {
  return "#at=" + (+start / 1000) + "&min=" + minutes;
}

export function calendarEvent(start, minutes, now = new Date()) {
  const stamp = date => date.toISOString().replace(/[-:]|\.\d{3}/g, "");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//WatchParty//Movie Night//EN",
    "BEGIN:VEVENT", "UID:" + stamp(start) + "-" + minutes + "@watchparty.website",
    "DTSTAMP:" + stamp(now), "DTSTART:" + stamp(start),
    "DTEND:" + stamp(new Date(+start + minutes * 60000)),
    "SUMMARY:WatchParty movie night", "URL:https://watchparty.website/",
    "DESCRIPTION:Ask the host for the room link at showtime.",
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}
