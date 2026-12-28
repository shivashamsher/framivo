"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BASE, CONSULT, EMAIL, INSTAGRAM, LINKEDIN, NUMBERS, WHATSAPP } from "@/content";

const SCENES: [name: string, id: string][] = [
  ["Home", "open"], ["Showreel", "showreel"], ["Work", "work"], ["Clients", "clients"], ["Services", "services"], ["Before / after", "compare"],
  ["Why Framivo", "why"], ["Process", "process"], ...(NUMBERS.length ? [["Numbers", "numbers"] as [string, string]] : []), ["FAQ", "faq"], ["Contact", "contact"],
];
const LINKS = [["WhatsApp", WHATSAPP && `https://wa.me/${WHATSAPP}`], ["Instagram", INSTAGRAM], ["LinkedIn", LINKEDIN]].filter(([, href]) => href);

/** Logo, place on the page, main action and the three-line button. Stage.tsx sets --at and aria-current on every [data-scene]. */
export function Header() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const from = window.scrollY;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    // Scrolling on closes it, so it never gets in the way.
    const scroll = () => { if (Math.abs(window.scrollY - from) > 80) setOpen(false); };
    const outside = (e: PointerEvent) => { if (!root.current!.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("keydown", key);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("pointerdown", outside);
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("scroll", scroll); window.removeEventListener("pointerdown", outside); };
  }, [open]);

  const close = () => setOpen(false);
  return (
    <header className="top" ref={root} data-open={open || undefined} onBlur={(e) => { if (e.relatedTarget && !root.current!.contains(e.relatedTarget)) close(); }}>
      <div className="shade" aria-hidden="true" />
      <div className="top-bar">
        <a className="logo" href="#open" aria-label="Framivo Creative Studio, back to start" onClick={close}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${BASE}/logo.png`} width={500} height={123} alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${BASE}/logo-ink.png`} width={500} height={123} alt="" />
        </a>
        <div className="where" aria-hidden="true">
          <div>{SCENES.map(([name, id]) => <span key={id} data-scene={id}>{name}</span>)}</div>
          <div className="strip">{SCENES.map(([, id]) => <i key={id} data-scene={id} />)}</div>
        </div>
        <div className="top-end">
          <a className="button" href={CONSULT} onClick={close}>Get a free consult</a>
          <button ref={button} type="button" className="lines" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}<span aria-hidden="true"><i /><i /><i /></span></button>
        </div>
      </div>
      <nav id="menu" className="panel" aria-label="Main" data-lenis-prevent>
        <ol>
          {SCENES.map(([name, id], i) => (
            <li key={id} style={{ "--i": i } as CSSProperties}>
              <a href={`#${id}`} data-scene={id} onClick={close}>{name}</a>
            </li>
          ))}
        </ol>
        <div className="panel-foot">
          <a href={`mailto:${EMAIL}`}>Email</a>
          {LINKS.map(([name, href]) => <a key={name} href={href} target="_blank" rel="noreferrer">{name}</a>)}
          <a className="button" href={CONSULT} onClick={close}>Get a free consult</a>
          <p>Video editing &amp; creative studio, India</p>
        </div>
      </nav>
    </header>
  );
}
