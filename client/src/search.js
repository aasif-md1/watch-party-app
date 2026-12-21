export const origin = "https://watchparty.website";

export const publicPages = {
  "/": {
    title: "WatchParty – Free Online Watch Party with Friends",
    description: "Watch YouTube together in sync or share your screen with sound. Create a free room, invite friends by link and chat or video call on your phone or laptop.",
  },
  "/watch-party-planner": {
    breadcrumb: "Watch party planner",
    title: "Watch Party Planner – Movie Night Across Time Zones | WatchParty",
    description: "Plan a movie night with friends in different time zones. Compare start times, share one link that shows each person’s local time and save a calendar event for free.",
  },
  "/youtube-watch-party": {
    breadcrumb: "YouTube watch party",
    title: "Watch YouTube Together with Friends | WatchParty",
    description: "Start a free YouTube watch party on mobile or desktop. Paste a video link, invite friends and sync play, pause and seeking in your browser. No extension needed.",
  },
  "/screen-share-with-audio": {
    breadcrumb: "Screen sharing",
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
    a: "WatchParty is free. Choose a nickname and select Continue as Guest to create or join a room without an account. Google sign-in is optional. You don’t need a browser extension or a subscription." },
  { q: "How do I watch YouTube together with friends?",
    a: "Choose Create a room, select YouTube Party and paste a YouTube link. Enter a nickname, create the room and send the invite link to friends. They can join without pasting the video link." },
  { q: "How does synchronized playback work?",
    a: "Each person plays the video on their own device. When someone plays, pauses or skips ahead, the other players follow. Buffering and connection speeds can affect timing." },
  { q: "How can I share my screen with audio?",
    a: "Create a Screen Share room on a computer. Enter the room, click Share Screen, choose a browser tab and turn on Share tab audio. Some browsers and protected videos restrict capture." },
  { q: "Can friends join on a phone?",
    a: "Yes. Open the invite link in a mobile browser, enter a nickname and continue as a guest or with Google. You can watch, chat and join a video call. Start screen sharing from a computer." },
  { q: "Who can join my watch party?",
    a: "Anyone with the link or room ID can join as a guest. Send it only to people you trust. Larger groups may need more bandwidth, especially for screen sharing and video calls." },
];
