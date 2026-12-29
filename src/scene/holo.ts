import * as THREE from "three";

const PEDESTAL_R = 0.82;

/** Blue hologram stage behind and below Adip in the about section. */
export function createHolo() {
  const scene = new THREE.Scene();
  const u = { time: { value: 0 }, on: { value: 0 }, aspect: { value: 1 } };

  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: u,
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float on; uniform float aspect; varying vec2 vUv;
        void main() {
          vec2 p = (vUv - vec2(0.5, 0.18)) * vec2(min(aspect, 1.9) * 0.75, 1.1);
          vec3 c = mix(vec3(0.0, 0.345, 0.655), vec3(0.0, 0.14, 0.455), smoothstep(0.0, 0.62, length(p) + (1.0 - on) * 0.45));
          c *= 1.0 - 0.55 * smoothstep(0.5, 1.05, length((vUv - 0.5) * vec2(1.35, 1.15)));
          gl_FragColor = vec4(c, 1.0);
        }`,
    }),
  );
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -10;
  scene.add(backdrop);

  const glow = (fragmentShader: string, side: THREE.Side = THREE.FrontSide) =>
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side, uniforms: u,
      vertexShader: `varying vec2 vUv; varying vec3 vP; void main() { vUv = uv; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float time; uniform float on; varying vec2 vUv; varying vec3 vP; ${fragmentShader}`,
    });

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 26).rotateX(-Math.PI / 2),
    glow(/* glsl */ `
      void main() {
        vec2 g = abs(fract(vP.xz * 0.8 + 0.5) - 0.5) / 0.8;
        vec2 fw = fwidth(vP.xz) * 1.1;
        float line = max(1.0 - smoothstep(0.0, fw.x + 0.004, g.x), 1.0 - smoothstep(0.0, fw.y + 0.004, g.y));
        float node = (1.0 - smoothstep(0.03, 0.05, max(g.x, g.y))) ;
        float fade = exp(-dot(vP.xz, vP.xz) * 0.035);
        float pulse = 0.75 + 0.25 * sin(length(vP.xz) * 1.6 - time * 1.4);
        gl_FragColor = vec4(vec3(0.15, 0.65, 1.0) * (line * 0.22 + node * 0.75) * fade * pulse * on, 1.0);
      }`),
  );
  floor.position.y = -0.5;
  scene.add(floor);

  const shade = new THREE.Mesh(
    new THREE.CircleGeometry(1.5, 48).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `varying vec2 vUv; void main() { gl_FragColor = vec4(0.0, 0.05, 0.2, 0.75 * smoothstep(0.5, 0.22, length(vUv - 0.5))); }`,
    }),
  );
  shade.position.y = -0.48;
  scene.add(shade);

  [0, 1, 2].forEach((i) => {
    const r = PEDESTAL_R + i * 0.045;
    const y = -0.08 - i * 0.14;
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, 0.12, 72),
      new THREE.MeshBasicMaterial({ color: ["#0a63b4", "#084f9c", "#073d84"][i] }),
    );
    body.position.y = y;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 96).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: i ? "#1c86cf" : "#3fd4ff" }));
    ring.position.y = y + 0.06;
    scene.add(body, ring);
  });
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(PEDESTAL_R, 72).rotateX(-Math.PI / 2),
    glow(`void main() { float r = length(vUv - 0.5) * 2.0; gl_FragColor = vec4(vec3(0.05, 0.6, 0.95) * (0.18 + 0.5 * pow(r, 6.0) + 0.35 * smoothstep(0.03, 0.0, abs(r - 0.78))), 1.0); }`),
  );
  disc.position.y = -0.015;
  scene.add(disc);

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, PEDESTAL_R * 0.96, 1.7, 72, 1, true).translate(0, 0.85, 0),
    glow(`void main() { float s = 0.6 + 0.4 * sin(vUv.x * 160.0) * sin(vUv.x * 47.0); gl_FragColor = vec4(vec3(0.05, 0.55, 0.95) * pow(1.0 - vUv.y, 1.8) * 0.42 * s * on, 1.0); }`, THREE.DoubleSide),
  );
  scene.add(beam);

  // four corner brackets that travel up with the scan line
  const pts: number[] = [];
  const [s, l] = [0.72, 0.2];
  for (const x of [-1, 1]) for (const z of [-1, 1]) pts.push(x * s, 0, z * s, x * (s - l), 0, z * s, x * s, 0, z * s, x * s, 0, z * (s - l));
  const bracket = new THREE.LineSegments(
    new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)),
    new THREE.LineBasicMaterial({ color: "#35c8ff", transparent: true }),
  );
  scene.add(bracket);

  const dust = new Float32Array(150);
  for (let i = 0; i < 50; i++) {
    dust[i * 3] = (((i * 0.618) % 1) - 0.5) * 12;
    dust[i * 3 + 1] = ((i * 0.377) % 1) * 5 - 0.3;
    dust[i * 3 + 2] = -((i * 0.731) % 1) * 5 - 0.5;
  }
  const specks = new THREE.Points(
    new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(dust, 3)),
    new THREE.PointsMaterial({ color: "#3f9be0", size: 0.04, transparent: true, opacity: 0.6 }),
  );
  scene.add(specks);

  return {
    scene,
    update(time: number, on: number, scanY: number, aspect: number) {
      u.time.value = time;
      u.on.value = on;
      u.aspect.value = aspect;
      bracket.position.y = scanY;
      bracket.material.opacity = scanY > 0.1 && scanY < 3 ? 0.7 : 0;
      specks.position.y = Math.sin(time * 0.2) * 0.2;
    },
  };
}
