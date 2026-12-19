import { test } from "node:test";
import assert from "node:assert/strict";
import { inviteLink, parseInvite } from "../src/roomInvite.js";

const origin = "https://watchparty.example";
const id = "Meet_at-8_XYZ123";
globalThis.window = { location: { origin } };

test("a room invitation preserves case, without sharing host identity or video", () => {
  const link = inviteLink(id);
  assert.equal(link, origin + "/room?action=join&id=" + id);
  assert.equal(parseInvite(link), id);
  assert.equal(parseInvite("  " + id + "  "), id);
});

test("both existing room routes can also be pasted", () => {
  for (const prefix of ["screen", "stream"]) {
    assert.equal(parseInvite(origin + "/" + prefix + "/" + id + "?from=chat"), id);
  }
});

test("empty, malformed and unrelated links do not select a room", () => {
  for (const text of ["", "bad id", "https://other.example/stream/" + id,
    "/about", "/room?action=join", "/room?id=other%2Froom", "a".repeat(65)]) {
    assert.equal(parseInvite(text), "");
  }
});
