import { Play, Users, Zap, MonitorSmartphone, Heart } from "lucide-react";
import "./hero.css";

export const Hero = ({ openCreateModal, openJoinModal, isHinglish }) => (
  <section id="home" className="hero-section" aria-labelledby="hero-title">
    <div className="hero-scene" aria-hidden="true" />
    <div className="hero-content">
      <h1 id="hero-title" className="hero-title">
        {isHinglish ? "Saath dekho." : "Watch together."}{" "}
        <span>{isHinglish ? "Kahin se bhi." : "From anywhere."}</span>
      </h1>
      <p className="hero-desc">
        {isHinglish
          ? "YouTube videos sync karo ya apni screen HD mein share karo. Doston ke saath dekho, baatein karo aur live react karo."
          : <>Host a free watch party with friends. <a href="/youtube-watch-party">Watch YouTube together</a> in sync or <a href="/screen-share-with-audio">share your screen with sound</a>. Chat and video call as you watch.</>}
      </p>
      <div className="hero-actions">
        <button type="button" onClick={openCreateModal}>
          <Play size={18} fill="currentColor" aria-hidden="true" /> Create a room
        </button>
        <button type="button" onClick={openJoinModal}>
          <Users size={20} aria-hidden="true" /> Join a room
        </button>
      </div>
      <ul className="hero-notes">
        <li><Zap /> No downloads</li>
        <li><MonitorSmartphone /> Mobile friendly</li>
        <li><Heart /> Free to use</li>
      </ul>
    </div>
  </section>
);
