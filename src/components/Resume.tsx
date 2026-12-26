import { Download } from "lucide-react";
import "./Resume.css";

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
          <h4>{item.title}</h4>
          <p className="log-place">{item.place}</p>
          <p>{item.description}</p>
        </li>
      ))}
    </ol>
  </div>
);

const Resume = () => (
  <section id="resume" className="section">
    <div className="resume-head">
      <h2 data-reveal>so far</h2>
      <a className="btn" href="/CV-Adip.pdf" target="_blank" rel="noopener noreferrer">
        download cv
        <Download size={18} aria-hidden="true" />
      </a>
    </div>
    <div className="logs">
      <Log title="work" items={WORK} />
      <Log title="education" items={EDUCATION} />
    </div>
  </section>
);

export default Resume;
