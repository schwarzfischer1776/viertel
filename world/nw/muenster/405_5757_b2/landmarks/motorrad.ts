// Motorcycles and a scooter, as they stand in front of the Aegidiimarkt. The kit has bicycles but no motorcycle.
// Facing south (−y), origin on the ground below the middle, leaning on the side stand, the bars turned a little.
//
// Shapes: general forms of four classes, sizes from a photo of 2011 in which they stand beside posts of known height. No make, no name, no
// number plate.
import { Part } from '../../../../../kit/landmark.ts'
import { Mesh, type Paint, type V3, cross, dot, sub, unit } from '../../../../../kit/mesh.ts'
import { box, tube } from '../../../../../kit/shapes.ts'

export type MotoKind = 'naked' | 'sport' | 'tourer' | 'scooter'
const RUBBER: Paint = { mat: 'paint', tint: '#17181a' },
  BLACK: Paint = { mat: 'paint', tint: '#222426' },
  SEAT: Paint = { mat: 'plain', tint: '#1f1e1d' },
  ENGINE: Paint = { mat: 'metal', tint: '#4b4e50' },
  STEEL: Paint = { mat: 'metal', tint: '#a9adae' },
  LIGHT: Paint = { mat: 'lacquer', tint: '#dfe3e2' },
  RED: Paint = { mat: 'lacquer', tint: '#8f1712' },
  GLASS: Paint = { mat: 'plain', tint: '#9aa5a8' },
  // always blank
  PLATE: Paint = { mat: 'paint', tint: '#cfd0cb' }
/** A point `f` ahead of the middle, `z` up, `x` to the left of the rider. */
const at = (f: number, z: number, x = 0): V3 => [x, -f, z]

/** One cut through a body: ahead, height, half width, how far it reaches up and down. */
type Cut = [f: number, z: number, w: number, up: number, down: number]
/** A smooth body through its cuts, from front to back. `e` 2 is round, 5 nearly a box. */
export function body(m: Mesh, cuts: Cut[], p: Paint, e = 2.4, n = 16, x0 = 0) {
  m.paint(p)
  const s = (v: number) => Math.sign(v) * Math.abs(v) ** (2 / e),
    q = (r: number, c: number): V3 => {
      const [f, z, w, up, down] = cuts[Math.max(0, Math.min(cuts.length - 1, r))],
        a = (c / n) * Math.PI * 2,
        h = s(Math.sin(a))
      return [x0 + w * s(Math.cos(a)), -f, z + h * (h > 0 ? up : down)]
    }
  m.sheet(
    cuts.length,
    n + 1,
    (r, c) => {
      const here = q(r, c),
        [f, z] = cuts[r],
        out: V3 = [here[0] - x0, 0, here[2] - z]
      let k = unit(cross(sub(q(r, c + 1), q(r, c - 1)), sub(q(r + 1, c), q(r - 1, c))))
      if (!Number.isFinite(k[0]) || Math.hypot(...k) < 0.5) k = unit([out[0], 0, out[2] + 1e-4])
      if (dot(k, out) < 0) k = [-k[0], -k[1], -k[2]]
      return { p: here, n: k, u: (c / n) * 0.6, v: -f }
    },
    true,
  )
  for (const r of [0, cuts.length - 1]) {
    const ring = Array.from({ length: n }, (_, c) => q(r, c))
    m.face(r ? ring.reverse() : ring)
  }
}
/** A flat disc across the machine, seen from both sides. */
function plate(m: Mesh, f: number, z: number, x: number, r: number, p: Paint, n = 16) {
  const ring = Array.from({ length: n }, (_, i) => at(f + Math.cos((i / n) * 6.2832) * r, z + Math.sin((i / n) * 6.2832) * r, x))
  m.face(ring, p)
  m.face([...ring].reverse())
}
/** A round lamp looking ahead. */
function eye(m: Mesh, f: number, z: number, x: number, r: number) {
  const ring = Array.from({ length: 14 }, (_, i): V3 => [x + Math.cos((i / 14) * 6.2832) * r, -f, z + Math.sin((i / 14) * 6.2832) * r])
  // a dark reflector with the bulb bright in its middle
  m.face(ring, { mat: 'lacquer', tint: '#82898b' })
  m.face(
    ring.map(q => [x + (q[0] - x) * 0.72, q[1] - 0.002, z + (q[2] - z) * 0.72] as V3),
    { mat: 'lacquer', tint: '#b9c0c0' },
  )
  m.face(
    ring.map(q => [x + (q[0] - x) * 0.36, q[1] - 0.004, z + (q[2] - z) * 0.36] as V3),
    LIGHT,
  )
  tube(m, [...ring, ring[0], ring[1]], 0.011, 5, STEEL)
}
function wheel(m: Mesh, f: number, R: number, wide: number, spokes: number) {
  const loop = (r: number, n = 28) =>
      // one piece further than round, so that its two ends lie in each other
      Array.from({ length: n + 2 }, (_, i) => at(f + Math.cos((i / n) * 6.2832) * r, R + Math.sin((i / n) * 6.2832) * r)),
    rim = R - wide * 0.95
  tube(m, loop(R - wide / 2), wide / 2, 8, RUBBER)
  tube(m, loop(rim), 0.02, 6, STEEL)
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * 6.2832
    for (const x of [-0.022, 0.022])
      tube(m, [at(f, R, x), at(f + Math.cos(a) * rim, R + Math.sin(a) * rim, x * 0.4)], spokes > 6 ? 0.005 : 0.012, 4, STEEL)
  }
  tube(m, [at(f, R, -0.09), at(f, R, 0.09)], 0.035, 8, ENGINE, true)
  plate(m, f, R, 0.07, 0.12, STEEL)
}
/** The guard over a wheel, from angle a0 to a1 in degrees, 0 pointing ahead and 90 up. */
function guard(m: Mesh, f: number, R: number, w: number, a0: number, a1: number, p: Paint) {
  m.paint(p)
  const n = 9,
    q = (r: number, c: number): V3 => {
      const a = ((a0 + ((a1 - a0) * r) / (n - 1)) * Math.PI) / 180,
        b = (c / 4 - 0.5) * 2,
        k = R + 0.045 - b * b * 0.035
      return at(f + Math.cos(a) * k, R + Math.sin(a) * k, b * w)
    }
  for (const flip of [false, true])
    m.sheet(
      n,
      5,
      (r, c) => {
        const h = q(r, c),
          k = unit([h[0] * 1.2, h[1] + f, h[2] - R])
        return { p: h, n: flip ? [-k[0], -k[1], -k[2]] : k, u: c * 0.05, v: r * 0.06 }
      },
      flip,
    )
}
/** What turns with the bars is built by itself and turned about the steering head. */
function steer(m: Mesh, from: Mesh, f: number, deg: number) {
  const a = (deg * Math.PI) / 180
  m.append(from, [-Math.sin(a) * f, -f + Math.cos(a) * f, 0], a)
}
function mirrors(m: Mesh, f: number, z: number, w: number) {
  for (const s of [-1, 1]) {
    tube(m, [at(f, z, s * w * 0.72), at(f + 0.02, z + 0.1, s * w * 0.9), at(f, z + 0.16, s * w)], 0.006, 4, BLACK)
    body(
      m,
      [
        [f + 0.03, z + 0.18, 0.03, 0.02, 0.02],
        [f + 0.01, z + 0.18, 0.062, 0.038, 0.034],
        [f - 0.012, z + 0.18, 0.06, 0.036, 0.032],
      ],
      BLACK,
      2.6,
      10,
      s * w,
    )
  }
}

function open(m: Mesh, front: Mesh, tint: string, sport: boolean) {
  const own: Paint = { mat: 'lacquer', tint },
    F = 0.7,
    B = -0.71,
    R = 0.31
  wheel(front, F, R, 0.115, 5)
  for (const s of [-1, 1]) {
    tube(front, [at(F, R, s * 0.1), at(0.46, 0.9, s * 0.1)], 0.026, 8, STEEL)
    tube(front, [at(0.58, 0.61, s * 0.1), at(0.455, 0.92, s * 0.1)], 0.033, 8, BLACK)
  }
  guard(front, F, R, 0.06, 20, 150, own)
  box(front, at(0.47, 0.86), 0.26, 0.09, 0.035, 0, BLACK, true)
  const bar = sport ? 0.86 : 1.0
  tube(
    front,
    [at(0.3, bar, -0.36), at(0.38, bar + 0.02, -0.2), at(0.45, bar - 0.03, 0), at(0.38, bar + 0.02, 0.2), at(0.3, bar, 0.36)],
    0.013,
    6,
    BLACK,
  )
  for (const s of [-1, 1]) tube(front, [at(0.3, bar, s * 0.36), at(0.335, bar + 0.01, s * 0.24)], 0.02, 7, RUBBER, true)
  mirrors(front, 0.38, bar, 0.3)
  wheel(m, B, R, 0.16, 5)
  if (sport) {
    body(
      m,
      [
        [0.85, 0.85, 0.11, 0.045, 0.055],
        [0.83, 0.85, 0.14, 0.07, 0.085],
        [0.74, 0.85, 0.18, 0.105, 0.14],
        [0.55, 0.84, 0.22, 0.15, 0.2],
        [0.32, 0.72, 0.23, 0.18, 0.34],
        [0.05, 0.55, 0.21, 0.16, 0.25],
        [-0.16, 0.42, 0.17, 0.08, 0.12],
      ],
      own,
      2.8,
      16,
    )
    for (const s of [-1, 1]) eye(m, 0.853, 0.85, s * 0.058, 0.036)
  } else {
    body(
      front,
      [
        [0.62, 0.84, 0.1, 0.1, 0.1],
        [0.58, 0.84, 0.105, 0.105, 0.105],
        [0.48, 0.84, 0.06, 0.06, 0.06],
      ],
      BLACK,
      2,
      14,
    )
    eye(front, 0.624, 0.84, 0, 0.09)
    for (const s of [-1, 1]) tube(front, [at(0.53, 1.0, s * 0.055), at(0.47, 1.035, s * 0.055)], 0.048, 14, BLACK, true)
    box(m, at(0.37, 0.36), 0.3, 0.045, 0.28, 0, BLACK, true)
  }
  // engine, with a few fins
  body(
    m,
    [
      [0.28, 0.4, 0.12, 0.08, 0.1],
      [0.2, 0.4, 0.17, 0.13, 0.17],
      [-0.1, 0.4, 0.18, 0.13, 0.17],
      [-0.24, 0.42, 0.12, 0.08, 0.1],
    ],
    ENGINE,
    4,
  )
  box(m, at(0.1, 0.5), 0.3, 0.2, 0.2, 0, BLACK, true)
  for (let i = 0; i < 7; i++) box(m, at(0.1, 0.52 + i * 0.025), 0.34 - i * 0.008, 0.24, 0.012, 0, ENGINE, true)
  for (const s of [-1, 1]) tube(m, [at(0, 0.38, s * 0.17), at(0, 0.38, s * 0.205)], 0.085, 14, STEEL, true)
  // tank, saddle, tail
  body(
    m,
    [
      [0.38, 0.8, 0.06, 0.04, 0.06],
      [0.3, 0.83, 0.125, 0.09, 0.11],
      [0.14, 0.84, 0.15, 0.12, 0.12],
      [-0.02, 0.81, 0.125, 0.08, 0.1],
      [-0.1, 0.78, 0.08, 0.04, 0.05],
    ],
    own,
    2.6,
  )
  const up = sport ? 0.06 : 0
  body(
    m,
    [
      [-0.03, 0.79, 0.08, 0.02, 0.04],
      [-0.15, 0.78, 0.135, 0.035, 0.05],
      [-0.38, 0.8, 0.14, 0.04, 0.05],
      [-0.5, 0.84 + up, 0.11, 0.045, 0.05],
      [-0.74, 0.88 + up, 0.09, 0.035, 0.04],
      [-0.8, 0.88 + up, 0.05, 0.015, 0.03],
    ],
    SEAT,
    3,
  )
  body(
    m,
    [
      [-0.2, 0.68, 0.1, 0.05, 0.05],
      [-0.5, 0.76, 0.115, 0.05, 0.06],
      [-0.8, 0.84 + up, 0.07, 0.03, 0.05],
      [-0.96, 0.89 + up, 0.035, 0.015, 0.02],
    ],
    own,
    3,
  )
  box(m, at(-0.95, 0.84 + up), 0.12, 0.03, 0.045, 0, RED, true)
  box(m, at(-0.98, 0.6), 0.19, 0.012, 0.17, 0, PLATE, true)
  tube(m, [at(-0.86, 0.84), at(-0.98, 0.72)], 0.014, 5, BLACK)
  // frame, swing arm, pegs, stand
  for (const s of [-1, 1]) {
    tube(m, [at(0.42, 0.78, s * 0.05), at(0.1, 0.7, s * 0.14), at(-0.22, 0.56, s * 0.13), at(-0.26, 0.34, s * 0.11)], 0.022, 6, BLACK)
    tube(m, [at(-0.24, 0.36, s * 0.11), at(B, R, s * 0.12)], 0.026, 6, ENGINE)
    tube(m, [at(-0.2, 0.68, s * 0.1), at(-0.62, 0.78, s * 0.09)], 0.016, 5, BLACK)
    tube(m, [at(-0.16, 0.34, s * 0.16), at(-0.17, 0.34, s * 0.29)], 0.012, 5, BLACK)
  }
  tube(m, [at(-0.3, 0.4), at(-0.46, 0.72)], 0.04, 8, RED)
  // exhaust
  tube(m, [at(0.3, 0.5, -0.08), at(0.34, 0.34, -0.09), at(0.2, 0.2, -0.1), at(-0.15, 0.2, -0.13), at(-0.34, 0.3, -0.17)], 0.024, 7, STEEL)
  tube(m, [at(-0.32, 0.3, -0.18), at(-0.84, 0.44 + up * 2, -0.2)], 0.056, 10, sport ? BLACK : STEEL, true)
  tube(m, [at(-0.1, 0.24, 0.12), at(-0.02, 0.02, 0.3)], 0.013, 5, BLACK)
}

function tourer(m: Mesh, front: Mesh, clear: Mesh, tint: string) {
  const own: Paint = { mat: 'lacquer', tint },
    F = 0.8,
    B = -0.8,
    R = 0.33
  wheel(front, F, R, 0.14, 9)
  for (const s of [-1, 1]) tube(front, [at(F, R, s * 0.11), at(0.5, 0.98, s * 0.11)], 0.038, 8, STEEL)
  guard(front, F, R, 0.085, 5, 185, own)
  body(
    front,
    [
      [0.74, 1.0, 0.1, 0.07, 0.09],
      [0.68, 1.01, 0.24, 0.12, 0.13],
      [0.58, 1.02, 0.33, 0.14, 0.13],
      [0.46, 1.03, 0.36, 0.12, 0.1],
      [0.42, 1.03, 0.3, 0.09, 0.07],
    ],
    own,
    2.4,
    18,
  )
  eye(front, 0.755, 0.99, 0, 0.09)
  for (const s of [-1, 1]) eye(front, 0.71, 0.9, s * 0.17, 0.05)
  // the screen, bent
  clear.paint(GLASS)
  for (const flip of [false, true])
    clear.sheet(
      4,
      9,
      (r, c) => {
        const a = (c / 8 - 0.5) * 2.1,
          w = 0.24 - r * 0.018
        return {
          p: at(0.42 + Math.cos(a) * 0.17 - r * 0.035, 1.12 + r * 0.085, Math.sin(a) * w),
          n: unit([Math.sin(a) * (flip ? -1 : 1), -Math.cos(a) * (flip ? -1 : 1), 0.3]),
          u: c * 0.05,
          v: r * 0.08,
        }
      },
      !flip,
    )
  tube(front, [at(0.12, 1.02, -0.42), at(0.3, 1.06, -0.33), at(0.42, 1.0, 0), at(0.3, 1.06, 0.33), at(0.12, 1.02, 0.42)], 0.015, 6, STEEL)
  for (const s of [-1, 1]) tube(front, [at(0.1, 1.018, s * 0.43), at(0.22, 1.04, s * 0.37)], 0.022, 7, RUBBER, true)
  mirrors(front, 0.34, 1.06, 0.4)
  wheel(m, B, R, 0.16, 9)
  guard(m, B, R, 0.1, 10, 175, own)
  // two big cylinders in a V over a round case
  body(
    m,
    [
      [0.3, 0.38, 0.1, 0.06, 0.08],
      [0.2, 0.38, 0.17, 0.12, 0.17],
      [-0.28, 0.38, 0.18, 0.12, 0.17],
      [-0.4, 0.4, 0.12, 0.07, 0.1],
    ],
    ENGINE,
    3.4,
  )
  for (const k of [-1, 1]) {
    tube(m, [at(-0.04 + k * 0.06, 0.4), at(-0.04 + k * 0.175, 0.7)], 0.068, 12, BLACK, true)
    for (let i = 0; i < 9; i++) box(m, at(-0.04 + k * (0.08 + i * 0.011), 0.46 + i * 0.024), 0.22, 0.16, 0.012, 0, ENGINE, true)
    body(
      m,
      [
        [-0.04 + k * 0.18 + 0.1, 0.69, 0.07, 0.03, 0.03],
        [-0.04 + k * 0.18 + 0.07, 0.69, 0.1, 0.045, 0.035],
        [-0.04 + k * 0.18 - 0.07, 0.69, 0.1, 0.045, 0.035],
        [-0.04 + k * 0.18 - 0.1, 0.69, 0.07, 0.03, 0.03],
      ],
      STEEL,
      3.4,
    )
  }
  for (const s of [-1, 1]) {
    tube(m, [at(0.02, 0.36, s * 0.17), at(0.02, 0.36, s * 0.215)], 0.1, 16, STEEL, true)
    // leg guards, footboards, silencers, cases
    tube(
      m,
      [at(0.4, 0.3, s * 0.1), at(0.43, 0.34, s * 0.34), at(0.43, 0.52, s * 0.4), at(0.42, 0.66, s * 0.34), at(0.42, 0.7, s * 0.08)],
      0.018,
      7,
      STEEL,
    )
    box(m, at(0.16, 0.25, s * 0.29), 0.11, 0.3, 0.025, 0, BLACK, true)
    tube(m, [at(0.2, 0.22, s * 0.18), at(-0.2, 0.2, s * 0.22), at(-1.06, 0.25, s * 0.25)], 0.045, 9, STEEL, true)
    body(
      m,
      [
        [-0.44, 0.55, 0.08, 0.1, 0.12],
        [-0.5, 0.55, 0.115, 0.15, 0.17],
        [-0.96, 0.55, 0.115, 0.15, 0.15],
        [-1.04, 0.56, 0.07, 0.1, 0.1],
      ],
      own,
      4.5,
      14,
      s * 0.3,
    )
  }
  body(
    m,
    [
      [0.44, 0.84, 0.07, 0.04, 0.08],
      [0.32, 0.86, 0.15, 0.1, 0.12],
      [0.08, 0.84, 0.18, 0.11, 0.12],
      [-0.1, 0.77, 0.12, 0.05, 0.07],
    ],
    own,
  )
  body(
    m,
    [
      [-0.04, 0.72, 0.1, 0.03, 0.05],
      [-0.2, 0.7, 0.18, 0.05, 0.06],
      [-0.42, 0.72, 0.19, 0.06, 0.06],
      [-0.52, 0.8, 0.15, 0.06, 0.08],
      [-0.82, 0.82, 0.13, 0.05, 0.08],
      [-0.9, 0.82, 0.06, 0.02, 0.04],
    ],
    SEAT,
    3,
  )
  tube(m, [at(0.42, 0.88), at(0.1, 0.56, 0.1), at(-0.3, 0.52, 0.12), at(-0.4, 0.34, 0.12)], 0.024, 6, BLACK)
  tube(m, [at(0.42, 0.88), at(0.1, 0.56, -0.1), at(-0.3, 0.52, -0.12), at(-0.4, 0.34, -0.12)], 0.024, 6, BLACK)
  box(m, at(-1.13, 0.62), 0.16, 0.03, 0.07, 0, RED, true)
  box(m, at(-1.15, 0.43), 0.19, 0.012, 0.17, 0, PLATE, true)
  tube(m, [at(0.05, 0.22, 0.16), at(0.12, 0.02, 0.33)], 0.015, 5, BLACK)
}

function scooter(m: Mesh, front: Mesh, tint: string) {
  const own: Paint = { mat: 'lacquer', tint },
    F = 0.63,
    B = -0.6,
    R = 0.235
  wheel(front, F, R, 0.11, 5)
  guard(front, F, R, 0.07, 10, 150, own)
  for (const s of [-1, 1]) tube(front, [at(F, R, s * 0.08), at(0.52, 0.5, s * 0.07)], 0.022, 7, BLACK)
  body(
    front,
    [
      [0.47, 1.0, 0.1, 0.05, 0.06],
      [0.42, 1.0, 0.2, 0.07, 0.07],
      [0.34, 0.99, 0.2, 0.05, 0.06],
    ],
    own,
  )
  eye(front, 0.475, 1.0, 0, 0.055)
  tube(front, [at(0.3, 1.0, -0.33), at(0.37, 1.0, 0), at(0.3, 1.0, 0.33)], 0.018, 7, RUBBER, true)
  mirrors(front, 0.34, 1.02, 0.3)
  wheel(m, B, R, 0.12, 5)
  // leg shield, floor, body
  body(
    m,
    [
      [0.6, 0.56, 0.05, 0.16, 0.1],
      [0.52, 0.62, 0.2, 0.28, 0.24],
      [0.44, 0.6, 0.22, 0.32, 0.3],
      [0.4, 0.6, 0.19, 0.28, 0.26],
    ],
    own,
    3,
    16,
  )
  box(m, at(0.14, 0.26), 0.36, 0.56, 0.07, 0, BLACK, true)
  body(
    m,
    [
      [-0.08, 0.5, 0.12, 0.18, 0.2],
      [-0.18, 0.54, 0.18, 0.2, 0.24],
      [-0.55, 0.62, 0.19, 0.16, 0.14],
      [-0.86, 0.68, 0.11, 0.09, 0.08],
      [-0.95, 0.7, 0.04, 0.03, 0.03],
    ],
    own,
    3,
    16,
  )
  body(
    m,
    [
      [-0.06, 0.77, 0.1, 0.02, 0.05],
      [-0.2, 0.78, 0.16, 0.04, 0.05],
      [-0.55, 0.81, 0.15, 0.04, 0.05],
      [-0.78, 0.82, 0.08, 0.02, 0.04],
    ],
    SEAT,
    3,
  )
  body(
    m,
    [
      [-0.2, 0.3, 0.1, 0.08, 0.1],
      [-0.62, 0.3, 0.13, 0.08, 0.09],
    ],
    ENGINE,
    3,
  )
  tube(m, [at(-0.34, 0.27, -0.17), at(-0.82, 0.32, -0.18)], 0.055, 9, BLACK, true)
  box(m, at(-0.94, 0.66), 0.14, 0.03, 0.05, 0, RED, true)
  box(m, at(-0.95, 0.42), 0.19, 0.012, 0.17, 0, PLATE, true)
  tube(m, [at(-0.1, 0.24, 0.12), at(0, 0.02, 0.24)], 0.012, 5, BLACK)
}

/** One that stands somewhere. `bars` is how far its bars are turned, in degrees, `box` the colour of a case behind the saddle. */
export function motorcycle(kind: MotoKind, tint: string, bars = 14, topcase?: string): Part {
  const p = new Part(),
    front = new Mesh(),
    { m } = p
  m.wear = front.wear = 0.4
  front.solid = false
  if (kind === 'tourer') tourer(m, front, p.clear, tint)
  else if (kind === 'scooter') scooter(m, front, tint)
  else open(m, front, tint, kind === 'sport')
  steer(m, front, 0.42, bars)
  if (topcase) {
    const z = kind === 'scooter' ? 0.86 : 0.95
    body(
      m,
      [
        [-0.62, z + 0.12, 0.12, 0.08, 0.1],
        [-0.68, z + 0.12, 0.2, 0.14, 0.12],
        [-0.96, z + 0.12, 0.2, 0.13, 0.12],
        [-1.04, z + 0.12, 0.13, 0.08, 0.09],
      ],
      { mat: 'lacquer', tint: topcase },
      3.6,
      14,
    )
    box(m, at(-0.84, z - 0.03), 0.22, 0.3, 0.03, 0, BLACK, true)
  }
  // on its side stand, which is on the left
  for (const q of [m, p.clear]) for (let i = 0; i < q.verts; i++) q.pos[i * 3] += q.pos[i * 3 + 2] * 0.13
  box(p.hit, [0.05, 0.05, 0], 0.55, 1.9, 1.0)
  return p
}
