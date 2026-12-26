import type { CSSProperties } from "react";
import { Cut } from "@/components/Cut";
import { FAQS, NUMBERS, REASONS, STEPS } from "@/content";

export function Why() {
  return (
    <section id="why" className="why" aria-labelledby="why-title">
      <h2 id="why-title">Why brands choose Framivo</h2>
      <ol>{REASONS.map(([name, text], i) => (
        <li key={name}>
          <h3><Cut>{name}</Cut></h3>
          <i className="sprite" aria-hidden="true" style={{ "--c": [5, 0, 3, 6, 1][i] % 4, "--r": Math.floor([5, 0, 3, 6, 1][i] / 4) } as CSSProperties} />
          <p>{text}</p>
        </li>
      ))}</ol>
    </section>
  );
}

export function Process() {
  return (
    <section id="process" className="process" data-steps={STEPS.length} data-step="0" aria-labelledby="process-title">
      <div className="pin">
        <h2 id="process-title">From idea to impact</h2>
        <ol>
          {STEPS.map(([name, line, text], i) => (
            <li key={name} data-i={i}>
              <span className="mono">{`0${i + 1} / ${name}`}</span><h3>{line}</h3><p>{text}</p>
              <i className="sprite" aria-hidden="true" style={{ "--c": i, "--r": 1 } as CSSProperties} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Hidden until real figures are confirmed in src/content.ts. */
export function Numbers() {
  if (!NUMBERS.length) return null;
  return (
    <section id="numbers" className="numbers" aria-labelledby="numbers-title">
      <h2 id="numbers-title">What we can prove</h2>
      <dl>{NUMBERS.map((n) => <div key={n.label}><dt>{n.label}</dt><dd>{n.value}</dd></div>)}</dl>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="faq" aria-labelledby="faq-title">
      <div>
        <h2 id="faq-title"><Cut>{"Questions? We've got you."}</Cut></h2>
        <p>Want to talk through a brief first? No pressure. <a href="#contact">Tell us what you&apos;re building.</a></p>
      </div>
      <div>{FAQS.map(([q, a]) => <details key={q} name="faq"><summary>{q}</summary><p>{a}</p></details>)}</div>
    </section>
  );
}
