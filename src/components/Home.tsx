import { useEffect, useRef, useState } from "react";
import { ArrowDown, Download } from "lucide-react";
import Avatar, { type Pose } from "./Avatar";
import scene from "../assets/art/bali-day.webp";
import "./Home.css";

const SPEED = 140; // px per second

/** Adip strolls across the field toward the mouse. Stands still on touch and reduced motion. */
function Walker({ hero }: { hero: React.RefObject<HTMLElement | null> }) {
  const el = useRef<HTMLDivElement>(null);
  const [pose, setPose] = useState<Pose>("stand");

  useEffect(() => {
    const area = hero.current;
    const walker = el.current;
    if (!area || !walker) return;
    if (!window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches)
      return;

    let x = 0; // offset from the resting spot
    let target = 0;
    let frame = 0;
    let last = 0;

    const tick = (now: number) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      const left = target - x;
      const step = Math.min(Math.abs(left), SPEED * dt);
      x += Math.sign(left) * step;
      walker.style.transform = `translateX(${Math.round(x)}px)`;
      if (Math.abs(target - x) < 1) {
        frame = 0;
        setPose("stand");
        return;
      }
      setPose(Math.floor(now / 160) % 2 ? "left" : "right");
      frame = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const limit = area.clientWidth / 2 - 120;
      const wanted = e.clientX - area.clientWidth / 2;
      target = Math.max(-limit, Math.min(limit, wanted));
      if (!frame && Math.abs(target - x) > 48) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    area.addEventListener("pointermove", onMove);
    return () => {
      area.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [hero]);

  return (
    <div className="walker" ref={el}>
      <p className="bubble px">om swastiastu!</p>
      <Avatar pose={pose} className="walker-body" />
    </div>
  );
}

const Home = () => {
  const hero = useRef<HTMLElement>(null);
  return (
    <section id="home" className="hero" ref={hero}>
      <img
        className="scene"
        src={scene}
        alt=""
        width={1920}
        height={1080}
        fetchPriority="high"
      />
      <div className="hero-copy">
        <h1>hi, i'm adip.</h1>
        <p>Frontend developer from Bali. I build websites and web apps with React, TypeScript and Next.js.</p>
        <div className="actions">
          <a className="btn btn-ink" href="#portfolio">
            see my work
            <ArrowDown size={18} aria-hidden="true" />
          </a>
          <a className="btn" href="/CV-Adip.pdf" target="_blank" rel="noopener noreferrer">
            download cv
            <Download size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
      <Walker hero={hero} />
      <div className="dither dither-bottom" aria-hidden="true" />
    </section>
  );
};

export default Home;
