import { useEffect, useRef, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import Avatar from "./components/Avatar";
import Header from "./components/Header";
import Intro from "./components/Intro";
import Projects from "./components/Projects";
import ProjectPage from "./components/ProjectPage";
import Resume from "./components/Resume";
import Contact from "./components/Contact";
import Cursor from "./components/Cursor";
import { projects } from "./projects";
import { lockScroll, startScroll } from "./scroll";
import { blip, isPlaying } from "./sound";

const projectFromHash = () => projects.find((p) => location.hash === `#/project/${p.slug}`);

const App = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(0);
  const [ready, setReady] = useState(false);
  const [project, setProject] = useState(projectFromHash);

  useEffect(() => {
    let stage: Awaited<ReturnType<typeof import("./scene/stage").createStage>> | undefined;
    let gone = false;
    const stop = startScroll((view, now) => stage?.render(view, now, isPlaying()));

    import("./scene/stage")
      .then((m) => m.createStage(canvas.current!, setLoaded))
      .then((s) => {
        if (gone) return s.dispose();
        stage = s;
      })
      // no WebGL: the page keeps its text on flat colors
      .catch(() => document.documentElement.classList.add("no-webgl"))
      .finally(() => !gone && setReady(true));

    return () => {
      gone = true;
      stop();
      stage?.dispose();
    };
  }, []);

  useEffect(() => {
    const onHash = () => setProject(projectFromHash());
    const onOver = (e: PointerEvent) => {
      const control = (e.target as Element).closest?.("a, button");
      if (control && !control.contains(e.relatedTarget as Node | null)) blip("hover");
    };
    const onClick = (e: MouseEvent) => (e.target as Element).closest("a, button") && blip("click");
    window.addEventListener("hashchange", onHash);
    document.addEventListener("pointerover", onOver);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("click", onClick);
    };
  }, []);

  useEffect(() => lockScroll(!!project || !ready), [project, ready]);

  return (
    <>
      <canvas ref={canvas} className="stage" aria-hidden="true" />
      <div inert={!!project} className={ready ? "page is-ready" : "page"}>
        <a className="skip-link" href="#projects">
          Skip to projects
        </a>
        <Header />
        <main>
          <Intro />
          <Projects />
          <Resume />
          <Contact />
        </main>
      </div>
      {project && <ProjectPage key={project.slug} project={project} />}
      <Cursor />
      <div className="preloader" data-hidden={ready} role="status">
        <span className="sr-only">{ready ? "" : "Loading"}</span>
        <Avatar className="preloader-face" />
        <Avatar className="preloader-face" style={{ clipPath: `inset(${(1 - loaded) * 100}% 0 0)`, opacity: 1 }} />
      </div>
      <Analytics />
      <SpeedInsights />
    </>
  );
};

export default App;
