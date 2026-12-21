import test from "node:test";
import assert from "node:assert/strict";
import { localInput, localStart, readPlan, planHash, calendarEvent } from "../src/planner.js";

test("the shared time stays fixed when a friend is on the next day", () => {
  process.env.TZ = "America/New_York";
  const start = localStart("2027-01-01T20:00");
  const hash = planHash(start, 90);
  assert.equal(hash, "#at=1798851600&min=90");
  process.env.TZ = "Asia/Kolkata";
  const friend = readPlan(hash);
  assert.equal(localInput(friend.start), "2027-01-02T06:30");
  assert.equal(friend.minutes, 90);
});

test("reject invalid dates, missing DST hour and invalid fragments", () => {
  process.env.TZ = "America/New_York";
  for (const input of ["", "2027-02-30T12:00", "2027-03-14T02:30"]) assert.equal(localStart(input), null);
  for (const hash of ["#at=0&min=90", "#at=1798851600&min=999", "#at=1798851600&min=90&id=extra"]) {
    assert.equal(readPlan(hash), null);
  }
});

test("calendar file uses UTC and the requested duration across midnight", () => {
  const file = calendarEvent(new Date("2027-01-01T23:30:00Z"), 120);
  assert.ok(file.includes("DTSTART:20270101T233000Z\r\nDTEND:20270102T013000Z"));
  assert.ok(file.endsWith("END:VEVENT\r\nEND:VCALENDAR\r\n"));
  assert.ok(file.split("\r\n").every(line => line.length <= 75));
});
