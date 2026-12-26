import type { CSSProperties } from "react";
import photo from "../assets/shots/adip.webp";
import "./About.css";

const FACTS = [
  { value: "2+", label: "years experience" },
  { value: "20+", label: "projects finished" },
  { value: "5+", label: "certifications" },
];

const About = () => (
  <section id="about" className="section about">
    <div className="about-text">
      <h2 data-reveal>a bit about me</h2>
      <p className="lead">
        My full name is I Putu Mahadiputra Udayana, but Adip is fine. I like taking a complicated
        problem apart until the solution is simple enough to use.
      </p>
      <p>
        Right now I work remotely as a full stack developer at Gores Digital Technology and build
        the web side of Balica Travel, while studying information systems at ITB STIKOM Bali.
      </p>
      <p>Away from the editor I'm usually behind a camera.</p>
      <ul className="facts" data-reveal>
        {FACTS.map(({ value, label }, i) => (
          <li key={label} className="chip px" style={{ "--i": i } as CSSProperties}>
            <strong>{value}</strong> {label}
          </li>
        ))}
      </ul>
    </div>
    <figure className="window px" data-reveal>
      <figcaption>adip.jpg</figcaption>
      <img
        src={photo}
        alt="Adip in sunglasses and a dark shirt, leaning back on a folding chair"
        width={800}
        height={920}
        loading="lazy"
      />
    </figure>
  </section>
);

export default About;
