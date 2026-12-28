export const EMAIL = "framivostudio@gmail.com";
/** Folder the site is served from, such as "/framivo" on GitHub Pages. Empty on its own domain. */
export const BASE = process.env.NEXT_PUBLIC_BASE ?? "";
/** Full address of the live site, for search engines and link previews. */
export const SITE = process.env.NEXT_PUBLIC_SITE || "https://www.framivo.in";
export const CONSULT = "#contact";
export const INSTAGRAM = "https://www.instagram.com/framivo.in/";
/** Digits only, with country code, such as 919876543210. */
export const WHATSAPP = "919835917035";
export const LINKEDIN = "https://www.linkedin.com/in/shivashamsher";

/** Client logos, in the order they run. Pictures are public/media/logos/<id>.webp, built by scripts/logos.mjs. */
export const CLIENTS: [id: string, name: string][] = [
  ["tata", "Tata Motors"], ["kissu", "Kissu"], ["divinespace", "DivineSpace Architecture & Interiors"], ["jinee", "Jinee"], ["estakd", "Estak'd"],
  ["avro", "Avro Furniture"], ["glassfixx", "Glass Fixx"], ["grandpaa", "GrandPaa Resort"], ["luxora", "Luxora PR & Marketing Agency"], ["rkw", "RKW Ramesh Kolhu Wale"],
  ["umami", "Umami Wok"], ["frame", "Frame Your Brand"], ["sukkati", "Sukkati Sampoorna Care"], ["premit", "Premit Brothers Career Mantra"], ["trek", "Travel agency"],
  ["namakmirch", "Namak Mirch"], ["homebroadband", "Home Broadband Services"], ["xylo", "Xylo Media Marketing Advertisement"], ["akshay", "Akshay Sharma"], ["prismedia", "Prismedia"], ["glamglow", "Glam & Glow Beauty Lounge"],
];

/** Drive folder with the full-quality edits. The link shows under Work and as a Contact button once filled in. */
export const PORTFOLIO = "https://drive.google.com/drive/folders/1-7EGYfx21L5Ot-RzJmSBIunkuYQs6RS2";

/** Confirmed figures only. The section stays off the site while this is empty. */
export const NUMBERS: { value: string; label: string }[] = [];

export const FILTERS = [
  ["all", "All"], ["ads", "Ads"], ["creatives", "Creatives"], ["hyrox", "Fast-paced edits"], ["irl", "IRL videos"], ["talking", "Talking head"],
] as const;
export type Filter = (typeof FILTERS)[number][0];

/** Same order as CLIPS in src/hero/layout.ts and the cells of the grid video. */
export const PROJECTS: { id: string; title: string; type: Exclude<Filter, "all">; wide?: boolean }[] = [
  { id: "hyrox-1", title: "HYROX, locked in", type: "hyrox" },
  { id: "estakd", title: "Estak'd", type: "ads" },
  { id: "jinee", title: "Jinee", type: "ads" },
  { id: "irl", title: "Guess the value", type: "irl" },
  { id: "tata", title: "Marketing agency ad", type: "ads" },
  { id: "amao", title: "AMAO", type: "ads" },
  { id: "travel", title: "Travel agency ad", type: "ads" },
  { id: "grandpa", title: "Grandpa's opening soon", type: "creatives" },
  { id: "hyrox-2", title: "HYROX Mumbai", type: "hyrox" },
  { id: "chef", title: "Chef story", type: "talking" },
  { id: "forecast", title: "Forecast", type: "talking" },
  { id: "typography", title: "Typography", type: "talking" },
  { id: "hyrox-3", title: "HYROX, race day", type: "hyrox" },
  { id: "resort", title: "Resort launch", type: "creatives" },
  { id: "coach", title: "Coach", type: "talking" },
  { id: "interior", title: "Interior designer", type: "talking" },
  // Widescreen, so they sit outside the grid video: see scripts/extra.sh and ATLAS in src/hero/layout.ts.
  { id: "estakd-ribbon", title: "Follow the ribbon", type: "ads", wide: true },
  { id: "estakd-rules", title: "Stak'd rules", type: "ads", wide: true },
];

export const SERVICES = [
  { name: "Short-form video editing", line: "Make every second count.", text: "Platform-native edits that turn raw footage and strong ideas into polished, retention-focused content people want to finish watching.",
    tags: ["Instagram Reels", "YouTube Shorts", "TikTok-style content", "Podcast clips", "Motion graphics", "Captions & sound design", "Retention editing"] },
  { name: "AI video production", line: "Create visuals beyond the ordinary.", text: "AI-powered production for brands looking to explore new visual worlds, product storytelling and campaign concepts.",
    tags: ["AI-generated ads", "AI product videos", "AI storytelling", "Cinematic AI visuals", "Brand campaigns", "Generative concepts"] },
  { name: "Social media management", line: "A strategy behind every post.", text: "From planning to publishing, we help brands show up consistently with content that feels recognisable and relevant.",
    tags: ["Content strategy", "Content calendars", "Posting & scheduling", "Account management", "Audience engagement", "Brand positioning"] },
  { name: "Performance marketing & ads", line: "Strong creative, measurable goals.", text: "Campaign thinking and creative testing designed to help businesses reach the right people and turn attention into action.",
    tags: ["Meta ads", "Instagram advertising", "Campaign strategy", "Creative testing", "Lead generation", "Conversion optimisation"] },
  { name: "Digital presence & brand growth", line: "One connected brand experience.", text: "Creative direction and growth consulting that brings your positioning, content and online presence into one cohesive system.",
    tags: ["Online positioning", "Creative direction", "Content strategy", "Digital growth consulting", "Brand identity"] },
];

export const REASONS = [
  ["Gen-Z perspective", "We understand modern internet culture and the digital audiences brands want to reach."],
  ["Retention-first editing", "We focus on keeping viewers watching, with purposeful hooks, pacing and storytelling."],
  ["Creative + strategy", "We bring production and marketing thinking together instead of treating them as separate jobs."],
  ["AI-powered creativity", "We use modern AI tools to explore fresh concepts and innovative visual experiences."],
  ["Growth-oriented", "We care about the impact content creates, not just how it looks on a screen."],
];

export const STEPS = [
  ["Discover", "Understand.", "Understand the brand, audience, goals and requirements."],
  ["Strategise", "Find the angle.", "Build the creative direction and content strategy."],
  ["Create", "Make it real.", "Edit, design, produce and refine the content."],
  ["Grow", "Make it count.", "Publish, analyse, optimise and improve performance."],
];

export const FAQS = [
  ["What kind of videos do you specialise in?", "We focus primarily on short-form vertical content such as Instagram Reels, YouTube Shorts, creator videos, podcast clips and social-first brand ads. We also create AI-generated video content."],
  ["Can you work with raw footage I already have?", "Absolutely. Share your footage, brief and references. We'll help shape the strongest edit for your platform and audience."],
  ["Do you create AI-generated videos from scratch?", "Yes. We can develop AI-assisted concepts and visuals for product stories, ads and creative campaigns. The exact workflow depends on the idea, desired style and usage."],
  ["How do we get started?", "Send us a message with your brand, content goals, approximate volume and timeline. We'll take it from there and discuss the best next step."],
  ["Do you offer ongoing monthly creative support?", "We can discuss ongoing creative partnerships and monthly content requirements based on your posting schedule, deliverables and production needs."],
];
