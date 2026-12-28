"use client";

import type { CSSProperties } from "react";
import { BASE, SERVICES } from "@/content";
import { film } from "@/hero/layout";

const cell = (i: number, extra: Record<string, number> = {}) => ({ "--c": i % 4, "--r": Math.floor(i / 4), "--i": i, ...extra }) as CSSProperties;

/** One frame, five jobs. Stage.tsx marks each part past, on or next; CSS slides the new demo in and then plays it. */
export function Services() {
  const jump = (i: number) => {
    const el = document.getElementById("services")!;
    const top = el.getBoundingClientRect().top + window.scrollY;
    film.lenis?.scrollTo(top + ((i + 0.6) / SERVICES.length) * (el.offsetHeight - window.innerHeight));
  };
  return (
    <section id="services" className="services" data-steps={SERVICES.length} data-step="0" aria-labelledby="services-title">
      <div className="pin">
        <h2 id="services-title">Everything your brand needs to win attention</h2>
        <div className="service-list">
          {SERVICES.map((s, i) => (
            <article key={s.name} data-i={i} data-at={i ? "next" : "on"}>
              <h3><button type="button" onClick={() => jump(i)}>{s.name}</button></h3>
              <div className="detail">
                <p className="lead">{s.line}</p>
                <p>{s.text}</p>
                <ul>{s.tags.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            </article>
          ))}
        </div>
        <div className="service-nav" role="group" aria-label="Jump to a service">
          {SERVICES.map((s, i) => <button key={s.name} type="button" data-i={i} data-at={i ? "next" : "on"} onClick={() => jump(i)}><span className="sr">{s.name}</span></button>)}
        </div>
        <div className="demo-frame" aria-hidden="true">
          <div className="demo d-short" data-i="0" data-at="on">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${BASE}/media/service-short.webp`} alt="" width={600} height={1066} loading="lazy" />
            <p>{["Make", "every", "second", "count"].map((w, i) => <span key={w} style={cell(i)}>{w}</span>)}</p>
            <div className="tracks">
              {[[3, 2, 4, 1, 3, 2], [2, 3, 2, 4], [6, 5]].map((row, r) => (
                <div key={r} style={cell(r)}>{row.map((n, i) => <b key={i} style={{ flexGrow: n }} />)}</div>
              ))}
            </div>
          </div>
          <div className="demo d-ai" data-i="1" data-at="next"><i className="world" /><i className="world soft" /><i className="world two" /><i className="grain" /></div>
          <div className="demo d-social" data-i="2" data-at="next">
            {[0, 1, 2, 3, 4, 5, 6].map((w) => (
              <div key={w} style={cell(w)}>{[0, 1, 2, 3].map((d) => w * 4 + d).map((n) => <i key={n}><span>{n + 1}</span>{n % 7 !== 6 && <b className="sprite" style={cell(n % 16)} />}</i>)}</div>
            ))}
          </div>
          <div className="demo d-ads" data-i="3" data-at="next">
            <figure className="a"><i className="sprite" style={cell(1)} /><figcaption>Hook A</figcaption></figure>
            <figure className="b"><i className="sprite" style={cell(1)} /><figcaption>Hook B</figcaption></figure>
          </div>
          <div className="demo d-brand" data-i="4" data-at="next">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <div className="tile logo" style={cell(0)}><img src={`${BASE}/logo.png`} alt="" width={500} height={123} loading="lazy" /></div>
            <div className="tile type" style={cell(1)}>Aa</div><div className="tile violet" style={cell(2)} />
            <div className="tile" style={cell(3)}><i className="sprite" style={cell(5)} /></div><div className="tile" style={cell(4)}><i className="sprite" style={cell(6)} /></div>
            <div className="tile paper" style={cell(5)}>Win attention.</div>
          </div>
        </div>
      </div>
    </section>
  );
}
