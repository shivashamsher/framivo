import { useRef, type PointerEvent } from "react";

/**
 * Drag a playhead from anywhere on an area. It moves by as much as the finger or mouse does, so it never jumps,
 * and a tap or click glides it to that point. Give the area touch-action: pan-y so up and down still scrolls the page.
 */
export function useScrub(get: () => number, set: (percent: number) => void) {
  const drag = useRef<{ x: number; from: number; on: boolean } | null>(null);
  const keep = (v: number) => Math.min(96, Math.max(4, v));
  const end = (e: PointerEvent<HTMLElement>, tap: boolean) => {
    const d = drag.current;
    drag.current = null;
    e.currentTarget.removeAttribute("data-drag");
    if (!d || d.on || !tap) return;
    const box = e.currentTarget.getBoundingClientRect();
    set(keep(((e.clientX - box.left) / box.width) * 100));
  };
  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button || !e.isPrimary || (e.target as Element).closest("button")) return;
      drag.current = { x: e.clientX, from: get(), on: false };
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const d = drag.current;
      if (!d || !e.isPrimary) return;
      if (!d.on) {
        if (Math.abs(e.clientX - d.x) < 4) return;
        d.on = true;
        d.x = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.setAttribute("data-drag", "");
      }
      set(keep(d.from + ((e.clientX - d.x) / e.currentTarget.clientWidth) * 100));
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => end(e, true),
    onPointerCancel: (e: PointerEvent<HTMLElement>) => end(e, false),
  };
}
