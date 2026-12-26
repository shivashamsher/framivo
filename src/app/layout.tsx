import type { CSSProperties } from "react";
import type { Metadata, Viewport } from "next";
import { Stack_Sans_Notch, Stack_Sans_Text } from "next/font/google";
import { InlineScript } from "@/components/InlineScript";
import { BASE, SITE } from "@/content";
import "./globals.css";

// Stack Sans Notch has small cuts through its letters, which is why an editing studio uses it.
const display = Stack_Sans_Notch({ variable: "--font-display", subsets: ["latin"] });
const text = Stack_Sans_Text({ variable: "--font-text", subsets: ["latin"] });

const title = "Framivo Creative Studio: we engineer attention";
const description =
  "Scroll-stopping short-form video editing, AI production and digital growth for brands and creators. Raw footage in, ready-to-post content out.";
export const metadata: Metadata = {
  metadataBase: new URL(new URL(SITE).origin), // Next adds the folder itself
  title,
  description,
  alternates: { canonical: `${SITE}/` },
  openGraph: { type: "website", siteName: "Framivo Creative Studio", locale: "en_IN", url: `${SITE}/`, title, description },
  twitter: { card: "summary_large_image", title, description },
};
export const viewport: Viewport = { themeColor: "#dcdbd4", viewportFit: "cover" };

// "still" is the version without scroll animation, for reduced motion or no WebGL.
const setMode = `document.documentElement.dataset.mode=matchMedia("(prefers-reduced-motion: reduce)").matches||!window.WebGL2RenderingContext?"still":"motion"`;

const images = Object.fromEntries(["atlas", "atlas-m", "before-after", "film-m", "grit", "world"].map((n) => [`--img-${n}`, `url(${BASE}/media/${n}.webp)`])) as CSSProperties;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-mode="motion"
      suppressHydrationWarning
      style={images}
      className={`${display.variable} ${text.variable}`}
    >
      <body>
        <InlineScript html={setMode} />
        {children}
      </body>
    </html>
  );
}
