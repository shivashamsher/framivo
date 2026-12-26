import type { CSSProperties } from "react";
import { CLIPS } from "./layout";

/** Server-rendered raw clips. They show at first paint and stay if WebGL never starts. */
export function Stills() {
  const set = (phone: boolean) =>
    CLIPS.map((clip, i) => ({ clip, i, p: phone ? clip.phone : clip.wide }))
      .filter((c) => c.p)
      .sort((a, b) => a.p!.z - b.p!.z)
      .map(({ clip, i, p }) => {
        const cols = phone ? 3 : 4;
        const style = {
          "--x": p!.x, "--y": p!.y, "--w": p!.w, "--c": i % cols, "--r": Math.floor(i / cols), "--f": clip.focus,
          "--dim": 1 - Math.min(0.62, Math.max(0, -p!.z) * 0.55),
          "--blur": `${p!.z > 0.2 ? 8 : Math.max(0, -p!.z - 0.25) * 4}px`,
          "--turn": `rotateX(${-p!.r[0]}deg) rotateY(${p!.r[1]}deg) rotateZ(${-p!.r[2]}deg)`,
        } as CSSProperties;
        return <i key={i} style={style} />;
      });
  return (
    <div className="stills" aria-hidden="true">
      <div className="stills-wide">{set(false)}</div>
      <div className="stills-phone">{set(true)}</div>
    </div>
  );
}
