import { Plus } from "lucide-react";
import Banner from "./Banner";
import { WHATSAPP_URL } from "../links";
import { projects } from "../projects";
import { useReveal } from "../useReveal";

const Projects = () => (
  <section id="projects" className="sheet projects" ref={useReveal<HTMLElement>()} tabIndex={-1}>
    <div className="sheet-title" data-reveal>
      <Banner>Selected</Banner>
      <h2>Projects</h2>
    </div>
    <ul className="cards">
      {projects.map(({ slug, title, image, description }) => (
        <li key={slug}>
          <a className="card" href={`#/project/${slug}`} data-cursor="arrow">
            <div className="card-image" data-reveal>
              <img src={image} alt="" width={960} height={600} loading="lazy" />
            </div>
            <h3>{title}</h3>
            <p>{description}</p>
          </a>
        </li>
      ))}
      <li className="card-new">
        <a className="card" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" data-cursor="arrow">
          <div className="card-image card-empty">
            <Plus aria-hidden="true" />
          </div>
          <h3>Start a new project</h3>
          <p>Tell me about it on WhatsApp.</p>
        </a>
      </li>
    </ul>
  </section>
);

export default Projects;
