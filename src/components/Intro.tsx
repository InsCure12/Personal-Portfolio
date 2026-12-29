import { ChevronDown, MapPin } from "lucide-react";
import Banner from "./Banner";

const SKILLS = [
  { level: "Proficient", names: "React, TypeScript, JavaScript, HTML5, CSS3, Tailwind CSS, Git, VS Code" },
  { level: "Experienced", names: "Next.js, Vite, Figma" },
  { level: "Familiar", names: "Node.js, MySQL, MongoDB, PHP, Laravel, Python" },
];

/** Hero and about share one pinned 3D scene, so they live in one tall section. */
const Intro = () => (
  <section id="intro" className="intro" aria-label="Introduction">
    <div id="hero" className="hero" tabIndex={-1}>
      <div className="hero-copy">
        <h1>
          Putu
          <br />
          Adip
        </h1>
        <Banner>Frontend Developer</Banner>
      </div>
      <div className="scroll-hint" aria-hidden="true">
        <span />
        <ChevronDown />
      </div>
    </div>

    <div id="about" className="about-mark" tabIndex={-1} />
    <div className="about">
      <h2 className="sr-only">About</h2>
      <div className="panel panel-name">
        <p className="panel-title">Adip</p>
        <p className="panel-place">
          <MapPin aria-hidden="true" />
          Bali, Indonesia
        </p>
      </div>
      <div className="panel panel-bio">
        <p>
          I build websites and web apps with React, TypeScript and Next.js. Away from the editor I'm
          usually behind a camera.
        </p>
        <p className="panel-facts">2+ years, 20+ projects, 5+ certifications</p>
      </div>
      <div className="panel panel-skills">
        <h3 className="panel-title">Skills</h3>
        <dl>
          {SKILLS.map(({ level, names }) => (
            <div key={level}>
              <dt>{level}</dt>
              <dd>{names}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="scan" aria-hidden="true">
        <span className="scan-bar" />
        <span id="scan-count">000</span>
      </div>
    </div>
  </section>
);

export default Intro;
