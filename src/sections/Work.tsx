"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BASE, FILTERS, PORTFOLIO, PROJECTS, type Filter } from "@/content";
import { film } from "@/hero/layout";

const label = (type: string) => FILTERS.find(([id]) => id === type)![1];
const matching = (f: Filter) => PROJECTS.map((_, i) => i).filter((i) => f === "all" || PROJECTS[i].type === f);
const FIRST = 7; // The project in the middle when the section opens.

/** A slider the browser scrolls itself, or a grid. Every card is a still; only the middle one plays, from a small silent loop. */
export function Work() {
  const [filter, setFilter] = useState<Filter>("all");
  const [grid, setGrid] = useState(false);
  const [front, setFront] = useState(FIRST);
  const [live, setLive] = useState(-1);
  const [open, setOpen] = useState(-1);
  const [failed, setFailed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const drag = useRef({ on: false, x: 0, from: 0, moved: 0 });
  const list = matching(filter);

  const center = useCallback((k: number, smooth = true) => {
    const el = row.current!, card = el.children[k] as HTMLElement | undefined;
    if (card) el.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - el.clientWidth / 2, behavior: smooth && document.documentElement.dataset.mode !== "still" ? "smooth" : "instant" });
  }, []);

  // Which card is in the middle. Its loop starts once the slider has settled, and only while the section is on screen.
  useEffect(() => {
    const el = row.current!;
    if (grid) return;
    let frame = 0, timer = 0, seen = false;
    const read = () => {
      frame = 0;
      const mid = el.scrollLeft + el.clientWidth / 2, cards = [...el.children] as HTMLElement[];
      const near = cards.reduce((a, b) => (Math.abs(b.offsetLeft + b.offsetWidth / 2 - mid) < Math.abs(a.offsetLeft + a.offsetWidth / 2 - mid) ? b : a));
      setFront(Number(near.dataset.p));
      clearTimeout(timer);
      timer = window.setTimeout(() => setLive(seen && document.documentElement.dataset.mode !== "still" ? Number(near.dataset.p) : -1), 260);
    };
    const scroll = () => { frame ||= requestAnimationFrame(read); };
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; read(); }, { threshold: 0.5 });
    const size = new ResizeObserver(() => { const k = [...el.children].findIndex((c) => c.hasAttribute("data-front")); center(Math.max(0, k), false); });
    center(filter === "all" ? FIRST : Math.floor((matching(filter).length - 1) / 2), false);
    el.addEventListener("scroll", scroll, { passive: true });
    watch.observe(el);
    size.observe(el);
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); el.removeEventListener("scroll", scroll); watch.disconnect(); size.disconnect(); setLive(-1); };
  }, [filter, grid, center]);

  const step = (by: number) => center(Math.min(list.length - 1, Math.max(0, list.indexOf(front) + by)));

  const play = (i: number) => {
    const v = video.current!;
    film.lenis?.stop();
    setOpen(i);
    setFailed(false);
    if (!dialog.current!.open) dialog.current!.showModal();
    v.poster = `${BASE}/media/work/${PROJECTS[i].id}${PROJECTS[i].wide ? "-wide" : ""}.webp`;
    v.src = `${BASE}/media/work/${PROJECTS[i].id}.mp4`;
    v.play().catch(() => {}); // If the browser refuses, the controls are there.
  };
  const closed = () => {
    const v = video.current!;
    v.pause();
    v.removeAttribute("src");
    v.load();
    film.lenis?.start();
    setOpen(-1);
  };
  const next = (by: number) => {
    const k = (list.indexOf(open) + by + list.length) % list.length;
    if (!grid) center(k, false);
    play(list[k]);
  };

  // Touch scrolls the row natively. This adds dragging for a mouse.
  const down = (e: React.PointerEvent) => {
    drag.current.moved = 0;
    if (grid || e.button || e.pointerType !== "mouse") return;
    drag.current = { on: true, x: e.clientX, from: row.current!.scrollLeft, moved: 0 };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.on) return;
    d.moved = Math.max(d.moved, Math.abs(e.clientX - d.x));
    if (d.moved <= 6) return;
    if (!row.current!.hasAttribute("data-drag")) { row.current!.setAttribute("data-drag", ""); row.current!.setPointerCapture(e.pointerId); }
    row.current!.scrollLeft = d.from - (e.clientX - d.x) * 1.4;
  };
  const up = () => {
    if (!drag.current.on) return;
    drag.current.on = false;
    if (drag.current.moved <= 6) return;
    const at = row.current!.scrollLeft;
    const k = list.indexOf(front), by = Math.sign(at - drag.current.from);
    // A short flick still moves on by one.
    const card = row.current!.children[k] as HTMLElement, off = at + row.current!.clientWidth / 2 - (card.offsetLeft + card.offsetWidth / 2);
    center(Math.min(list.length - 1, Math.max(0, off * by > card.offsetWidth * 0.12 ? k + by : k)));
    const el = row.current!;
    window.setTimeout(() => el.removeAttribute("data-drag"), 500);
  };
  const click = (i: number, k: number) => {
    if (drag.current.moved > 6) return;
    if (grid || i === front) play(i); else center(k);
  };

  const current = PROJECTS[front];
  return (
    <section id="work" className="work" data-grid={grid} aria-labelledby="work-title">
      <div className="work-top">
        <h2 id="work-title">Featured work</h2>
        <div className="filters" role="group" aria-label="Filter projects">
          {FILTERS.map(([id, name]) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => { setFilter(id); setFront(matching(id)[Math.floor((matching(id).length - 1) / 2)]); }}>{name}</button>
          ))}
        </div>
        <div className="view" role="group" aria-label="Gallery view">
          <button type="button" aria-pressed={!grid} onClick={() => setGrid(false)}>Slider</button>
          <button type="button" aria-pressed={grid} onClick={() => setGrid(true)}>Grid</button>
        </div>
        {PORTFOLIO && <a className="button full" href={PORTFOLIO} target="_blank" rel="noreferrer">Watch in full quality <span aria-hidden="true">↗</span></a>}
      </div>

      <ul key={filter} ref={row} className={grid ? "cards grid" : "cards slider"} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {list.map((i, k) => {
          const p = PROJECTS[i];
          return (
            <li key={p.id} data-p={i} data-front={(!grid && i === front) || undefined}>
              <button type="button" onClick={() => click(i, k)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); play(i); } }} onFocus={(e) => { if (!grid && e.currentTarget.matches(":focus-visible")) center(k); }}>
                <span className="card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${BASE}/media/work/${p.id}.webp`} alt="" width={480} height={854} loading="lazy" decoding="async" draggable={false} />
                  {live === i && <video src={`${BASE}/media/work/${p.id}-loop.mp4`} muted loop autoPlay playsInline aria-hidden="true" onPlaying={(e) => e.currentTarget.setAttribute("data-on", "")} />}
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" /></svg>
                </span>
                <span className={grid ? "name" : "sr"}><strong>{p.title}</strong> <small>{label(p.type)}</small></span>
                <span className="sr">, play with sound</span>
              </button>
            </li>
          );
        })}
      </ul>
      {!grid && (
        <div className="caption">
          <button type="button" onClick={() => step(-1)} aria-label="Previous project">←</button>
          <p aria-hidden="true"><strong>{current.title}</strong><small>{label(current.type)}</small></p>
          <button type="button" onClick={() => step(1)} aria-label="Next project">→</button>
        </div>
      )}

      <dialog ref={dialog} className="player" aria-label={open >= 0 ? PROJECTS[open].title : "Project"} data-lenis-prevent onClose={closed}
        onClick={(e) => e.target === e.currentTarget && dialog.current!.close()}
        onKeyDown={(e) => {
          if ((e.target as Element).tagName === "VIDEO") return;
          if (e.key === "ArrowRight") next(1);
          if (e.key === "ArrowLeft") next(-1);
        }}>
        <div className="player-box" data-wide={open >= 0 && PROJECTS[open].wide}>
          <video ref={video} controls playsInline loop onError={() => open >= 0 && setFailed(true)} />
          {failed && <p role="alert">This video didn&apos;t load. Check your connection and try again.</p>}
        </div>
        <div className="player-bar">
          <p>{open >= 0 && <><strong>{PROJECTS[open].title}</strong><small>{label(PROJECTS[open].type)}</small></>}</p>
          <button type="button" onClick={() => next(-1)} aria-label="Previous project">←</button>
          <button type="button" onClick={() => next(1)} aria-label="Next project">→</button>
          <button type="button" onClick={() => dialog.current!.close()}>Close</button>
        </div>
      </dialog>
    </section>
  );
}
