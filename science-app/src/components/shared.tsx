import { useState } from "react";
import type { Progress } from "../types";
export function speak(text: string, voice = "en-GB", slow = false) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = voice;
  u.rate = slow ? 0.65 : 0.9;
  const voices = window.speechSynthesis.getVoices();
  u.voice =
    voices.find((v) => v.lang === voice) ||
    voices.find((v) => v.lang.startsWith("en")) ||
    null;
  window.speechSynthesis.speak(u);
}
export function Audio({ text, p }: { text: string; p: Progress }) {
  return "speechSynthesis" in window ? (
    <span className="audio-controls">
      <button
        className="audio"
        onClick={() => speak(text, p.voice)}
        aria-label={"Listen: " + text}
      >
        ◖♪ Listen
      </button>
      <button
        className="audio"
        onClick={() => speak(text, p.voice, true)}
        aria-label={"Listen slowly: " + text}
      >
        Slow
      </button>
    </span>
  ) : (
    <small>Audio is unavailable on this device.</small>
  );
}
export function Spanish({
  text,
  p,
  disabled = false,
}: {
  text: string;
  p: Progress;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  if (disabled || p.language === "english") return null;
  return p.language === "bilingual" || open ? (
    <p lang="es" className="spanish">
      {text}
    </p>
  ) : (
    <button className="text-button" onClick={() => setOpen(true)}>
      Ayuda en español
    </button>
  );
}
export function Buddy({
  accessory = "none",
  small = false,
}: {
  accessory?: string;
  small?: boolean;
}) {
  return (
    <svg
      className={small ? "buddy small" : "buddy"}
      viewBox="0 0 200 210"
      role="img"
      aria-label="Doctor Buddy, your friendly science guide"
    >
      <path
        d="M45 191Q38 120 67 113H133Q163 125 155 191"
        fill="#fff"
        stroke="#d7ceec"
        strokeWidth="3"
      />
      <path
        d="M82 112L100 142 118 112M100 142V191"
        stroke="#8dc6c3"
        strokeWidth="5"
        fill="none"
      />
      <ellipse cx="100" cy="69" rx="56" ry="54" fill="#a5dcd0" />
      <path d="M48 54Q40 16 84 15Q115 -2 142 28L152 51" fill="#5d4d8d" />
      <ellipse cx="79" cy="65" rx="5" ry="7" fill="#26334a" />
      <ellipse cx="121" cy="65" rx="5" ry="7" fill="#26334a" />
      <path
        d="M82 87Q100 102 119 86"
        fill="none"
        stroke="#26334a"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="61" cy="83" r="9" fill="#f2a9a9" />
      <circle cx="139" cy="83" r="9" fill="#f2a9a9" />
      <path
        d="M72 126V154Q72 168 85 168H115Q128 168 128 154V126"
        fill="none"
        stroke="#58478a"
        strokeWidth="4"
      />
      <circle cx="115" cy="171" r="9" fill="#efb854" />
      <path
        d="M44 145L20 133M156 145L181 124"
        stroke="#a5dcd0"
        strokeWidth="15"
        strokeLinecap="round"
      />
      {accessory === "glasses" && (
        <g fill="none" stroke="#ec9f3c" strokeWidth="4">
          <circle cx="79" cy="65" r="15" />
          <circle cx="121" cy="65" r="15" />
          <path d="M94 65H106" />
        </g>
      )}
      {accessory === "crown" && (
        <path d="M62 22L57 0 83 11 101 0 119 11 144 0 138 22Z" fill="#efbd55" />
      )}
      {accessory === "bow" && (
        <path d="M78 120L100 131 122 120V143L100 132 78 143Z" fill="#e57e91" />
      )}
    </svg>
  );
}
export function Star({ children }: { children: React.ReactNode }) {
  return <span className="star-count">✦ {children}</span>;
}
export function ProgressBar({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  return (
    <div className="progress-wrap">
      <div className="progress-meta">
        <span>{label}</span>
        <b>{Math.round(value)}%</b>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <span style={{ width: Math.min(100, value) + "%" }} />
      </div>
    </div>
  );
}
export function chime(enabled: boolean) {
  if (!enabled) return;
  try {
    const ctx = new AudioContext(),
      o = ctx.createOscillator(),
      g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);
    o.frequency.setValueAtTime(660, ctx.currentTime);
    o.frequency.setValueAtTime(880, ctx.currentTime + 0.12);
    g.gain.setValueAtTime(0.035, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    o.start();
    o.stop(ctx.currentTime + 0.3);
    o.onended = () => void ctx.close();
  } catch {
    /* Optional sound must not interrupt a lesson. */
  }
}
