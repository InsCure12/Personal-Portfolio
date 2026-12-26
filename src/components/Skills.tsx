import type { CSSProperties } from "react";
import {
  SiReact,
  SiTypescript,
  SiJavascript,
  SiHtml5,
  SiCss3,
  SiTailwindcss,
  SiNextdotjs,
  SiVite,
  SiNodedotjs,
  SiMysql,
  SiMongodb,
  SiPhp,
  SiLaravel,
  SiPython,
  SiGit,
  SiFigma,
} from "react-icons/si";
import { VscVscode } from "react-icons/vsc";
import type { IconType } from "react-icons";
import "./Skills.css";

const LEVELS: { level: string; skills: [string, IconType][] }[] = [
  {
    level: "proficient",
    skills: [
      ["React", SiReact],
      ["TypeScript", SiTypescript],
      ["JavaScript", SiJavascript],
      ["HTML5", SiHtml5],
      ["CSS3", SiCss3],
      ["Tailwind CSS", SiTailwindcss],
      ["Git", SiGit],
      ["VS Code", VscVscode],
    ],
  },
  {
    level: "experienced",
    skills: [
      ["Next.js", SiNextdotjs],
      ["Vite", SiVite],
      ["Figma", SiFigma],
    ],
  },
  {
    level: "familiar",
    skills: [
      ["Node.js", SiNodedotjs],
      ["MySQL", SiMysql],
      ["MongoDB", SiMongodb],
      ["PHP", SiPhp],
      ["Laravel", SiLaravel],
      ["Python", SiPython],
    ],
  },
];

const Skills = () => (
  <section id="skills" className="section">
    <h2 data-reveal>what i build with</h2>
    <div className="inventory px">
      {LEVELS.map(({ level, skills }) => (
        <div key={level} className="inventory-row">
          <h3>{level}</h3>
          <ul data-reveal>
            {skills.map(([name, Icon], i) => (
              <li key={name} className="chip px" style={{ "--i": i } as CSSProperties}>
                <Icon size={18} aria-hidden="true" />
                {name}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </section>
);

export default Skills;
