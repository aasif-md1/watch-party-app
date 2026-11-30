import React from "react";
import { RefreshCw, MessageSquare, Users, ShieldCheck } from "lucide-react";

export const FeatureGrid = ({ isHinglish, isMobile }) => {
  const features = [
    {
      icon: <RefreshCw size={16} strokeWidth={1.5} />,
      title: isHinglish ? "Synchronized Playback" : "Synchronized Playback",
      desc: isHinglish
        ? "Play, pause, ya seek karo — sabhi doston ka sync hamesha perfect rehta hai."
        : "Play, pause, or seek — everyone stays in sync."
    },
    {
      icon: <MessageSquare size={16} strokeWidth={1.5} />,
      title: isHinglish ? "Live Chat" : "Live Chat",
      desc: isHinglish
        ? "Video dekhte waqt apne reactions, thoughts aur memes real-time share karo."
        : "Share reactions, thoughts, and memes in real time."
    },
    {
      icon: <Users size={16} strokeWidth={1.5} />,
      title: isHinglish ? "Private Rooms" : "Private Rooms",
      desc: isHinglish
        ? "Apna unique room create karo aur doston ko link bhej kar invite karo."
        : "Create a room with a unique ID and invite your friends."
    },
    {
      icon: <ShieldCheck size={16} strokeWidth={1.5} />,
      title: isHinglish ? "Safe & Secure" : "Safe & Secure",
      desc: isHinglish
        ? "Google Sign-In ke saath personalized aur secure watch party experience."
        : "Sign in with Google for a personalized and private experience."
    }
  ];

  return (
    <section
      id="features"
      style={{
        padding: isMobile ? "24px 16px 40px" : "28px 28px 48px",
        maxWidth: "1560px",
        boxSizing: "border-box",
        margin: "0 auto",
        width: "100%"
      }}
    >
      <style>{`
        .feature-grid-row {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }
        @media (max-width: 1024px) {
          .feature-grid-row {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 14px !important;
          }
        }
        @media (max-width: 640px) {
          .feature-grid-row {
            grid-template-columns: 1fr !important;
            gap: 12px !important;
          }
        }
      `}</style>
      <div className="feature-grid-row">
        {features.map((feat, idx) => (
          <div
            key={idx}
            style={{
              background: "#111318",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              borderRadius: "12px",
              padding: "20px",
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              gap: "16px",
              transition: "border-color 150ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms cubic-bezier(0.22, 1, 0.36, 1)"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.16)";
              e.currentTarget.style.backgroundColor = "#16181F";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
              e.currentTarget.style.backgroundColor = "#111318";
            }}
          >
            {/* Quiet Icon Container */}
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                background: "rgba(255, 255, 255, 0.04)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "rgba(255, 255, 255, 0.72)",
                flexShrink: 0
              }}
            >
              {feat.icon}
            </div>

            {/* Title & Description on the Right */}
            <div style={{ minWidth: 0, flex: 1 }}>
              <h3
                style={{
                  fontSize: "0.96rem",
                  fontWeight: "600",
                  color: "#FFFFFF",
                  margin: "0 0 4px 0",
                  lineHeight: 1.25
                }}
              >
                {feat.title}
              </h3>
              <p
                style={{
                  fontSize: "0.80rem",
                  lineHeight: 1.45,
                  color: "rgba(255, 255, 255, 0.58)",
                  margin: 0
                }}
              >
                {feat.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
