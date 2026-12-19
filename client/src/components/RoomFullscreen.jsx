import { useState, useEffect } from "react";
import { Maximize, Minimize } from "lucide-react";

export default function RoomFullscreen() {
  const [active, setActive] = useState(false);
  const [denied, setDenied] = useState(false);
  useEffect(() => {
    const change = () => setActive(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);
  if (!document.fullscreenEnabled || denied) return null;

  const toggle = async event => {
    const room = event.currentTarget.closest("header").parentElement;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await room.requestFullscreen();
    } catch {
      setDenied(true);
    }
  };
  return (
    <button className="btn-icon" type="button" title={active ? "Exit fullscreen" : "Fullscreen"}
      aria-pressed={active} onClick={toggle}>
      {active ? <Minimize size={17} /> : <Maximize size={17} />}
    </button>
  );
}
