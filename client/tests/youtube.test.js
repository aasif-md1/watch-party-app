import test from "node:test";
import assert from "node:assert/strict";
import { youtubeVideoId } from "../src/youtube.js";

test("guide and room accept single videos, mobile links, embeds and Shorts", () => {
  const id = "AbC_123-456";
  for (const url of [
    "https://www.youtube.com/watch?v=" + id + "&list=PL123",
    "https://m.youtube.com/watch?feature=share&v=" + id,
    "  youtu.be/" + id + "?si=extra  ",
    "http://youtube.com/embed/" + id,
    "https://youtube.com/shorts/" + id + "/",
  ]) assert.equal(youtubeVideoId(url), id);
});

test("no video ID for unrelated hosts, playlists, or partial matches", () => {
  for (const url of [
    null, "", "https://youtube.com/playlist?list=AbC_123-456",
    "https://youtube.com.example/watch?v=AbC_123-456",
    "https://youtube.com/watch?preview=AbC_123-456",
    "youtu.be/short", "youtu.be/AbC_123-4567", "https://youtu.be/AbC_123-456/path",
  ]) assert.equal(youtubeVideoId(url), null);
});
