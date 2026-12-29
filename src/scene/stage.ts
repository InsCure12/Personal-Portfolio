import * as THREE from "three";
import { clamp, reducedMotion, type View } from "../scroll";
import { blend, createAdip, POSES } from "./adip";
import { createContact } from "./contact";
import { createHolo } from "./holo";
import { lights, roundedRect } from "./kit";
import { createRoom } from "./room";

const PAPER = "#f5efe6";
const SAND = "#e9dece";

const { lerp } = THREE.MathUtils;
const ease = (t: number) => t * t * (3 - 2 * t);
const span = (t: number, from: number, to: number) => ease(clamp((t - from) / (to - from)));

/** Builds the 3D world. Returns a render function, driven by the scroll position. */
export async function createStage(canvas: HTMLCanvasElement, onProgress: (loaded: number) => void) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true });
  renderer.autoClear = false;
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;

  const manager = new THREE.LoadingManager();
  const ready = new Promise<void>((resolve) => {
    manager.onLoad = resolve;
    manager.onError = () => resolve(); // a missing picture on the wall should not block the page
    manager.onProgress = (_, done, total) => onProgress(done / total);
  });

  const room = createRoom(manager);
  const holo = createHolo();
  const contact = createContact();
  const adip = createAdip();
  const actor = new THREE.Scene();
  actor.add(adip.root);
  const sun = lights(actor, [-3.2, 7.5, 5.5], 2.6);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.5, 60);
  const flat = new THREE.OrthographicCamera(0, 1, 0, -1, -1, 1);
  const card = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.MeshBasicMaterial({ color: PAPER, depthTest: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp }),
  );
  const cardScene = new THREE.Scene();
  cardScene.add(card);

  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", onMove);

  let [w, h, last, shown, awake] = [0, 0, 0, 0, 0];
  let sharpness = Math.min(window.devicePixelRatio, window.matchMedia("(pointer: coarse)").matches ? 1.5 : 2);
  let [frames, spent] = [0, 0];

  /** Trades sharpness for speed when the device cannot keep up. `ms` is the time since the last frame. */
  const keepUp = (ms: number) => {
    if (ms > 250) return; // a pause, not a slow frame
    spent += ms;
    if (++frames < 40) return;
    if (spent / frames > 22 && sharpness > 1) {
      sharpness = Math.max(1, sharpness * 0.8);
      renderer.setPixelRatio(sharpness);
    }
    frames = spent = 0;
  };

  const resize = (vw: number, vh: number) => {
    if (vw === w && vh === h) return;
    [w, h] = [vw, vh];
    renderer.setPixelRatio(sharpness);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    Object.assign(flat, { right: w, bottom: -h });
    flat.updateProjectionMatrix();
    card.geometry.dispose();
    // taller and wider than the window, so only the bottom left corner shows while it tips away
    card.geometry = new THREE.ShapeGeometry(roundedRect(w * 1.5, h * 1.5, w < 840 ? 24 : 48), 16).translate(w * 0.75, h * 0.75, 0);
  };

  /** Points the camera at Adip. `size` is how many world units fit in the window height. */
  const aim = (yaw: number, pitch: number, size: number, targetY: number) => {
    const dist = size / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, targetY + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist);
    camera.lookAt(0, targetY, 0);
  };
  /** Slides the picture across the window in pixels, without changing perspective. */
  const slide = (x: number, y: number) => camera.setViewOffset(w, h, -x, -y, w, h);

  const drawIntro = (view: View, t: number, music: boolean) => {
    const p = view.leaveDesk;
    const e = ease(p);
    const wide = w > h;
    const aspect = w / h;
    const deskSize = wide ? Math.max(6.1, 10.4 / aspect) : Math.max(8.6, 4.7 / aspect);
    const standSize = wide ? 5.1 : Math.max((3.9 * h) / Math.max(h - 330, 200), 3 / aspect);
    const desk = wide ? [0.13 * w, 0.15 * h] : [-0.04 * w, 0.24 * h];
    const stand = wide ? [0, Math.max(0, 500 - h) * 0.25 - 0.045 * h] : [0, -130];

    // Adip: greet, turn to the desk, then stand up and face the visitor while scrolling
    const greet = reducedMotion.matches ? 0 : (1 - span(shown, 1.9, 2.9)) * (1 - span(p, 0, 0.1));
    const up = span(p, 0, 0.32);
    const settle = span(p, 0.34, 0.78);
    const pose = blend([POSES.type, (1 - up) * (1 - greet)], [POSES.wave, (1 - up) * greet], [POSES.rise, up * (1 - settle)], [POSES.stand, up * settle]);
    const yaw = lerp(lerp(Math.PI, 1.5, greet), 0, span(p, 0, 0.8));
    const busy = (1 - up) * (1 - greet);
    pose.elbowL[0] += Math.sin(t * 13) * 0.07 * busy;
    pose.elbowR[0] += Math.sin(t * 11 + 1) * 0.07 * busy;
    pose.elbowR[2] += Math.sin(t * 9) * 0.32 * greet;
    pose.head[1] += -0.95 * greet + mouse.sx * 0.45 * settle + Math.sin(t * 0.5) * 0.16 * busy;
    pose.head[0] += mouse.sy * 0.2 * settle;
    pose.spine[0] += Math.sin(t * 1.6) * 0.012;
    adip.setPose(pose);
    adip.root.rotation.y = yaw;
    adip.glasses.position.set(0, 0, 0);
    adip.glasses.rotation.x = 0;

    const scanY = lerp(-0.6, 3.35, clamp((p - 0.55) * 0.35 + view.scan * 0.9));
    adip.setScan(scanY, t);
    holo.update(t, span(p, 0.3, 1), scanY, aspect);
    if (p < 1) room.update(t, music, Math.max(yaw, 1.35));

    const size = lerp(deskSize, standSize, e);
    aim(lerp(0.5, 0, e) + mouse.sx * 0.05, lerp(0.42, 0.2, e) - mouse.sy * 0.025, size, lerp(1.35, 1.42, e));
    const at = [lerp(desk[0], stand[0], e), lerp(desk[1], stand[1], e) + Math.sin(p * Math.PI) * 0.1 * h - view.push];
    // the sun follows the camera round, so his face stays lit
    sun.position.set(-3.2 * lerp(1, 0.75, e), 7.5, 5.5);

    // at the desk the card covers it all
    if (p > 0) {
      slide(at[0], at[1] + (1 - span(p, 0.15, 0.75)) * 0.45 * h);
      renderer.render(holo.scene, camera);
    }

    if (p < 1) {
      renderer.clear(false, true, true);
      const tuck = 60 * (1 - span(p, 0, 0.15)); // hides the round corner until the card starts to move
      card.position.set(p * w * 0.14 - tuck, -h + view.y - tuck * (1 - clamp(p * 40)), 0);
      card.rotation.z = -p * 0.055;
      renderer.render(cardScene, flat);
      slide(desk[0] + p * w * 0.06, desk[1] - view.y + p * 0.12 * h);
      renderer.render(room.scene, camera);
    }
    // once he is out of the chair he stands in front of everything
    if (p > 0.16) renderer.clearDepth();
    slide(at[0], at[1]);
    renderer.render(actor, camera);
  };

  const drawContact = (view: View, t: number, dt: number) => {
    const wide = w > h;
    const inView = 1 - view.contactTop / h;
    awake = THREE.MathUtils.damp(awake, inView > 0.86 ? 1 : 0, 5, dt);
    const k = ease(awake);
    const pose = blend([POSES.sleep, 1 - k], [POSES.crossed, k]);
    pose.spine[0] += Math.sin(t * (1.1 + k * 0.5)) * 0.02 * (1 - k * 0.4);
    pose.head[1] += mouse.sx * 0.5 * k;
    pose.head[0] += mouse.sy * 0.2 * k;
    adip.setPose(pose);
    adip.setScan(-1, t);
    adip.root.rotation.y = lerp(0, -0.08, k);
    // the sunglasses slip while he naps
    const slip = 0.3 * (1 - k); // hinged at the ears
    adip.glasses.rotation.x = slip;
    adip.glasses.position.set(0, 0.45 * (1 - Math.cos(slip)), 0.07 * (1 - k) - 0.45 * Math.sin(slip));
    contact.update(t, 1 - k);

    renderer.setClearColor(SAND);
    renderer.clear();
    aim(mouse.sx * 0.04, 0.17 - mouse.sy * 0.02, wide ? Math.max(4.7, 6.6 / (w / h)) : Math.max(5.6, 2.9 / (w / h)), 1.45);
    slide(0, view.contactTop + (wide ? 0.1 * h : Math.max(0.2 * h, 290 - 0.205 * h)));
    renderer.render(contact.scene, camera);
    renderer.render(actor, camera);
  };

  await Promise.all([ready, document.fonts.ready]);
  await Promise.all([actor, room.scene, holo.scene, contact.scene].map((s) => renderer.compileAsync(s, camera)));
  // draw everything once behind the loading screen, so nothing is uploaded in the middle of a scroll
  const first: View = { y: 0, vw: canvas.clientWidth, vh: canvas.clientHeight, leaveDesk: 0.5, scan: 0.5, push: 0, contactTop: 0 };
  resize(first.vw, first.vh);
  drawContact(first, 0, 0);
  drawIntro(first, 0, false);

  return {
    render(view: View, now: number, music: boolean) {
      const intro = view.push < view.vh;
      const visible = intro || view.contactTop < view.vh;
      canvas.style.visibility = visible ? "visible" : "hidden";
      if (!visible || document.hidden || document.documentElement.classList.contains("locked")) return;
      resize(view.vw, view.vh);
      keepUp(now - last);
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const t = reducedMotion.matches ? 0 : now / 1000;
      shown += dt; // counts drawn time, so a slow first frame does not skip the greeting
      mouse.sx = THREE.MathUtils.damp(mouse.sx, reducedMotion.matches ? 0 : mouse.x, 5, dt);
      mouse.sy = THREE.MathUtils.damp(mouse.sy, reducedMotion.matches ? 0 : mouse.y, 5, dt);
      if (intro) drawIntro(view, t, music);
      else drawContact(view, t, dt);
    },
    dispose() {
      window.removeEventListener("pointermove", onMove);
      renderer.dispose();
    },
  };
}
