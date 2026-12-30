"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Cut } from "@/components/Cut";
import { BASE, CLIENTS } from "@/content";

const third = Math.ceil(CLIENTS.length / 3);
const ROWS = [0, 1, 2].map((r) => CLIENTS.slice(r * third, (r + 1) * third));
const file = (id: string, size = "") => `${BASE}/media/logos/${id}${size}.webp`;

/** Three rows of client logos at three depths. Each drifts by itself, and scrolling pushes each one along at its own speed. */
export function Clients() {
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLElement>(null);
  // The rows only drift while on screen.
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => { root.current?.toggleAttribute("data-live", e.isIntersecting); });
    seen.observe(root.current!);
    return () => seen.disconnect();
  }, []);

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
      <div className="logos" aria-hidden="true">
        {ROWS.map((row, r) => (
          <div className="lane" key={r}>
            <div className="run" style={{ "--n": row.length } as CSSProperties}>
              {[...row, ...row, ...row].map(([id], i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} data-again={i >= row.length || undefined} src={file(id)} srcSet={`${file(id, "-s")} 360w, ${file(id)} 720w`} sizes="(max-width: 767px) 180px, 24vw" alt="" width={720} height={388} loading="lazy" decoding="async" draggable={false} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
