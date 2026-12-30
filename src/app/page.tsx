import { Stage } from "@/hero/Stage";
import { BASE, EMAIL, FAQS, INSTAGRAM, LINKEDIN, SERVICES, SITE } from "@/content";
import { Loader } from "@/components/Loader";
import { Header } from "@/components/Header";
import { Clients } from "@/sections/Clients";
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
      <Loader />
      <Header />
      <main>
        <Stage />
        <Work />
        <Clients />
        <Services />
        <Compare />
        <Why />
        <Process />
        <Numbers />
        <Faq />
        <Contact />
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
