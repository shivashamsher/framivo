"use client";

import { BASE } from "@/content";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { FILM_START, PHONE } from "./layout";

const code = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

type Props = { boxRef: RefObject<HTMLDivElement | null>; near: boolean; open: boolean; still: boolean };

export function Reel({ boxRef, near, open, still }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const paused = useRef(false); // The visitor paused it, so don't restart it on scroll.
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(true);
  const [time, setTime] = useState(FILM_START);
  const [length, setLength] = useState(19.2);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    const v = video.current;
    if (v && !v.getAttribute("src")) v.src = `${BASE}/media/${matchMedia(PHONE).matches ? "film-m" : "film"}.mp4#t=${FILM_START}`;
    return v;
  }, []);
  useEffect(() => { if (near) load(); }, [near, load]);
  useEffect(() => {
    const v = video.current;
    if (!v || still) return;
    if (open && !paused.current) load()?.play().catch(() => {});
    if (!open) v.pause();
  }, [open, still, load]);

  const toggle = () => {
    const v = load();
    if (!v) return;
    paused.current = !v.paused;
    if (v.paused) v.play().catch(() => {}); else v.pause();
  };
  const sound = () => {
    const v = load();
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted && v.paused) { paused.current = false; v.play().catch(() => {}); }
  };
  const seek = (to: number) => { const v = load(); if (v) { v.currentTime = to; setTime(to); setStarted(true); } };
  const full = () => {
    const v = load() as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (v?.requestFullscreen) v.requestFullscreen().catch(() => {}); else v?.webkitEnterFullscreen?.();
  };

  return (
    <div className="reel" data-open={open || still}>
      <div className="reel-box" ref={boxRef}>
        <video
          ref={video} muted loop playsInline preload="none" aria-label="Framivo showreel" aria-describedby="reel-text"
          onClick={toggle}
          onPlay={() => { setPlaying(true); setStarted(true); }} onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setLength(e.currentTarget.duration)}
          onError={() => setFailed(true)}
        />
        <picture hidden={started}>
          <source media={PHONE} srcSet={`${BASE}/media/film-m.webp`} />
          <img src={`${BASE}/media/film.webp`} alt="" loading="lazy" width={1920} height={1080} />
        </picture>
      </div>
      <div className="controls">
        <button type="button" onClick={toggle} aria-label={playing ? "Pause showreel" : "Play showreel"}>
          <svg viewBox="0 0 16 16" aria-hidden="true">{playing ? <path d="M3 2h4v12H3zM9 2h4v12H9z" /> : <path d="M3 1.5v13l11-6.5z" />}</svg>
        </button>
        <span className="mono">{code(time)}</span>
        <input
          type="range" min={0} max={length} step={0.1} value={Math.min(time, length)} aria-label="Showreel position"
          aria-valuetext={`${code(time)} of ${code(length)}`} onChange={(e) => seek(+e.target.value)}
          style={{ "--at": `${(time / length) * 100}%` } as React.CSSProperties}
        />
        <span className="mono long">{code(length)}</span>
        <button type="button" className="sound" onClick={sound} aria-pressed={!muted}>Sound {muted ? "off" : "on"}</button>
        <button type="button" onClick={full} aria-label="Full screen">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 1h5v2H3v3H1zM10 1h5v5h-2V3h-3zM1 10h2v3h3v2H1zM13 10h2v5h-5v-2h3z" /></svg>
        </button>
      </div>
      {failed && <p className="reel-error" role="alert">The reel didn&apos;t load. Check your connection and refresh.</p>}
      <p id="reel-text" className="sr">
        A single camera move through a world made of video frames, ending on the Framivo logo. Music only, no speech. On-screen text: Your
        ideas deserve more. Create without limits. We&apos;ll handle the editing. Fast turnarounds. Exceptional quality. Framivo Creative
        Studio. Video editing, reimagined. Create more. Wait less. framivo.in
      </p>
    </div>
  );
}
