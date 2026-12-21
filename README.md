# WatchParty

[Open WatchParty](https://watchparty.website/) to watch YouTube together, share a browser tab with audio, chat or join a video call. The app runs in the browser. Choose a nickname and continue as a guest or sign in with Google.

[![WatchParty room with a video player and chat sidebar](client/public/images/cinematic-room-preview.webp)](https://watchparty.website/)

## Plan a movie night

1. [Compare time zones in the watch party planner](https://watchparty.website/watch-party-planner). Pick a date and duration, then send the plan link. Each friend sees their own local time. The planner is free to use without signing in.
2. At showtime, choose a room type below. Create the room and send the separate invite link to your group. The plan itself doesn't open a room.
3. Ask friends to join with the invite or room ID. Keep both within your group. Anyone with either can join as a guest. Host permissions depend on a private per-room token in the creator’s tab. Removing someone blocks that session, but they can return with a new session if they still have the link.

Hosts can also choose **Block** in Participants. The server removes matching sessions and denies re-entry to that room for 15 minutes using the session, browser ID and verified Google account when available. New guests sharing the blocked IP may have to wait, while existing peers can reconnect. A guest with a different browser identity and network cannot reliably be identified. Set `FIREBASE_PROJECT_ID` on the server for account verification, independently of TURN credentials.

| What you want to do | How it works |
| --- | --- |
| [Watch YouTube together](https://watchparty.website/youtube-watch-party) | Paste a link to one embeddable video. Each device loads its own player. Play, pause and seek events are shared over Socket.IO. Buffering can affect timing. |
| [Share a screen with audio](https://watchparty.website/screen-share-with-audio) | On a computer, choose the video tab and enable tab audio. Friends can watch on phones or computers. Browser support varies and protected videos may block capture. |

## Project overview

The React client uses Vite to prerender public pages. The Node.js server coordinates rooms and playback over Socket.IO. Calls and screen sharing use WebRTC. Firebase handles Google sign-in.

On Render or with `NODE_ENV=production`, the room server accepts connections from https://watchparty.website and https://www.watchparty.website. To use additional frontends, set `CLIENT_ORIGINS` to a comma-separated list of exact origins including the scheme. Deploy the new server and client together. Existing browser tabs will need a refresh after the room protocol changes.

Run the client and server tests with `node --test client/tests/*.test.js server/*.test.js` after installing the dependencies in each directory. Build the site with `npm --prefix client run build`.

## Screen sharing across networks

WatchParty uses WebRTC for media. When a direct connection fails, Cloudflare TURN relays the encrypted stream. Without a configured relay, some mobile networks and routers block playback.

1. In [Cloudflare Realtime → TURN Server](https://developers.cloudflare.com/realtime/turn/generate-credentials/), create a TURN key and save its ID and secret. Check the account's usage limits and billing before deploying.
2. In the Render backend service's Environment settings, set `TURN_KEY_ID` to the ID and `TURN_KEY_API_TOKEN` to the TURN key secret. Set `FIREBASE_PROJECT_ID` to the same project ID as the frontend's `VITE_FIREBASE_PROJECT_ID`. Use Node.js 22 or newer. For local testing, copy `server/.env.local.example` to the ignored `server/.env.local` and run the backend from `server/`.
3. Keep the TURN key out of tracked files, including `server/.env`, and all `VITE_*` variables. The backend checks active room membership and requires a second participant. It validates Firebase tokens for signed-in users. Guests receive rate-limited, three-hour credentials cached by room identity. Monitor relay usage, since anonymous participants can still incur bandwidth costs.
4. Deploy the backend first and then the client. Test as guests on both devices, then repeat with Google sign-in. Keep the laptop on Wi-Fi, turn off Wi-Fi on the phone, and join the same room. Share a browser tab with **Share tab audio** enabled. Tap **Tap for sound** on the phone if prompted.

To verify relay use, open `chrome://webrtc-internals` on the laptop before sharing. A selected ICE candidate pair with type `relay` on either side confirms TURN use. A working direct connection can also be selected across networks.

## Help and project information

- [Report a bug or suggest a feature](https://github.com/aasif-md1/watch-party-app/issues)
- [Contact WatchParty](https://watchparty.website/contact) · [Privacy policy](https://watchparty.website/privacy) · [Security policy](SECURITY.md)
- Maintained by [Md Aasif](https://github.com/aasif-md1) · [MIT license](LICENSE)
