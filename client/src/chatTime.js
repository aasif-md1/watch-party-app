// Leave the timezone and hour cycle to the viewer's device.
const localClock = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" });

export function formatChatTime({ sentAt, time }) {
  if (Number.isFinite(sentAt) && Number.isFinite(new Date(sentAt).getTime())) {
    return localClock.format(sentAt);
  }
  // A previous server version sent only a clock label, without a date or zone.
  return typeof time === "string" ? time : "";
}
