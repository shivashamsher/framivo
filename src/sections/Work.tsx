"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BASE, FILTERS, PORTFOLIO, PROJECTS, type Filter } from "@/content";
import { film, setWall } from "@/hero/layout";

const label = (type: string) => FILTERS.find(([id]) => id === type)![1];
const matching = (f: Filter) => PROJECTS.map((_, i) => i).filter((i) => f === "all" || PROJECTS[i].type === f);

export function Work() {
  const [filter, setFilter] = useState<Filter>("all");
  const [grid, setGrid] = useState(false);
  const [front, setFront] = useState(0);
  const [open, setOpen] = useState(-1);
  const [failed, setFailed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const drag = useRef({ on: false, x: 0, t: 0, moved: 0 });
  const list = matching(filter);

  useEffect(() => {
    film.work.onIndex = setFront;
    // Without 3D, the grid is the gallery.
    const root = document.documentElement;
    const check = () => { if (root.dataset.mode === "still") setGrid(true); };
    check();
    const watch = new MutationObserver(check);
    watch.observe(root, { attributes: true, attributeFilter: ["data-mode"] });
    return () => { watch.disconnect(); film.work.onIndex = () => {}; };
  }, []);
  useEffect(() => { film.work.grid = grid; }, [grid]);

  const choose = (f: Filter) => {
    setFilter(f);
    const l = matching(f);
    setWall(Math.floor((l.length - 1) / 2), l);
  };
  const step = (by: number) => setWall(Math.round(film.work.pos) + by);

  const play = useCallback((i: number) => {
    const v = video.current!;
    film.work.open = i;
    film.lenis?.stop();
    setOpen(i);
    setFailed(false);
    if (!dialog.current!.open) dialog.current!.showModal();
    v.poster = `${BASE}/media/work/${PROJECTS[i].id}${PROJECTS[i].wide ? "-wide" : ""}.webp`;
    v.src = `${BASE}/media/work/${PROJECTS[i].id}.mp4`;
    v.play().catch(() => {}); // If the browser refuses, the controls are there.
  }, []);
  const closed = () => {
    const v = video.current!;
    v.pause();
    v.removeAttribute("src");
    v.load();
    film.work.open = -1;
    film.lenis?.start();
    setOpen(-1);
  };
  const next = (by: number) => {
    const at = list.indexOf(open), to = list[(at + by + list.length) % list.length];
    setWall(list.indexOf(to));
    play(to);
  };

  const pace = () => Math.max(120, film.h * 0.3);
  const down = (e: React.PointerEvent) => {
    if (e.button) return;
    drag.current = { on: true, x: e.clientX, t: e.timeStamp, moved: 0 };
    film.work.vel = 0;
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.on) return;
    const dx = e.clientX - d.x, dt = Math.max(1, e.timeStamp - d.t) / 1000;
    d.moved += Math.abs(dx);
    if (d.moved > 6 && !film.work.dragging) { film.work.dragging = true; e.currentTarget.setPointerCapture(e.pointerId); }
    if (film.work.dragging) {
      film.work.pos -= dx / pace();
      film.work.vel = film.work.vel * 0.6 - (dx / pace() / dt) * 0.4;
    }
    d.x = e.clientX;
    d.t = e.timeStamp;
  };
  const up = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.on) return;
    d.on = false;
    film.work.dragging = false;
    if (e.type === "pointerup" && d.moved <= 6) {
      const hit = film.pick(e.clientX, e.clientY);
      if (hit >= 0) { setWall(film.work.list.indexOf(hit)); play(hit); }
    } else if (e.timeStamp - d.t > 90) film.work.vel = 0;
    film.work.vel = Math.max(-14, Math.min(14, film.work.vel));
  };

  // A label that rides along with the mouse over the wall.
  const follow = useRef<HTMLDivElement>(null);
  const ride = (e: React.PointerEvent) => {
    const f = follow.current!;
    f.toggleAttribute("data-on", e.type !== "pointerleave" && e.pointerType === "mouse");
    f.style.translate = `${e.clientX}px ${e.clientY - e.currentTarget.getBoundingClientRect().top}px`;
  };

  const current = PROJECTS[front] ?? PROJECTS[0];
  return (
    <>
    {/* Behind the 3D frames, so the wall passes in front of the title. */}
    {!grid && <p className="behind" aria-hidden="true" style={{ "--n": current.title.length } as React.CSSProperties}><span key={current.id}>{current.title}</span></p>}
    <section id="work" className="work" data-grid={grid} aria-labelledby="work-title">
      <div className="work-top">
        <h2 id="work-title">Featured work</h2>
        <div className="work-tools">
          <div className="filters" role="group" aria-label="Filter projects">
            {FILTERS.map(([id, name]) => (
              <button key={id} type="button" aria-pressed={filter === id} onClick={() => choose(id)}>{name}</button>
            ))}
          </div>
          <div className="view" role="group" aria-label="Gallery view">
            <button type="button" aria-pressed={!grid} onClick={() => setGrid(false)}>Wall</button>
            <button type="button" aria-pressed={grid} onClick={() => setGrid(true)}>Grid</button>
          </div>
          {PORTFOLIO && <a className="full" href={PORTFOLIO} target="_blank" rel="noreferrer">Full quality ↗</a>}
        </div>
      </div>

      {!grid && <div className="wall" onPointerDown={down} onPointerMove={(e) => { ride(e); move(e); }} onPointerLeave={ride} onPointerUp={up} onPointerCancel={up} />}
      {!grid && <div className="follow" ref={follow} aria-hidden="true"><span>Drag / Play</span></div>}
      <ul className={grid ? "grid" : "grid hidden-list"}>
        {list.map((i) => (
          <li key={PROJECTS[i].id}>
            <button type="button" onClick={() => play(i)} onFocus={() => { if (!grid) setWall(list.indexOf(i)); }}>
              {grid && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`${BASE}/media/work/${PROJECTS[i].id}.webp`} alt="" width={480} height={854} loading="lazy" />
              )}
              <span><strong>{PROJECTS[i].title}</strong> <small>{label(PROJECTS[i].type)}</small></span>
              <span className="sr">, play with sound</span>
            </button>
          </li>
        ))}
      </ul>
      {!grid && (
        <div className="caption">
          <button type="button" onClick={() => step(-1)} aria-label="Previous project">←</button>
          <p aria-hidden="true"><strong>{current.title}</strong><small>{label(current.type)}. Drag to browse, tap to play.</small></p>
          <button type="button" onClick={() => step(1)} aria-label="Next project">→</button>
        </div>
      )}

      <dialog ref={dialog} className="player" aria-label={open >= 0 ? PROJECTS[open].title : "Project"} data-lenis-prevent onClose={closed}
        data-fly={!grid} onClick={(e) => e.target === e.currentTarget && dialog.current!.close()}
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
    </>
  );
}
