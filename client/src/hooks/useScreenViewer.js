import { useCallback, useEffect, useRef, useState } from "react";
import { nanoid } from "nanoid";
import { getIceConfig } from "../rtc";

export function useScreenViewer(socket, room) {
  const [stream, setStream] = useState(null);
  const [status, setStatus] = useState("");
  const current = useRef(null);

  const stop = useCallback(() => {
    const previous = current.current;
    current.current = null;
    clearTimeout(previous?.timer);
    previous?.pc?.close();
    setStream(null);
    setStatus("");
  }, []);

  const watch = useCallback(async function connect(presenter, attempt = 0) {
    stop();
    const session = nanoid();
    const view = { presenter, session, pending: [] };
    current.current = view;
    const active = () => current.current === view;
    setStatus(attempt ? "Reconnecting…" : "Connecting to screen share…");

    const fail = () => {
      if (!active()) return;
      if (!attempt && socket.connected) return connect(presenter, 1);
      clearTimeout(view.timer);
      current.current = { presenter };
      view.pc?.close();
      setStream(null);
      setStatus(view.hasRelay ? "Connection failed. Check your network." :
        "Direct connection failed. The TURN relay is unavailable.");
    };
    view.timer = setTimeout(fail, 25000);
    const config = await getIceConfig(socket, room);
    if (!active()) return;
    view.hasRelay = config.iceServers.some(server =>
      [server.urls].flat().some(url => /^turns?:/.test(url)));
    try {
      view.pc = new RTCPeerConnection(config);
    } catch {
      return fail();
    }
    const { pc } = view;
    const media = new MediaStream();
    pc.ontrack = ({ track }) => {
      if (!active()) return;
      media.addTrack(track);
      if (track.kind !== "video") return;
      const ready = () => {
        if (!active()) return;
        clearTimeout(view.timer);
        setStream(media);
        setStatus("");
      };
      track.onunmute = ready;
      if (!track.muted) ready();
    };
    pc.onicecandidate = ({ candidate }) => {
      if (candidate && active()) socket.emit("screen_ice_candidate", { to: presenter, candidate, room, session });
    };
    pc.onconnectionstatechange = () => {
      if (!active()) return;
      if (pc.connectionState === "failed") return fail();
      if (pc.connectionState === "disconnected") {
        setStatus("Reconnecting…");
        clearTimeout(view.timer);
        view.timer = setTimeout(fail, 6000);
      } else if (pc.connectionState === "connected" && media.getVideoTracks().some(t => !t.muted)) {
        clearTimeout(view.timer);
        setStatus("");
      }
    };
    view.fail = fail;
    socket.emit("request_screen_share", { room, session });
  }, [room, socket, stop]);

  useEffect(() => {
    const match = data => {
      const view = current.current;
      if (view?.pc && data.room === room && data.from === view.presenter &&
          (!data.session || data.session === view.session)) return view;
    };
    const add = (pc, candidate) => pc.addIceCandidate(candidate).catch(() => {
      console.warn("Skipped an invalid screen share ICE candidate.");
    });
    const onCandidate = data => {
      const view = match(data);
      if (!view || !data.candidate) return;
      if (view.pc.remoteDescription) add(view.pc, data.candidate);
      else view.pending.push(data.candidate);
    };
    const onOffer = async data => {
      const view = match(data);
      if (!view || view.answered) return;
      view.answered = true;
      const { pc, pending, session } = view;
      try {
        await pc.setRemoteDescription(data.offer);
        await Promise.all(pending.splice(0).map(candidate => add(pc, candidate)));
        await pc.setLocalDescription(await pc.createAnswer());
        if (current.current === view) {
          socket.emit("screen_share_answer", { to: data.from, answer: pc.localDescription, room, session });
        }
      } catch {
        view.fail();
      }
    };
    socket.on("screen_share_offer", onOffer);
    socket.on("screen_ice_candidate", onCandidate);
    return () => {
      socket.off("screen_share_offer", onOffer);
      socket.off("screen_ice_candidate", onCandidate);
      stop();
    };
  }, [room, socket, stop]);

  const retry = () => {
    if (current.current && socket.connected) watch(current.current.presenter);
  };
  return { stream, status, watch, stop, retry };
}
