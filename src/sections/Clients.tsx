"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Cut } from "@/components/Cut";
import { useScrub } from "@/components/useScrub";
import { BASE, CLIENTS } from "@/content";

const half = Math.ceil(CLIENTS.length / 2);
const ROWS = [CLIENTS.slice(0, half), CLIENTS.slice(half)];

const file = (id: string, raw?: boolean, size = "") => `${BASE}/media/logos/${id}${raw ? "-raw" : ""}${size}.webp`;

/** The same two tracks twice: a violet print underneath, full colour on top, cut at the playhead. */
function Layer({ raw }: { raw?: boolean }) {
  return (
    <div className="layer" aria-hidden="true"><div>
      {ROWS.map((row, r) => (
        <div className="run" key={r} style={{ "--n": row.length } as CSSProperties}>
          {[...row, ...row].map(([id], i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} data-again={i >= row.length || undefined} src={file(id, raw)} srcSet={`${file(id, raw, "-s")} 360w, ${file(id, raw)} 720w`} sizes="(max-width: 767px) 180px, 22vw" alt="" width={720} height={388} loading="lazy" decoding="async" draggable={false} />
          ))}
        </div>
      ))}
    </div></div>
  );
}

export function Clients() {
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLElement>(null);
  // The tracks only run while on screen, and the playhead crosses the first time they are properly in view.
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => {
      root.current?.toggleAttribute("data-live", e.isIntersecting);
      if (e.intersectionRatio > 0.4) root.current?.setAttribute("data-seen", "");
    }, { threshold: [0, 0.45] });
    seen.observe(root.current!);
    return () => seen.disconnect();
  }, []);

  // Moving the playhead writes five transforms and nothing else, so it keeps up with a finger.
  const area = useRef<HTMLDivElement>(null);
  const at = useRef(62);
  const move = (v: number) => {
    root.current!.setAttribute("data-seen", "");
    root.current!.setAttribute("data-crossed", "");
    at.current = v;
    const [raw, cut] = area.current!.querySelectorAll<HTMLElement>(".layer"), now = area.current!.querySelector<HTMLElement>(".now")!;
    const put = (el: Element, x: number) => { (el as HTMLElement).style.transform = `translateX(${x}%)`; };
    put(raw, v); put(raw.firstElementChild!, -v); put(cut, v - 100); put(cut.firstElementChild!, 100 - v); put(now, v);
    now.firstElementChild!.setAttribute("aria-valuenow", String(Math.round(v)));
  };
  const scrub = useScrub(() => at.current, move);
  const key = (e: React.KeyboardEvent) => {
    const by = { ArrowLeft: -4, ArrowDown: -4, ArrowRight: 4, ArrowUp: 4 }[e.key];
    if (by) { e.preventDefault(); move(Math.min(96, Math.max(4, at.current + by))); }
  };
  return (
    <section ref={root} id="clients" className="clients" data-paused={paused || undefined} aria-labelledby="clients-title">
      <div className="clients-top">
        <h2 id="clients-title"><Cut>On our timeline</Cut></h2>
        <div>
          <p>Restaurants, resorts, beauty, furniture, motors and media. These are the brands and people we&apos;ve cut for.</p>
          <button type="button" className="button ghost" onClick={() => setPaused(!paused)}>{paused ? "Play logos" : "Pause logos"}</button>
        </div>
      </div>
      <ul className="sr">{CLIENTS.map(([id, name]) => <li key={id}>{name}</li>)}</ul>
      <div className="logos" ref={area} {...scrub}>
        <Layer raw /><Layer />
        <div className="now"><span className="grip" role="slider" tabIndex={0} aria-label="Playhead: how many logos are in full colour" aria-valuemin={4} aria-valuemax={96} aria-valuenow={62} onKeyDown={key} /></div>
      </div>
    </section>
  );
}
