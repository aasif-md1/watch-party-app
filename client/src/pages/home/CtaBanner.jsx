import React from "react";
import { Play, Users } from "lucide-react";

export const CtaBanner = ({
  openCreateModal,
  openJoinModal,
  isHinglish,
  isMobile
}) => {
  return (
    <section
      style={{
        padding: isMobile ? "0 16px 60px" : "0 28px 85px",
        maxWidth: "1560px",
        boxSizing: "border-box",
        margin: "0 auto",
        width: "100%"
      }}
    >
      <div
        style={{
          position: "relative",
          borderRadius: "16px",
          backgroundImage: "url('/images/cta_clean_bg.webp')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          padding: isMobile ? "32px 20px" : "44px 48px",
          display: "flex",
          flexDirection: isMobile ? "column" : "row",
          alignItems: isMobile ? "flex-start" : "center",
          justifyContent: "space-between",
          gap: isMobile ? "24px" : "36px",
          overflow: "hidden",
          border: "1px solid rgba(255, 255, 255, 0.1)"
        }}
      >
        {/* Left Column: Eyebrow + Heading + Subtitle */}
        <div style={{ position: "relative", zIndex: 2, maxWidth: "640px" }}>
          <div
            style={{
              color: "rgba(255, 255, 255, 0.78)",
              fontSize: "0.84rem",
              fontWeight: "500",
              marginBottom: "8px"
            }}
          >
            {isHinglish ? "Saath mein movies dekhein" : "Watch together"}
          </div>

          <h2
            className="font-heading"
            style={{
              fontSize: isMobile ? "1.75rem" : "2.2rem",
              fontWeight: "600",
              color: "#FFFFFF",
              lineHeight: 1.12,
              margin: 0,
              letterSpacing: "-0.02em"
            }}
          >
            Ready for a better watching experience?
          </h2>

          <p
            style={{
              margin: "10px 0 0 0",
              fontSize: "0.95rem",
              color: "rgba(255, 255, 255, 0.78)",
              lineHeight: 1.45
            }}
          >
            {isHinglish
              ? "Doston ke sath real-time sync me YouTube aur movies stream karo bina kisi download ya extension ke."
              : "Stream YouTube & movies in real-time sync with friends. 100% free, no downloads required."}
          </p>
        </div>

        {/* Right Column: Two Rounded Rectangle Buttons + Micro-caption */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: isMobile ? "stretch" : "center",
            gap: "10px",
            width: isMobile ? "100%" : "auto"
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: isMobile ? "column" : "row",
              alignItems: "center",
              gap: "12px",
              width: isMobile ? "100%" : "auto"
            }}
          >
            {/* White Solid Rounded Rectangle Button */}
            <button
              type="button"
              onClick={openCreateModal}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                padding: "12px 26px",
                borderRadius: "8px",
                backgroundColor: "#FFFFFF",
                border: "none",
                color: "#990012",
                fontSize: "0.94rem",
                fontWeight: "600",
                cursor: "pointer",
                transition: "background-color 150ms cubic-bezier(0.22, 1, 0.36, 1)",
                width: isMobile ? "100%" : "auto",
                whiteSpace: "nowrap"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#F3F4F6";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#FFFFFF";
              }}
            >
              <Play size={16} strokeWidth={1.5} fill="#990012" color="#990012" />
              <span>Create Watch Room</span>
            </button>

            {/* Dark Outlined Translucent Rounded Rectangle Button */}
            <button
              type="button"
              onClick={openJoinModal}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                padding: "12px 24px",
                borderRadius: "8px",
                backgroundColor: "rgba(0, 0, 0, 0.32)",
                border: "1px solid rgba(255, 255, 255, 0.28)",
                color: "#FFFFFF",
                fontSize: "0.94rem",
                fontWeight: "500",
                cursor: "pointer",
                transition: "background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1)",
                width: isMobile ? "100%" : "auto",
                whiteSpace: "nowrap"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(0, 0, 0, 0.48)";
                e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.5)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(0, 0, 0, 0.32)";
                e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.28)";
              }}
            >
              <Users size={16} strokeWidth={1.5} />
              <span>Join with Room ID</span>
            </button>
          </div>

          {/* Micro-caption */}
          <span
            style={{
              color: "rgba(255, 255, 255, 0.72)",
              fontSize: "0.80rem",
              fontWeight: "500",
              textAlign: "center"
            }}
          >
            Instant sync • HD streaming • Pure good times.
          </span>
        </div>
      </div>
    </section>
  );
};
