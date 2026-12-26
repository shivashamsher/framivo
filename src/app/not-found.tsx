import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Media offline | Framivo" };

export default function NotFound() {
  return (
    <main className="offline">
      <div className="offline-frame"><p className="mono">404 / clip not found</p></div>
      <h1>Media offline</h1>
      <p>This page was moved, renamed or cut. The rest of the edit is fine.</p>
      <Link className="button" href="/">Back to the start</Link>
    </main>
  );
}
