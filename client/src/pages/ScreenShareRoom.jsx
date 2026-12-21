import React, { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useNavigate, useOutletContext, Link } from "react-router-dom";
import { useSocket } from "../hooks/useSocket";
import RoomInvite from "../components/RoomInvite";
import RoomParticipants from "../components/RoomParticipants";
import RoomFullscreen from "../components/RoomFullscreen";
import ChatBox from "../components/ChatBox";
import VideoChat from "../components/VideoChat";
import { BrandLogo } from "../components/BrandLogo";
import { MessageSquare, Video, ScreenShare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { useScreenViewer } from "../hooks/useScreenViewer";
import { useScreenPresenter } from "../hooks/useScreenPresenter";
import ScreenPlayback from "../components/ScreenPlayback";

const ScreenShareRoom = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const socket = useSocket();
  const { sessionToken, username } = useOutletContext();

  const [userId, setUserId] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const { stream: remoteStream, status, watch, stop: stopViewing, retry } = useScreenViewer(socket, roomId);
  const [isPresenter, setIsPresenter] = useState(false);
  const [shareError, setShareError] = useState("");
  const [activeTab, setActiveTab] = useState("chat");
  const [showSidebar, setShowSidebar] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [connectionStatus, setConnectionStatus] = useState("connecting");
  const [memberCount, setMemberCount] = useState(1);
  const [roomUsers, setRoomUsers] = useState([]);
  const [hostId, setHostId] = useState("");
  const [chatToast, setChatToast] = useState(null);

  const localStreamRef = useRef(null);
  const isPresenterRef = useRef(false);
  const { closePeers, prunePeers } = useScreenPresenter(socket, roomId, localStreamRef);
  const chatToastTimer = useRef(null);

  useEffect(() => {
    isPresenterRef.current = isPresenter;
  }, [isPresenter]);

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
      const isTouch = navigator.maxTouchPoints > 0 || "ontouchstart" in window;
      const isSmallScreen = window.innerWidth < 1024;
      setIsMobile(isMobileUserAgent || (isTouch && isSmallScreen));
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

  const stopSharing = useCallback(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    closePeers();
    if (isPresenterRef.current) {
      socket.emit("stop_screen_share", { room: roomId });
    }
    isPresenterRef.current = false;
    setShareError("");
    setIsSharing(false);
    setIsPresenter(false);
  }, [socket, roomId, closePeers]);

  // Join room & socket events
  useEffect(() => {
    const joinPayload = { roomId, username, sessionToken, roomType: "screenshare" };

    const handleShareStarted = ({ presenterId }) => {
      if (!presenterId || presenterId === socket.id || localStreamRef.current) return;
      setIsSharing(true);
      setIsPresenter(false);
      watch(presenterId);
    };

    const handleShareBusy = (state) => {
      stopSharing();
      setShareError("Someone else is already sharing.");
      handleShareStarted(state);
    };

    const handleShareStopped = () => {
      stopViewing();
      if (!localStreamRef.current) setIsSharing(false);
    };

    const handleRoomState = (state) => {
      setUserId(state.userId);
      setConnectionStatus("connected");
      if (state.hostId) setHostId(state.hostId);
      if (state.isScreenSharing) handleShareStarted(state);
      else handleShareStopped();
    };

    const handleConnect = () => {
      setConnectionStatus("connected");
      socket.emit("join_room", joinPayload);

      if (
        isPresenterRef.current &&
        localStreamRef.current &&
        localStreamRef.current.getVideoTracks().some((t) => t.readyState === "live")
      ) {
        socket.emit("start_screen_share", { room: roomId });
      }
    };

    const handleDisconnect = () => setConnectionStatus("disconnected");

    const handleRoomUsers = ({ count, users, hostId: hId }) => {
      if (typeof count === "number") setMemberCount(count);
      if (Array.isArray(users)) {
        setRoomUsers(users);
        prunePeers(users);
      }
      if (hId) setHostId(hId);
    };

    const handleKicked = () => {
      stopSharing();
      navigate("/room?action=join&reason=removed", { replace: true });
    };

    const handleUnavailable = data => {
      if (data.roomId === roomId) navigate("/room?action=join&reason=" + encodeURIComponent(data.reason || "expired"), { replace: true });
    };
    socket.on("room_unavailable", handleUnavailable);
    socket.on("room_state", handleRoomState);
    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("room_users_update", handleRoomUsers);
    socket.on("member_count_update", (count) => setMemberCount(count));
    socket.on("kicked_from_room", handleKicked);

    socket.on("share_busy", handleShareBusy);
    socket.on("screen_share_started", handleShareStarted);
    socket.on("screen_share_stopped", handleShareStopped);
    if (socket.connected) handleConnect();

    return () => {
      socket.off("share_busy", handleShareBusy);
      socket.off("screen_share_started", handleShareStarted);
      socket.off("screen_share_stopped", handleShareStopped);
      socket.off("room_unavailable", handleUnavailable);
      socket.off("room_state", handleRoomState);
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("room_users_update", handleRoomUsers);
      socket.off("member_count_update");
      socket.off("kicked_from_room", handleKicked);
      stopSharing();
    };
  }, [socket, roomId, username, sessionToken, navigate, stopSharing, watch, stopViewing, prunePeers]);

  const startSharing = async () => {
    const isMobileDevice =
      isMobile ||
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
      (navigator.maxTouchPoints > 0 && Math.min(window.innerWidth, window.innerHeight) < 900);

    if (isMobileDevice) {
      setShareError("Phone me screen share support nahi karta hai. Screen share karne ke liye please desktop ya laptop use karein.");
      setTimeout(() => setShareError(""), 5000);
      return;
    }
    try {
      setShareError("");
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          cursor: "always",
          width: { ideal: 1920, max: 1920 },
          height: { ideal: 1080, max: 1080 },
          frameRate: { ideal: 30, max: 30 },
        },
        systemAudio: "include",
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          sampleRate: 48000,
          channelCount: 2,
        },
      });

      stream.getVideoTracks().forEach((track) => {
        if (track.contentHint !== undefined) {
          track.contentHint = "detail";
        }
      });

      if (!stream.getAudioTracks().length) {
        setShareError("Sharing without sound. To include audio, share a browser tab and enable Share tab audio.");
      }
      stopViewing();
      localStreamRef.current = stream;
      isPresenterRef.current = true;
      setIsSharing(true);
      setIsPresenter(true);
      socket.emit("start_screen_share", { room: roomId });

      stream.getVideoTracks()[0].onended = () => stopSharing();
    } catch (err) {
      if (err.name === "NotAllowedError") setShareError("Screen sharing was cancelled.");
      else setShareError("Failed to start screen sharing: " + err.message);
    }
  };

  return (
    <div className="screen-room-root">
      {/* Top Bar */}
      <header className="screen-room-header">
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
          <span className={`status-dot ${connectionStatus}`} />
        </div>

        <div className="header-actions">
          {!isSharing && !isMobile ? (
            <button className="btn-share" aria-label="Share Screen" onClick={startSharing}>
              <ScreenShare size={15} style={{ color: "#FF1028", flexShrink: 0 }} />
              <span>Share Screen</span>
            </button>
          ) : isPresenter ? (
            <button className="btn-stop" aria-label="Stop Sharing" onClick={stopSharing}>
              <ScreenShare size={15} style={{ flexShrink: 0 }} />
              <span>Stop Sharing</span>
            </button>
          ) : null}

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

          <button
            className="btn-leave"
            onClick={() => {
              stopSharing();
              navigate("/");
            }}
          >
            Leave
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="screen-room-body">
        {/* Main Video Area */}
        <div className="main-content">
          <div className="video-wrapper">
            {isPresenter && localStreamRef.current && (
              <video
                ref={(el) => {
                  if (el && localStreamRef.current && el.srcObject !== localStreamRef.current) {
                    el.srcObject = localStreamRef.current;
                  }
                }}
                autoPlay
                muted
                playsInline
                className="main-video"
              />
            )}
            {!isPresenter && remoteStream && <ScreenPlayback stream={remoteStream} />}
            {!isPresenter && isSharing && status && (
              <div className="screen-status" role="status">
                <span>{status}</span>
                <button className="btn-share" onClick={retry} disabled={connectionStatus !== "connected"}>Retry</button>
              </div>
            )}
            {!isSharing && (
              <div className="empty-state">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#999ba7" strokeWidth="1.5">
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
                <p className="empty-title">No active screen share</p>
                <p className="empty-sub">
                  {isMobile
                    ? "Waiting for someone to share from a computer."
                    : 'Click "Share Screen" to start presenting'}
                </p>
              </div>
            )}
            {isSharing && (isPresenter || (remoteStream && !status)) && (
              <div className="live-badge">
                <span className="live-dot" />
                LIVE
              </div>
            )}
          </div>

          {shareError && (
            <div className="error-bar">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <span>{shareError}</span>
            </div>
          )}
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

        .screen-room-root {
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

        /* ===== HEADER ===== */
        .screen-room-header {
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
        .status-dot {
          width: 7px; height: 7px; border-radius: 50%;
        }
        .status-dot.connected { background: #22c55e; box-shadow: 0 0 6px #22c55e; }
        .status-dot.connecting { background: #eab308; }
        .status-dot.disconnected { background: #ef4444; }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .btn-share {
          background: rgba(255, 16, 40, 0.12);
          color: #FFFFFF;
          border: 1px solid rgba(255, 16, 40, 0.38);
          padding: 7px 15px;
          border-radius: 8px;
          font-size: 0.78rem;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          transition: background-color 160ms cubic-bezier(0.22, 1, 0.36, 1), border-color 160ms cubic-bezier(0.22, 1, 0.36, 1), color 160ms cubic-bezier(0.22, 1, 0.36, 1), transform 160ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .btn-share:hover {
          background: rgba(255, 16, 40, 0.22);
          border-color: rgba(255, 16, 40, 0.65);
          transform: translateY(-1px);
        }
        .btn-stop {
          background: rgba(239, 68, 68, 0.15);
          color: #f87171;
          border: 1px solid rgba(239, 68, 68, 0.35);
          padding: 7px 15px;
          border-radius: 8px;
          font-size: 0.78rem;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          transition: background-color 160ms cubic-bezier(0.22, 1, 0.36, 1), border-color 160ms cubic-bezier(0.22, 1, 0.36, 1), color 160ms cubic-bezier(0.22, 1, 0.36, 1), transform 160ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .btn-stop:hover {
          background: rgba(239, 68, 68, 0.25);
          border-color: rgba(239, 68, 68, 0.55);
          color: #ffffff;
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

        /* ===== BODY ===== */
        .screen-room-body {
          flex: 1;
          display: flex;
          gap: 0;
          overflow: hidden;
          min-height: 0;
        }
        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 12px;
          min-width: 0;
          overflow-y: auto;
        }

        /* ===== VIDEO ===== */
        .video-wrapper {
          flex: 1;
          min-height: 300px;
          background: #111;
          border-radius: 12px;
          overflow: hidden;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(255,255,255,0.04);
        }
        .screen-status {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 16px;
          text-align: center;
          background: rgba(10, 10, 14, 0.85);
          color: white;
        }
        .playback-action {
          position: absolute;
          bottom: 16px;
          left: 50%;
          transform: translateX(-50%);
          padding: 10px 18px;
          border-radius: 24px;
          color: white;
          border: 1px solid #ffffff50;
          background: #18181bea;
          white-space: nowrap;
          cursor: pointer;
        }
        .main-video {
          width: 100%;
          height: 100%;
          object-fit: contain;
          background: #000;
        }
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          text-align: center;
          padding: 40px;
        }
        .empty-title {
          color: #ebecef;
          font-size: 0.9rem;
          font-weight: 500;
        }
        .empty-sub {
          color: #b7b9c1;
          font-size: 0.78rem;
        }
        .live-badge {
          position: absolute;
          top: 12px;
          left: 12px;
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(0,0,0,0.7);
          backdrop-filter: blur(8px);
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 0.65rem;
          font-weight: 700;
          color: #ef4444;
          letter-spacing: 1px;
        }
        .live-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #ef4444;
          animation: livePulse 1.5s infinite;
        }
        @keyframes livePulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }

        .error-bar {
          background: rgba(239, 68, 68, 0.16);
          border: 1px solid rgba(239, 68, 68, 0.35);
          color: #fca5a5;
          padding: 10px 16px;
          border-radius: 10px;
          font-size: 0.82rem;
          font-weight: 500;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          text-align: center;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
        }

        /* ===== CHAT/SIDEBAR PANEL ===== */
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

        /* ===== RESPONSIVE ===== */
        @media (max-width: 1024px) {
          .screen-room-body { flex-direction: column; }
          .chat-panel {
            border-left: none;
            border-top: 1px solid rgba(255,255,255,0.05);
            width: 100% !important;
            height: 350px !important;
          }
          .video-wrapper { min-height: 200px; }
        }

        @media (max-width: 600px) {
          .screen-room-header { padding: 0 12px; height: 46px; min-height: 46px; }
          .btn-share, .btn-stop { padding: 5px 12px; font-size: 0.72rem; }
          .btn-leave { padding: 5px 10px; font-size: 0.7rem; }
          .btn-icon { width: 32px; height: 32px; }
          .main-content { padding: 8px; gap: 8px; }
          .chat-panel { height: 300px !important; }
        }

        @media (max-height: 500px) and (orientation: landscape) {
          .screen-room-header { height: 40px; min-height: 40px; }
          .screen-room-body { flex-direction: row; }
          .chat-panel {
            border-left: 1px solid rgba(255,255,255,0.05);
            border-top: none;
            width: 320px !important;
            height: auto !important;
          }
          .main-content { padding: 6px; gap: 6px; }
          .video-wrapper { min-height: 0; }
        }
      `}</style>
    </div>
  );
};

export default ScreenShareRoom;
