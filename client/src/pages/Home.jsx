import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Navbar } from "./home/Navbar";
import { Hero } from "./home/Hero";
import { FeatureGrid } from "./home/FeatureGrid";
import { RoomShowcase } from "./home/RoomShowcase";
import { HowItWorks } from "./home/HowItWorks";
import { FaqSection } from "./home/FaqSection";
import { CtaBanner } from "./home/CtaBanner";
import { Footer } from "./home/Footer";
import { InfoModal } from "./home/InfoModal";

const Home = () => {
  const { user, loading: authLoading, signInWithGoogle, signOut, updateCustomName } = useAuth();
  const [isMobile, setIsMobile] = useState(false);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [infoModalTab, setInfoModalTab] = useState("about");

  const navigate = useNavigate();

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const openCreateModal = () => navigate("/room?action=create");
  const openJoinModal = () => navigate("/room?action=join");

  return (
    <div
      className="home-page"
      style={{
        minHeight: "100vh",
        width: "100%",
        backgroundColor: "#0A0B0E",
        color: "#FFFFFF",
        position: "relative",
        overflowX: "hidden"
      }}
    >
      {/* Subtle film grain texture overlay across page */}
      <div className="film-grain-overlay" aria-hidden="true" />

      {/* 1. Header / Navbar matching reference mockup */}
      <Navbar
        user={user}
        authLoading={authLoading}
        signOut={signOut}
        signInWithGoogle={signInWithGoogle}
        updateCustomName={updateCustomName}
        openCreateModal={openCreateModal}
        isMobile={isMobile}
      />

      <main>
        <Hero openCreateModal={openCreateModal} openJoinModal={openJoinModal} />
        <FeatureGrid />
        <RoomShowcase
          openCreateModal={openCreateModal}
          openJoinModal={openJoinModal}
          isMobile={isMobile}
        />
        <HowItWorks isMobile={isMobile} />
        <FaqSection isMobile={isMobile} />
        <CtaBanner
          openCreateModal={openCreateModal}
          openJoinModal={openJoinModal}
          isMobile={isMobile}
        />
      </main>

      {/* 7. Footer matching reference mockup with working links */}
      <Footer
        onOpenInfoModal={(tab) => {
          setInfoModalTab(tab);
          setInfoModalOpen(true);
        }}
        isMobile={isMobile}
      />

      {/* Info / About / Privacy / Terms / Contact Working Modal */}
      <InfoModal
        isOpen={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
        initialTab={infoModalTab}
        isMobile={isMobile}
      />
    </div>
  );
};

export default Home;
