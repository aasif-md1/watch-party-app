import { useEffect, useRef, useState } from "react";

export default function ScreenPlayback({ stream }) {
  const video = useRef(null);
  const [action, setAction] = useState("");

  useEffect(() => {
    const el = video.current;
    el.srcObject = stream;
    el.muted = false;
    setAction("");
    const start = async () => {
      try {
        await el.play();
      } catch {
        if (el.srcObject !== stream) return;
        // Phones may allow muted playback only until the viewer taps.
        el.muted = true;
        try {
          await el.play();
          if (el.srcObject === stream) setAction("Tap for sound");
        } catch {
          if (el.srcObject === stream) setAction("Tap to play");
        }
      }
    };
    start();
    return () => { el.srcObject = null; };
  }, [stream]);

  const resume = async () => {
    const el = video.current;
    el.muted = false;
    try {
      await el.play();
      setAction("");
    } catch {
      setAction("Tap to play");
    }
  };

  return (
    <>
      <video ref={video} playsInline className="main-video"
        onPause={() => { if (video.current?.srcObject) setAction("Tap to play"); }} />
      {action && <button className="playback-action" onClick={resume}>{action}</button>}
    </>
  );
}
