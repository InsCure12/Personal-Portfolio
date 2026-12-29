import photography from "./assets/shots/photography.webp";
import photographyFull from "./assets/shots/photography-full.webp";
import balica from "./assets/shots/balica.webp";
import balicaFull from "./assets/shots/balica-full.webp";
import terrapadel from "./assets/shots/terrapadel.webp";
import terrapadelFull from "./assets/shots/terrapadel-full.webp";
import pcBuilder from "./assets/shots/pc-builder.webp";
import pcBuilderFull from "./assets/shots/pc-builder-full.webp";
import balanceup from "./assets/shots/balanceup.webp";
import balanceupFull from "./assets/shots/balanceup-full.webp";
import balanceupPoster from "./assets/shots/balanceup-poster.webp";
import jobsheet from "./assets/shots/jobsheet.webp";
import jobsheetFull from "./assets/shots/jobsheet-full.webp";

interface Shot {
  src: string;
  width: number;
  height: number;
  label: string;
}

export interface Project {
  slug: string;
  title: string;
  image: string;
  tech: string[];
  description: string;
  shots: Shot[];
  /** Leave out when the project has no public address. */
  url?: string;
  /** Colors of the project page: top, body, text, soft text, accent, text on accent. */
  colors: [string, string, string, string, string, string];
}

export const projects: Project[] = [
  {
    slug: "photography",
    title: "Photography portfolio",
    image: photography,
    tech: ["Next.js", "React"],
    description: "My photo work in Bali, with galleries and booking through WhatsApp.",
    url: "https://dipographbali.vercel.app",
    shots: [{ src: photographyFull, width: 1600, height: 900, label: "Home page" }],
    colors: ["#fbe9e8", "#f6cfce", "#33070f", "#6b2f38", "#430c15", "#fbe9e8"],
  },
  {
    slug: "balanceup",
    title: "BalanceUp",
    image: balanceup,
    tech: ["TypeScript", "Firebase"],
    description: "Expense and income tracker that syncs in real time.",
    url: "https://balanceup-tracker.vercel.app",
    shots: [
      { src: balanceupFull, width: 1600, height: 1354, label: "Dashboard" },
      { src: balanceupPoster, width: 1080, height: 1350, label: "Poster" },
    ],
    colors: ["#ffffff", "#e8f3ee", "#12261d", "#4a5f55", "#0b7a4b", "#ffffff"],
  },
  {
    slug: "pc-builder",
    title: "PC Builder Simulation",
    image: pcBuilder,
    tech: ["TypeScript"],
    description: "Pick and compare parts, and watch the total cost add up.",
    url: "https://pc-builder-simulation.vercel.app",
    shots: [{ src: pcBuilderFull, width: 1600, height: 840, label: "Parts and total" }],
    colors: ["#161a26", "#222838", "#ffffff", "#bcc4d6", "#8fb4ff", "#111522"],
  },
  {
    slug: "balica-travel",
    title: "Balica Travel",
    image: balica,
    tech: ["React", "TypeScript"],
    description: "Travel agency website with a booking system.",
    shots: [{ src: balicaFull, width: 1080, height: 1080, label: "Home page" }],
    colors: ["#ffffff", "#e6f1f4", "#10272e", "#47606a", "#0a6a80", "#ffffff"],
  },
  {
    slug: "terra-padel",
    title: "Terra Padel",
    image: terrapadel,
    tech: ["Next.js", "Tailwind CSS"],
    description: "Landing page for a padel club.",
    shots: [{ src: terrapadelFull, width: 1600, height: 900, label: "Landing page" }],
    colors: ["#2c1a12", "#40281c", "#ffffff", "#dcc7ba", "#f0a071", "#2c1a12"],
  },
  {
    slug: "freelanceku",
    title: "FreelanceKu Tracker",
    image: jobsheet,
    tech: ["Next.js", "Tailwind CSS"],
    description: "Log freelance jobs, track invoices and follow revenue.",
    shots: [{ src: jobsheetFull, width: 1600, height: 900, label: "Dashboard" }],
    colors: ["#ffffff", "#e9edf6", "#0c1b3a", "#515d75", "#2457c5", "#ffffff"],
  },
];
