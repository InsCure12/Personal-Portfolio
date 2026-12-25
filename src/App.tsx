import { lazy, Suspense, useState, useEffect } from "react";
import { motion, MotionConfig } from "framer-motion";
import Header from "./components/Header.tsx";
import Footer from "./components/Footer.tsx";
import Home from "./components/Home.tsx";
import LineWaves from "./components/LineWaves.jsx";
import "./App.css";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";

const About = lazy(() => import("./components/About.tsx"));
const Skills = lazy(() => import("./components/Skills.tsx"));
const Resume = lazy(() => import("./components/Resume.tsx"));
const Portfolio = lazy(() => import("./components/Portfolio.tsx"));
const Contact = lazy(() => import("./components/Contact.tsx"));

function App() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false,
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );

  const [motionPaused, setMotionPaused] = useState(false);
  const still = motionPaused || prefersReducedMotion;

  useEffect(() => {
    document.documentElement.dataset.motion = still ? "paused" : "running";
  }, [still]);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(motionQuery.matches);
    const handleMotionChange = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      window.removeEventListener("resize", checkMobile);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
    <section
      style={{ position: "relative", height: "100vh", overflow: "hidden", maxWidth: "100vw" }}
    >
      <motion.div
        style={{ height: "100%", overflowY: "auto", overflowX: "hidden", padding: "0 1rem", touchAction: "pan-y" }}
        className="main-scroll-container"
      >
        {!prefersReducedMotion && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 0,
              pointerEvents: isMobile ? "none" : "auto",
            }}
          >
            <LineWaves
              speed={0.3}
              innerLineCount={32}
              outerLineCount={36}
              warpIntensity={1}
              rotation={-45}
              edgeFadeWidth={0}
              colorCycleSpeed={1}
              brightness={0.08}
              color1="#00d4ff"
              color2="#00ffaa"
              color3="#a855f7"
              enableMouseInteraction={!isMobile}
              mouseInfluence={2}
              paused={motionPaused}
            />
          </div>
        )}

        <Header
          motionPaused={motionPaused}
          onToggleMotion={
            prefersReducedMotion ? undefined : () => setMotionPaused((p) => !p)
          }
        />

        <main className="relative" id="main-content" aria-label="Putu Adip, Frontend Developer Portfolio">
          <section id="home" aria-label="Introduction: Putu Adip, Frontend Developer from Bali">
            <Home still={still} />
          </section>

          <Suspense fallback={<div className="min-h-screen" />}>
            <section id="about" aria-label="About Putu Adip">
              <About />
            </section>

            <section id="skills" aria-label="Technical skills and technologies">
              <Skills />
            </section>

            <section id="portfolio" aria-label="Featured projects and work">
              <Portfolio />
            </section>

            <section id="resume" aria-label="Work experience and education">
              <Resume />
            </section>

            <section id="contact" aria-label="Contact Putu Adip">
              <Contact />
            </section>
          </Suspense>
          <Footer />
        </main>
      </motion.div>
      <Analytics />
      <SpeedInsights />
    </section>
    </MotionConfig>
  );
}

export default App;
