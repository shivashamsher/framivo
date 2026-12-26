import { Stage } from "@/hero/Stage";
import { Timeline } from "@/hero/Timeline";
import { BASE, EMAIL, FAQS, INSTAGRAM, LINKEDIN, SERVICES, SITE } from "@/content";
import { Compare } from "@/sections/Compare";
import { Contact } from "@/sections/Contact";
import { Services } from "@/sections/Services";
import { Faq, Numbers, Process, Why } from "@/sections/Static";
import { Work } from "@/sections/Work";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService", name: "Framivo Creative Studio", url: SITE, logo: `${SITE}/logo.png`, image: `${SITE}/logo.png`, email: EMAIL,
      address: { "@type": "PostalAddress", addressCountry: "IN" },
      sameAs: [INSTAGRAM, LINKEDIN].filter(Boolean),
      makesOffer: SERVICES.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.name, description: s.text } })),
    },
    { "@type": "FAQPage", mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ],
};

export default function Home() {
  return (
    <>
      <a className="skip" href="#showreel">Skip to showreel</a>
      {/* The first frames on screen are CSS backgrounds, which browsers otherwise find late. */}
      <link rel="preload" as="image" href={`${BASE}/media/atlas-m.webp`} media="(max-width: 767px)" fetchPriority="high" />
      <link rel="preload" as="image" href={`${BASE}/media/atlas.webp`} media="(min-width: 768px)" fetchPriority="high" />
      <header className="top">
        <a href="#open" aria-label="Framivo Creative Studio, back to start">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${BASE}/logo-ink.png`} width={500} height={123} alt="Framivo Creative Studio" />
        </a>
        <p>Video editing &amp; creative studio, India</p>
      </header>
      <main>
        <Stage />
        <Work />
        <Services />
        <Compare />
        <Why />
        <Process />
        <Numbers />
        <Faq />
        <Contact />
      </main>
      <Timeline />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
