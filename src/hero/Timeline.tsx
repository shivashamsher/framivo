"use client";

import { useRef } from "react";
import { NUMBERS } from "@/content";

export const CONSULT = "#contact";
const SCENES: [name: string, length: number, href: string] [] = [
  ["Open", 3, "#open"], ["Showreel", 2.4, "#showreel"], ["Work", 3, "#work"], ["Services", 3, "#services"], ["Raw / cut", 2, "#compare"],
  ["Why", 2, "#why"], ["Process", 2.6, "#process"], ...(NUMBERS.length ? [["Numbers", 1.6, "#numbers"] as [string, number, string]] : []),
  ["FAQ", 1.4, "#faq"], ["Contact", 2, "#contact"],
];

/** The site navigation: each scene is a clip. */
export function Timeline() {
  const menu = useRef<HTMLDialogElement>(null);
  const items = (inMenu: boolean) =>
    SCENES.map(([name, length, href]) => (
      <li key={name} style={{ flexGrow: length }}>
        <a href={href} data-scene={href.slice(1)} onClick={() => inMenu && menu.current?.close()}><span>{name}</span></a>
      </li>
    ));
  return (
    <div className="bar">
      <button type="button" className="scenes" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>Scenes</button>
      <nav aria-label="Scenes"><ol>{items(false)}</ol></nav>
      <a className="button" href={CONSULT}>Get a free consult</a>
      <dialog ref={menu} aria-label="Scenes" onClick={(e) => e.target === e.currentTarget && menu.current?.close()}>
        <div>
          <ol>{items(true)}</ol>
          <button type="button" className="button ghost" onClick={() => menu.current?.close()}>Close</button>
        </div>
      </dialog>
    </div>
  );
}
