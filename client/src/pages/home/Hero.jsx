import React from "react";
import { Play, Users, Zap, Smartphone, Heart } from "lucide-react";

export const Hero = ({
  openCreateModal,
  openJoinModal,
  isHinglish = false,
  isMobile
}) => {
  return (
    <section id="home" className="hero-section">
      <style>{`
        .hero-section {
          position: relative;
          margin-top: 72px;
          background-color: #0A0B0E;
          background-image: url('/images/hero_perfect_canvas.webp');
          background-repeat: no-repeat;
          background-position: right center;
          background-size: cover;
          height: calc(100vh - 72px);
          min-height: 560px;
          max-height: 840px;
          display: flex;
          align-items: center;
          padding: 0;
          overflow: hidden;
          box-sizing: border-box;
        }
        .hero-inner {
          width: 100%;
          margin: 0 auto;
          padding: 20px 40px;
          box-sizing: border-box;
          position: relative;
          z-index: 2;
        }
        .hero-scrim {
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, #0A0B0E 0%, rgba(10, 11, 14, 0.94) 40%, rgba(10, 11, 14, 0.45) 65%, transparent 100%);
          pointer-events: none;
          z-index: 1;
        }
        .hero-content {
          max-width: 520px;
          position: relative;
          z-index: 2;
        }
        .hero-title {
          font-size: clamp(2.4rem, 3.4vw, 3.5rem);
          font-weight: 600;
          line-height: 1.08;
          margin: 0 0 18px 0;
          letter-spacing: -0.025em;
        }
        .hero-desc {
          font-size: clamp(0.95rem, 1.15vw, 1.1rem);
          line-height: 1.6;
          color: rgba(255, 255, 255, 0.72);
          margin: 0 0 32px 0;
          max-width: 480px;
        }
        .hero-btn-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 16px;
          margin-bottom: 34px;
        }
        .hero-trust-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 28px;
          color: rgba(255, 255, 255, 0.72);
          font-size: 0.92rem;
          font-weight: 600;
        }

        /* Large Tablets / Small Laptops (1024px to 1200px) */
        @media (max-width: 1200px) {
          .hero-section {
            background-position: right -60px center;
          }
          .hero-inner {
            padding: 20px 32px;
          }
          .hero-content {
            max-width: 460px;
          }
          .hero-scrim {
            background: linear-gradient(90deg, #0A0B0E 0%, rgba(10, 11, 14, 0.96) 48%, rgba(10, 11, 14, 0.5) 75%, transparent 100%);
          }
          .hero-title {
            font-size: 2.6rem;
          }
        }

        /* Tablets Landscape & Portrait (768px to 1024px) */
        @media (max-width: 1024px) {
          .hero-section {
            height: auto;
            min-height: 520px;
            max-height: none;
            background-position: right -100px center;
          }
          .hero-inner {
            padding: 44px 28px 52px;
          }
          .hero-scrim {
            background: linear-gradient(90deg, #0A0B0E 0%, rgba(10, 11, 14, 0.97) 54%, rgba(10, 11, 14, 0.65) 78%, rgba(10, 11, 14, 0.3) 100%);
          }
          .hero-content {
            max-width: 440px;
          }
          .hero-title {
            font-size: 2.3rem;
          }
          .hero-desc {
            max-width: 420px;
            font-size: 0.96rem;
          }
        }

        /* Mobile & Small Tablets (<= 820px) */
        @media (max-width: 820px) {
          .hero-section {
            margin-top: 64px;
            height: auto;
            min-height: auto;
            max-height: none;
            background-position: 75% center;
            align-items: flex-start;
          }
          .hero-inner {
            padding: 32px 16px 36px;
          }
          .hero-scrim {
            background: linear-gradient(180deg, rgba(10, 11, 14, 0.90) 0%, rgba(10, 11, 14, 0.84) 45%, rgba(10, 11, 14, 0.97) 100%);
          }
          .hero-content {
            max-width: 100%;
            text-align: center;
          }
          .hero-title {
            font-size: clamp(1.85rem, 7.5vw, 2.4rem);
            margin-bottom: 14px;
          }
          .hero-desc {
            max-width: 100%;
            margin: 0 auto 24px;
            font-size: 0.92rem;
            line-height: 1.55;
          }
          .hero-btn-row {
            justify-content: center;
            gap: 12px;
            margin-bottom: 26px;
          }
          .hero-btn-row button {
            width: 100% !important;
            padding: 13px 20px !important;
            font-size: 0.95rem !important;
          }
          .hero-trust-row {
            justify-content: center;
            gap: 12px 18px;
            font-size: 0.82rem;
          }
        }
      `}</style>

      {/* Dark Scrim protecting text from TV on all screens */}
      <div className="hero-scrim" aria-hidden="true" />

      {/* Main Hero Container */}
      <div className="hero-inner">
        <div className="hero-content">
          {/* Headline */}
          <h1 className="font-heading hero-title">
            <span style={{ color: "#FFFFFF", display: "block" }}>
              {isHinglish ? "Real Watch Party." : "The Ultimate Watch Party."}
            </span>
            <span
              style={{
                display: "block",
                color: "#E50914",
                paddingRight: isMobile ? "0px" : "8px"
              }}
            >
              {isHinglish ? "Doston Ke Saath Sab Kuch Stream Karein." : "Stream Anything with Friends."}
            </span>
          </h1>

          {/* Subtitle description */}
          <p className="hero-desc">
            {isHinglish
              ? "YouTube videos sync karein ya screen share karke movies aur shows doston ke saath live dekhein. Real-time chat, live reactions, aur instant playback — 100% free."
              : "Stream YouTube videos or share your screen in HD to watch movies, anime, and shows together. Sync playback in real-time, chat live, and react with friends — 100% free, private, and instant."}
          </p>

          {/* Action Buttons Row */}
          <div className="hero-btn-row">
            <button
              type="button"
              onClick={openCreateModal}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                padding: "13px 26px",
                borderRadius: "9px",
                backgroundColor: "#E50914",
                border: "none",
                color: "#FFFFFF",
                fontSize: "0.96rem",
                fontWeight: "600",
                cursor: "pointer",
                boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.14)",
                transition: "background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), transform 150ms cubic-bezier(0.22, 1, 0.36, 1)"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#F6121D";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#E50914";
              }}
            >
              <Play size={16} strokeWidth={1.5} fill="#FFFFFF" />
              <span>Create Watch Room</span>
            </button>

            <button
              type="button"
              onClick={openJoinModal}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                padding: "13px 24px",
                borderRadius: "9px",
                backgroundColor: "rgba(255, 255, 255, 0.06)",
                border: "1px solid rgba(255, 255, 255, 0.14)",
                color: "#FFFFFF",
                fontSize: "0.96rem",
                fontWeight: "500",
                cursor: "pointer",
                transition: "background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1)"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.1)";
                e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.24)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.06)";
                e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.14)";
              }}
            >
              <Users size={16} strokeWidth={1.5} />
              <span>Join with Room ID</span>
            </button>
          </div>

          {/* Row of 3 Trust Badges */}
          <div className="hero-trust-row">
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Zap size={16} strokeWidth={1.5} style={{ color: "rgba(255, 255, 255, 0.6)" }} />
              <span>No downloads</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Smartphone size={16} strokeWidth={1.5} style={{ color: "rgba(255, 255, 255, 0.6)" }} />
              <span>Works on all devices</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Heart size={16} strokeWidth={1.5} style={{ color: "rgba(255, 255, 255, 0.6)" }} />
              <span>100% free</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
