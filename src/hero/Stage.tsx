"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { Cut } from "@/components/Cut";
import { READY } from "@/components/Loader";
import { CONSULT } from "@/content";
import { film, finalFrame, PHASES, PHONE, type SceneName } from "./layout";
import { Reel } from "./Reel";
import { Stills } from "./Stills";

gsap.registerPlugin(useGSAP, ScrollTrigger);
const Scene = dynamic(() => import("./Scene"), { ssr: false });

/** Sections driven by scroll, and how far up the screen each must reach before it takes the frames. Services has steps but no 3D. */
const SCENES: [SceneName | "services", number][] = [["services", 1], ["process", 1], ["contact", 1]];
const box9 = { contact: ".contact-frame" } as Partial<Record<string, string>>;

/** Works out which section owns the frames, and gives each section its own progress. */
function direct(H: number, cut: boolean) {
  let scene: SceneName | null = cut ? null : "hero";
  for (const [name, at] of SCENES) {
    const el = document.getElementById(name);
    if (!el) continue;
    const r = el.getBoundingClientRect(), pinned = r.height - H > 40 && name !== "contact";
    const q = pinned ? Math.min(1, Math.max(0, -r.top / (r.height - H))) : 1 - Math.min(1, Math.max(0, r.top / H));
    const steps = Number(el.dataset.steps);
    if (steps) {
      const step = String(Math.min(steps - 1, Math.floor(q * steps)));
      // Only the step number follows the scroll. The moves between steps are CSS transitions, so they always run in full.
      if (el.dataset.step !== step) {
        el.dataset.step = step;
        el.querySelectorAll<HTMLElement>("[data-at]").forEach((e) => { e.dataset.at = e.dataset.i === step ? "on" : e.dataset.i! < step ? "past" : "next"; });
      }
    }
    if (r.top >= H * at) continue;
    if (name === "services") { el.toggleAttribute("data-seen", true); scene = null; continue; }
    scene = r.bottom > 0 ? name : null;
    film.q = q;
    film.offset = name === "contact" ? r.top : r.top > 0 ? r.top : Math.min(0, r.bottom - H);
    const target = box9[name] && el.querySelector(box9[name]!)?.getBoundingClientRect();
    if (target) film.rect = { x: target.left, y: target.top, w: target.width, h: target.height };
  }
  film.scene = scene;
  return scene;
}

const span = (p: number, [a, b]: number[]) => Math.min(1, Math.max(0, (p - a) / (b - a)));

export function Stage() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const promise = useRef<HTMLParagraphElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"wait" | "wide" | "phone" | "still">("wait");
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const [near, setNear] = useState(false);
  const [open, setOpen] = useState(false);

  const goStill = useCallback(() => {
    document.documentElement.dataset.mode = "still";
    setMode("still");
    window.dispatchEvent(new Event(READY));
  }, []);

  // Stable, because the 3D scene reloads if this changes.
  const onReady = useCallback(() => { setReady(true); window.dispatchEvent(new Event(READY)); }, []);

  // 3D waits until the page has loaded and the browser is idle.
  useEffect(() => {
    const phone = matchMedia(PHONE);
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const pick = () => {
      if (calm.matches || document.documentElement.dataset.mode === "still") return goStill();
      setReady(false);
      setMode(phone.matches ? "phone" : "wide");
    };
    const idle = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 200));
    const start = () => idle(pick, { timeout: 1200 });
    if (document.readyState === "complete") start(); else window.addEventListener("load", start, { once: true });
    phone.addEventListener("change", pick);
    calm.addEventListener("change", pick);
    return () => {
      window.removeEventListener("load", start);
      phone.removeEventListener("change", pick);
      calm.removeEventListener("change", pick);
    };
  }, [goStill]);

  useGSAP(() => {
    if (document.documentElement.dataset.mode === "still") return;
    const lenis = new Lenis({ anchors: true });
    const raf = (t: number) => lenis.raf(t * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    const marks = [...document.querySelectorAll<HTMLElement>("[data-scene]")];
    const sections = [...document.querySelectorAll<HTMLElement>("main > section[id]")];
    const root = document.documentElement;
    let shown = "";
    film.lenis = lenis;

    const apply = (p: number) => {
      const W = stage.current!.clientWidth, H = stage.current!.clientHeight, phone = matchMedia(PHONE).matches;
      const at = PHASES[phone ? "phone" : "wide"];
      const sweep = span(p, at.sweep), collapse = span(p, at.collapse), grow = gsap.parseEase("power2.inOut")(span(p, at.expand));
      const start = phone ? 7 : 14, x = start + (W + 6 - start) * sweep;
      const cut = p >= at.cut, scene = direct(H, cut);
      Object.assign(film, { p, w: W, h: H, phone, playhead: sweep === 0 ? 0 : x, collapse });

      line.current!.style.transform = `translate3d(${x}px,0,0)`;
      // The playhead cuts from the title to the footage.
      copy.current!.style.clipPath = sweep > 0 ? `inset(-50% 0 -50% ${x}px)` : "none";
      copy.current!.style.visibility = sweep >= 1 ? "hidden" : "visible";

      // Phones get the film's own vertical cut; upright tablets show the wide film at full width.
      const tall = !phone && W / H < 1.2, stacked = phone || tall;
      const f = finalFrame(W, H, phone);
      const endW = W, endH = tall ? (W * 9) / 16 : H;
      const w = f.w + (endW - f.w) * grow, h = f.h + (endH - f.h) * grow;
      const b = box.current!;
      b.style.visibility = cut ? "visible" : "hidden";
      b.style.width = `${w}px`;
      b.style.height = `${h}px`;
      b.style.setProperty("--grow", grow.toFixed(3));
      b.style.transform = `translate(-50%, calc(-50% - ${f.y * (1 - grow * (endH === H ? 1 : 0))}px))`;

      const [a, z] = promise.current!.children as unknown as HTMLElement[];
      const inA = span(collapse, [0.55, 0.8]), inZ = span(collapse, [0.8, 1]);
      const away = stacked ? [0, Math.max(0, (h - f.h) / 2) + grow * H * 0.2] : [(w - f.w) / 2, 0];
      promise.current!.style.visibility = collapse > 0.5 && grow < 1 ? "visible" : "hidden";
      a.style.clipPath = `inset(-10% ${(1 - inA) * 100}% -10% -5%)`;
      z.style.clipPath = `inset(-10% ${(1 - inZ) * 100}% -10% -5%)`;
      a.style.transform = `translate3d(${-away[0]}px,${-away[1]}px,0)`;
      z.style.transform = `translate3d(${away[0]}px,${away[1]}px,0)`;

      // The match cut: from here the HTML reel replaces the WebGL frame.
      room.current!.style.visibility = scene ? "visible" : "hidden";
      // The room takes the colour of the scene; bright sections in between leave it as it was.
      if (scene && root.dataset.ground !== scene) root.dataset.ground = scene;
      if (root.hasAttribute("data-title") !== sweep < 0.5) root.toggleAttribute("data-title", sweep < 0.5);
      const reel = grow > 0.3 && p < at.end + 0.6;
      if (root.hasAttribute("data-film") !== reel) root.toggleAttribute("data-film", reel);
      setActive(scene !== null);
      setNear(sweep >= 0.8);
      setOpen(grow >= 0.995 && p < at.end + 0.5);
      let current = cut ? "showreel" : "open";
      sections.forEach((el) => { if (el.getBoundingClientRect().top < H * 0.5) current = el.id; });
      if (current !== shown) for (const el of marks) { if (el.dataset.scene === current) el.setAttribute("aria-current", "true"); else el.removeAttribute("aria-current"); }
      shown = current;
    };
    const st = ScrollTrigger.create({
      trigger: track.current, start: "top top", end: "max", invalidateOnRefresh: true,
      onUpdate: () => apply(window.scrollY / stage.current!.clientHeight),
      onRefresh: () => apply(window.scrollY / stage.current!.clientHeight),
    });
    apply(window.scrollY / stage.current!.clientHeight);
    // Sections can change height (grid view, open answers), so keep the trigger's range right.
    const grow = new ResizeObserver(() => ScrollTrigger.refresh());
    grow.observe(document.querySelector("main")!);
    return () => { grow.disconnect(); film.lenis = null; st.kill(); gsap.ticker.remove(raf); lenis.destroy(); };
  }, { dependencies: [mode === "still"], revertOnUpdate: true });

  const point = (e: React.PointerEvent) => {
    const over = !(e.target as Element).closest("a,button,input");
    film.pointer = { x: (e.clientX / film.w) * 2 - 1, y: 1 - (e.clientY / film.h) * 2, over };
  };
  const leave = () => { film.pointer = { ...film.pointer, over: false }; };

  return (
    <div className="track" ref={track} id="open">
      <div className="stage" ref={stage} onPointerDown={point} onPointerMove={point} onPointerLeave={leave} onPointerCancel={leave}
        onPointerUp={(e) => e.pointerType !== "mouse" && leave()}>
        <div className="room" ref={room} data-gl={ready && mode !== "still"}>
          <Stills />
          {(mode === "wide" || mode === "phone") && (
            <Scene key={mode} phone={mode === "phone"} active={active} near={near} onReady={onReady} onFail={goStill} />
          )}
        </div>
        <div className="copy" ref={copy} onFocusCapture={() => film.p > 0.2 && window.scrollTo({ top: 0 })}>
          <h1>
            <span>We don&apos;t just edit.</span>{" "}
            <span>We <em><Cut>engineer</Cut></em></span>{" "}
            <span>attention.</span>
          </h1>
          <div className="intro">
            <p>
              <strong>AI-powered video editing for brands &amp; creators.</strong> Raw footage in, ready-to-post content out. We blend sharp
              human pacing with smart AI tools to make ads, Reels and long-form videos built to hold attention.
            </p>
            <div className="actions">
              <a className="button" href={CONSULT}>Get a free consult</a>
              <a className="button ghost" href="#work">See featured work</a>
            </div>
          </div>
        </div>
        <p className="promise" ref={promise}><span>Raw footage in.</span> <span>Ready-to-post content out.</span></p>
        <div className="wipe" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((i) => <i key={i} style={{ "--c": i % 4, "--r": Math.floor(i / 4) } as React.CSSProperties} />)}
        </div>
        <section aria-label="Showreel"><Reel boxRef={box} near={near} open={open} still={mode === "still"} /></section>
        <div className="playhead" ref={line} aria-hidden="true" />
      </div>
      <span id="showreel" className="mark" />
    </div>
  );
}
