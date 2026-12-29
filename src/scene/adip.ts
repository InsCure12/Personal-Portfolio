import * as THREE from "three";
import { blob, caps, cut, ell, join } from "./blob";

const COLOR = {
  skin: "#d6a07a",
  hair: "#2a2322",
  shirt: "#5d483d",
  trousers: "#efe5d0",
  shoe: "#33302e",
  sole: "#fbf7ef",
  lens: "#14161b",
};

/** Joint angles in radians. Bones that a pose leaves out stay at zero. */
type Bone =
  | "spine" | "head"
  | "armL" | "armR" | "elbowL" | "elbowR"
  | "legL" | "legR" | "kneeL" | "kneeR" | "footL" | "footR";
export type Pose = Partial<Record<Bone, [number, number, number]>> & { hip?: number };

const HIP = 1.13;

export const POSES = {
  type: {
    hip: 0.95,
    spine: [0.06, 0, 0], head: [0.05, 0, 0],
    armL: [-0.75, 0, 0.12], armR: [-0.75, 0, -0.12], elbowL: [-0.85, 0, -0.25], elbowR: [-0.85, 0, 0.25],
    legL: [-1.45, 0, 0.12], legR: [-1.45, 0, -0.12], kneeL: [1.3, 0, 0], kneeR: [1.45, 0, 0],
  },
  wave: {
    hip: 0.95,
    armL: [-0.5, 0, 0.2], armR: [-0.35, 0, -2.0], elbowL: [-0.9, 0, -0.3], elbowR: [0, 0, -0.75],
    legL: [-1.45, 0, 0.12], legR: [-1.45, 0, -0.12], kneeL: [1.3, 0, 0], kneeR: [1.45, 0, 0],
  },
  rise: {
    hip: 1.02,
    spine: [0.16, 0, 0],
    armL: [0.35, 0, 0.3], armR: [-0.35, 0, -0.25], elbowL: [-0.35, 0, 0], elbowR: [-0.4, 0, 0],
    legL: [-0.75, 0, 0.05], legR: [0.05, 0, -0.05], kneeL: [0.85, 0, 0], kneeR: [0.3, 0, 0],
  },
  stand: {
    armL: [0, 0, 0.2], armR: [0, 0, -0.2], elbowL: [-0.15, 0, -0.08], elbowR: [-0.15, 0, 0.08],
    legL: [0, 0, 0.05], legR: [0, 0, -0.05],
  },
  sleep: {
    spine: [0.14, 0, 0], head: [0.42, 0, 0.12],
    armL: [-0.14, 0, 0.12], armR: [-0.14, 0, -0.12],
    legL: [0, 0, 0.05], legR: [0, 0, -0.05],
  },
  crossed: {
    armL: [-0.62, 0, 0.16], armR: [-0.42, 0, -0.16], elbowL: [-0.5, 0, -1.62], elbowR: [-0.75, 0, 1.62],
    legL: [0, 0, 0.07], legR: [0, 0, -0.07],
  },
} satisfies Record<string, Pose>;

/** Weighted blend of poses. Weights should add up to 1. */
export function blend(...parts: [Pose, number][]) {
  const out: Pose & Pick<Required<Pose>, "hip" | "spine" | "head" | "elbowL" | "elbowR"> = {
    hip: 0, spine: [0, 0, 0], head: [0, 0, 0], elbowL: [0, 0, 0], elbowR: [0, 0, 0],
  };
  for (const [pose, w] of parts) {
    if (!w) continue;
    for (const key of Object.keys(pose) as (keyof Pose)[]) {
      if (key === "hip") continue;
      const from = pose[key]!;
      const to = (out[key] ??= [0, 0, 0]);
      for (let i = 0; i < 3; i++) to[i] += from[i] * w;
    }
    out.hip += (pose.hip ?? HIP) * w;
  }
  return out;
}

export function createAdip() {
  const root = new THREE.Group();
  const bones = {} as Record<Bone, THREE.Group>;
  const clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 100);
  const scan = { value: -1 };

  const solid = (color: string, roughness = 0.75) =>
    new THREE.MeshStandardMaterial({ color, roughness, clippingPlanes: [clip], clipShadows: true });
  const mats = {
    skin: solid(COLOR.skin),
    hair: solid(COLOR.hair, 0.6),
    shirt: solid(COLOR.shirt, 0.85),
    trousers: solid(COLOR.trousers, 0.9),
    shoe: solid(COLOR.shoe),
    sole: solid(COLOR.sole),
    lens: solid(COLOR.lens, 0.12),
    line: solid("#5a3524"),
  };
  const holo = new THREE.ShaderMaterial({
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthFunc: THREE.LessEqualDepth,
    uniforms: { scan, time: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vec4 mv = viewMatrix * w;
        vW = w.xyz; vV = normalize(-mv.xyz); vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float scan; uniform float time;
      varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main() {
        if (vW.y > scan) discard;
        float rim = pow(1.0 - abs(dot(normalize(vN), vV)), 1.7);
        float l = abs(fract(vW.y * 26.0 - time * 0.4) - 0.5) * 2.0;
        float line = smoothstep(0.55, 1.0, l);
        float edge = smoothstep(0.07, 0.0, scan - vW.y);
        vec3 c = mix(vec3(0.0, 0.42, 0.85), vec3(0.35, 0.95, 1.0), rim);
        gl_FragColor = vec4(c * (rim * 1.25 + line * 0.3 + 0.1) + vec3(0.3, 1.0, 1.0) * edge, 1.0);
      }`,
  });

  // drawn first and only into the depth buffer, so body parts do not shine through each other
  const holoDepth = holo.clone();
  Object.assign(holoDepth, { colorWrite: false, transparent: false, uniforms: holo.uniforms });

  const mesh = (
    geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D,
    at: [number, number, number] = [0, 0, 0],
  ) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = m.receiveShadow = true;
    m.position.set(...at);
    m.add(new THREE.Mesh(geo, holoDepth), new THREE.Mesh(geo, holo));
    parent.add(m);
    return m;
  };
  const bone = (name: Bone, parent: THREE.Object3D, x: number, y: number, z = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return (bones[name] = g);
  };

  const hips = new THREE.Group();
  root.add(hips);

  // trousers seat + legs
  mesh(blob(ell([0, 0.04, 0], [0.34, 0.2, 0.19]), [-0.4, -0.25, -0.3], [0.4, 0.3, 0.3], 0.04), mats.trousers, hips);
  const thigh = blob(caps([0, 0, 0], [0, -0.45, 0], 0.18, 0.155), [-0.24, -0.68, -0.24], [0.24, 0.24, 0.24], 0.035);
  const shin = blob(
    join(0.04, caps([0, 0, 0], [0, -0.38, 0], 0.155, 0.15), ell([0, -0.42, 0], [0.175, 0.07, 0.175])),
    [-0.24, -0.56, -0.24], [0.24, 0.24, 0.24], 0.03,
  );
  const ankle = new THREE.CapsuleGeometry(0.085, 0.16, 4, 16);
  const shoe = blob(
    cut(0.02, join(0.12, ell([0, 0.02, -0.03], [0.15, 0.16, 0.17]), ell([0, -0.02, 0.17], [0.17, 0.13, 0.2])), (_, y) => y + 0.06),
    [-0.24, -0.2, -0.28], [0.24, 0.24, 0.44], 0.028,
  );
  const sole = blob(
    cut(0.02, cut(0.02, join(0.12, ell([0, -0.06, -0.03], [0.165, 0.2, 0.185]), ell([0, -0.06, 0.17], [0.185, 0.2, 0.215])), (_, y) => y + 0.13), (_, y) => -y - 0.055),
    [-0.26, -0.2, -0.3], [0.26, 0.04, 0.46], 0.02,
  );
  for (const [side, x] of [["L", 0.17], ["R", -0.17]] as const) {
    const leg = bone(`leg${side}`, hips, x, 0);
    mesh(thigh, mats.trousers, leg);
    const knee = bone(`knee${side}`, leg, 0, -0.45);
    mesh(shin, mats.trousers, knee);
    mesh(ankle, mats.skin, knee, [0, -0.48, 0]);
    const foot = bone(`foot${side}`, knee, 0, -0.55);
    mesh(shoe, mats.shoe, foot);
    mesh(sole, mats.sole, foot);
  }

  // open-collar shirt
  const spine = bone("spine", hips, 0, 0.05);
  const neckline = ell([0, 0.9, 0.24], [0.11, 0.2, 0.16]);
  mesh(
    blob(
      cut(0.02, cut(0.02, join(0.16, ell([0, 0.08, 0], [0.4, 0.42, 0.29]), ell([0, 0.5, 0], [0.35, 0.36, 0.25]), caps([-0.22, 0.66, 0], [0.22, 0.66, 0], 0.13)), (_, y) => y + 0.16), neckline),
      [-0.48, -0.24, -0.38], [0.48, 0.96, 0.38], 0.032,
    ),
    mats.shirt, spine,
  );
  mesh(blob(join(0.08, caps([0, 0.6, 0], [0, 0.95, 0], 0.12), ell([0, 0.62, 0.04], [0.16, 0.2, 0.17])), [-0.2, 0.36, -0.2], [0.2, 1.1, 0.26], 0.03), mats.skin, spine);
  for (const x of [-1, 1]) {
    const flap = mesh(
      blob(ell([0, 0, 0], [0.055, 0.15, 0.03]), [-0.1, -0.2, -0.08], [0.1, 0.2, 0.08], 0.016),
      mats.shirt, spine, [x * 0.115, 0.73, 0.2],
    );
    flap.rotation.set(-0.4, x * 0.35, x * 0.45);
  }
  for (const y of [0.04, 0.24, 0.44])
    mesh(new THREE.SphereGeometry(0.02, 12, 8), mats.trousers, spine, [0, y, y === 0.04 ? 0.29 : y === 0.24 ? 0.285 : 0.262]);

  // arms
  const sleeve = blob(cut(0.03, caps([0, 0, 0], [0, -0.32, 0], 0.145, 0.165), (_, y) => y + 0.31), [-0.24, -0.4, -0.24], [0.24, 0.2, 0.24], 0.03);
  const upper = new THREE.CapsuleGeometry(0.095, 0.36, 6, 20).translate(0, -0.18, 0);
  const forearm = blob(
    join(0.06, caps([0, 0, 0], [0, -0.32, 0], 0.095, 0.08), ell([0, -0.42, 0.01], [0.085, 0.13, 0.105]), caps([0, -0.36, 0.08], [0, -0.45, 0.13], 0.04)),
    [-0.16, -0.62, -0.16], [0.16, 0.16, 0.24], 0.026,
  );
  for (const [side, x] of [["L", 0.33], ["R", -0.33]] as const) {
    const arm = bone(`arm${side}`, spine, x, 0.66);
    mesh(sleeve, mats.shirt, arm);
    mesh(upper, mats.skin, arm);
    mesh(forearm, mats.skin, bone(`elbow${side}`, arm, 0, -0.37));
  }

  // head
  const head = bone("head", spine, 0, 0.88);
  const skull = ell([0, 0.44, 0], [0.5, 0.47, 0.45]);
  mesh(
    blob(
      join(0.07, skull, ell([0.5, 0.36, -0.02], [0.07, 0.12, 0.09]), ell([-0.5, 0.36, -0.02], [0.07, 0.12, 0.09]), ell([0, 0.33, 0.45], [0.055, 0.05, 0.06])),
      [-0.66, -0.12, -0.56], [0.66, 1.0, 0.62], 0.04,
    ),
    mats.skin, head,
  );
  // cropped hair: a shell around the skull, cut open at the face, with a textured top
  const tufts = [];
  for (let i = 0; i < 60; i++) {
    const a = i * 2.4;
    const r = 0.42 * Math.sqrt((i + 0.5) / 60);
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
    tufts.push(ell([x * 1.05, 0.965 - 0.2 * (r / 0.42) ** 2, z], [0.07, 0.075, 0.07]));
  }
  mesh(
    blob(
      cut(0.04, join(0.05, ell([0, 0.47, -0.035], [0.535, 0.49, 0.475]), ...tufts), join(0.05, ell([0, 0.3, 0.5], [0.445, 0.4, 0.42]), (x, y, z) => Math.max(y - 0.22 - Math.max(0, z) * 0.6, -z - 0.28 + Math.abs(x) * 0.1))),
      [-0.66, -0.1, -0.62], [0.66, 1.2, 0.56], 0.028,
    ),
    mats.hair, head,
  );

  // face
  const arc = (r: number, w: number, tube: number) => new THREE.TorusGeometry(r, tube, 8, 24, w);
  for (const x of [-1, 1]) {
    const brow = mesh(new THREE.CapsuleGeometry(0.02, 0.12, 4, 10), mats.hair, head, [x * 0.185, 0.6, 0.415]);
    brow.rotation.set(-0.3, 0, Math.PI / 2 - x * 0.12);
    // closed eyelids, only seen when the sunglasses slide down
    const lid = mesh(arc(0.06, Math.PI * 0.8, 0.012), mats.line, head, [x * 0.18, 0.47, 0.42]);
    lid.rotation.set(-0.1, x * 0.35, Math.PI * 1.1);
  }
  const smile = mesh(arc(0.085, Math.PI * 0.62, 0.014), mats.line, head, [0, 0.235, 0.402]);
  smile.rotation.set(0.35, 0, Math.PI * 1.19);

  const glasses = new THREE.Group();
  head.add(glasses);
  const lens = blob(ell([0, 0, 0], [0.165, 0.125, 0.04]), [-0.2, -0.16, -0.08], [0.2, 0.16, 0.08], 0.018);
  for (const x of [-1, 1]) {
    const l = mesh(lens, mats.lens, glasses, [x * 0.19, 0.44, 0.45]);
    l.rotation.set(-0.05, x * 0.34, 0);
    const temple = mesh(new THREE.CapsuleGeometry(0.02, 0.42, 4, 8), mats.lens, glasses, [x * 0.45, 0.475, 0.2]);
    temple.rotation.set(Math.PI / 2, 0, x * 0.32);
  }
  mesh(new THREE.CapsuleGeometry(0.018, 0.08, 4, 8), mats.lens, glasses, [0, 0.475, 0.485]).rotation.z = Math.PI / 2;

  return {
    root, bones, glasses,
    setPose(pose: Pose) {
      hips.position.y = pose.hip ?? HIP;
      for (const name in bones) bones[name as Bone].rotation.set(...(pose[name as Bone] ?? [0, 0, 0]));
    },
    /** Everything below `y` turns into a hologram. */
    setScan(y: number, time: number) {
      clip.constant = -y;
      scan.value = y;
      holo.uniforms.time.value = time;
      holo.visible = holoDepth.visible = y > -0.5;
    },
  };
}
