"use client";

import { BASE } from "@/content";
import { Cut } from "@/components/Cut";
import { useScrub } from "@/components/useScrub";
import { useEffect, useRef, useState, type CSSProperties } from "react";

/** Moments in the AMAO ad where the edit does the most. */
const MOMENTS: [number, string, string][] = [
  [1.6, "0:01", "Captions and graphics"],
  [4.9, "0:04", "Cut out, new background"],
  [14.2, "0:14", "Green screen to studio"],
  [28.9, "0:28", "One frame to a video wall"],
];
const START = 14.2;

/**
 * Raw takes against the finished ad. One file holds both (see scripts/compare.sh): the video element shows
 * the finished half, and a canvas draws the raw half of the very same frame.
 */
export function Compare() {
  const video = useRef<HTMLVideoElement>(null);
  const raw = useRef<HTMLCanvasElement>(null);
  const mix = useRef<{ cut: GainNode; raw: GainNode; ctx: AudioContext } | null>(null);
  const stopped = useRef(false);
  const [at, setAt] = useState(52);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(false);
  const [moment, setMoment] = useState(-1);

  useEffect(() => {
    const v = video.current!, c = raw.current!, g = c.getContext("2d")!;
    let id = 0;
    const draw = () => { if (v.readyState >= 2) g.drawImage(v, v.videoWidth / 2, 0, v.videoWidth / 2, v.videoHeight, 0, 0, c.width, c.height); };
    const tick = () => {
      draw();
      setMoment(MOMENTS.findLastIndex(([t]) => v.currentTime >= t - 0.05));
      id = v.paused ? 0 : v.requestVideoFrameCallback(tick);
    };
    const start = () => { setPlaying(true); if (!id) id = v.requestVideoFrameCallback(tick); };
    const stop = () => { setPlaying(false); if (id) v.cancelVideoFrameCallback(id); id = 0; };
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return v.pause();
      if (!v.getAttribute("src")) { v.src = `${BASE}/media/before-after.mp4`; v.currentTime = START; }
      if (document.documentElement.dataset.mode !== "still" && !stopped.current) v.play().catch(() => {});
    }, { threshold: 0.25 });
    seen.observe(v);
    v.addEventListener("play", start);
    v.addEventListener("pause", stop);
    v.addEventListener("seeked", draw);
    return () => { seen.disconnect(); stop(); v.removeEventListener("play", start); v.removeEventListener("pause", stop); v.removeEventListener("seeked", draw); mix.current?.ctx.close(); mix.current = null; };
  }, []);

  // You hear whichever side you can see more of.
  const blend = (to: number) => {
    const m = mix.current;
    if (!m) return;
    const k = Math.min(1, Math.max(0, (to - 30) / 40));
    m.cut.gain.setTargetAtTime(k, m.ctx.currentTime, 0.04);
    m.raw.gain.setTargetAtTime(1 - k, m.ctx.currentTime, 0.04);
  };
  const scrub = useScrub(() => at, (v) => { setAt(v); blend(v); });
  const run = () => { stopped.current = false; video.current!.play().catch(() => {}); };
  const listen = () => {
    const v = video.current!, next = !sound;
    if (next && !mix.current) {
      const ctx = new AudioContext(), split = ctx.createChannelSplitter(2), cut = ctx.createGain(), rough = ctx.createGain();
      ctx.createMediaElementSource(v).connect(split);
      split.connect(cut, 0).connect(ctx.destination);
      split.connect(rough, 1).connect(ctx.destination);
      cut.gain.value = rough.gain.value = 0;
      mix.current = { cut, raw: rough, ctx };
    }
    mix.current?.ctx.resume();
    blend(at);
    v.muted = !next;
    setSound(next);
    if (next && v.paused) run();
  };
  const jump = (i: number) => { video.current!.currentTime = MOMENTS[i][0]; setMoment(i); run(); };

  return (
    <section id="compare" className="compare" aria-labelledby="compare-title">
      <div className="compare-copy">
        <h2 id="compare-title"><Cut>Raw, meet the cut</Cut></h2>
        <p>One ad for AMAO, before and after. Both sides play the same second. Drag the playhead to see what the edit adds, or jump to a moment.</p>
        <ol className="moments">
          {MOMENTS.map(([, time, name], i) => (
            <li key={name}><button type="button" aria-current={moment === i || undefined} onClick={() => jump(i)}><span className="mono">{time}</span>{name}</button></li>
          ))}
        </ol>
      </div>
      <div className="compare-clip" {...scrub} style={{ "--at": `${at}%` } as CSSProperties}>
        <video ref={video} poster={`${BASE}/media/before-after.webp`} muted loop playsInline preload="none" aria-label="AMAO ad: the finished edit on the left, the raw takes on the right" />
        <canvas ref={raw} className="raw" width={648} height={1152} aria-hidden="true" />
        <b className="tag left">Framivo cut</b><b className="tag right">Raw takes</b>
        <div className="head" aria-hidden="true" />
        <input type="range" min={0} max={100} value={Math.round(at)} onChange={(e) => { setAt(+e.target.value); blend(+e.target.value); }} aria-label="Playhead: how much of the clip is finished" aria-valuetext={`${Math.round(at)}% finished`} />
        <div className="clip-keys">
          <button type="button" onClick={() => { if (playing) { stopped.current = true; video.current!.pause(); } else run(); }}>{playing ? "Pause" : "Play"}</button>
          <button type="button" aria-pressed={sound} onClick={listen}>{sound ? "Sound on" : "Sound off"}</button>
        </div>
      </div>
    </section>
  );
}
