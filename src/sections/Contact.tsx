import type { CSSProperties } from "react";
import { Cut } from "@/components/Cut";
import { EMAIL, INSTAGRAM, LINKEDIN, PORTFOLIO, WHATSAPP } from "@/content";

const REACH = [
  { name: "WhatsApp", note: "Chat with us", href: WHATSAPP && `https://wa.me/${WHATSAPP}`, icon: <path d="m3 21 1.6-4.9A9 9 0 1 1 8 19.4zM9.4 7.6 8.3 9c.3 3.6 3 6.3 6.6 6.7l1.4-1.1-2-2.1-1.4.6a4.6 4.6 0 0 1-2-2l.6-1.4z" /> },
  { name: "Instagram", note: "See the latest cuts", href: INSTAGRAM, icon: <><rect x="3" y="3" width="18" height="18" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><path d="M17 7h.01" /></> },
  { name: "LinkedIn", note: "Connect with us", href: LINKEDIN, icon: <><rect x="3" y="3" width="18" height="18" rx="5.5" /><path d="M8 11v5.5M8 7.6h.01M12 16.5V11m0 2.7c0-3.6 4.3-3.6 4.3 0v2.8" /></> },
  { name: "Email", note: "Write to us", href: `mailto:${EMAIL}`, icon: <><rect x="2.5" y="4.5" width="19" height="15" rx="4" /><path d="m3.5 7.5 8.5 6 8.5-6" /></> },
  { name: "Portfolio", note: "Full-quality edits on Drive", href: PORTFOLIO, icon: <><rect x="2.5" y="4.5" width="19" height="15" rx="4" /><path d="m10 9 5 3-5 3z" /></> },
].filter((r) => r.href || process.env.NODE_ENV === "development");

/** Opens an email with the four things we ask for first. */
const BRIEF = `mailto:${EMAIL}?subject=${encodeURIComponent("Free consult")}&body=${encodeURIComponent("Brand:\nContent goals:\nApproximate volume:\nTimeline:\n")}`;

export function Contact() {
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="contact-frame" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} className="sprite" style={{ "--c": i % 4, "--r": Math.floor(i / 4) } as CSSProperties} />)}</div>
      <div className="contact-main">
        <h2 id="contact-title"><Cut>Do it once.</Cut><br /><Cut>Do it right.</Cut></h2>
        <p>Tell us your brand, content goals, approximate volume and timeline. We&apos;ll take it from there.</p>
        <a className="button" href={BRIEF}>Email us your brief</a>
      </div>
      <ul className="reach" aria-label="Ways to reach us">
        {REACH.map(({ name, note, href, icon }) => {
          const inside = <><svg viewBox="0 0 24 24" aria-hidden="true">{icon}</svg><span><strong>{name}</strong><small>{href ? note : "Link needed"}</small></span></>;
          return (
            <li key={name}>
              {href ? <a href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}>{inside}</a> : <div>{inside}</div>}
            </li>
          );
        })}
      </ul>
      <footer><span>© 2026 Framivo Creative Studio, India</span></footer>
    </section>
  );
}
