import { useEffect, useRef, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { projects, type Project } from "../projects";

const NAMES = ["--top", "--body", "--fg", "--fg-soft", "--accent", "--on-accent"];

const ProjectPage = ({ project }: { project: Project }) => {
  const heading = useRef<HTMLHeadingElement>(null);
  const back = useRef<HTMLAnchorElement>(null);
  const { title, tech, description, url, shots, colors } = project;
  const next = projects[(projects.indexOf(project) + 1) % projects.length];

  useEffect(() => {
    const pageTitle = document.title;
    document.title = `${title} | Putu Adip`;
    heading.current!.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && back.current!.click();
    window.addEventListener("keydown", onKey);
    return () => {
      document.title = pageTitle;
      window.removeEventListener("keydown", onKey);
    };
  }, [title]);

  return (
    <article className="project" data-lenis-prevent style={Object.fromEntries(NAMES.map((n, i) => [n, colors[i]])) as CSSProperties}>
      <a ref={back} className="round project-back" href="#projects" aria-label="Back to projects">
        <ArrowLeft aria-hidden="true" />
      </a>
      <header className="project-top">
        <div>
          <h1 ref={heading} tabIndex={-1}>
            {title}
          </h1>
          <ul className="project-tech">
            {tech.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <div>
          <p>{description}</p>
          {url ? (
            <a className="btn" href={url} target="_blank" rel="noopener noreferrer">
              Open the live site
            </a>
          ) : (
            <p className="project-offline">This one has no public link.</p>
          )}
        </div>
      </header>
      <div className="project-body">
        {shots.map(({ src, width, height, label }) => (
          <figure key={label}>
            <img src={src} width={width} height={height} alt={`${title}: ${label.toLowerCase()}`} />
            <figcaption>{label}</figcaption>
          </figure>
        ))}
        <a className="project-next" href={`#/project/${next.slug}`} data-cursor="arrow">
          <span>Next project</span>
          <strong>
            {next.title}
            <ArrowRight aria-hidden="true" />
          </strong>
        </a>
      </div>
    </article>
  );
};

export default ProjectPage;
