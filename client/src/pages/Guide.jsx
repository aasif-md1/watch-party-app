import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Navbar } from "./home/Navbar";
import { Footer } from "./home/Footer";
import { useAuth } from "../hooks/useAuth";

const youtube = {
  title: "Start a YouTube watch party",
  summary: "Watch YouTube together with friends, even on different Wi-Fi or mobile networks. Everyone plays the video on their own device. WatchParty keeps play, pause and skipping in sync without sharing your screen.",
  action: "Create a YouTube room",
  path: "/room?action=create",
  steps: [
    ["Copy a YouTube link", "On your phone, tap Share under the video, then Copy link. On a computer, copy the video address. Choose a single video that allows embedded playback."],
    ["Set up the room", "Enter a nickname and paste the video link. Select Create Watch Room and sign in with Google if prompted."],
    ["Invite friends", "Copy the invite link, send it to friends and select Enter Room. Each friend opens the link, chooses a nickname and signs in. A room ID also works in Join a room."],
    ["Start watching", "Press play when everyone is ready. Try pausing or skipping ahead to see the other players follow. Chat and video calls are available in the sidebar."],
  ],
  help: [
    ["Can I join from my phone?", "Open the invite in your browser and sign in with Google. If your friend sent a room ID instead, choose Join a room and paste it there. You don’t need an extension or a second copy of the video link."],
    ["How do we hear the video and talk at the same time?", "Set the volume in each device’s YouTube player. Use the room’s call controls for your microphone and camera. Headphones help prevent the video from echoing back through the call."],
    ["Joining after playback starts?", "The player uses the room’s playback position when it loads. If your browser blocks autoplay, tap play. If someone is buffering, pause together and let the video load."],
    ["Video unavailable for one person?", "Ask them to open the link on YouTube. Age, location or account restrictions may apply. If the video works there but the owner disabled embedding, pick another video that allows it."],
  ],
  related: ["/screen-share-with-audio", "Share a browser tab with sound"],
};

const screen = {
  title: "How to share your screen with sound",
  summary: "To share a video with its audio, start a Screen Share room on a computer and share the browser tab playing the video. Friends can watch in a browser on a phone or laptop.",
  action: "Create a screen share room",
  path: "/room?action=create&mode=screenshare",
  steps: [
    ["Open the video in its own tab", "Use content you have permission to share. Choose a single tab to keep your other windows and notifications private."],
    ["Create a Screen Share room", "Choose Screen Share, enter your nickname and select Create Watch Room. Sign in with Google if prompted. Copy the invite link for friends, then enter the room."],
    ["Include tab audio", "Click Share Screen. In the browser picker, select the tab playing your video, enable Share tab audio and confirm. The microphone setting controls your voice separately."],
    ["Check playback together", "Ask a friend to tap the video, unmute it and check their volume. Use Stop Sharing in the room or browser when you finish."],
  ],
  help: [
    ["Picture but no sound?", "Stop sharing and pick the video tab again. Check the audio option before confirming. If it is missing, try a desktop browser with tab audio support or use YouTube Party for a YouTube link."],
    ["Black screen?", "Try sharing an ordinary web page. If that works but the video stays black, the service may block recording. If nothing appears, check sharing permissions, stop sharing, reconnect and try again."],
  ],
  related: ["/youtube-watch-party", "Watch YouTube together in sync"],
};

export default function Guide() {
  const { pathname } = useLocation();
  const { user, loading, signOut } = useAuth();
  const guide = pathname.startsWith("/youtube") ? youtube : screen;
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return <>
    <Navbar user={user} authLoading={loading} signOut={signOut} />
    <main className="watch-guide">
      <nav aria-label="Breadcrumb"><Link to="/">WatchParty</Link> / {guide === youtube ? "YouTube watch party" : "Screen sharing"}</nav>
      <h1>{guide.title}</h1>
      <p>{guide.summary}</p>
      <div className="guide-actions">
        <Link className="guide-start" to={guide.path}>{guide.action} <ArrowRight size={18} aria-hidden="true" /></Link>
        <Link to="/room?action=join">Join a room</Link>
      </div>
      <ol>{guide.steps.map(([title, text]) =>
        <li key={title}><h2>{title}</h2><p>{text}</p></li>)}</ol>
      {guide.help.map(([title, text]) => <section key={title}><h2>{title}</h2><p>{text}</p></section>)}
      <Link to={guide.related[0]}>{guide.related[1]} →</Link>
    </main>
    <Footer />
  </>;
}
