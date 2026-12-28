"use client";

import { useEffect, useRef, useState } from "react";
import { BASE, CONSULT, EMAIL, INSTAGRAM, LINKEDIN, NUMBERS, WHATSAPP } from "@/content";

const SCENES: [name: string, id: string][] = [
  ["Home", "open"], ["Showreel", "showreel"], ["Work", "work"], ["Clients", "clients"], ["Services", "services"], ["Before / after", "compare"],
  ["Why Framivo", "why"], ["Process", "process"], ...(NUMBERS.length ? [["Numbers", "numbers"] as [string, string]] : []), ["FAQ", "faq"], ["Contact", "contact"],
];
/** The ones that fit across a desktop bar. The rest are a scroll away, and all are in the phone menu. */
const MAIN = ["work", "clients", "services", "process", "faq", "contact"];
const LINKS = [["WhatsApp", WHATSAPP && `https://wa.me/${WHATSAPP}`], ["Instagram", INSTAGRAM], ["LinkedIn", LINKEDIN]].filter(([, href]) => href);

/** Logo, links and one action. It steps aside while you scroll down and comes back when you scroll up. Stage.tsx sets aria-current on every [data-scene]. */
export function Header() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const scroll = () => {
      const y = window.scrollY, by = y - last;
      if (Math.abs(by) < 6) return;
      last = y;
      root.current!.toggleAttribute("data-away", by > 0 && y > 120);
    };
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);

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
      <div className="top-bar">
        <a className="logo" href="#open" aria-label="Framivo Creative Studio, back to start" onClick={close}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${BASE}/logo-ink.png`} width={500} height={123} alt="" />
        </a>
        <nav className="links" aria-label="Main">
          {SCENES.filter(([, id]) => MAIN.includes(id)).map(([name, id]) => <a key={id} href={`#${id}`} data-scene={id}>{name}</a>)}
        </nav>
        <a className="button" href={CONSULT} onClick={close}>Get a free consult</a>
        <button ref={button} type="button" className="lines" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}><i /><i /><i /></button>
      </div>
      <nav id="menu" className="panel" aria-label="Menu" data-lenis-prevent>
        <ol>{SCENES.map(([name, id]) => <li key={id}><a href={`#${id}`} data-scene={id} onClick={close}>{name}</a></li>)}</ol>
        <a className="button" href={CONSULT} onClick={close}>Get a free consult</a>
        <div className="panel-foot">
          <a href={`mailto:${EMAIL}`}>Email</a>
          {LINKS.map(([name, href]) => <a key={name} href={href} target="_blank" rel="noreferrer">{name}</a>)}
        </div>
      </nav>
    </header>
  );
}
