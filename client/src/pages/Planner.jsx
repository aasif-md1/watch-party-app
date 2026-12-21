import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CalendarPlus, Clock3, Globe2, Link2 } from "lucide-react";
import { Navbar } from "./home/Navbar";
import { Footer } from "./home/Footer";
import { calendarEvent, lengths, localInput, localStart, planHash, readPlan } from "../planner";

const common = ["Asia/Kolkata", "Asia/Dubai", "Asia/Tokyo", "Australia/Sydney", "Europe/London",
  "Europe/Paris", "America/Los_Angeles", "America/New_York", "UTC"];
const modernName = name => name === "Asia/Calcutta" ? "Asia/Kolkata" : name;
const zones = [...new Set([...common, ...(Intl.supportedValuesOf?.("timeZone") || []).map(modernName)])];
const display = zone => modernName(zone).replaceAll("_", " ").replaceAll("/", " / ");

function showTime(date, zone) {
  return date.toLocaleString("en-US", {
    timeZone: zone, weekday: "short", month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit", timeZoneName: "short",
  });
}

function TimePicker({ hash }) {
  const [local, setLocal] = useState("");
  const [zone, setZone] = useState("Europe/London");
  const [input, setInput] = useState("");
  const [minutes, setMinutes] = useState(120);
  const [copied, setCopied] = useState("");
  const [edited, setEdited] = useState(false);
  const shared = readPlan(hash);
  useEffect(() => {
    const zoneName = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const tonight = new Date();
    tonight.setHours(20, 0, 0, 0);
    if (+tonight <= Date.now()) tonight.setDate(tonight.getDate() + 1);
    setLocal(zoneName || "UTC");
    setZone(zoneName === "Europe/London" ? "America/New_York" : "Europe/London");
    setInput(hash && !shared ? "" : localInput(shared?.start || tonight));
    setMinutes(shared?.minutes || 120);
  }, []); // The parent remounts this form when the shared time changes.

  // Preserve an incoming UTC instant even if its local hour repeats at the end of DST.
  const start = !edited && shared ? shared.start : localStart(input);
  const url = local && start ? window.location.origin + "/watch-party-planner" + planHash(start, minutes) : "";
  const end = start && new Date(+start + minutes * 60000);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied("Link copied. Send it to your friends.");
    } catch {
      setCopied("Select the link below and copy it.");
    }
  };
  return <section className="plan-card" aria-label="Compare movie night times">
    <div className="plan-fields">
      <label>Start in your time zone
        <input type="datetime-local" value={input} disabled={!local}
          onChange={e => { setInput(e.target.value); setEdited(true); setCopied(""); }} />
      </label>
      <label>Duration
        <select value={minutes} onChange={e => { setMinutes(+e.target.value); setCopied(""); }}>
          {lengths.map(n => <option key={n} value={n}>{n} minutes</option>)}
        </select>
      </label>
    </div>
    <label>Compare with a friend
      <select value={zone} onChange={e => setZone(e.target.value)}>
        {zones.map(z => <option key={z} value={z}>{display(z)}</option>)}
      </select>
    </label>
    <div className="plan-times" aria-live="polite">
      {local && start ? <>
        <div><span><Clock3 size={16} />Your time · {display(local)}</span>
          <strong>{showTime(start, local)}</strong><small>Ends {showTime(end, local)}</small></div>
        <div><span><Globe2 size={16} />Friend · {display(zone)}</span>
          <strong>{showTime(start, zone)}</strong><small>Ends {showTime(end, zone)}</small></div>
      </> : <p>{!local ? "Loading local times…" : hash && !shared && !edited
        ? "This plan link is invalid. Choose a new date and time."
        : "Choose a valid local time. Some hours are skipped when clocks change."}</p>}
    </div>
    {local && start && +start < Date.now() && <p role="status">This start time has passed.</p>}
    <div className="plan-buttons">
      <button type="button" onClick={copy} disabled={!url}><Link2 size={18} />Copy plan link</button>
      {url && <a download="watchparty.ics" href={"data:text/calendar;charset=utf-8," + encodeURIComponent(calendarEvent(start, minutes))}>
        <CalendarPlus size={18} />Save calendar file</a>}
    </div>
    <p role="status">{copied}</p>
    {copied && url && <input aria-label="Plan link" readOnly value={url} onFocus={e => e.target.select()} />}
  </section>;
}

export default function Planner() {
  const { hash } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return <>
    <Navbar />
    <main className="watch-guide planner">
      <nav aria-label="Breadcrumb"><Link to="/">WatchParty</Link> / Watch party planner</nav>
      <h1 className="font-heading">Watch party planner</h1>
      <p>Pick a movie night that works across time zones. Share one link and each friend sees the start and end in their own local time. No sign-in required to plan.</p>
      <TimePicker key={hash} hash={hash} />
      <section>
        <h2>How do we join at showtime?</h2>
        <p>The plan link contains only the start time and duration. It doesn’t reserve a room. When you’re ready, <Link to="/room?action=create">create a room</Link> and send the separate invite to your group. Friends can join as guests or sign in with Google.</p>
      </section>
      <section>
        <h2>What if the clocks change?</h2>
        <p>Choose the actual date of your movie night. The planner uses the time zone on each device for that date. Check the day as well as the hour, especially for friends across the date line. If you change the plan, copy and send the new link.</p>
      </section>
      <div className="guide-actions">
        <Link to="/youtube-watch-party">Watch YouTube together →</Link>
        <Link to="/screen-share-with-audio">Share a screen with sound →</Link>
      </div>
    </main>
    <Footer />
  </>;
}
