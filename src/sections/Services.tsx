"use client";

import type { CSSProperties } from "react";
import { BASE, SERVICES } from "@/content";
import { film } from "@/hero/layout";

const cell = (i: number, extra: Record<string, number> = {}) => ({ "--c": i % 4, "--r": Math.floor(i / 4), "--i": i, ...extra }) as CSSProperties;

/** One frame, five jobs. Each demo plays from the section's --s (0 to 1), set by scroll. */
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
            <article key={s.name} data-i={i}>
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
          {SERVICES.map((s, i) => <button key={s.name} type="button" data-i={i} onClick={() => jump(i)}><span className="sr">{s.name}</span></button>)}
        </div>
        <div className="demo-frame" aria-hidden="true">
          <div className="demo d-short" data-i="0">
            <i className="sprite" style={cell(8)} />
            <p>{["Make", "every", "second", "count"].map((w, i) => <span key={w} style={cell(i)}>{w}</span>)}</p>
            <div className="tracks">
              {[[3, 2, 4, 1, 3, 2], [2, 3, 2, 4], [6, 5]].map((row, r) => (
                <div key={r}>{row.map((n, i) => <b key={i} style={{ flexGrow: n, "--i": i + r * 1.5 } as CSSProperties} />)}</div>
              ))}
            </div>
          </div>
          <div className="demo d-ai" data-i="1"><i className="world one" /><i className="world two" /><i className="grain" /></div>
          <div className="demo d-social" data-i="2">
            {Array.from({ length: 28 }, (_, i) => <i key={i} style={cell(i % 16, { "--i": i })}><span>{i + 1}</span>{i % 7 !== 6 && <b className="sprite" />}</i>)}
          </div>
          <div className="demo d-ads" data-i="3">
            <figure className="a"><i className="sprite" style={cell(1)} /><figcaption>Hook A</figcaption></figure>
            <figure className="b"><i className="sprite" style={cell(1)} /><figcaption>Hook B</figcaption></figure>
          </div>
          <div className="demo d-brand" data-i="4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <div className="tile logo"><img src={`${BASE}/logo.png`} alt="" width={500} height={123} loading="lazy" /></div>
            <div className="tile type">Aa</div><div className="tile violet" />
            <div className="tile"><i className="sprite" style={cell(5)} /></div><div className="tile"><i className="sprite" style={cell(6)} /></div>
            <div className="tile paper">Win attention.</div>
          </div>
        </div>
      </div>
    </section>
  );
}
