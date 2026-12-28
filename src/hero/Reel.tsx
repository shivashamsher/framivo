"use client";

import { BASE } from "@/content";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { FILM_START, PHONE } from "./layout";

type Props = { boxRef: RefObject<HTMLDivElement | null>; near: boolean; open: boolean; still: boolean };

/** The showreel plays by itself. The only control on screen is sound; clicking the film pauses it. */
export function Reel({ boxRef, near, open, still }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const paused = useRef(false); // The visitor paused it, so don't restart it on scroll.
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(true);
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

  return (
    <div className="reel" data-open={open || still} data-paused={(started && !playing) || undefined}>
      <div className="reel-box" ref={boxRef}>
        <video
          ref={video} muted loop playsInline preload="none" aria-label="Framivo showreel" aria-describedby="reel-text"
          onClick={toggle} onPlay={() => { setPlaying(true); setStarted(true); }} onPause={() => setPlaying(false)} onError={() => setFailed(true)}
        />
        <picture hidden={started}>
          <source media={PHONE} srcSet={`${BASE}/media/film-m.webp`} />
          <img src={`${BASE}/media/film.webp`} alt="" loading="lazy" width={1920} height={1080} />
        </picture>
      </div>
      <div className="reel-keys">
        {/* Clicking the film does this too, so the button only shows when the film is stopped or for keyboards. */}
        <button type="button" className="reel-play" onClick={toggle}>{playing ? "Pause" : "Play"}</button>
        <button type="button" onClick={sound} aria-pressed={!muted}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" />{muted ? <path d="m16 9.5 5 5m0-5-5 5" /> : <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />}</svg>
          Sound {muted ? "off" : "on"}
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
