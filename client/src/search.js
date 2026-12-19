export const origin = "https://watchparty.website";

export const publicPages = {
  "/": {
    title: "WatchParty – Watch YouTube Together & Share Your Screen",
    description: "Start a free watch party with friends. Sync YouTube playback or share a browser tab with sound. Chat and video call in the same room, with no extension.",
  },
  "/youtube-watch-party": {
    title: "How to Watch YouTube Together Online | WatchParty",
    description: "Set up a YouTube watch party, invite friends by link and sync play, pause and seeking. Get help with joining late and videos that won't play.",
  },
  "/screen-share-with-audio": {
    title: "How to Share Your Screen With Sound | WatchParty",
    description: "Share a browser tab with audio from your computer. Learn how friends can watch on a phone and what to check if the picture is black or sound is missing.",
  },
  "/about": {
    title: "About WatchParty | How Video Sync and Screen Sharing Work",
    description: "Learn how WatchParty connects friends in a browser, how YouTube playback sync works and when to choose screen sharing for a watch party.",
    type: "AboutPage",
  },
  "/contact": {
    title: "Contact WatchParty | Support and Feedback",
    description: "Get help with WatchParty rooms, playback, screen sharing or Google sign-in. Find the support email and send feedback about your experience.",
    type: "ContactPage",
  },
  "/privacy": {
    title: "Privacy Policy | WatchParty",
    description: "Learn how WatchParty uses Google sign-in, room nicknames, browser storage, chat and shared media, and how to contact us about your data.",
  },
  "/terms": {
    title: "Terms of Service | WatchParty",
    description: "Read the rules for creating and joining WatchParty rooms, sharing content, respecting copyright and reporting concerns.",
  },
};

export const faqs = [
  { q: "Is WatchParty free? Do I need an account?",
    a: "WatchParty is free. Sign in with Google to create or join a room, then choose a nickname for that room. You don’t need a browser extension or a subscription." },
  { q: "How do I watch YouTube together with friends?",
    a: "Choose Create a room, select YouTube Party and paste a YouTube link. Enter a nickname, create the room and send the invite link to friends. They can join without pasting the video link." },
  { q: "How does synchronized playback work?",
    a: "Each person plays the video on their own device. When someone plays, pauses or skips ahead, the other players follow. Buffering and connection speeds can affect timing." },
  { q: "How can I share my screen with audio?",
    a: "Create a Screen Share room on a computer. Enter the room, click Share Screen, choose a browser tab and turn on Share tab audio. Some browsers and protected videos restrict capture." },
  { q: "Can friends join on a phone?",
    a: "Yes. Open the invite link in a mobile browser, enter a nickname and sign in. You can watch, chat and join a video call. Start screen sharing from a computer." },
  { q: "Who can join my watch party?",
    a: "Anyone with the link or room ID can sign in and join. Send it only to people you trust. Larger groups may need more bandwidth, especially for screen sharing and video calls." },
];
