import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Navbar } from "./home/Navbar";
import { Footer } from "./home/Footer";
import { useAuth } from "../hooks/useAuth";
import { publicPages } from "../search";
import { youtubeVideoId } from "../youtube";

const youtube = {
  title: "Start a YouTube watch party",
  summary: "Watch YouTube together with friends on a phone or computer. Paste a video link, choose a nickname and create a free room as a guest or with Google. Friends join with one invite link. Play, pause and skipping sync across devices without screen sharing.",
  path: "/room?action=create",
  steps: [
    ["Copy a YouTube link", "On your phone, tap Share under the video, then Copy link. On a computer, copy the video address. Choose a single video that allows embedded playback."],
    ["Set up the room", <>Paste the link above or <Link to="/room?action=create">open room setup</Link> and paste it there. Enter a nickname and select Continue as Guest or Continue with Google. If signed in, select Create Watch Room.</>],
    ["Invite friends", "Copy the invite link, send it to friends and select Enter Room. Each friend opens the link, chooses a nickname and joins. A room ID also works in Join a room."],
    ["Start watching", "Press play when everyone is ready. Try pausing or skipping ahead to see the other players follow. Chat and video calls are available in the sidebar."],
  ],
  help: [
    ["Which YouTube links work?", "Use a video link from YouTube, including a youtu.be share link or a Short. For a playlist, open the individual video first. Only that video is added to the room."],
    ["Can I join from my phone?", "Open the invite in your browser and join as a guest or with Google. If your friend sent a room ID instead, choose Join a room and paste it there. You don’t need an extension or a second copy of the video link."],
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
    ["Create a Screen Share room", "Choose Screen Share, enter your nickname and select Continue as Guest or Continue with Google. If signed in, select Create Watch Room. Copy the invite link for friends, then enter the room."],
    ["Include tab audio", "Click Share Screen. In the browser picker, select the tab playing your video, enable Share tab audio and confirm. The microphone setting controls your voice separately."],
    ["Check playback together", "Ask a friend to tap the video, unmute it and check their volume. Use Stop Sharing in the room or browser when you finish."],
  ],
  help: [
    ["Picture but no sound?", "Stop sharing and pick the video tab again. Check the audio option before confirming. If it is missing, try a desktop browser with tab audio support or use YouTube Party for a YouTube link."],
    ["Black screen?", "Try sharing an ordinary web page. If that works but the video stays black, the service may block recording. If nothing appears, check sharing permissions, stop sharing, reconnect and try again."],
  ],
  related: ["/youtube-watch-party", "Watch YouTube together in sync"],
};

function YouTubeSetup() {
  const navigate = useNavigate();
  const [invalid, setInvalid] = useState(false);
  function start(event) {
    event.preventDefault();
    const input = event.currentTarget.elements.video;
    const youtubeId = youtubeVideoId(input.value);
    if (!youtubeId) {
      setInvalid(true);
      input.focus();
      return;
    }
    navigate(youtube.path, { state: { youtubeId } });
  }
  return <form className="guide-setup" onSubmit={start}>
    <label htmlFor="guide-video">YouTube video link</label>
    <div>
      <input id="guide-video" name="video" inputMode="url" autoComplete="off" required
        placeholder="Paste a YouTube link" aria-invalid={invalid}
        aria-describedby={invalid ? "guide-video-error" : undefined}
        onChange={() => setInvalid(false)} />
      <button className="guide-start" type="submit">Set up room <ArrowRight size={18} aria-hidden="true" /></button>
    </div>
    {invalid && <p role="alert" id="guide-video-error">Paste a link to one YouTube video or Short.</p>}
    <Link to="/room?action=join">Have an invite? Join a room →</Link>
  </form>;
}

export default function Guide() {
  const { pathname } = useLocation();
  const { user, loading, signOut } = useAuth();
  const guide = pathname.startsWith("/youtube") ? youtube : screen;
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return <>
    <Navbar user={user} authLoading={loading} signOut={signOut} />
    <main className="watch-guide">
      <nav aria-label="Breadcrumb"><Link to="/">WatchParty</Link> / {publicPages[pathname.replace(/\/$/, "")]?.breadcrumb}</nav>
      <h1>{guide.title}</h1>
      <p>{guide.summary}</p>
      {guide === youtube ? <YouTubeSetup /> : <div className="guide-actions">
        <Link className="guide-start" to={guide.path}>{guide.action} <ArrowRight size={18} aria-hidden="true" /></Link>
        <Link to="/room?action=join">Join a room</Link>
      </div>}
      <ol>{guide.steps.map(([title, text]) =>
        <li key={title}><h2>{title}</h2><p>{text}</p></li>)}</ol>
      {guide.help.map(([title, text]) => <section key={title}><h2>{title}</h2><p>{text}</p></section>)}
      <div className="guide-actions">
        <Link to={guide.related[0]}>{guide.related[1]} →</Link>
        <Link to="/watch-party-planner">Plan a watch party across time zones →</Link>
      </div>
    </main>
    <Footer />
  </>;
}
