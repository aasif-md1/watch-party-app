import { test } from "node:test";
import assert from "node:assert/strict";
import { formatChatTime } from "../src/chatTime.js";

test("chat displays the original instant in the viewer's local timezone", () => {
  for (const iso of ["2026-12-21T17:58:00Z", "2026-12-21T18:35:00Z", "2026-06-21T17:58:00Z"]) {
    const sentAt = Date.parse(iso);
    const expected = new Date(sentAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
    assert.equal(formatChatTime({ sentAt, time: "server clock" }), expected);
  }
});

test("old chat labels remain readable and missing timestamps never show the current time", () => {
  assert.equal(formatChatTime({ time: "05:58 PM" }), "05:58 PM");
  assert.equal(formatChatTime({}), "");
  assert.equal(formatChatTime({ sentAt: null }), "");
  assert.equal(formatChatTime({ sentAt: 1e20 }), "");
});
