import Lenis from "lenis";
import "lenis/dist/lenis.css";

export const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

export const clamp = (n: number) => Math.max(0, Math.min(1, n));

/** Where the page is right now. The 3D stage and the CSS both read from this. */
export interface View {
  y: number;
  vw: number;
  vh: number;
  /** 0 at the top of the page, 1 when the desk has scrolled off and Adip stands on the pedestal. */
  leaveDesk: number;
  /** Hologram scan, 0 to 1. */
  scan: number;
  /** Pixels the pinned about scene has been pushed up by the projects section. */
  push: number;
  /** Distance from the top of the window to the contact section, in pixels. */
  contactTop: number;
}

const SECTIONS = ["about", "projects", "resume", "contact"];

let lenis: Lenis | undefined;

export function lockScroll(locked: boolean) {
  document.documentElement.classList.toggle("locked", locked);
  if (locked) lenis?.stop();
  else lenis?.start();
}

/** Runs smooth scrolling and calls `onFrame` on every animation frame. Returns a cleanup function. */
export function startScroll(onFrame: (view: View, now: number) => void) {
  const root = document.documentElement;
  const intro = document.getElementById("intro")!;
  const contact = document.getElementById("contact")!;
  const stage = document.querySelector(".stage")!;
  const counter = document.getElementById("scan-count")!;
  const marks = SECTIONS.map((id) => document.getElementById(id)!);

  if (!reducedMotion.matches) lenis = new Lenis({ lerp: 0.12 });

  const onClick = (e: MouseEvent) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]:not([href^="#/"])');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const target = document.querySelector<HTMLElement>(link.hash);
    if (!target) return;
    e.preventDefault();
    const fromProject = location.hash.startsWith("#/");
    history.pushState(null, "", link.hash);
    window.dispatchEvent(new Event("hashchange"));
    lockScroll(false);
    if (lenis) lenis.scrollTo(target, { immediate: fromProject, force: true, duration: 1.4 });
    else target.scrollIntoView();
    target.focus({ preventScroll: true });
  };
  document.addEventListener("click", onClick);

  // writing an unchanged value still makes the browser restyle the page
  const written: Record<string, string> = {};
  const write = (key: string, value: string, apply: (value: string) => void) => {
    if (written[key] !== value) apply((written[key] = value));
  };

  let frame = 0;
  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    lenis?.raf(now);

    // all reads come before the writes. Not innerHeight: that changes while a phone hides its address bar
    const vh = stage.clientHeight;
    const vw = root.clientWidth;
    const y = window.scrollY;
    const introEnd = intro.offsetHeight - vh;
    const contactTop = contact.getBoundingClientRect().top;
    const leaveDesk = clamp(y / (vh * 1.05));
    const scan = clamp((y - vh * 0.75) / (introEnd - vh * 0.95));

    const past = marks.filter((el) => el.getBoundingClientRect().top <= vh * 0.45).length;
    write("section", SECTIONS[past - 1] ?? "home", (v) => (root.dataset.section = v));
    write("theme", y > vh * 0.96 && y < introEnd + vh - 48 ? "holo" : "paper", (v) => (root.dataset.theme = v));
    write("panels", String([0.1, 0.38, 0.68].filter((at) => scan > at).length), (v) => (root.dataset.panels = v));
    write("leave", leaveDesk.toFixed(4), (v) => intro.style.setProperty("--leave", v));
    write("scan", scan.toFixed(4), (v) => intro.style.setProperty("--scan", v));
    write("count", String(Math.round(scan * 100)).padStart(3, "0"), (v) => (counter.textContent = v));

    onFrame({ y, vw, vh, leaveDesk, scan, push: Math.max(0, y - introEnd), contactTop }, now);
  };
  frame = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("click", onClick);
    lenis?.destroy();
    lenis = undefined;
  };
}
