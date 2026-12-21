import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { BrandLogo } from "../../components/BrandLogo";

export const Footer = ({ onOpenInfoModal, isMobile: isMobileProp }) => {
  const [detectedMobile, setDetectedMobile] = useState(false);
  useEffect(() => {
    if (isMobileProp !== undefined) return;
    const onResize = () => setDetectedMobile(window.innerWidth < 768);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [isMobileProp]);
  const isMobile = isMobileProp !== undefined ? isMobileProp : detectedMobile;

  return (
    <footer
      style={{
        borderTop: "1px solid rgba(255, 255, 255, 0.08)",
        padding: isMobile ? "32px 0" : "36px 0",
        background: "#08080A",
        color: "rgba(255, 255, 255, 0.6)",
        boxSizing: "border-box",
        width: "100%"
      }}
    >
      <div
        style={{
          width: "100%",
          margin: "0 auto",
          padding: "0 var(--home-edge, 4vw)",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: isMobile ? "column" : "row",
          alignItems: isMobile ? "flex-start" : "center",
          justifyContent: "space-between",
          gap: "24px"
        }}
      >
        {/* Left: Logo + Divider + Tagline */}
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          {/* Logo Mark */}
          <Link to="/" style={{ textDecoration: "none" }}>
            <BrandLogo size={28} showText={true} />
          </Link>

          {!isMobile && (
            <span style={{ color: "rgba(255, 255, 255, 0.2)" }}>|</span>
          )}

          {/* Tagline */}
          <Link to="/youtube-watch-party" style={{ fontSize: "0.85rem", color: "rgba(255, 255, 255, 0.75)" }}>
            Watch YouTube together
          </Link>
        </div>

        {/* Right: Working Dedicated Page Links & Social Icons */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: isMobile ? "18px" : "24px",
            fontSize: "0.85rem"
          }}
        >
          {[
            { id: "watch-party-planner", label: "Party planner" },
            { id: "about", label: "About" },
            { id: "privacy", label: "Privacy" },
            { id: "terms", label: "Terms" },
            { id: "contact", label: "Contact" }
          ].map((item) => (
            <Link
              key={item.id}
              to={"/" + item.id}
              style={{
                color: "rgba(255, 255, 255, 0.65)",
                fontSize: "0.85rem",
                fontWeight: "500",
                textDecoration: "none",
                transition: "color 0.15s ease"
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#FFFFFF")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255, 255, 255, 0.65)")}
            >
              {item.label}
            </Link>
          ))}

          {/* Social Icons */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginLeft: isMobile ? "0" : "6px" }}>
            {/* GitHub */}
            <a
              href="https://github.com/aasif-md1/watch-party-app"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              style={{ color: "rgba(255, 255, 255, 0.65)", display: "flex" }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
              </svg>
            </a>

          </div>
        </div>
      </div>
    </footer>
  );
};
