import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type V3 = [number, number, number];

export const clay = (color: string, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });

export function put(parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, at: V3 = [0, 0, 0], rot: V3 = [0, 0, 0]) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...at);
  m.rotation.set(...rot);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

export const box = (w: number, h: number, d: number, r = 0.05) => new RoundedBoxGeometry(w, h, d, 4, r);

export const cyl = (top: number, bottom: number, h: number, seg = 40) => new THREE.CylinderGeometry(top, bottom, h, seg);

export function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const [x, y] = [-w / 2, -h / 2];
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y).absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r).absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h).absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

export function drawn(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Soft dark spot under things that stand on the ground. */
export function contactShadow(size: number, opacity: number, color = "90,60,30") {
  const map = drawn(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, `rgba(${color},${opacity})`);
    g.addColorStop(0.45, `rgba(${color},${opacity * 0.55})`);
    g.addColorStop(1, `rgba(${color},0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  m.position.y = 0.012;
  return m;
}

/** `still`: draw the shadow once and keep it, until `shadow.needsUpdate` is set again. */
export function lights(scene: THREE.Scene, sun: V3, reach: number, still = false) {
  scene.add(new THREE.HemisphereLight("#ffffff", "#ecd8bf", 2.15));
  const key = new THREE.DirectionalLight("#fff4e2", 1.85);
  key.position.set(...sun);
  key.castShadow = true;
  key.shadow.autoUpdate = !still;
  key.shadow.needsUpdate = still;
  key.shadow.mapSize.setScalar(still ? 1024 : 512);
  key.shadow.radius = still ? 7 : 3.5;
  key.shadow.blurSamples = still ? 16 : 8;
  key.shadow.normalBias = 0.03;
  key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.5, far: 24 });
  scene.add(key, key.target);
  return key;
}
