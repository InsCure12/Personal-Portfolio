import { Download } from "lucide-react";
import Banner from "./Banner";
import { useReveal } from "../useReveal";

const WORK = [
  {
    date: "2026 to now",
    title: "Full stack developer, remote",
    place: "Gores Digital Technology",
    description: "Web applications and APIs, built with cross-functional teams.",
  },
  {
    date: "2023 to now",
    title: "Junior web developer, remote",
    place: "Balica Travel",
    description: "Frontend development, upkeep and UI improvements for a travel company.",
  },
];

const EDUCATION = [
  {
    date: "2025",
    title: "Full stack development",
    place: "Hacktiv8",
    description: "Intensive bootcamp in full stack JavaScript.",
  },
  {
    date: "2025",
    title: "Web development",
    place: "Purwadhika",
    description: "Bootcamp on web workflows, deployment and working in a team.",
  },
  {
    date: "2023 to now",
    title: "Information technology systems",
    place: "ITB STIKOM Bali",
    description: "Degree covering software engineering, databases and web technology.",
  },
];

const Log = ({ title, items }: { title: string; items: typeof WORK }) => (
  <div className="log">
    <h3>{title}</h3>
    <ol>
      {items.map((item) => (
        <li key={item.place} data-reveal>
          <span className="log-date">{item.date}</span>
          <div>
            <h4>{item.title}</h4>
            <p className="log-place">{item.place}</p>
            <p>{item.description}</p>
          </div>
        </li>
      ))}
    </ol>
  </div>
);

const Resume = () => (
  <section id="resume" className="sheet resume" ref={useReveal<HTMLElement>()} tabIndex={-1}>
    <div className="sheet-title" data-reveal>
      <Banner>So far</Banner>
      <h2>Resume</h2>
    </div>
    <a className="btn" href="/CV-Adip.pdf" target="_blank" rel="noopener noreferrer">
      Download CV
      <Download size={18} aria-hidden="true" />
    </a>
    <Log title="Work" items={WORK} />
    <Log title="Education" items={EDUCATION} />
  </section>
);

export default Resume;
