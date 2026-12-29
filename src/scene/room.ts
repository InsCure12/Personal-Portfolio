import * as THREE from "three";
import { box, clay, contactShadow, cyl, drawn, lights, put, roundedRect } from "./kit";
import baliUrl from "../assets/art/bali-day.webp";
import photoUrl from "../assets/shots/adip.webp";

const DESK_Y = 1.42;
const WALL_Z = -2.05;

const CODE = ["#c4d644", "#e79a3c", "#a86bd6", "#6fb6e8", "#e9e4da", "#d98b8b"];

function screen(code: boolean) {
  return drawn(512, 320, (c) => {
    c.fillStyle = "#33363c";
    c.fillRect(0, 0, 512, 320);
    c.fillStyle = "#26282d";
    c.fillRect(0, 0, code ? 70 : 60, 320);
    if (!code) {
      ["#6f9fd8", "#45484f", "#45484f", "#45484f"].forEach((f, i) => {
        c.fillStyle = f;
        c.beginPath();
        c.roundRect(14, 20 + i * 46, 32, 32, 8);
        c.fill();
      });
      c.fillStyle = "#2b2d33";
      c.fillRect(60, 0, 130, 320);
    }
    // indentation and widths follow a fixed pattern, so the "code" looks the same on every visit
    for (let i = 0; i < 17; i++) {
      const indent = [0, 1, 2, 2, 3, 3, 2, 1, 0][i % 9] * 18;
      let x = (code ? 92 : 210) + indent;
      for (let k = 0; k < 1 + ((i * 7) % 3); k++) {
        const w = 34 + ((i * 37 + k * 53) % 78);
        c.fillStyle = CODE[(i * 5 + k * 2) % CODE.length];
        c.globalAlpha = code ? 1 : 0.65;
        c.fillRect(x, 16 + i * 17.5, w, 6);
        x += w + 10;
      }
      if (!code && i < 9) {
        c.fillStyle = "#b9bcc4";
        c.fillRect(74 + (i % 3) * 8, 18 + i * 18, 60 + ((i * 29) % 34), 5);
      }
      c.globalAlpha = 1;
    }
  });
}

export function createRoom(manager: THREE.LoadingManager) {
  const scene = new THREE.Scene();
  const load = (url: string) => {
    const t = new THREE.TextureLoader(manager).load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const { shadow } = lights(scene, [-3.2, 7.5, 5.5], 5, true);

  const white = clay("#fbf9f5", 0.6);
  const wood = clay("#c9964f");
  const palewood = clay("#e3cc9c");
  const metal = clay("#a39ba1", 0.4);
  const dark = clay("#4b4354", 0.6);

  // the wall and floor stay invisible and only catch shadows, so the card color shows through
  const catcher = new THREE.ShadowMaterial({ color: "#8a4f1c", opacity: 0.2 });
  put(scene, new THREE.PlaneGeometry(30, 20), catcher, [0, 10, WALL_Z]).castShadow = false;
  put(scene, new THREE.PlaneGeometry(30, 20), catcher, [0, 0, WALL_Z + 10], [-Math.PI / 2, 0, 0]).castShadow = false;

  // rug
  [["#e39a2d", 5.9, 3.7], ["#efe08a", 5.3, 3.1], ["#e39a2d", 4.5, 2.3], ["#efe08a", 3.6, 1.45]].forEach(([color, w, d], i) => {
    const geo = new THREE.ExtrudeGeometry(roundedRect(w as number, d as number, 0.28 - i * 0.04), { depth: i ? 0.004 : 0.05, bevelEnabled: false, curveSegments: 10 });
    put(scene, geo, clay(color as string, 1), [-0.35, i ? 0.05 + i * 0.004 : 0, 0.75], [-Math.PI / 2, 0, 0]).castShadow = false;
  });

  // desk
  const top = new THREE.ExtrudeGeometry(roundedRect(4.5, 1.35, 0.36), { depth: 0.11, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 4, curveSegments: 14 });
  put(scene, top, white, [0.1, DESK_Y - 0.15, -1.2], [-Math.PI / 2, 0, 0]);
  for (const x of [-1.8, 2.0]) for (const z of [-1.65, -0.8]) put(scene, cyl(0.12, 0.09, DESK_Y - 0.15), wood, [x, (DESK_Y - 0.15) / 2, z]);

  // monitors
  [[-0.72, 0.16, false], [1.0, -0.1, true]].forEach(([x, yaw, code]) => {
    const m = new THREE.Group();
    m.position.set(x as number, DESK_Y, -1.5);
    m.rotation.y = yaw as number;
    scene.add(m);
    put(m, box(1.62, 1.06, 0.1, 0.05), dark, [0, 0.9, 0]);
    const glass = put(m, new THREE.ShapeGeometry(roundedRect(1.5, 0.94, 0.06)), new THREE.MeshBasicMaterial({ map: screen(code as boolean) }), [0, 0.9, 0.054]);
    const uv = glass.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.5 + 0.5, uv.getY(i) / 0.94 + 0.5);
    put(m, box(0.2, 0.42, 0.08, 0.03), dark, [0, 0.24, -0.03]);
    put(m, box(0.6, 0.05, 0.34, 0.02), dark, [0, 0.035, 0]);
  });

  // keyboard and mouse
  put(scene, box(0.95, 0.05, 0.32, 0.02), clay("#cfd3dd"), [0.05, DESK_Y + 0.03, -0.86]);
  put(scene, box(0.88, 0.03, 0.26, 0.012), white, [0.05, DESK_Y + 0.06, -0.86]);
  put(scene, new THREE.SphereGeometry(0.085, 20, 14).scale(0.8, 0.5, 1.2), clay("#cfd3dd"), [0.78, DESK_Y + 0.02, -0.82]);

  // pencil cup
  const cup = new THREE.Group();
  cup.position.set(-1.72, DESK_Y, -1.35);
  scene.add(cup);
  put(cup, cyl(0.14, 0.13, 0.3), clay("#b99a80"), [0, 0.15, 0]);
  [["#69b6cf", -0.05, 0.12], ["#d65463", 0.06, -0.16], ["#e39a2d", 0, -0.02]].forEach(([c, x, tilt], i) => {
    const pencil = new THREE.Group();
    pencil.position.set(x as number, 0.24, i * 0.04 - 0.04);
    pencil.rotation.z = tilt as number;
    cup.add(pencil);
    put(pencil, cyl(0.032, 0.032, 0.34, 10), clay(c as string), [0, 0.12, 0]);
    put(pencil, cyl(0, 0.032, 0.09, 10), palewood, [0, 0.335, 0]);
  });

  // Adip's other tool: a camera
  const cam = new THREE.Group();
  cam.position.set(-1.5, DESK_Y, -0.86);
  cam.rotation.y = 0.55;
  scene.add(cam);
  put(cam, box(0.42, 0.27, 0.17, 0.04), clay("#2f2e33", 0.6), [0, 0.135, 0]);
  put(cam, box(0.17, 0.09, 0.14, 0.03), clay("#b9b4ae", 0.5), [0, 0.29, 0]);
  put(cam, cyl(0.1, 0.11, 0.16), clay("#1f1e22", 0.5), [0, 0.14, 0.14], [Math.PI / 2, 0, 0]);
  put(cam, cyl(0.075, 0.075, 0.02), clay("#5d86b8", 0.15), [0, 0.14, 0.225], [Math.PI / 2, 0, 0]);
  put(cam, cyl(0.028, 0.028, 0.03, 16), clay("#e0533d"), [0.14, 0.28, 0]);

  // speaker: plays when sound is on
  const speaker = new THREE.Group();
  speaker.position.set(2.05, DESK_Y, -1.0);
  speaker.rotation.y = 0.35;
  scene.add(speaker);
  put(speaker, box(0.36, 0.46, 0.3, 0.05), clay("#e39a2d"), [0, 0.23, 0]);
  put(speaker, box(0.28, 0.38, 0.02, 0.01), clay("#cfc9d4"), [0, 0.23, 0.155]);
  const cone = put(speaker, new THREE.SphereGeometry(0.105, 24, 16).scale(1, 1, 0.45), clay("#3a3745", 0.5), [0, 0.25, 0.165]);

  const notes = [0, 1, 2].map((i) => {
    const map = drawn(64, 64, (c) => {
      c.fillStyle = ["#e58a86", "#7fbfe6", "#eaa14b"][i];
      c.beginPath();
      c.ellipse(22, 50, 11, 8, -0.4, 0, 7);
      c.fill();
      c.fillRect(29, 10, 5, 40);
      c.fillRect(29, 8, 20, 9);
    });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
    s.scale.setScalar(0.24);
    scene.add(s);
    return s;
  });

  // shelf with books and a cactus
  const shelf = new THREE.Group();
  shelf.position.set(-1.25, 3.35, WALL_Z + 0.28);
  scene.add(shelf);
  put(shelf, box(1.25, 0.11, 0.5, 0.04), palewood);
  [["#a9acbd", -0.47, 0.13], ["#e39a2d", -0.31, 0.15], ["#4f7012", -0.14, 0.13]].forEach(([c, x, w], i) =>
    put(shelf, box(w as number, 0.56 - i * 0.05, 0.36, 0.025), clay(c as string), [x as number, 0.335 - i * 0.025, 0]),
  );
  const leaf = clay("#8fc21a", 0.55);
  put(shelf, new THREE.SphereGeometry(0.17, 24, 18).scale(1, 0.9, 1), white, [0.32, 0.19, 0.02]);
  put(shelf, new THREE.CapsuleGeometry(0.075, 0.14, 6, 16), leaf, [0.32, 0.43, 0.02]);
  put(shelf, new THREE.SphereGeometry(0.055, 16, 12), leaf, [0.41, 0.46, 0.02]);
  put(shelf, new THREE.SphereGeometry(0.05, 16, 12), leaf, [0.24, 0.42, 0.02]);

  // corkboard with a photo and notes
  const board = new THREE.Group();
  board.position.set(0.95, 3.72, WALL_Z + 0.06);
  scene.add(board);
  const frame = roundedRect(2.35, 1.45, 0.14);
  frame.holes.push(roundedRect(2.15, 1.25, 0.08));
  const rim = { depth: 0.12, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 10 };
  put(board, new THREE.ExtrudeGeometry(frame, rim), palewood);
  put(board, box(2.2, 1.3, 0.05, 0.02), clay("#a98a74", 1), [0, 0, 0.02]);
  const pin = clay("#d65463", 0.4);
  const note = (w: number, h: number, x: number, y: number, rot: number, mat: THREE.Material) => {
    const g = new THREE.Group();
    g.position.set(x, y, 0.07);
    g.rotation.z = rot;
    board.add(g);
    put(g, new THREE.PlaneGeometry(w, h), mat);
    put(g, cyl(0.075, 0.06, 0.1, 20), pin, [0, h / 2 - 0.08, 0.08], [Math.PI / 2, 0, 0]);
  };
  const paper = (color: string) =>
    new THREE.MeshStandardMaterial({
      roughness: 0.9,
      map: drawn(128, 160, (c) => {
        c.fillStyle = color;
        c.fillRect(0, 0, 128, 160);
        c.fillStyle = "rgba(60,60,80,.28)";
        for (let i = 0; i < 5; i++) c.fillRect(18, 62 + i * 17, 90 - ((i * 31) % 40), 5);
      }),
    });
  const photoMat = new THREE.MeshStandardMaterial({ map: load(photoUrl), roughness: 0.8 });
  note(0.68, 0.84, -0.62, 0.02, 0.06, clay("#fdfbf6"));
  board.children[board.children.length - 1].add(new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.667).translate(0, 0.03, 0.006), photoMat));
  note(0.5, 0.62, 0.08, 0.14, -0.07, paper("#a9c4e4"));
  note(0.52, 0.66, 0.72, -0.12, 0.09, paper("#fdfbf6"));

  // framed view of the rice terraces
  const picture = new THREE.Group();
  picture.position.set(3.05, 3.05, WALL_Z + 0.05);
  scene.add(picture);
  const pf = roundedRect(1.5, 1.1, 0.13);
  pf.holes.push(roundedRect(1.26, 0.86, 0.06));
  put(picture, new THREE.ExtrudeGeometry(pf, rim), clay("#86a9d8"));
  const bali = load(baliUrl);
  bali.repeat.set(0.82, 1);
  bali.offset.set(0.02, 0);
  put(picture, new THREE.PlaneGeometry(1.3, 0.9), new THREE.MeshStandardMaterial({ map: bali, roughness: 0.9 }), [0, 0, 0.03]);

  // potted plant
  const plant = new THREE.Group();
  plant.position.set(2.95, 0, -0.35);
  scene.add(plant);
  put(plant, new THREE.LatheGeometry([[0, 0], [0.34, 0], [0.42, 0.1], [0.55, 0.62], [0.6, 0.7], [0.6, 0.84], [0.5, 0.84], [0.47, 0.72], [0, 0.72]].map(([x, y]) => new THREE.Vector2(x, y)), 48), white);
  put(plant, cyl(0.525, 0.47, 0.24, 48), clay("#a98a74"), [0, 0.4, 0]);
  put(plant, cyl(0.49, 0.49, 0.02), clay("#5b3f2c", 1), [0, 0.74, 0]);
  // a flattened ball, pinched at the stem, folded along the middle and bent outwards
  const big = new THREE.SphereGeometry(1, 28, 28);
  const v = big.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const y = v.getY(i) * 0.66 + 0.62;
    const x = v.getX(i) * 0.25 * Math.min(1, 0.3 + y * 0.9);
    v.setXYZ(i, x, y, v.getZ(i) * 0.035 - 0.32 * y * y + 0.4 * Math.abs(x));
  }
  big.computeVertexNormals();
  const leaves = [[0.1, 0.18, 1.05], [2.0, 0.42, 0.95], [3.3, 0.3, 1.1], [4.4, 0.55, 0.9], [5.4, 0.35, 1.0]].map(([yaw, lean, size]) => {
    const g = new THREE.Group();
    g.position.y = 0.72;
    g.rotation.y = yaw;
    plant.add(g);
    const l = put(g, big, leaf, [0, 0, -0.05], [-lean, 0, 0]);
    l.scale.setScalar(size);
    return l;
  });

  // tube chair, after the folding chair in Adip's portrait. It turns with him.
  const chair = new THREE.Group();
  scene.add(chair);
  put(chair, box(0.92, 0.09, 0.86, 0.04), white, [0, 0.72, 0.02]);
  put(chair, box(0.9, 0.98, 0.09, 0.045), white, [0, 1.3, -0.5], [-0.16, 0, 0]);
  const tube = (pts: [number, number, number][]) =>
    put(chair, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.08), 80, 0.035, 10), metal);
  for (const x of [-0.36, 0.36]) tube([[x, 0.68, -0.3], [x, 0.66, 0.3], [x, 0.36, 0.05], [x, 0.09, -0.32], [x, 0.045, -0.3], [x, 0.045, 0.4]]);
  tube([[-0.36, 0.045, 0.4], [0, 0.045, 0.4], [0.36, 0.045, 0.4]]);
  scene.add(contactShadow(2.4, 0.35).translateY(0.06));

  // only draw inside the hero card
  scene.traverse((o) => {
    const mat = (o as THREE.Mesh).material as THREE.Material | undefined;
    if (!mat) return;
    mat.stencilWrite = true;
    mat.stencilRef = 1;
    mat.stencilFunc = THREE.EqualStencilFunc;
  });

  return {
    scene,
    update(time: number, music: boolean, chairYaw: number) {
      if (chair.rotation.y !== chairYaw) {
        chair.rotation.y = chairYaw;
        shadow.needsUpdate = true;
      }
      leaves.forEach((l, i) => (l.rotation.z = Math.sin(time * 0.9 + i * 1.7) * 0.03));
      cone.scale.setScalar(music ? 1 + Math.abs(Math.sin(time * 4)) * 0.12 : 1);
      notes.forEach((n, i) => {
        const t = (time * 0.35 + i / 3) % 1;
        n.visible = music;
        n.position.set(2.15 + Math.sin(t * 7 + i) * 0.14 + t * 0.2, DESK_Y + 0.5 + t * 1.1, -0.8);
        n.material.opacity = Math.sin(t * Math.PI);
      });
    },
  };
}
