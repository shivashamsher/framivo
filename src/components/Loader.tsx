"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { LOGO_BOX, TAGLINE, WORD } from "./logo-pieces";

/** Stage.tsx sends this once the first 3D frame is ready, or when it will not be used. */
export const READY = "framivo:ready";
/** However slow the connection, the page opens after this long. */
const LONGEST = 4000;

/**
 * The opening: the logo's pieces slide together like clips on a cut, then the screen splits open.
 * The animation is plain CSS, so it starts before any script has loaded. It covers the time the 3D scene needs anyway.
 */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<"on" | "open" | "gone">("on");

  useEffect(() => {
    if (step === "gone") return;
    if (step === "open") {
      const t = setTimeout(() => setStep("gone"), 1300);
      return () => clearTimeout(t);
    }
    let live = true;
    const open = () => { if (live) setStep("open"); };
    const built = Promise.allSettled(root.current!.getAnimations({ subtree: true }).filter((a) => (a as CSSAnimation).animationName === "piece-in").map((a) => a.finished));
    const ready = new Promise<void>((done) => window.addEventListener(READY, () => done(), { once: true }));
    Promise.all([built, ready]).then(open);
    const t = setTimeout(open, LONGEST);
    // Anyone who starts scrolling or typing goes straight in.
    const skip = ["wheel", "touchmove", "keydown"] as const;
    skip.forEach((e) => window.addEventListener(e, open, { passive: true, once: true }));
    return () => { live = false; clearTimeout(t); skip.forEach((e) => window.removeEventListener(e, open)); };
  }, [step]);

  if (step === "gone") return null;
  return (
    <div className="load" ref={root} data-open={step === "open" || undefined} aria-hidden="true">
      <i className="half tint" /><i className="half tint low" /><i className="half" /><i className="half low" />
      <div className="load-logo">
        {WORD.map(({ d, violet }, i) => (
          // One picture per piece, so the graphics chip can move each on its own while the page is still loading.
          <svg key={i} viewBox={LOGO_BOX} className={violet && "slip"} style={{ "--i": i, "--way": i % 2 ? 1 : -1 } as CSSProperties}><path d={d} /></svg>
        ))}
        <svg viewBox={LOGO_BOX} className="tagline"><path d={TAGLINE} /></svg>
      </div>
    </div>
  );
}
