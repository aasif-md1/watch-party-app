import { useCallback, useEffect, useRef } from "react";
import { getIceConfig } from "../rtc";

const optimizeSenderParams = async (pc) => {
  const senders = pc.getSenders();
  for (const sender of senders) {
    if (sender.track?.kind === "video") {
      try {
        const params = sender.getParameters();
        if (!params.encodings || params.encodings.length === 0) {
          params.encodings = [{}];
        }
        params.encodings[0].maxBitrate = 3_500_000;
        params.encodings[0].maxFramerate = 30;
        params.encodings[0].scaleResolutionDownBy = 1;
        params.degradationPreference = "balanced";
        await sender.setParameters(params);
      } catch (e) {
        console.warn("Could not set sender params:", e);
      }
    }
  }
};

export function useScreenPresenter(socket, room, localStream) {
  const peers = useRef(new Map());
  const prunePeers = useCallback((users) => {
    const members = new Set(users.map(u => u.socketId));
    peers.current.forEach(({ pc }, id) => {
      if (!members.has(id)) {
        peers.current.delete(id);
        pc?.close();
      }
    });
  }, []);
  const closePeers = useCallback(() => prunePeers([]), [prunePeers]);

  useEffect(() => {
    const onViewer = async ({ viewerId, room: requestedRoom, session }) => {
      if (requestedRoom !== room || !localStream.current) return;
      peers.current.get(viewerId)?.pc?.close();
      const peer = { session, pending: [] };
      peers.current.set(viewerId, peer);
      const active = () => peers.current.get(viewerId) === peer;
      const config = await getIceConfig(socket, room);
      if (!active() || !localStream.current) return;
      try {
        const pc = new RTCPeerConnection(config);
        peer.pc = pc;
        for (const track of localStream.current.getTracks()) pc.addTrack(track, localStream.current);
        pc.onicecandidate = ({ candidate }) => {
          if (candidate && active()) socket.emit("screen_ice_candidate", { to: viewerId, candidate, room, session });
        };
        await pc.setLocalDescription(await pc.createOffer());
        if (!active()) return;
        socket.emit("screen_share_offer", { to: viewerId, offer: pc.localDescription, room, session });
        await optimizeSenderParams(pc);
      } catch (err) {
        if (active()) console.warn("Screen share offer failed:", err);
      }
    };
    const onAnswer = async ({ from, answer, room: target, session }) => {
      const peer = peers.current.get(from);
      if (!peer?.pc || target !== room || peer.session !== session) return;
      try {
        await peer.pc.setRemoteDescription(answer);
        await Promise.allSettled(peer.pending.splice(0).map(c => peer.pc.addIceCandidate(c)));
      } catch (err) {
        console.warn("Screen share answer failed:", err);
      }
    };
    const onCandidate = ({ from, candidate, room: target, session }) => {
      const peer = peers.current.get(from);
      if (!candidate || !peer?.pc || target !== room || peer.session !== session) return;
      if (!peer.pc.remoteDescription) peer.pending.push(candidate);
      else peer.pc.addIceCandidate(candidate).catch(() => console.warn("Invalid viewer ICE candidate"));
    };
    socket.on("viewer_joined", onViewer);
    socket.on("screen_share_answer", onAnswer);
    socket.on("screen_ice_candidate", onCandidate);
    return () => {
      socket.off("viewer_joined", onViewer);
      socket.off("screen_share_answer", onAnswer);
      socket.off("screen_ice_candidate", onCandidate);
      closePeers();
    };
  }, [socket, room, localStream, closePeers]);

  return { prunePeers, closePeers };
}
