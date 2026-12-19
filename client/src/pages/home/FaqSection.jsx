import React, { useState } from "react";
import { Plus } from "lucide-react";

import { faqs } from "../../search";

export const FaqSection = ({ isMobile }) => {
  // Single-accordion mode: only one question open at a time, first one open by default
  const [openIndex, setOpenIndex] = useState(0);

  const toggleItem = (idx) => {
    setOpenIndex(openIndex === idx ? -1 : idx);
  };

  return (
    <section
      id="faq"
      style={{
        padding: isMobile ? "36px 16px 54px" : "48px 40px 76px",
        boxSizing: "border-box",
        margin: "0 auto",
        width: "100%"
      }}
    >
      {/* Header matching the reference mockup layout */}
      <div style={{ textAlign: "center", marginBottom: isMobile ? "24px" : "36px" }}>
        {/* Eyebrow: Red text + Red Line */}
        <div
          style={{
            display: "inline-flex",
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
            Questions
          </span>
          <span
            style={{
              width: "24px",
              height: "2px",
              background: "#E50914",
              borderRadius: "1px"
            }}
          />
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
          Frequently Asked Questions
        </h2>

        {/* Subtitle */}
        <p
          style={{
            fontSize: "0.94rem",
            color: "rgba(255, 255, 255, 0.65)",
            margin: "0 auto",
            maxWidth: "640px"
          }}
        >
          How to start a room, invite friends and share video with sound.
        </p>
      </div>

      {/* Unified Luxury Cinema Accordion Console (Single seamless container) */}
      <div
        style={{
          maxWidth: "1080px",
          margin: "0 auto",
          background: "#101217",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          borderRadius: "16px",
          overflow: "hidden",
          boxShadow: "0 12px 36px rgba(0, 0, 0, 0.45)"
        }}
      >
        {faqs.map((item, idx) => {
          const isOpen = openIndex === idx;
          const isLast = idx === faqs.length - 1;

          return (
            <div
              key={idx}
              style={{
                borderBottom: isLast ? "none" : "1px solid rgba(255, 255, 255, 0.08)",
                background: isOpen
                  ? "rgba(255, 255, 255, 0.025)"
                  : "transparent",
                borderLeft: isOpen ? "2px solid #E50914" : "2px solid transparent",
                transition: "background-color 180ms cubic-bezier(0.22, 1, 0.36, 1), border-color 180ms cubic-bezier(0.22, 1, 0.36, 1)"
              }}
            >
              {/* Question Row (Clickable) */}
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleItem(idx)}
                style={{
                  width: "100%",
                  padding: isMobile ? "16px 14px" : "24px 30px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: "none",
                  border: "none",
                  color: "#FFFFFF",
                  cursor: "pointer",
                  textAlign: "left",
                  gap: "16px"
                }}
                onMouseEnter={(e) => {
                  if (!isOpen) {
                    e.currentTarget.parentElement.style.background = "rgba(255, 255, 255, 0.02)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isOpen) {
                    e.currentTarget.parentElement.style.background = "transparent";
                  }
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "16px",
                    minWidth: 0,
                    flex: 1
                  }}
                >
                  {/* Monospace Number */}
                  <span
                    style={{
                      fontFamily: "monospace, Inter, sans-serif",
                      fontVariantNumeric: "tabular-nums",
                      fontSize: "0.86rem",
                      fontWeight: "500",
                      color: isOpen ? "#E50914" : "rgba(255, 255, 255, 0.45)",
                      transition: "color 150ms cubic-bezier(0.22, 1, 0.36, 1)",
                      flexShrink: 0
                    }}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>

                  {/* Question Text */}
                  <span
                    style={{
                      fontSize: isMobile ? "0.96rem" : "1.06rem",
                      fontWeight: "500",
                      color: "#FFFFFF",
                      lineHeight: 1.4
                    }}
                  >
                    {item.q}
                  </span>
                </div>

                {/* Rotating Plus Toggle */}
                <div
                  style={{
                    width: "30px",
                    height: "30px",
                    borderRadius: "50%",
                    background: isOpen ? "#E50914" : "rgba(255, 255, 255, 0.06)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
                    transition: "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), background 0.2s ease"
                  }}
                >
                  <Plus
                    size={16}
                    color={isOpen ? "#FFFFFF" : "rgba(255, 255, 255, 0.75)"}
                  />
                </div>
              </button>

              {/* Answer Content */}
              <div hidden={!isOpen}
                style={{
                  padding: isMobile ? "0 16px 18px 16px" : "0 30px 24px 62px",
                  color: "rgba(255, 255, 255, 0.76)",
                  fontSize: isMobile ? "0.88rem" : "0.96rem",
                  lineHeight: 1.68
                }}
              >
                {item.a}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
