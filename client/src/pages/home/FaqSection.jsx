import React, { useState } from "react";
import { Plus } from "lucide-react";

export const FaqSection = ({ isHinglish, isMobile }) => {
  // Single-accordion mode: only one question open at a time, first one open by default
  const [openIndex, setOpenIndex] = useState(0);

  const toggleItem = (idx) => {
    setOpenIndex(openIndex === idx ? -1 : idx);
  };

  const faqs = [
    {
      num: "01",
      q: isHinglish
        ? "Kya WatchParty sach me bilkul free hai?"
        : "Is WatchParty completely free to use?",
      a: isHinglish
        ? "Haan, 100% free hai! WatchParty me koi bhi subscription charges, hidden fees ya credit card ki zaroorat nahi hai. Aap unlimited watch party rooms bana kar doston ke sath movies aur YouTube videos enjoy kar sakte hain."
        : "Yes, 100% free! WatchParty requires no subscriptions, credit cards, or trial periods. You can host unlimited watch parties and invite friends anytime."
    },
    {
      num: "02",
      q: isHinglish
        ? "Kya koi software ya chrome extension download karni hogi?"
        : "Do I or my friends need to install any extension?",
      a: isHinglish
        ? "Bilkul nahi! WatchParty seedha aapke browser (Chrome, Edge, Safari, Brave, Firefox) me chalta hai. Kisi ko bhi koi chrome extension ya software download karne ki bilkul zaroorat nahi hai. Bas ek invite link bhejo aur dost instant join karein."
        : "No downloads or browser extensions required! WatchParty runs natively in Chrome, Edge, Safari, Brave, and Firefox. Simply share your room link and friends join in seconds."
    },
    {
      num: "03",
      q: isHinglish
        ? "Real-time synchronized playback kaise kaam karta hai?"
        : "How does synchronized playback work across devices?",
      a: isHinglish
        ? "Koi bhi play, pause ya seek kare toh baaki players ko update milta hai. Slow network par thoda delay ho sakta hai."
        : "When anyone plays, pauses, or skips ahead, the other players follow. Timing can vary with your connection."
    },
    {
      num: "04",
      q: isHinglish
        ? "Kaunse platforms aur video formats support hote hain?"
        : "Which streaming platforms and formats can we watch?",
      a: isHinglish
        ? "YouTube link paste karo ya computer se tab share karo. Audio ke liye Share tab audio select karo. Kuch streaming services screen capture block karti hain."
        : "Paste a YouTube link for synced playback, or share a browser tab from your computer. Enable Share tab audio for sound. Some streaming services block screen capture."
    },
    {
      num: "05",
      q: isHinglish
        ? "Kya movie dekhte waqt voice call aur webcams on kar sakte hain?"
        : "Can we voice call or turn on webcams while watching?",
      a: isHinglish
        ? "Ji haan! WatchParty me built-in ultra-low latency WebRTC voice calling aur live webcams support hain. Saath me live emoji chat se reactions bhej sakte hain bina Discord ya Zoom khole."
        : "Yes! WatchParty features built-in low-latency WebRTC voice calling, live webcams, and instant emoji chat so you can talk, react, and see each other live without needing Discord or Zoom."
    },
    {
      num: "06",
      q: isHinglish
        ? "Ek room me kitne log join ho sakte hain aur privacy kaisi hai?"
        : "How many people can join and is the party private?",
      a: isHinglish
        ? "Room ki quality aapke network aur devices par depend karti hai. Jiske paas link ya ID hai woh sign in karke join kar sakta hai. Invite sirf doston ko bhejo."
        : "There’s no fixed limit, but larger rooms need more bandwidth. Anyone with the link or ID can sign in and join, so share it only with people you trust."
    }
  ];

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
          {isHinglish ? "Aksar Poochhe Jane Wale Sawaal" : "Frequently Asked Questions"}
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
          {isHinglish
            ? "WatchParty ke real-time sync, video streaming aur doston ke sath movie nights se judi sabhi baatein."
            : "Everything you need to know about synchronized playback, streaming movies, and inviting friends."}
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
                    {item.num}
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
              {isOpen && (
                <div
                  style={{
                    padding: isMobile ? "0 16px 18px 16px" : "0 30px 24px 62px",
                    color: "rgba(255, 255, 255, 0.76)",
                    fontSize: isMobile ? "0.88rem" : "0.96rem",
                    lineHeight: 1.68
                  }}
                >
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
