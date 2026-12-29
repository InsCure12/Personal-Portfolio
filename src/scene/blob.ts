import { BufferAttribute, BufferGeometry } from "three";

/** Signed distance: negative inside the shape. */
export type Sdf = (x: number, y: number, z: number) => number;
type V3 = [number, number, number];

export const ell =
  ([cx, cy, cz]: V3, [rx, ry, rz]: V3): Sdf =>
  (x, y, z) => {
    const k = Math.hypot((x - cx) / rx, (y - cy) / ry, (z - cz) / rz);
    return (k - 1) * Math.min(rx, ry, rz);
  };

export const caps =
  (a: V3, b: V3, ra: number, rb = ra): Sdf =>
  (x, y, z) => {
    const [dx, dy, dz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const [px, py, pz] = [x - a[0], y - a[1], z - a[2]];
    const h = Math.max(0, Math.min(1, (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz)));
    return Math.hypot(px - dx * h, py - dy * h, pz - dz * h) - (ra + (rb - ra) * h);
  };

/** Smooth union: `k` is how far the shapes melt into each other. */
export const join =
  (k: number, ...shapes: Sdf[]): Sdf =>
  (x, y, z) =>
    shapes
      .map((f) => f(x, y, z))
      .reduce((a, b) => {
        const h = Math.max(k - Math.abs(a - b), 0) / k;
        return Math.min(a, b) - (h * h * k) / 4;
      });

/** Smooth cut of `b` out of `a`. */
export const cut =
  (k: number, a: Sdf, b: Sdf): Sdf =>
  (x, y, z) => {
    const p = a(x, y, z);
    const q = -b(x, y, z);
    const h = Math.max(k - Math.abs(p - q), 0) / k;
    return Math.max(p, q) + (h * h * k) / 4;
  };

/** Meshes a distance function with surface nets, so soft clay shapes need no model files. */
export function blob(f: Sdf, min: V3, max: V3, step: number): BufferGeometry {
  const n = min.map((m, i) => Math.ceil((max[i] - m) / step) + 1);
  const [nx, ny, nz] = n;
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  const field = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++)
        field[at(i, j, k)] = f(min[0] + i * step, min[1] + j * step, min[2] + k * step);

  const cell = new Int32Array(field.length).fill(-1);
  const pos: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];

  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let [sx, sy, sz, hits] = [0, 0, 0, 0];
        for (let a = 0; a < 8; a++)
          for (let axis = 0; axis < 3; axis++) {
            if (a & (1 << axis)) continue;
            const b = a | (1 << axis);
            const [ax, ay, az] = [a & 1, (a >> 1) & 1, (a >> 2) & 1];
            const va = field[at(i + ax, j + ay, k + az)];
            const vb = field[at(i + (b & 1), j + ((b >> 1) & 1), k + ((b >> 2) & 1))];
            if (va < 0 === vb < 0) continue;
            const t = va / (va - vb);
            sx += ax + (axis === 0 ? t : 0);
            sy += ay + (axis === 1 ? t : 0);
            sz += az + (axis === 2 ? t : 0);
            hits++;
          }
        if (!hits) continue;
        cell[at(i, j, k)] = pos.length / 3;
        const x = min[0] + (i + sx / hits) * step;
        const y = min[1] + (j + sy / hits) * step;
        const z = min[2] + (k + sz / hits) * step;
        const e = step / 2;
        const g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)];
        const len = Math.hypot(...g) || 1;
        pos.push(x, y, z);
        nor.push(g[0] / len, g[1] / len, g[2] / len);
      }

  const strides = [at(1, 0, 0), at(0, 1, 0), at(0, 0, 1)];
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++)
        for (let axis = 0; axis < 3; axis++) {
          const o = at(i, j, k);
          const inside = field[o] < 0;
          if (inside === field[o + strides[axis]] < 0) continue;
          const u = strides[(axis + 1) % 3];
          const v = strides[(axis + 2) % 3];
          const [a, b, c, d] = [cell[o], cell[o - u], cell[o - u - v], cell[o - v]];
          if (inside) idx.push(a, b, c, a, c, d);
          else idx.push(a, c, b, a, d, c);
        }

  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  geo.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3));
  geo.setIndex(idx);
  return geo;
}
