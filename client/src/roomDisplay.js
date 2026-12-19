// Use the document root so fullscreen survives the switch from setup to the room.
export function isTouchDevice() {
  return navigator.maxTouchPoints > 0 && window.matchMedia("(pointer: coarse)").matches;
}

export async function enterRoomDisplay() {
  if (!isTouchDevice() || !document.fullscreenEnabled || document.fullscreenElement) return;
  try {
    await document.documentElement.requestFullscreen();
  } catch {
    // A slow room lookup or sign-in may outlast the tap. Keep the fullscreen button available.
  }
}

export function watchRoomDisplay(onChange) {
  const mobile = isTouchDevice();
  const orientation = window.screen?.orientation;
  let requested = false;
  function unlock() {
    if (!requested) return;
    requested = false;
    try { orientation.unlock(); } catch { /* Already unlocked by the browser. */ }
  }
  function sync() {
    const active = document.fullscreenElement === document.documentElement;
    onChange(active);
    if (!active && document.fullscreenEnabled) {
      unlock();
      return;
    }
    if (mobile && !requested && orientation?.lock) {
      requested = true;
      orientation.lock("landscape").catch(() => { requested = false; });
    }
  }
  document.addEventListener("fullscreenchange", sync);
  sync();
  return () => {
    document.removeEventListener("fullscreenchange", sync);
    unlock();
    if (document.fullscreenElement === document.documentElement) {
      document.exitFullscreen().catch(() => {});
    }
  };
}
