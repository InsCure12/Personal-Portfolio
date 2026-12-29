import * as THREE from "three";
import { box, clay, contactShadow, drawn, lights, put } from "./kit";

/** Parcels and letters waiting next to Adip, plus the z's while he naps. */
export function createContact() {
  const scene = new THREE.Scene();
  lights(scene, [-3, 7, 6], 6, true);
  put(scene, new THREE.PlaneGeometry(30, 20), new THREE.ShadowMaterial({ color: "#7a5230", opacity: 0.22 }), [0, 0, 0], [-Math.PI / 2, 0, 0]).castShadow = false;
  scene.add(contactShadow(2.1, 0.4));

  const card = clay("#d3b48c", 0.95);
  const tape = clay("#e6d2b2", 0.7);
  const label = new THREE.MeshStandardMaterial({
    roughness: 0.9,
    map: drawn(128, 96, (c) => {
      c.fillStyle = "#fbf7ee";
      c.fillRect(0, 0, 128, 96);
      c.fillStyle = "#4b453c";
      [40, 70, 56].forEach((w, i) => c.fillRect(10, 14 + i * 15, w, 6));
      for (let i = 0; i < 16; i++) c.fillRect(12 + i * 6.5, 64, 1 + ((i * 7) % 4), 22);
    }),
  });
  const parcel = (w: number, h: number, d: number, x: number, y: number, z: number, yaw: number) => {
    const g = new THREE.Group();
    g.position.set(x, y + h / 2, z);
    g.rotation.y = yaw;
    scene.add(g);
    put(g, box(w, h, d, 0.025), card);
    put(g, box(0.16, h * 0.32, d + 0.012, 0.004), tape, [0, h * 0.345, 0]);
    put(g, box(0.16, 0.012, d + 0.01, 0.004), tape, [0, h / 2, 0]);
    put(g, new THREE.PlaneGeometry(0.3, 0.22), label, [w / 2 - 0.24, h * 0.12, d / 2 + 0.004]);
  };
  parcel(1.75, 0.95, 1.0, 2.95, 0, -1.2, -0.1);
  parcel(1.05, 0.72, 0.8, 2.85, 0.95, -1.2, 0.12);
  parcel(0.95, 0.68, 0.75, 1.5, 0, -0.85, 0.3);
  parcel(1.5, 0.85, 0.95, 3.5, 0, 0.75, -0.42);

  const envelope = new THREE.MeshStandardMaterial({
    roughness: 0.95,
    side: THREE.DoubleSide,
    map: drawn(192, 128, (c) => {
      c.fillStyle = "#fffaf0";
      c.fillRect(0, 0, 192, 128);
      c.strokeStyle = "#cdbfa8";
      c.lineWidth = 3;
      c.strokeRect(1, 1, 190, 126);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(96, 72);
      c.lineTo(192, 0);
      c.stroke();
    }),
  });
  const blue = envelope.clone();
  blue.color.set("#b9cfe6");
  ([[1.0, 0.35, 0.5, blue], [-1.35, 0.55, -0.4, envelope], [1.5, 0.75, -0.7, envelope], [-0.95, -0.25, 0.6, blue], [2.35, 0.35, 0.2, envelope]] as const).forEach(([x, z, yaw, mat], i) =>
    put(scene, new THREE.PlaneGeometry(0.6, 0.4), mat, [x, 0.02 + i * 0.003, z], [-Math.PI / 2, 0, yaw]),
  );

  const z = drawn(64, 64, (c) => {
    c.fillStyle = "#2d2a24";
    c.font = "900 60px Urbanist, sans-serif";
    c.textAlign = "center";
    c.fillText("Z", 32, 53);
  });
  const zs = [0, 1, 2].map(() => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: z, transparent: true, depthTest: false }));
    scene.add(s);
    return s;
  });

  return {
    scene,
    update(time: number, asleep: number) {
      zs.forEach((s, i) => {
        const t = (time * 0.3 + i / 3) % 1;
        s.position.set(0.72 + t * 0.55, 2.75 + t * 0.75, 0.3);
        s.scale.setScalar(0.16 + t * 0.2);
        s.material.rotation = -0.3 + t * 0.35;
        s.material.opacity = asleep * Math.sin(t * Math.PI);
      });
    },
  };
}
