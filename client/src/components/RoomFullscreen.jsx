import { useState, useEffect } from "react";
import { Maximize, Minimize } from "lucide-react";
import { watchRoomDisplay } from "../roomDisplay";

export default function RoomFullscreen() {
  const [active, setActive] = useState(false);
  useEffect(() => watchRoomDisplay(setActive), []);
  if (!document.fullscreenEnabled) return null;

  const toggle = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setActive(Boolean(document.fullscreenElement));
    }
  };
  return (
    <button className="btn-icon" type="button" title={active ? "Exit fullscreen" : "Fullscreen"}
      aria-pressed={active} onClick={toggle}>
      {active ? <Minimize size={17} /> : <Maximize size={17} />}
    </button>
  );
}
