import React, { useState } from "react";
import { Play, Monitor } from "lucide-react";

export const HowItWorks = ({ isHinglish, setIsHinglish, isMobile }) => {
  // 0 = YouTube Sync, 1 = Screen Share & Movies
  const [mode, setMode] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const switchMode = (newMode) => {
    if (newMode === mode) return;
    setAnimating(true);
    setTimeout(() => {
      setMode(newMode);
      setAnimating(false);
    }, 140);
  };

  // 4 Workflow steps for YouTube Sync (how to watch YouTube together)
  const youtubeSteps = [
    {
      num: "01",
      isAccentRed: true,
      title: isHinglish ? "YouTube Link Paste Karo" : "Paste YouTube Link",
      desc: isHinglish
        ? "Koi bhi YouTube video link paste karo. Play, pause ya seek — sabhi doston ka playback perfect sync rehta hai."
        : "Choose YouTube Party and paste a link to a video that allows embedding."
    },
    {
      num: "02",
      isAccentRed: false,
      title: isHinglish ? "Room Banao ya Join Karo" : "Create or Join a Room",
      desc: isHinglish
        ? "Unique Room ID ke saath room create karo aur doston ko direct link bhej kar invite karo."
        : "Pick a nickname, continue as a guest or with Google, then share the invite link."
    },
    {
      num: "03",
      isAccentRed: true,
      title: isHinglish ? "Synchronized Playback" : "Synchronized Playback",
      desc: isHinglish
        ? "Sabke player par play, pause aur seek saath mein update hote hain."
        : "Play, pause, or skip ahead. Your friends’ players follow along."
    },
    {
      num: "04",
      isAccentRed: false,
      title: isHinglish ? "Live Chat & Reactions" : "Live Chat & Reactions",
      desc: isHinglish
        ? "Video dekhte huye doston ke sath real-time chat karo, funny reactions aur emojis share karo."
        : "Chat with your friends while watching. Share reactions, comments, and moments alongside the video."
    }
  ];

  // 4 Workflow steps for Screen Share / Movie Nights (how to stream movies)
  const screenShareSteps = [
    {
      num: "01",
      isAccentRed: true,
      title: isHinglish ? "Screen Share Mode Chuno" : "Select Screen Share",
      desc: isHinglish
        ? "Room banate waqt Screen Share mode select karo taaki browser tab, video player ya desktop app stream kar sako."
        : "Choose Screen Share mode when creating your room to stream any browser tab, movie, or desktop app."
    },
    {
      num: "02",
      isAccentRed: false,
      title: isHinglish ? "Tab ka audio share karo" : "Include tab audio",
      desc: isHinglish
        ? "Browser tab select karo aur Share tab audio on karo. Kuch services screen capture block karti hain."
        : "Choose a browser tab and enable Share tab audio so everyone can hear it."
    },
    {
      num: "03",
      isAccentRed: true,
      title: isHinglish ? "Doston ko Invite Karo" : "Invite Friends with Link",
      desc: isHinglish
        ? "Apna party invite link share karo — dost bina kisi software download ke seedha browser se join karein."
        : "Send your party invite link — friends join in HD from any modern browser with zero downloads."
    },
    {
      num: "04",
      isAccentRed: false,
      title: isHinglish ? "Watch, Call & Chat" : "Watch, Call & Chat",
      desc: isHinglish
        ? "Webcam on karo, low-latency voice call par baatein karo aur real cinema theatre jaisa maza lo."
        : "Turn on live webcams, chat over low-latency voice, and enjoy full cinema ambience right from your sofa."
    }
  ];

  const currentSteps = mode === 0 ? youtubeSteps : screenShareSteps;

  return (
    <section
      id="how-it-works"
      style={{
        padding: isMobile ? "36px 16px 54px" : "40px 40px 68px",
        boxSizing: "border-box",
        margin: "0 auto",
        width: "100%"
      }}
    >
      {/* Section Header */}
      <div
        style={{
          display: "flex",
          flexDirection: isMobile ? "column" : "row",
          alignItems: isMobile ? "flex-start" : "flex-end",
          justifyContent: "space-between",
          gap: "20px",
          marginBottom: "32px"
        }}
      >
        <div>
          {/* Eyebrow */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "10px"
            }}
          >
            <span
              style={{
                color: "#E50914",
                fontSize: "0.84rem",
                fontWeight: "500"
              }}
            >
              How it works
            </span>
            <span style={{ width: "24px", height: "2px", background: "#E50914", borderRadius: "1px" }} />
          </div>

          {/* Heading */}
          <h2
            className="font-heading"
            style={{
              fontSize: isMobile ? "1.8rem" : "2.25rem",
              fontWeight: "600",
              color: "#FFFFFF",
              margin: "0 0 8px 0",
              letterSpacing: "-0.02em"
            }}
          >
            {isHinglish ? "Shuru Karein Seconds Mein" : "How to start a watch party"}
          </h2>

          <p
            style={{
              fontSize: "0.94rem",
              color: "rgba(255, 255, 255, 0.65)",
              margin: 0
            }}
          >
            {mode === 0
              ? (isHinglish
                  ? "Bohot aasan hai. Bas 4 easy steps aur aap YouTube saath dekhne ke liye ready hain."
                  : "Watch YouTube together on a phone or computer. Each friend plays the video on their own device.")
              : (isHinglish
                  ? "Screen Share party ke 4 aasan steps — movies direct doston ke sath dekhein."
                  : "Share a browser tab from your computer. Friends can watch on a phone or laptop.")}
          </p>
        </div>

        {/* Right Header Area: Mode Toggle Pill + Mockup-Accurate Nav Arrows */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
          {/* Mode Selector */}
          <div
            style={{
              display: "inline-flex",
              background: "rgba(255, 255, 255, 0.05)",
              padding: "4px",
              borderRadius: "30px",
              border: "1px solid rgba(255, 255, 255, 0.1)"
            }}
          >
            <button
              type="button"
              aria-pressed={mode === 0}
              onClick={() => switchMode(0)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 14px",
                borderRadius: "20px",
                background: mode === 0 ? "#E50914" : "transparent",
                border: "none",
                color: "#FFFFFF",
                fontSize: "0.80rem",
                fontWeight: mode === 0 ? "700" : "500",
                cursor: "pointer",
                transition: "all 0.2s ease"
              }}
            >
              <Play size={12} fill={mode === 0 ? "#FFFFFF" : "rgba(255,255,255,0.7)"} />
              <span>YouTube Sync</span>
            </button>

            <button
              type="button"
              aria-pressed={mode === 1}
              onClick={() => switchMode(1)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 14px",
                borderRadius: "20px",
                background: mode === 1 ? "#E50914" : "transparent",
                border: "none",
                color: "#FFFFFF",
                fontSize: "0.80rem",
                fontWeight: mode === 1 ? "700" : "500",
                cursor: "pointer",
                transition: "all 0.2s ease"
              }}
            >
              <Monitor size={13} />
              <span>Screen Share</span>
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .hiw-steps-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          justify-content: center;
          gap: 14px;
          padding-bottom: 18px;
        }
        @media (max-width: 1024px) {
          .hiw-steps-grid {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 14px !important;
            overflow-x: visible !important;
          }
        }
        @media (max-width: 640px) {
          .hiw-steps-grid {
            grid-template-columns: 1fr !important;
            gap: 12px !important;
            overflow-x: visible !important;
            padding-bottom: 4px !important;
          }
          .hiw-step-card {
            aspect-ratio: auto !important;
            min-height: 126px !important;
            padding: 20px 16px 18px 16px !important;
          }
        }
      `}</style>

      {/* 4 Step Cards — Proportions matched to reference screenshot */}
      <div
        className="no-scrollbar hiw-steps-grid"
        style={{
          opacity: animating ? 0.15 : 1,
          transform: animating ? "translateY(6px)" : "translateY(0)",
          transition: "opacity 0.15s ease, transform 0.15s ease"
        }}
      >
        {currentSteps.map((step, idx) => {
          const isHovered = hoveredIdx === idx;
          const showRedNumber = step.isAccentRed || isHovered;

          return (
            <div
              key={`${mode}-${idx}`}
              className="hiw-step-card"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{
                background: "linear-gradient(180deg, #1C1918 0%, #181919 100%)",
                border: isHovered
                  ? "1px solid rgba(255, 255, 255, 0.16)"
                  : "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: "12px",
                padding: "0 16px 16px 16px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                minHeight: "clamp(200px, 14vw, 240px)",
                position: "relative",
                overflow: "hidden",
                scrollSnapAlign: "start",
                transition: "border-color 150ms cubic-bezier(0.22, 1, 0.36, 1)"
              }}
            >
              {/* HUGE Number — spans ~65% of card height, top-right */}
              <span
                style={{
                  position: "absolute",
                  top: "-3%",
                  right: isMobile ? "2px" : "6px",
                  fontSize: isMobile ? "6.5rem" : "8.5rem",
                  fontWeight: "400",
                  lineHeight: "0.85",
                  fontFamily: "'Bebas Neue', 'Inter', system-ui, sans-serif",
                  fontVariantNumeric: "tabular-nums",
                  color: showRedNumber ? "#471518" : "#282828",
                  letterSpacing: "0em",
                  userSelect: "none",
                  pointerEvents: "none",
                  transition: "color 150ms cubic-bezier(0.22, 1, 0.36, 1)",
                  zIndex: 1
                }}
              >
                {step.num}
              </span>

              {/* Red accent bar — 13px wide, 2px tall, #E50914 */}
              <div
                style={{
                  width: "13px",
                  height: "2px",
                  background: "#E50914",
                  borderRadius: "0",
                  marginBottom: "8px",
                  position: "relative",
                  zIndex: 2
                }}
              />

              {/* Title — bold white */}
              <h3
                style={{
                  fontSize: isMobile ? "0.88rem" : "0.95rem",
                  fontWeight: "700",
                  color: "#FFFFFF",
                  margin: "0 0 5px 0",
                  letterSpacing: "-0.01em",
                  lineHeight: 1.2,
                  position: "relative",
                  zIndex: 2
                }}
              >
                {step.title}
              </h3>

              {/* Description — muted grey */}
              <p
                style={{
                  fontSize: "0.86rem",
                  lineHeight: 1.45,
                  color: "rgba(255, 255, 255, 0.72)",
                  margin: 0,
                  position: "relative",
                  zIndex: 2
                }}
              >
                {step.desc}
              </p>
            </div>
          );
        })}
      </div>
      <div className="guide-links">
        <a href="/youtube-watch-party">YouTube watch party guide →</a>
        <a href="/screen-share-with-audio">Share a screen with sound →</a>
        <a href="/watch-party-planner">Plan across time zones →</a>
      </div>
    </section>
  );
};
