import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Shield,
  Radio,
  Tv,
  ArrowRight,
  ChevronRight,
  Cpu,
  Zap,
  Lock,
  Globe
} from "lucide-react";
import { Navbar } from "./home/Navbar";
import { Footer } from "./home/Footer";
import { useAuth } from "../hooks/useAuth";

export default function About() {
  const { user, signOut, loading: authLoading } = useAuth();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const realSpecs = [
    {
      icon: <Globe size={22} style={{ color: "#FF1028" }} />,
      title: "100% Web-Native",
      desc: "Runs directly in modern browsers (Chrome, Edge, Firefox, Safari). Zero browser extensions or desktop software required."
    },
    {
      icon: <Zap size={22} style={{ color: "#FF1028" }} />,
      title: "Playback sync",
      desc: "When a participant presses play, pauses or seeks, WatchParty sends that action to the other players."
    },
    {
      icon: <Tv size={22} style={{ color: "#FF1028" }} />,
      title: "Direct YouTube API",
      desc: "YouTube videos play in the embedded YouTube player on each device."
    },
    {
      icon: <Lock size={22} style={{ color: "#FF1028" }} />,
      title: "Volatile In-Memory Privacy",
      desc: "The server keeps room state in memory and schedules cleanup after the last participant leaves."
    }
  ];

  const roomTips = [
    {
      title: "Watch the same YouTube video",
      sub: "YouTube Party",
      guide: "/youtube-watch-party",
      scenario: "A friend wants to watch on a phone, and you want to keep your desktop private.",
      steps: "Paste a YouTube link when creating the room. Each viewer streams the video directly from YouTube at a quality their connection can handle."
    },
    {
      title: "Share a browser tab",
      sub: "Screen Share",
      guide: "/screen-share-with-audio",
      scenario: "You want to show friends a video that you have permission to share, with its original sound.",
      steps: "Create a Screen Share room on a computer. Choose the tab playing the video and enable tab audio. Some services block screen capture."
    },
    {
      title: "Join a friend’s room",
      sub: "Invite link or room ID",
      guide: "/room?action=join",
      scenario: "Your friend sent a room ID instead of a video link.",
      steps: "Select Join a room, enter the ID and choose your nickname. Continue as a guest or with Google. The room already knows what you are watching."
    }
  ];


  return (
    <div style={{ background: "#080809", color: "#FFFFFF", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Shared Navbar */}
      <Navbar
        user={user}
        authLoading={authLoading}
        signOut={signOut}
        openCreateModal={() => { window.location.href = "/room?action=create"; }}
      />

      <main style={{ flex: 1, paddingTop: "105px", paddingBottom: "90px" }}>
        {/* Full-Width Header Hero Section */}
        <section
          style={{
            borderBottom: "1px solid rgba(255, 255, 255, 0.07)",
            background: "linear-gradient(180deg, rgba(255, 16, 40, 0.05) 0%, rgba(8, 8, 9, 0) 100%)",
            padding: "36px 0 54px 0"
          }}
        >
          <div style={{ margin: "0 auto", padding: "0 clamp(16px, 3vw, 40px)", boxSizing: "border-box" }}>
            {/* Breadcrumb */}
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", color: "rgba(255,255,255,0.45)", marginBottom: "24px" }}>
              <Link to="/" style={{ color: "rgba(255,255,255,0.7)", textDecoration: "none" }}>Home</Link>
              <ChevronRight size={13} />
              <span style={{ color: "#FF1028", fontWeight: "600" }}>About WatchParty</span>
            </div>

            <div style={{ maxWidth: "980px" }}>

              <h1
                className="font-heading"
                style={{
                  fontSize: "clamp(2.2rem, 4.2vw, 3.4rem)",
                  fontWeight: "600",
                  lineHeight: 1.08,
                  letterSpacing: "-0.025em",
                  margin: "0 0 20px 0"
                }}
              >
                Engineered for Shared Moments,{" "}
                <span style={{ color: "#E50914" }}>
                  Anywhere on the Web.
                </span>
              </h1>

              <p style={{ fontSize: "1.12rem", lineHeight: 1.7, color: "rgba(255,255,255,0.75)", margin: 0 }}>
                WatchParty lets friends watch together from different places. Create a room, send a link and stay in touch through chat, reactions or a video call while you watch.
              </p>
            </div>
          </div>
        </section>

        {/* Outer Standard Layout Container */}
        <div style={{ margin: "0 auto", padding: "52px clamp(16px, 3vw, 40px) 0 clamp(16px, 3vw, 40px)", boxSizing: "border-box" }}>

          {/* Real Architectural Specs Strip */}
          <section style={{ marginBottom: "68px" }}>
            <div style={{ fontSize: "0.84rem", fontWeight: "500", color: "rgba(255,255,255,0.48)", marginBottom: "16px" }}>
              Core technical foundation
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
                gap: "20px"
              }}
            >
              {realSpecs.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    background: "#0E0E12",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    borderRadius: "14px",
                    padding: "24px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                    transition: "border-color 0.2s ease"
                  }}
                >
                  <div
                    style={{
                      width: "44px",
                      height: "44px",
                      borderRadius: "10px",
                      background: "rgba(255, 16, 40, 0.1)",
                      border: "1px solid rgba(255, 16, 40, 0.2)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center"
                    }}
                  >
                    {item.icon}
                  </div>
                  <div style={{ fontSize: "1.1rem", fontWeight: "750", color: "#FFFFFF" }}>
                    {item.title}
                  </div>
                  <p style={{ fontSize: "0.9rem", lineHeight: 1.6, color: "rgba(255, 255, 255, 0.65)", margin: 0 }}>
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* The Real Problem We Solved (Honest Comparison) */}
          <section style={{ marginBottom: "80px" }}>
            <div style={{ marginBottom: "32px", maxWidth: "800px" }}>
              <div style={{ fontSize: "0.8rem", fontWeight: "700", color: "#FF1028", marginBottom: "8px" }}>
                Getting started
              </div>
              <h2 className="font-heading" style={{ fontSize: "2.1rem", fontWeight: "600", margin: "0 0 12px 0", letterSpacing: "-0.02em" }}>
                Which room should I choose?
              </h2>
              <p style={{ fontSize: "1rem", color: "rgba(255,255,255,0.65)", margin: 0, lineHeight: 1.6 }}>
                Choose YouTube Party for a shared video link or Screen Share to broadcast a tab from your computer.
              </p>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))",
                gap: "24px"
              }}
            >
              {roomTips.map((prob, idx) => (
                <div
                  key={idx}
                  style={{
                    background: "#0E0E12",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    borderRadius: "16px",
                    padding: "28px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "18px"
                  }}
                >
                  <div>
                    <h3 style={{ fontSize: "1.25rem", fontWeight: "600", color: "#FFFFFF", margin: "0 0 4px 0" }}>
                      {prob.title}
                    </h3>
                    <div style={{ fontSize: "0.82rem", color: "rgba(255,255,255,0.45)", fontWeight: "600" }}>
                      {prob.sub}
                    </div>
                  </div>

                  <div style={{ background: "rgba(255, 255, 255, 0.03)", borderLeft: "3px solid #FF5252", padding: "14px 16px", borderRadius: "0 8px 8px 0" }}>
                    <div style={{ fontSize: "0.78rem", fontWeight: "700", color: "#FF5252", marginBottom: "4px" }}>
                      When to use it
                    </div>
                    <p style={{ margin: 0, fontSize: "0.88rem", color: "rgba(255,255,255,0.65)", lineHeight: 1.55 }}>
                      {prob.scenario}
                    </p>
                  </div>

                  <div style={{ background: "rgba(34, 197, 94, 0.05)", borderLeft: "3px solid #22c55e", padding: "14px 16px", borderRadius: "0 8px 8px 0" }}>
                    <div style={{ fontSize: "0.78rem", fontWeight: "700", color: "#22c55e", marginBottom: "4px" }}>
                      How it works
                    </div>
                    <p style={{ margin: 0, fontSize: "0.88rem", color: "rgba(255,255,255,0.82)", lineHeight: 1.55 }}>
                      {prob.steps}
                    </p>
                  </div>
                  <Link to={prob.guide} style={{ color: "#ff8290", marginTop: "auto", fontWeight: 600 }}>
                    {prob.guide.startsWith("/room") ? "Join a room" : prob.sub + " guide"} →
                  </Link>
                </div>
              ))}
            </div>
          </section>

          {/* Under The Hood: How It Actually Works */}
          <section style={{ marginBottom: "80px" }}>
            <div style={{ marginBottom: "36px", maxWidth: "860px" }}>
              <div style={{ fontSize: "0.8rem", fontWeight: "700", color: "#FF1028", marginBottom: "8px" }}>
                Deep Dive
              </div>
              <h2 className="font-heading" style={{ fontSize: "2.1rem", fontWeight: "600", margin: "0 0 12px 0", letterSpacing: "-0.02em" }}>
                How Playback Synchronization Actually Works
              </h2>
              <p style={{ fontSize: "1rem", color: "rgba(255,255,255,0.65)", margin: 0, lineHeight: 1.6 }}>
                There is no magic or video cloning involved. Here is an honest, developer-level breakdown of the mathematical sync loop and media pipeline:
              </p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }} className="about-tech-grid">
              {/* Tech 1 */}
              <div style={{ background: "#0E0E12", border: "1px solid rgba(255, 255, 255, 0.08)", borderRadius: "16px", padding: "28px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px", color: "#FF1028" }}>
                  <Radio size={20} />
                  <span style={{ fontWeight: "600", fontSize: "1.15rem", color: "#FFFFFF" }}>1. WebSocket Event Protocol</span>
                </div>
                <p style={{ fontSize: "0.92rem", lineHeight: 1.65, color: "rgba(255,255,255,0.72)", margin: 0 }}>
                  Playback updates travel through the room server. Viewers can receive an update at slightly different times depending on their connections.
                </p>
              </div>

              {/* Tech 2 */}
              <div style={{ background: "#0E0E12", border: "1px solid rgba(255, 255, 255, 0.08)", borderRadius: "16px", padding: "28px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px", color: "#FF1028" }}>
                  <Cpu size={20} />
                  <span style={{ fontWeight: "600", fontSize: "1.15rem", color: "#FFFFFF" }}>2. Smart Drift Compensation</span>
                </div>
                <p style={{ fontSize: "0.92rem", lineHeight: 1.65, color: "rgba(255,255,255,0.72)", margin: "0 0 14px 0" }}>
                  Small timing differences are common while a video loads. Correcting every small difference can interrupt playback.
                </p>
                <div style={{ background: "#060608", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "8px", padding: "14px", fontSize: "0.85rem", color: "rgba(255,255,255,0.8)", marginBottom: "14px" }}>
                  <strong>Drift Logic:</strong> If local playback differs from the broadcast by <strong>&lt; 1.5 seconds</strong>, playback continues naturally without pausing. If drift exceeds 1.5s, the player seamlessly snaps to the target timestamp.
                </div>
                <p style={{ fontSize: "0.88rem", lineHeight: 1.6, color: "rgba(255,255,255,0.6)", margin: 0 }}>
                  If a device is buffering, try pausing together until the player is ready.
                </p>
              </div>

              {/* Tech 3 */}
              <div style={{ background: "#0E0E12", border: "1px solid rgba(255, 255, 255, 0.08)", borderRadius: "16px", padding: "28px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px", color: "#FF1028" }}>
                  <Tv size={20} />
                  <span style={{ fontWeight: "600", fontSize: "1.15rem", color: "#FFFFFF" }}>3. Dual-Engine Viewing Architecture</span>
                </div>
                <p style={{ fontSize: "0.92rem", lineHeight: 1.65, color: "rgba(255,255,255,0.72)", margin: "0 0 12px 0" }}>
                  WatchParty supports two completely distinct media synchronization modes:
                </p>
                <ul style={{ margin: 0, paddingLeft: "20px", fontSize: "0.88rem", color: "rgba(255,255,255,0.7)", display: "flex", flexDirection: "column", gap: "8px" }}>
                  <li>In a YouTube Party, every participant loads the embedded video. The video owner must allow embedding.</li>
                  <li>Screen sharing uses WebRTC. The presenter selects what to share using the browser’s built-in picker.</li>
                </ul>
              </div>

              {/* Tech 4 */}
              <div style={{ background: "#0E0E12", border: "1px solid rgba(255, 255, 255, 0.08)", borderRadius: "16px", padding: "28px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px", color: "#FF1028" }}>
                  <Shield size={20} />
                  <span style={{ fontWeight: "600", fontSize: "1.15rem", color: "#FFFFFF" }}>4. Room lifetime</span>
                </div>
                <p style={{ fontSize: "0.92rem", lineHeight: 1.65, color: "rgba(255,255,255,0.72)", margin: "0 0 12px 0" }}>
                  Unlike messaging apps or social networks, WatchParty is built on ephemeral architecture:
                </p>
                <div style={{ background: "rgba(255, 16, 40, 0.04)", border: "1px solid rgba(255, 16, 40, 0.18)", borderRadius: "8px", padding: "14px", fontSize: "0.86rem", color: "rgba(255,255,255,0.8)", marginBottom: "12px" }}>
                  <strong>Zero Chat Persistence:</strong> Room chat messages, emoji reactions, and video state exist exclusively in volatile server RAM. We do not write your chat logs to disk or any database.
                </div>
                <p style={{ fontSize: "0.88rem", lineHeight: 1.6, color: "rgba(255,255,255,0.6)", margin: 0 }}>
                  After the last person leaves, the server waits ten minutes before clearing the room. Rejoining during that period cancels cleanup.
                </p>
              </div>
            </div>
          </section>

          {/* Operating Principles / Commitments */}
          <section style={{ marginBottom: "80px" }}>
            <div
              style={{
                background: "#0E0E12",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: "20px",
                padding: "36px 40px"
              }}
            >
              <div style={{ fontSize: "0.8rem", fontWeight: "700", color: "#FF1028", marginBottom: "8px" }}>
                Our Guiding Commitments
              </div>
              <h3 className="font-heading" style={{ fontSize: "1.8rem", fontWeight: "600", margin: "0 0 24px 0" }}>
                What WatchParty Will Always Stand For
              </h3>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: "28px" }}>
                <div>
                  <div style={{ fontWeight: "750", color: "#FFFFFF", fontSize: "1.05rem", marginBottom: "6px" }}>
                    1. Creator Respect & Compliance
                  </div>
                  <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.6, color: "rgba(255,255,255,0.65)" }}>
                    YouTube videos play through the official player. Only share content you have permission to show.
                  </p>
                </div>
                <div>
                  <div style={{ fontWeight: "750", color: "#FFFFFF", fontSize: "1.05rem", marginBottom: "6px" }}>
                    2. Zero Data Selling
                  </div>
                  <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.6, color: "rgba(255,255,255,0.65)" }}>
                    We do not sell user data, track you across websites, or integrate invasive marketing pixels. Your watch parties are private.
                  </p>
                </div>
                <div>
                  <div style={{ fontWeight: "750", color: "#FFFFFF", fontSize: "1.05rem", marginBottom: "6px" }}>
                    3. Frictionless Experience
                  </div>
                  <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.6, color: "rgba(255,255,255,0.65)" }}>
                    WatchParty is free to use. Create or join a room as a guest or sign in with Google.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Full-Width Action Banner */}
          <section
            style={{
              background: "linear-gradient(135deg, rgba(255, 16, 40, 0.16) 0%, rgba(14, 14, 18, 0.95) 100%)",
              border: "1px solid rgba(255, 16, 40, 0.3)",
              borderRadius: "20px",
              padding: "44px 48px",
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "24px",
              marginBottom: "30px",
              boxShadow: "0 20px 50px rgba(0,0,0,0.6)"
            }}
          >
            <div style={{ maxWidth: "640px" }}>
              <h3 className="font-heading" style={{ fontSize: "1.9rem", fontWeight: "600", margin: "0 0 10px 0" }}>
                Ready to Watch Together?
              </h3>
              <p style={{ fontSize: "0.98rem", color: "rgba(255,255,255,0.75)", margin: 0, lineHeight: 1.6 }}>
                Create a private room in seconds, invite your friends, and experience synchronized cinema with zero downloads.
              </p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
              <Link
                to="/room?action=create"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "13px 26px",
                  borderRadius: "30px",
                  background: "#FF1028",
                  color: "#FFFFFF",
                  fontSize: "0.95rem",
                  fontWeight: "600",
                  textDecoration: "none",
                  boxShadow: "0 6px 20px rgba(255, 16, 40, 0.35)",
                  transition: "background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms cubic-bezier(0.22, 1, 0.36, 1)"
                }}
              >
                <span>Create a Watch Room</span>
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/room?action=join"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "13px 24px",
                  borderRadius: "30px",
                  background: "rgba(255, 255, 255, 0.08)",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                  color: "#FFFFFF",
                  fontSize: "0.95rem",
                  fontWeight: "700",
                  textDecoration: "none",
                  transition: "background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms cubic-bezier(0.22, 1, 0.36, 1)"
                }}
              >
                <span>Join with Room ID</span>
              </Link>
            </div>
          </section>

        </div>
      </main>

      <Footer />

      <style>{`
        @media (max-width: 900px) {
          .about-tech-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
