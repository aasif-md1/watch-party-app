import { test } from "node:test";
import assert from "node:assert/strict";
import { readRoomSession, saveRoomSession } from "../src/roomSession.js";

test("a guest keeps the nickname and credential only in the same room and tab", () => {
  const entries = new Map();
  globalThis.sessionStorage = {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
  };
  const sessionToken = "a".repeat(32);
  saveRoomSession("room", undefined, "Guest", sessionToken);
  assert.deepEqual(readRoomSession("room"), { username: "Guest", sessionToken });
  assert.equal(readRoomSession("other"), null);
  entries.clear();
  assert.equal(readRoomSession("room"), null);
});

test("signed-in sessions require the same profile and reject malformed storage", () => {
  let saved;
  globalThis.sessionStorage = {
    getItem: () => saved,
    setItem: (_, value) => { saved = value; },
  };
  saveRoomSession("room", "account1", "Nickname", "b".repeat(32));
  assert.equal(readRoomSession("room", "account1").username, "Nickname");
  assert.equal(readRoomSession("room", "account2"), null);
  assert.equal(readRoomSession("room"), null);
  saved = "{";
  assert.equal(readRoomSession("room"), null);
});
