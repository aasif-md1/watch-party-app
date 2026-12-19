import { RefreshCw, MessagesSquare, MonitorPlay, Video } from "lucide-react";

export function FeatureGrid({ isHinglish }) {
  const features = [
    [RefreshCw, "Synced playback", "Play, pause, or skip together.", "Saath mein play, pause aur seek karo."],
    [MonitorPlay, "HD screen sharing", "Share a tab with sound.", "Tab ko audio ke saath share karo."],
    [MessagesSquare, "Live chat", "Send messages and reactions.", "Messages aur reactions bhejo."],
    [Video, "Video calls", "See your friends as you watch.", "Doston ko dekhte hue baat karo."],
  ];
  return (
    <section id="features" aria-label="Features">
      <div className="watch-features">
        {features.map(([Icon, title, subtitle, hinglish]) => (
          <div key={title}>
            <Icon size={26} strokeWidth={1.8} aria-hidden="true" />
            <div><h2>{title}</h2><p>{isHinglish ? hinglish : subtitle}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}
