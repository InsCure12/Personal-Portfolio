import { ArrowUpRight } from "lucide-react";
import photography from "../assets/shots/photography.webp";
import balica from "../assets/shots/balica.webp";
import terrapadel from "../assets/shots/terrapadel.webp";
import pcBuilder from "../assets/shots/pc-builder.webp";
import balanceup from "../assets/shots/balanceup.webp";
import jobsheet from "../assets/shots/jobsheet.webp";
import "./Portfolio.css";

interface Project {
  image: string;
  title: string;
  tech: string;
  description: string;
  /** Leave out when the project has no public address. */
  url?: string;
}

const projects: Project[] = [
  {
    image: photography,
    title: "Photography portfolio",
    tech: "React, Node.js",
    description: "My photo work, with galleries and a contact form.",
    url: "https://photography-portfolio-ten-gamma.vercel.app",
  },
  {
    image: balanceup,
    title: "BalanceUp",
    tech: "TypeScript, Firebase",
    description: "Expense and income tracker that syncs in real time.",
    url: "https://balanceup-tracker.vercel.app",
  },
  {
    image: pcBuilder,
    title: "PC Builder Simulation",
    tech: "TypeScript",
    description: "Pick and compare parts, and watch the total cost add up.",
    url: "https://pc-builder-simulation.vercel.app",
  },
  {
    image: balica,
    title: "Balica Travel",
    tech: "React, TypeScript",
    description: "Travel agency website with a booking system.",
  },
  {
    image: terrapadel,
    title: "Terra Padel",
    tech: "Next.js, Tailwind CSS",
    description: "Landing page for a padel club.",
  },
  {
    image: jobsheet,
    title: "FreelanceKu Tracker",
    tech: "Next.js, Tailwind CSS",
    description: "Log freelance jobs, track invoices and follow revenue.",
  },
];

const Portfolio = () => (
  <section id="portfolio" className="section">
    <h2 data-reveal>things i've built</h2>
    <ul className="projects">
      {projects.map(({ image, title, tech, description, url }) => (
        <li key={title} className="project">
          <div className="laptop" aria-hidden="true" data-reveal>
            <div className="laptop-lid px">
              <img src={image} alt="" width={960} height={600} loading="lazy" />
            </div>
            <div className="laptop-base" />
          </div>
          <h3>
            {url ? (
              <a href={url} target="_blank" rel="noopener noreferrer">
                {title}
                <ArrowUpRight size={20} aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ) : (
              title
            )}
          </h3>
          <p>{description}</p>
          <p className="project-tech">
            {tech}
            {!url && ". No live link"}
          </p>
        </li>
      ))}
    </ul>
  </section>
);

export default Portfolio;
