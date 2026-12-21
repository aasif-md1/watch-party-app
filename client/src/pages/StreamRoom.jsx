import React, { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useNavigate, useOutletContext, Link } from "react-router-dom";
import { useSocket } from "../hooks/useSocket";
import VideoPlayer from "../components/VideoPlayer";
import RoomInvite from "../components/RoomInvite";
import RoomParticipants from "../components/RoomParticipants";
import RoomFullscreen from "../components/RoomFullscreen";
import ChatBox from "../components/ChatBox";
import VideoChat from "../components/VideoChat";
import { BrandLogo } from "../components/BrandLogo";
import { MessageSquare, Video } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const StreamRoom = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const socket = useSocket();
  const { sessionToken, username } = useOutletContext();
  const playerRef = useRef(null);

  const [userId, setUserId] = useState("");
  const [connected, setConnected] = useState(false);
  const pendingSeek = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [serverVideoUrl, setServerVideoUrl] = useState("");
  const [activeTab, setActiveTab] = useState("chat");
  const [showSidebar, setShowSidebar] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [memberCount, setMemberCount] = useState(1);
  const [roomUsers, setRoomUsers] = useState([]);
  const [hostId, setHostId] = useState("");
  const [chatToast, setChatToast] = useState(null);

  const chatToastTimer = useRef(null);
  const isHandlingSync = useRef(false);
  const lastSyncSent = useRef(0);
  const isBuffering = useRef(false);

  useEffect(() => () => {
    if (socket.connected) socket.emit("leave_room", roomId);
    clearTimeout(chatToastTimer.current);
  }, [roomId, socket]);

  useEffect(() => {
    const check = () => {
      const isMobileUserAgent =
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent
        );
      const isSmallScreen = window.innerWidth < 768;
      setIsMobile(isMobileUserAgent || isSmallScreen);
    };
    check();
    window.addEventListener("resize", check);

    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    const handleMsg = (data) => {
      if (activeTab !== "chat" || !showSidebar) setUnreadCount((c) => c + 1);
      if (!showSidebar || activeTab !== "chat") {
        setChatToast({ author: data.author, message: data.message });
        if (chatToastTimer.current) clearTimeout(chatToastTimer.current);
        chatToastTimer.current = setTimeout(() => setChatToast(null), 4000);
      }
    };
    socket.on("receive_message", handleMsg);
    return () => socket.off("receive_message", handleMsg);
  }, [socket, activeTab, showSidebar]);

  useEffect(() => {
    if (activeTab === "chat" && showSidebar) setUnreadCount(0);
  }, [activeTab, showSidebar]);

  useEffect(() => {
    const joinPayload = { roomId, username, sessionToken, roomType: "youtube" };

    const joinRoom = () => socket.emit("join_room", joinPayload);
    if (socket.connected) joinRoom();
    const onDisconnect = () => setConnected(false);

    const handleRoomState = (state) => {
      setUserId(state.userId);
      if (state.hostId) setHostId(state.hostId);
      setConnected(true);
      setServerVideoUrl(state.videoUrl || "");
      pendingSeek.current = state.seekTime;
      isHandlingSync.current = true;
      setPlaying(state.playing);
      const currentTime = playerRef.current?.getCurrentTime() || 0;
      if (playerRef.current && Math.abs(currentTime - state.seekTime) > 1.5) {
        playerRef.current.seekTo(state.seekTime, "seconds");
      }
      setTimeout(() => {
        isHandlingSync.current = false;
      }, 2000);
    };

    const handleVideoStateUpdate = (data) => {
      isHandlingSync.current = true;
      pendingSeek.current = data.seekTime;
      const currentTime = playerRef.current?.getCurrentTime() || 0;
      if (Math.abs(currentTime - data.seekTime) > 1.5) playerRef.current?.seekTo(data.seekTime, "seconds");
      setPlaying(data.playing);
      setTimeout(() => {
        isHandlingSync.current = false;
      }, 2000);
    };

    const handleVideoSeek = (data) => {
      isHandlingSync.current = true;
      pendingSeek.current = data.seekTime;
      playerRef.current?.seekTo(data.seekTime, "seconds");
      setPlaying(data.playing);
      setTimeout(() => {
        isHandlingSync.current = false;
      }, 2000);
    };

    const handleRoomUsers = ({ count, users, hostId: hId }) => {
      if (typeof count === "number") setMemberCount(count);
      if (Array.isArray(users)) setRoomUsers(users);
      if (hId) setHostId(hId);
    };

    const handleKicked = () => {
      navigate("/room?action=join&reason=removed", { replace: true });
    };

    const handleUnavailable = data => {
      if (data.roomId === roomId) navigate("/room?action=join&reason=" + encodeURIComponent(data.reason || "expired"), { replace: true });
    };
    socket.on("room_unavailable", handleUnavailable);
    socket.on("room_state", handleRoomState);
    socket.on("video_state_update", handleVideoStateUpdate);
    socket.on("video_seek", handleVideoSeek);
    socket.on("room_users_update", handleRoomUsers);
    socket.on("member_count_update", (count) => setMemberCount(count));
    socket.on("kicked_from_room", handleKicked);
    socket.on("connect", joinRoom);
    socket.on("disconnect", onDisconnect);

    return () => {
      socket.off("connect", joinRoom);
      socket.off("disconnect", onDisconnect);
      socket.off("room_unavailable", handleUnavailable);
      socket.off("room_state", handleRoomState);
      socket.off("video_state_update", handleVideoStateUpdate);
      socket.off("video_seek", handleVideoSeek);
      socket.off("room_users_update", handleRoomUsers);
      socket.off("member_count_update");
      socket.off("kicked_from_room", handleKicked);
    };
  }, [socket, roomId, username, sessionToken, navigate]);

  const handleProgress = useCallback((state) => {
    if (!playing || isBuffering.current || isHandlingSync.current) return;
    const now = Date.now();
    if (now - lastSyncSent.current > 2000) {
      socket.emit("sync_time", { room: roomId, time: state.playedSeconds, playing: true });
      lastSyncSent.current = now;
    }
  }, [playing, socket, roomId]);

  const handleSyncAction = useCallback((isPlaying) => {
    if (isPlaying === playing) return;
    setPlaying(isPlaying);
    socket.emit("video_state_change", {
      room: roomId,
      playing: isPlaying,
      seekTime: playerRef.current?.getCurrentTime() || 0,
    });
  }, [socket, roomId, playing]);

  const handleSeek = useCallback((seconds) => {
    if (isHandlingSync.current) return;
    socket.emit("video_seek", { room: roomId, seekTime: seconds, playing });
  }, [socket, roomId, playing]);

  const handleBuffer = useCallback(() => {
    isBuffering.current = true;
  }, []);

  const handleBufferEnd = useCallback(() => {
    isBuffering.current = false;
  }, []);

  return (
    <div className="stream-room-root">
      {/* Header */}
      <header className="stream-room-header">
        <div className="header-left">
          <Link
            to="/"
            style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", marginRight: "6px" }}
            title="WatchParty Home"
          >
            <BrandLogo size={26} showText={!isMobile} />
          </Link>
          <RoomInvite roomId={roomId} />

          <RoomParticipants socket={socket} roomId={roomId} username={username}
            userId={userId} hostId={hostId} users={roomUsers} count={memberCount} />
          <div className="sync-indicator">
            <span className="sync-dot" style={connected ? undefined : { background: "#efb347" }} />
            <span className="sync-text">{connected ? "Connected" : "Connecting…"}</span>
          </div>
        </div>
        <div className="header-actions">
          <RoomFullscreen />
          <button
            className={`btn-icon ${showSidebar ? "active" : ""}`}
            onClick={() => setShowSidebar(!showSidebar)}
            title="Toggle Sidebar"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="15" y1="3" x2="15" y2="21"></line>
            </svg>
          </button>
          <button className="btn-leave" onClick={() => navigate("/")}>
            Leave
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="stream-room-body">
        <div className="main-content">
          {serverVideoUrl ? <VideoPlayer
            url={serverVideoUrl}
            onReady={() => {
              if (pendingSeek.current > 0) playerRef.current?.seekTo(pendingSeek.current, "seconds");
              pendingSeek.current = null;
            }}
            playing={playing}
            onPlay={() => handleSyncAction(true)}
            onPause={() => handleSyncAction(false)}
            onProgress={handleProgress}
            onSeek={handleSeek}
            onBuffer={handleBuffer}
            onBufferEnd={handleBufferEnd}
            playerRef={playerRef}
          /> : <p role="status">Waiting for the room video…</p>}
        </div>

        {/* Sidebar Panel */}
        <div className="chat-panel" style={{ width: isMobile ? "100%" : "380px", display: showSidebar ? "flex" : "none" }}>
          <div className="sidebar-tabs">
            <button
              className={`sidebar-tab ${activeTab === "chat" ? "active" : ""}`}
              onClick={() => setActiveTab("chat")}
            >
              <MessageSquare size={15} style={{ flexShrink: 0 }} />
              <span>Chat</span>
              {unreadCount > 0 && <span className="tab-badge">{unreadCount}</span>}
            </button>
            <div className="tab-divider" />
            <button
              className={`sidebar-tab ${activeTab === "video" ? "active" : ""}`}
              onClick={() => setActiveTab("video")}
            >
              <Video size={15} style={{ flexShrink: 0 }} />
              <span>Video Call</span>
            </button>
          </div>

          <div className="sidebar-content">
            <div style={{ display: activeTab === "chat" ? "flex" : "none", height: "100%", width: "100%", flexDirection: "column" }}>
              <ChatBox socket={socket} room={roomId} username={username} userId={userId} />
            </div>
            <div style={{ display: activeTab === "video" ? "block" : "none", height: "100%", width: "100%" }}>
              <VideoChat socket={socket} roomId={roomId} username={username} />
            </div>
          </div>
        </div>
      </div>

      {/* Chat Toast Notification */}
      <AnimatePresence>
        {chatToast && (
          <motion.div
            initial={{ opacity: 0, y: 20, x: 20 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: 10, x: 20 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              setShowSidebar(true);
              setActiveTab("chat");
              setChatToast(null);
            }}
            className="chat-toast"
          >
            <div className="toast-avatar">
              {chatToast.author?.charAt(0).toUpperCase()}
            </div>
            <div style={{ minWidth: 0 }}>
              <p className="toast-author">{chatToast.author}</p>
              <p className="toast-msg">{chatToast.message}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }

        .stream-room-root {
          background: #0c0c0c;
          min-height: 100vh;
          min-height: 100dvh;
          height: 100vh;
          height: 100dvh;
          display: flex;
          flex-direction: column;
          color: #e2e8f0;
          font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif;
          overflow: hidden;
          width: 100vw;
          position: fixed;
          inset: 0;
        }

        .stream-room-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 20px;
          height: 52px;
          min-height: 52px;
          background: rgba(12,12,12,0.95);
          border-bottom: 1px solid rgba(255,255,255,0.06);
          z-index: 50;
          backdrop-filter: blur(12px);
        }
        .header-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .sync-indicator {
          display: flex;
          align-items: center;
          gap: 5px;
        }
        .sync-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #ef4444;
          animation: syncPulse 2s infinite;
        }
        .sync-text {
          font-size: 0.68rem;
          color: #64748b;
          font-weight: 500;
        }
        @keyframes syncPulse {
          0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(239,68,68,0.4); }
          50% { opacity: 0.7; box-shadow: 0 0 0 4px rgba(239,68,68,0); }
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .btn-icon {
          width: 36px; height: 36px;
          border-radius: 8px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          color: #94a3b8;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background-color 160ms cubic-bezier(0.22, 1, 0.36, 1), border-color 160ms cubic-bezier(0.22, 1, 0.36, 1), color 160ms cubic-bezier(0.22, 1, 0.36, 1), transform 160ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .btn-icon:hover { background: rgba(255,255,255,0.08); color: #f1f5f9; }
        .btn-icon.active { background: rgba(255,16,40,0.15); color: #FF1028; border-color: rgba(255,16,40,0.35); }
        .btn-leave {
          background: transparent;
          border: 1px solid rgba(239,68,68,0.25);
          color: #f87171;
          padding: 6px 14px;
          border-radius: 8px;
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 160ms cubic-bezier(0.22, 1, 0.36, 1), border-color 160ms cubic-bezier(0.22, 1, 0.36, 1), color 160ms cubic-bezier(0.22, 1, 0.36, 1), transform 160ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .btn-leave:hover { background: rgba(239,68,68,0.1); }

        .stream-room-body {
          flex: 1;
          display: flex;
          overflow: hidden;
        }
        .main-content {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px;
          min-width: 0;
          background: #000;
        }

        .chat-panel {
          border-left: 1px solid rgba(255,255,255,0.05);
          overflow: hidden;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          min-height: 0;
          background: #0f0f0f;
        }

        .sidebar-tabs {
          display: flex;
          align-items: center;
          padding: 8px 12px;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          background: rgba(255,255,255,0.02);
          gap: 6px;
          flex-shrink: 0;
        }
        .sidebar-tab {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 8px 0;
          border: none;
          background: transparent;
          color: #64748b;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          border-radius: 8px;
          transition: background-color 160ms cubic-bezier(0.22, 1, 0.36, 1), border-color 160ms cubic-bezier(0.22, 1, 0.36, 1), color 160ms cubic-bezier(0.22, 1, 0.36, 1), transform 160ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .sidebar-tab:hover { background: rgba(255,255,255,0.04); color: #f1f5f9; }
        .sidebar-tab.active { background: rgba(255,16,40,0.12); color: #FF1028; border: 1px solid rgba(255,16,40,0.25); }
        .tab-divider { width: 1px; height: 16px; background: rgba(255,255,255,0.08); }
        .tab-badge {
          background: #ef4444; color: #fff; font-size: 0.65rem;
          padding: 2px 6px; border-radius: 10px; font-weight: 700;
        }

        .sidebar-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-height: 0;
          overflow: hidden;
        }

        /* ===== CHAT TOAST ===== */
        .chat-toast {
          position: fixed; bottom: 16px; right: 16px; z-index: 200;
          background: rgba(14, 14, 18, 0.95); backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 16, 40, 0.3);
          border-radius: 12px; padding: 10px 14px;
          max-width: 280px; cursor: pointer;
          box-shadow: 0 8px 30px rgba(0,0,0,0.7);
          display: flex; align-items: center; gap: 10px;
        }
        .toast-avatar {
          width: 28px; height: 28px; border-radius: 50%;
          background: linear-gradient(135deg, #FF1028, #D4081E);
          display: flex; align-items: center; justify-content: center;
          font-size: 0.7rem; font-weight: 700; color: #fff; flex-shrink: 0;
        }
        .toast-author {
          color: #FF5A78; font-size: 0.68rem; font-weight: 600; margin: 0; line-height: 1;
        }
        .toast-msg {
          color: rgba(255,255,255,0.7); font-size: 0.75rem; margin: 3px 0 0 0; line-height: 1.3;
          overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }

        @media (max-width: 1024px) {
          .stream-room-body { flex-direction: column; }
          .chat-panel {
            border-left: none;
            border-top: 1px solid rgba(255,255,255,0.05);
            width: 100% !important;
            height: 350px !important;
          }
        }

        @media (max-width: 600px) {
          .stream-room-header { padding: 0 12px; height: 46px; min-height: 46px; }
          .btn-leave { padding: 5px 10px; font-size: 0.7rem; }
          .btn-icon { width: 32px; height: 32px; }
          .main-content { padding: 6px; }
          .chat-panel { height: 300px !important; }
        }
        @media (max-height: 500px) and (orientation: landscape) {
          .stream-room-body { flex-direction: row; }
          .chat-panel { width: min(38vw, 320px) !important; height: auto !important; }
          .main-content { padding: 6px; min-height: 0; }
        }
      `}</style>
    </div>
  );
};

export default StreamRoom;
