// The forecourt of the maths complex and the kerb of Einsteinstraße: concrete walls, planters and blocks from the seventies, benches of wood on dark
// cubes, two table tennis tables, a blackboard under the open sky, three flagpoles, the signs of the university, tall street lamps, thin steel posts.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, facing, lathe, prism, random, tube } from '../../../../../kit/shapes.ts'
import { far, railing } from './bauteile.ts'
import { groundAt } from './boden.ts'
import { kerbs } from './bordstein.ts'
import { seams } from './naht.ts'
import { lantern, names, overBlue, stop as stopSign } from './schilder.ts'
import { bush, chestnut, climber, ivy, meadow, weeds } from './wiese.ts'

const DAMP = '#39362e'
const O: V2 = [50, 150],
  Z = 62,
  /** A point of the block on the ground, or `up` metres above it. */
  on = (x: number, y: number, up = 0): V3 => [x - O[0], y - O[1], groundAt(x, y) - Z + up],
  // fifty years out in the rain: hardly lighter than the street, measured in the pictures of April and February
  RAW: Paint = { mat: 'concrete', tint: '#4c4941' },
  /** Low walls that have stood in the wet for fifty years: a tenth as bright as the tower in the photo of April 2025. */ CAST: Paint = {
    mat: 'concrete',
    tint: '#39362e',
  },
  PALE: Paint = { mat: 'concrete', tint: '#c2c1ba' },
  WOOD: Paint = { mat: 'wood', tint: '#8d6848' },
  CUBE: Paint = { mat: 'paint', tint: '#2b3135' },
  NIGHT: Paint = { mat: 'paint', tint: '#1f272c' },
  GALV: Paint = { mat: 'metal', tint: '#7e8486' },
  MAST: Paint = { mat: 'paint', tint: '#7b7d79' },
  WHITE: Paint = { mat: 'paint', tint: '#dfe1df' },
  RED: Paint = { mat: 'paint', tint: '#a5282c' },
  BLUE: Paint = { mat: 'paint', tint: '#1f56a5' },
  YELLOW: Paint = { mat: 'paint', tint: '#dca520' },
  SOIL: Paint = { mat: 'soil', tint: '#4f4234' },
  LEAF: Paint = { mat: 'foliage', tint: '#3b4b22' }
/** Where ivy covers the ground: between cycle path and footpath, and south of the footpath at the edge of the wood. */
const IVY: V2[][] = [
  [[197.9, 169.3], [201.6, 171.1], [211.5, 176.1], [221.6, 181.6], [231.6, 187.1], [241.7, 192.7], [249.2, 197]],
  [[191.9, 160.9], [201.2, 164.9], [211.1, 169.9], [221.1, 175.4], [231.2, 180.9], [241.2, 186.7], [249.2, 191.1]],
] // prettier-ignore
/** Middle line of the wall that carries the plate of the CIT. */
const WALL: [V2, V2] = [[74.8, 142.1], [77.7, 143.45]] // prettier-ignore
const angle = (a: V2, b: V2) => Math.atan2(b[1] - a[1], b[0] - a[0])

/** The bumper of a car climbs what only reaches to the knee. Four upright faces round the top of such a thing, up to `HOLD` over the ground, stop it,
 *  and a foot still comes down between them, on the thing itself. Any lower and a heavy car climbs over; a hand inside the outline, so that nobody who lands
 *  beside the thing is held up by them. */
const HOLD = 0.7,
  IN = 0.1
function edge(out: Part, x: number, y: number, z: number, w: number, d: number, turn: number, h: number) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)],
    [a, b] = [Math.max(w / 2 - IN, 0.02), Math.max(d / 2 - IN, 0.02)],
    at = (u: number, v: number): V2 => [x + u * a * c - v * b * s, y + u * a * s + v * b * c]
  prism(out.hit, [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], z, z + Math.max(0.1, HOLD - h), undefined, false)
}
/** A wall of shuttered concrete with a level top, in pieces of about two and a half metres as it was cast. */
function wall(out: Part, a: V2, b: V2, thick: number, h: number, fine: boolean, p: Paint = RAW) {
  const L = far(a, b),
    n = fine ? Math.max(1, Math.round(L / 2.5)) : 1,
    turn = angle(a, b),
    top = Math.max(groundAt(...a), groundAt(...b)) + h - Z,
    q = (t: number): V2 => [a[0] + (b[0] - a[0]) * t - O[0], a[1] + (b[1] - a[1]) * t - O[1]]
  for (let i = 0; i < n; i++) {
    const [x, y] = q((i + 0.5) / n)
    box(out.m, [x, y, top - h - 0.5], L / n - (n > 1 ? 0.014 : 0), thick, h + 0.5, turn, p)
  }
  const [x, y] = q(0.5)
  box(out.hit, [x, y, top - h - 0.5], L, thick, h + 0.5, turn)
  if (h > 0.3 && h < 0.8) edge(out, x, y, top, L, thick, turn, h)
}
/** Rows of heavy blocks as the photos of February 2026 show them: long ones and cubes, no two level, moss on top, gaps between some. `rhythm`: how long,
 *  how much higher than `h`, how wide the gap after it. */
type Rhythm = readonly [len: number, up: number, gap?: number][]
const HEDGE_BLOCKS: Rhythm = [[0.55, 0], [0.55, 0.03], [0.5, -0.02], [0.6, 0.02], [0.55, -0.03], [0.55, 0.01], [1.6, 0.05], [0.55, -0.02], [0.5, 0.02], [0.55, -0.01], [1.35, 0.04], [0.55, -0.03, 0.05], [0.6, 0.02], [0.55, 0.05], [2.2, -0.02], [2.6, 0.03], [2.4, -0.04]], // prettier-ignore
  BED_BLOCKS: Rhythm = [[1.7, 0.03, 0.07], [0.7, -0.13], [0.55, 0], [0.5, -0.15, 0.05], [0.55, 0.02], [0.95, -0.03], [1.5, -0.02, 0.16], [0.38, -0.05, 0.05], [0.38, -0.03, 0.12], [0.95, 0.02, 0.3], [0.8, -0.12]] // prettier-ignore
function blocks(out: Part, path: readonly V2[], h: number, fine: boolean, seed: string, rhythm: Rhythm) {
  const r = random(seed)
  let n = 0
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]],
      L = far(a, b),
      turn = angle(a, b),
      [ux, uy] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      m = on((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    edge(out, m[0], m[1], m[2] + h, L, 0.3, turn, h)
    if (!fine) box(out.m, [m[0], m[1], m[2] - 0.3], L, 0.3, h + 0.3, turn, CAST)
    for (let s = 0; s < L - 0.01;) {
      const [l, up, gap = 0.014] = rhythm[n++ % rhythm.length],
        len = L - s - l < 0.35 ? L - s : l,
        side = r.range(-0.03, 0.03),
        t = s + len / 2,
        [x, y, z] = on(a[0] + ux * t - uy * side, a[1] + uy * t + ux * side),
        high = h + up + r.range(-0.012, 0.012)
      box(out.hit, [x, y, z - 0.3], len, 0.3, high + 0.3, turn)
      s += len
      if (!fine) continue
      const [mx, my] = [x - (ux * gap) / 2, y - (uy * gap) / 2],
        wide = len - gap,
        skew = turn + r.range(-0.014, 0.014)
      box(out.m, [mx, my, z - 0.3], wide, 0.3, high + 0.3, skew, { mat: 'concrete', tint: DAMP, k: r.range(0.78, 1.2) })
      if (r.chance(0.65)) box(out.m, [mx, my, z + high - 0.02], wide * r.range(0.7, 0.96), 0.3 * r.range(0.6, 0.95), 0.032, skew, { mat: 'soil', tint: '#454a2a', k: r.range(0.8, 1.15) }) // prettier-ignore
    }
  }
}
/** A box of concrete full of earth, w by d, with something green that has not been cut lately. */
function planter(out: Part, x: number, y: number, w: number, d: number, h: number, green: number, fine: boolean, p: Paint = RAW) {
  const q = on(x, y),
    t = 0.12,
    [X, Y] = [w / 2, d / 2],
    m = out.m
  if (fine) {
    const at = (u: number, v: number, a: number, b: number) => box(m, [q[0] + u, q[1] + v, q[2] - 0.3], a, b, h + 0.3, 0, p)
    at(0, -Y + t / 2, w, t)
    at(0, Y - t / 2, w, t)
    at(-X + t / 2, 0, t, d - 2 * t)
    at(X - t / 2, 0, t, d - 2 * t)
    box(m, [q[0], q[1], q[2]], w - 2 * t, d - 2 * t, h - 0.06, 0, SOIL)
    if (green > 0) {
      const ring = (k: number): V2[] => {
        const [a, b] = [(X - t) * k, (Y - t) * k]
        return [
          [q[0] - a, q[1] - b],
          [q[0] + a, q[1] - b],
          [q[0] + a, q[1] + b],
          [q[0] - a, q[1] + b],
        ]
      }
      prism(m, ring(0.98), q[2] + h - 0.08, q[2] + h + green * 0.6, LEAF)
      prism(m, ring(0.78), q[2] + h + green * 0.6, q[2] + h + green, LEAF)
    }
  } else box(m, [q[0], q[1], q[2] - 0.3], w, d, h + 0.3 + green * 0.7, 0, p)
  box(out.hit, [q[0], q[1], q[2] - 0.3], w, d, h + 0.3)
  if (h > 0.3 && h < 0.8) edge(out, q[0], q[1], q[2] + h, w, d, 0, h)
}

/** Bench of planks on two dark cubes; with a back it is for looking south. */
function bench(w: number, back: boolean): Part {
  const p = new Part(),
    m = p.m
  for (const s of [-1, 1]) box(m, [s * (w / 2 - 0.2), 0, 0], 0.34, 0.42, 0.4, 0, CUBE)
  for (const y of [-0.165, 0, 0.165]) box(m, [0, y, 0.4], w, 0.145, 0.05, 0, WOOD, true)
  if (back) {
    for (const s of [-1, 1])
      tube(
        m,
        [
          [s * (w / 2 - 0.2), 0.2, 0.3],
          [s * (w / 2 - 0.2), 0.3, 0.88],
        ],
        0.022,
        6,
        CUBE,
        true,
      )
    box(m, [0, 0.235, 0.56], w, 0.035, 0.12, 0, WOOD, true)
    box(m, [0, 0.262, 0.74], w, 0.035, 0.12, 0, WOOD, true)
  }
  box(p.hit, [0, 0, 0], w, 0.48, 0.45)
  if (back) box(p.hit, [0, 0.265, 0], w, 0.05, 0.86)
  else edge(p, 0, 0, 0.45, w, 0.48, 0, 0.45)
  return p
}
/** Table tennis in concrete: it stays out all winter. */
function table(): Part {
  const p = new Part(),
    m = p.m
  box(m, [0, 0, 0.69], 2.74, 1.525, 0.075, 0, PALE, true)
  for (const s of [-1, 1]) {
    const x = s * 0.82
    // legs that spread towards the ground, seen from the long side
    for (const y of [-0.42, 0.42])
      prismX(m, y, [
        [x - 0.3 + s * 0.05, -0.1],
        [x - 0.16 + s * 0.05, -0.1],
        [x - 0.02, 0.69],
        [x - 0.16, 0.69],
      ])
    for (const y of [-0.42, 0.42])
      prismX(m, y, [
        [x + 0.16 + s * 0.05, -0.1],
        [x + 0.3 + s * 0.05, -0.1],
        [x + 0.16, 0.69],
        [x + 0.02, 0.69],
      ])
    box(m, [x, 0, 0.56], 0.3, 0.9, 0.13, 0, PALE, true)
  }
  box(m, [0, 0, 0.765], 0.02, 1.66, 0.14, 0, GALV)
  box(p.hit, [0, 0, 0], 2.74, 1.525, 0.8)
  return p
}
/** An upright slab 12 cm thick whose outline is drawn in x and z. */
function prismX(m: Part['m'], y: number, ring: readonly V2[]) {
  const f = ring.map(([x, z]): V3 => [x, y - 0.06, z]),
    b = ring.map(([x, z]): V3 => [x, y + 0.06, z])
  m.paint(PALE)
  m.face(f)
  m.face([...b].reverse())
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length
    m.face([f[j], f[i], b[i], b[j]])
  }
}
/** Round sign on its own pole or on another's: a disc that faces south, `r` its radius, with a rim. */
function disc(m: Part['m'], z: number, r: number, face: Paint, rim: Paint) {
  const ring = (R: number, y: number) =>
    Array.from({ length: 28 }, (_, i): V3 => [Math.cos((i / 28) * 6.2832) * R, y, z + Math.sin((i / 28) * 6.2832) * R])
  m.face(ring(r, -0.05), rim)
  m.face([...ring(r, -0.044)].reverse(), GALV)
  m.face(ring(r * 0.87, -0.054), face)
}
/** Strokes on such a disc, from u0, v0 to u1, v1 around its middle. */
function stroke(m: Part['m'], z: number, a: V2, b: V2, w: number, p: Paint, d = 0.058) {
  const l = far(a, b),
    n: V2 = [(-(b[1] - a[1]) / l) * w * 0.5, ((b[0] - a[0]) / l) * w * 0.5]
  m.face(
    [
      [a[0] - n[0], -d, z + a[1] - n[1]],
      [b[0] - n[0], -d, z + b[1] - n[1]],
      [b[0] + n[0], -d, z + b[1] + n[1]],
      [a[0] + n[0], -d, z + a[1] + n[1]],
    ],
    p,
  )
}
const wheel = (m: Part['m'], z: number, u: number, v: number, r: number) => {
  for (let i = 0; i < 10; i++) {
    const [a, b] = [(i / 10) * 6.2832, ((i + 1) / 10) * 6.2832]
    stroke(m, z, [u + Math.cos(a) * r, v + Math.sin(a) * r], [u + Math.cos(b) * r, v + Math.sin(b) * r], 0.014, WHITE)
  }
}
/** Blue disc, usually 42 cm wide: cycles on the left, people on foot on the right. */
function shared(m: Part['m'], z: number, R = 0.21) {
  const k = R / 0.21,
    line = (a: V2, b: V2, w: number) => stroke(m, z, [a[0] * k, a[1] * k], [b[0] * k, b[1] * k], w * k, WHITE)
  disc(m, z, R, BLUE, WHITE)
  line([0, -0.17], [0, 0.17], 0.014)
  wheel(m, z, -0.125 * k, -0.03 * k, 0.038 * k)
  wheel(m, z, -0.045 * k, -0.03 * k, 0.038 * k)
  line([-0.125, -0.03], [-0.095, 0.03], 0.012)
  line([-0.095, 0.03], [-0.055, 0.03], 0.012)
  line([-0.045, -0.03], [-0.06, 0.055], 0.012)
  line([0.085, 0.085], [0.085, 0.115], 0.035)
  line([0.085, 0.075], [0.085, 0], 0.045)
  line([0.08, 0.005], [0.055, -0.09], 0.02)
  line([0.09, 0.005], [0.115, -0.09], 0.02)
}

/** What is pasted on the column: nobody's advertisement, only the colours one sees from across the street. */
const POSTERS: [number, number, number, number, string][][] = [
  [[0, 1, 0, 1, '#b7ac8a'], [0.05, 0.3, 0.08, 0.92, '#7c4a40'], [0.34, 0.86, 0.18, 0.82, '#cdbf98'], [0.42, 0.74, 0.34, 0.7, '#8d5a3f'], [0.9, 0.95, 0.08, 0.6, '#4b3a33']], // prettier-ignore
  [[0, 1, 0, 1, '#8fb0b4'], [0, 0.3, 0, 1, '#5b93b0'], [0.05, 0.22, 0.5, 0.86, '#a9c9cf'], [0.32, 0.72, 0, 0.42, '#6f7fa0'], [0.34, 0.7, 0.24, 0.56, '#c58f80'], [0.33, 0.68, 0.6, 0.94, '#b9776f'], [0.29, 0.33, 0.12, 1, '#c96a8f'], [0.72, 0.95, 0, 1, '#c3c06d'], [0.76, 0.86, 0.1, 0.5, '#dcd9a6']], // prettier-ignore
  [[0, 1, 0, 1, '#c9cabf'], [0.08, 0.5, 0.1, 0.9, '#54705f'], [0.16, 0.4, 0.3, 0.7, '#7f9a72'], [0.58, 0.64, 0.1, 0.9, '#3d4a45'], [0.68, 0.71, 0.1, 0.66, '#3d4a45'], [0.8, 0.93, 0.1, 0.44, '#a5603f']], // prettier-ignore
]

export default landmark({
  title: 'Forecourt of the maths complex, and the kerb of Einsteinstraße',
  at: [O[0], O[1]],
  bearing: 180,
  z: Z,
  sources: [
    'Geobasis NRW, digital orthophoto and height models: where everything stands, heights of walls and hedges',
    'https://commons.wikimedia.org/wiki/File:Hauptgeb%C3%A4ude_des_Fachbereichs_f%C3%BCr_Mathematik_und_Informatik_der_Universit%C3%A4t_M%C3%BCnster.jpg (DerStruffel, CC BY 4.0, 15 April 2025): signs, lamp, posts, benches, tables, blackboard, measured in the solved picture',
    'Mapillary, sequence by "Morina", 10 February 2026, CC BY-SA 4.0 (pictures 872413102284497, 1211121374460209, 817910267976886, 1603410914136177): blocks, posts, direction sign, sign of the faculty',
    'OpenStreetMap: benches, table tennis, bicycle stands',
  ],
  build({ fine }) {
    const out = new Part(),
      m = out.m

    // ---- walls round the sunken terrace, planters, blocks along the lawn and round the bed under the hornbeams
    m.wear = 1.3
    wall(out, [35.85, 148], [35.85, 155.5], 0.36, 1.45, fine)
    wall(out, [38.2, 142], [38.2, 149.3], 0.36, 0.85, fine)
    wall(out, [41.6, 151.6], [41.6, 159.8], 0.36, 1.5, fine)
    wall(out, [43.3, 150.3], [50.1, 144.3], 0.42, 0.34, fine)
    planter(out, 37, 148.75, 1.6, 1.6, 1.5, 0.15, fine)
    planter(out, 39.55, 145.9, 1.65, 1.5, 0.42, 0.12, fine)
    planter(out, 39.65, 143.5, 1.65, 1.35, 0.42, 0.1, fine)
    planter(out, 43.85, 146.4, 1.7, 1.6, 0.78, 0.14, fine)
    planter(out, 44.75, 144, 1.7, 1.6, 0.24, 0, fine, CAST)
    planter(out, 45.6, 139.6, 2.4, 2.2, 0.98, 0.34, fine)
    blocks(out, [[27.95, 138.3], [27.75, 132.1], [20, 130.2], [9.4, 127.7]], 0.42, fine, 'bed', BED_BLOCKS) // prettier-ignore
    blocks(
      out,
      [
        [47.2, 134.9],
        [57.2, 137],
        [66.6, 139.5],
      ],
      0.36,
      fine,
      'lawn',
      HEDGE_BLOCKS,
    )
    wall(out, [77.8, 143.6], [78.25, 149.7], 0.26, 0.4, fine, CAST)
    wall(out, [73.5, 141.4], [74.95, 141.9], 0.45, 0.5, fine, CAST)
    wall(out, WALL[0], WALL[1], 0.5, 1.12, fine, CAST)

    // two steps down from the terrace, four at the house of seminar rooms with a rail beside them, and its raised bed
    const flight = (x0: number, x1: number, ys: readonly number[], zs: readonly number[]) => {
      for (let i = 0; i < zs.length; i++)
        for (const t of [m, out.hit])
          box(
            t,
            [(x0 + x1) / 2 - O[0], (ys[i] + ys[i + 1]) / 2 - O[1], zs[i] - 0.5 - Z],
            x1 - x0,
            ys[i + 1] - ys[i],
            0.5,
            0,
            t === m ? RAW : undefined,
          )
    }
    flight(36.05, 39.7, [152.3, 153.1, 154, 154.7], [62.53, 62.39, 62.25])
    flight(27, 30.75, [197.3, 198.2, 199, 199.9, 200.7], [62.36, 62.25, 62.14, 62.03])
    for (const [a, b] of [[[21.95, 195.9], [21.95, 200.6]], [[21.95, 200.6], [26.95, 200.6]], [[26.95, 200.6], [26.95, 195.9]]] as [V2, V2][]) wall(out, a, b, 0.2, 0.18, fine) // prettier-ignore
    railing(
      m,
      [
        [30.95 - O[0], 198 - O[1], 62.3 - Z],
        [30.95 - O[0], 201.2 - O[1], 62.02 - Z],
        [30.95 - O[0], 215.4 - O[1], 61.86 - Z],
      ],
      0.95,
      1,
      GALV,
      fine,
      1.6,
    )
    box(out.hit, [30.95 - O[0], 206.7 - O[1], 61.7 - Z], 0.1, 17.4, 1.3)

    // ---- flagpoles and street lamps carry far
    const pole = new Part()
    lathe(
      pole.m,
      [0, 0, -0.2],
      [
        [0.085, 0],
        [0.085, 0.6],
        [0.062, 0.64],
        [0.034, 10.55],
        [0.05, 10.57],
        [0.05, 10.62],
        [0, 10.66],
      ],
      fine ? 10 : 4,
      MAST,
    )
    box(pole.hit, [0, 0, 0], 0.18, 0.18, 2.5)
    for (const [x, y] of [[68.4, 155], [68.4, 149.7], [68.3, 145.1]]) out.put(pole, on(x, y)) // prettier-ignore

    const lamp = new Part()
    lathe(
      lamp.m,
      [0, 0, -0.2],
      [
        [0.09, 0],
        [0.09, 1.7],
        [0.075, 1.75],
        [0.045, 10.1],
      ],
      fine ? 10 : 4,
      GALV,
    )
    // the flat head: a tray that leans over the carriageway, light side down
    box(lamp.m, [0, -0.28, 9.86], 0.2, 0.76, 0.07, 0, CUBE, true)
    if (fine) {
      box(lamp.m, [0, -0.38, 9.93], 0.12, 0.46, 0.035, 0, CUBE)
      box(lamp.m, [0, -0.36, 9.845], 0.14, 0.46, 0.015, 0, { mat: 'paint', tint: '#cfd3d2' }, true)
    }
    box(lamp.hit, [0, 0, 0], 0.22, 0.22, 3)
    for (const [x, y, b] of [
      [37.65, 127.35, 162],
      [79.1, 140.9, 160],
      [132.7, 159.2, 157],
      [186, 182.4, 153],
      [229, 206.6, 153],
    ])
      out.put(lamp, on(x, y), facing(b))

    // the smaller lamps of the footpath in the south
    const small = lantern(fine, true)
    for (const [x, y] of [[114.4, 133.45], [165.1, 152.5], [212.4, 176.4]]) out.put(small, on(x, y)) // prettier-ignore

    // bus stop Försterstraße: a shelter of brown steel and glass under a pale roof
    const stop = new Part(),
      s = stop.m,
      BROWN: Paint = { mat: 'paint', tint: '#40342d' },
      [SW, SD] = [2.1, 0.92]
    for (const x of fine ? [-SW + 0.05, -0.72, 0.72, SW - 0.05] : [-SW + 0.05, SW - 0.05])
      for (const y of [-SD + 0.08, SD - 0.05]) if (y > 0 || Math.abs(x) > 1) box(s, [x, y, -0.2], 0.06, 0.06, 2.5, 0, BROWN)
    box(s, [0, 0, 2.3], 2 * SW + 0.24, 2 * SD + 0.3, 0.17, 0, { mat: 'paint', tint: '#b9b8b0' }, true)
    if (fine) {
      box(s, [0, 0, 2.24], 2 * SW - 0.06, 2 * SD - 0.1, 0.06, 0, BROWN, true)
      for (const z of [0.12, 1.02, 2.1]) {
        box(s, [0, SD - 0.05, z], 2 * SW - 0.1, 0.035, 0.045, 0, BROWN, true)
        for (const x of [-SW + 0.05, SW - 0.05]) box(s, [x, 0.02, z], 0.035, 2 * SD - 0.14, 0.045, 0, BROWN, true)
      }
      const glass = (a: V3, b: V3) => {
        const q: V3[] = [[a[0], a[1], 0.17], [b[0], b[1], 0.17], [b[0], b[1], 2.1], [a[0], a[1], 2.1]] // prettier-ignore
        stop.clear.face(q, 'plain') // seen from both sides anyway; a second one would make the pane milky
      }
      glass([-SW + 0.05, SD - 0.05, 0], [SW - 0.05, SD - 0.05, 0])
      for (const x of [-SW + 0.05, SW - 0.05]) glass([x, -SD + 0.08, 0], [x, SD - 0.05, 0])
      for (const y of [0.42, 0.56, 0.7]) box(s, [-0.35, y, 0.44], 2.4, 0.11, 0.035, 0, WOOD, true)
      for (const x of [-1.35, -0.35, 0.65]) box(s, [x, 0.56, -0.1], 0.05, 0.3, 0.54, 0, BROWN)
      stop.signs.push({
        text: 'Försterstr.',
        at: [-0.9, -SD - 0.16, 2.385],
        bearing: 180,
        w: 0.95,
        h: 0.13,
        kind: 'letters',
        fg: '#33302c',
      })
    }
    box(stop.hit, [0, SD - 0.05, 0], 2 * SW, 0.08, 2.4)
    box(stop.hit, [-0.35, 0.58, 0], 2.4, 0.42, 0.48)
    for (const x of [-SW + 0.05, SW - 0.05]) box(stop.hit, [x, 0, 0], 0.08, 2 * SD, 2.4)
    out.put(stop, on(238, 207.35), Math.atan2(1.9, 3.9))
    if (!fine) return out

    // its sign: a green H on yellow, the timetable beside it
    const h = new Part()
    tube(h.m, [[0, 0, -0.2], [0, 0, 3.8]], 0.045, 8, CUBE, true) // prettier-ignore
    for (const k of [1, -1]) {
      const y = k * -0.03,
        ring = (R: number, d: number, p: Paint) =>
          h.m.face(
            Array.from({ length: 24 }, (_, i): V3 => [
              0.33 + Math.cos((k * i * 6.2832) / 24) * R,
              y - k * d,
              3.46 + Math.sin((k * i * 6.2832) / 24) * R,
            ]),
            p,
          ),
        bar = (x0: number, z0: number, x1: number, z1: number, d: number, p: Paint) =>
          h.m.face(
            (k > 0 ? [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] : [[x1, z0], [x0, z0], [x0, z1], [x1, z1]]).map(([x, z]): V3 => [x, y - k * d, z]), // prettier-ignore
            p,
          )
      bar(0.06, 3.01, 0.61, 3.77, 0, WHITE)
      bar(-0.61, 3.01, -0.06, 3.77, 0, { mat: 'paint', tint: '#cfd3d4' })
      bar(0.06, 3.09, 0.61, 3.18, 0.004, RED)
      for (let i = 0; i < 6; i++) bar(-0.58, 3.12 + i * 0.1, -0.09, 3.128 + i * 0.1, 0.004, { mat: 'paint', tint: '#5d6468' })
      const GREEN: Paint = { mat: 'paint', tint: '#1f7a43' }
      ring(0.235, 0.004, GREEN)
      ring(0.185, 0.006, YELLOW)
      bar(0.235, 3.35, 0.285, 3.57, 0.008, GREEN)
      bar(0.375, 3.35, 0.425, 3.57, 0.008, GREEN)
      bar(0.285, 3.435, 0.375, 3.485, 0.008, GREEN)
    }
    box(h.hit, [0, 0, 0], 0.12, 0.12, 2.6)
    out.put(h, on(234.8, 204.7), facing(240))

    // ---- signs of the traffic
    const plate = new Part()
    tube(plate.m, [[0, 0, -0.2], [0, 0, 2.52]], 0.03, 8, GALV, true) // prettier-ignore
    shared(plate.m, 2.3)
    box(plate.hit, [0, 0, 0], 0.1, 0.1, 2.4)
    out.put(plate, on(36.1, 128.52), facing(70))
    const high = new Part()
    shared(high.m, 2.72)
    out.put(high, on(79.1, 140.84), facing(100))
    const short = new Part()
    tube(short.m, [[0, 0, -0.2], [0, 0, 2.72]], 0.03, 8, GALV, true) // prettier-ignore
    disc(short.m, 2.48, 0.21, BLUE, RED)
    stroke(short.m, 2.48, [-0.13, -0.13], [0.13, 0.13], 0.045, RED)
    stroke(short.m, 2.48, [-0.13, 0.13], [0.13, -0.13], 0.045, RED, 0.06)
    box(short.hit, [0, 0, 0], 0.1, 0.1, 2.4)
    out.put(short, on(171.2, 159.45), facing(246))
    out.put(short, on(235.6, 190.2), facing(242))
    const halt = new Part()
    tube(halt.m, [[0, 0, -0.2], [0, 0, 3.52]], 0.03, 8, GALV, true) // prettier-ignore
    disc(halt.m, 3.28, 0.21, BLUE, RED)
    stroke(halt.m, 3.28, [-0.13, -0.13], [0.13, 0.13], 0.045, RED)
    stroke(halt.m, 3.28, [-0.13, 0.13], [0.13, -0.13], 0.045, RED, 0.06)
    stroke(halt.m, 3.28, [-0.07, -0.115], [0.05, -0.115], 0.022, WHITE, 0.062)
    for (const s of [1, -1]) stroke(halt.m, 3.28, [0.02, -0.115 + s * 0.035], [0.065, -0.115], 0.018, WHITE, 0.062)
    box(halt.m, [0, -0.045, 2.81], 0.42, 0.012, 0.23, 0, WHITE, true)
    for (const [a, b] of [[[-0.18, 0], [0.02, 0]], [[0.02, 0], [0.02, 0.03]], [[0.02, 0.03], [0.18, 0.03]]] as [V2, V2][]) stroke(halt.m, 2.86, a, b, 0.012, NIGHT) // prettier-ignore
    stroke(halt.m, 2.93, [-0.02, 0], [0.13, 0], 0.045, NIGHT)
    stroke(halt.m, 2.965, [0.01, 0], [0.09, 0], 0.03, NIGHT)
    box(halt.hit, [0, 0, 0], 0.1, 0.1, 2.4)
    out.put(halt, on(70.6, 137.87), facing(118))
    // the mouth of Hittorfstraße: STOP with the names of both streets on top, behind the lime a larger blue disc for those who come from the west
    const plates: V2 = [87.1, 124.2]
    out.put(stopSign(), on(...plates), facing(195))
    out.put(names([['Einsteinstraße', 74, 3.1, 0.035, 0.6], ['Hittorfstraße', 171, 2.87, 0.035, 0.6]]), on(...plates)) // prettier-ignore
    overBlue(out, (x, y) => [x - O[0], y - O[1]], Z, 'north')
    seams(out, O, Z)
    kerbs(out, O, Z)
    const large = new Part()
    tube(large.m, [[0, 0, -0.2], [0, 0, 2.94]], 0.035, 8, GALV, true) // prettier-ignore
    shared(large.m, 2.6, 0.3)
    box(large.hit, [0, 0, 0], 0.1, 0.1, 2.4)
    out.put(large, on(91.05, 127.75), facing(268))

    // the yellow direction sign faces those who drive west: three boards on the lamp, most of their width over the verge (picture of April 2025, top 4.7 m in the
    // height model)
    const guide = new Part(),
      g = guide.m,
      [G0, G1, G2] = [2.86, 3.28, 4.17]
    for (const [z, h] of [[G0, 0.38], [G1, 0.85], [G2, 0.57]]) {
      box(g, [0.55, -0.1, z], 2.1, 0.02, h, 0, { mat: 'paint', tint: '#26241c' }, true)
      box(g, [0.55, -0.112, z + 0.03], 2.04, 0.006, h - 0.06, 0, YELLOW, true)
      box(g, [0.55, -0.088, z], 2.1, 0.006, h, 0, { mat: 'paint', tint: '#9fa3a3' }, true)
      for (const v of [0.2, 0.75]) box(g, [0, -0.03, z + v * h], 0.16, 0.12, 0.03, 0, GALV, true)
    } // prettier-ignore
    box(g, [0.27, -0.117, G0 + 0.06], 1.16, 0.004, 0.26, 0, BLUE)
    box(g, [0.67, -0.117, G1 + 0.29], 1.62, 0.004, 0.49, 0, BLUE)
    const line = (text: string, x: number, z: number, w: number, h: number, fg: string) =>
      guide.signs.push({ text, at: [x, -0.122, z], bearing: 180, w, h, kind: 'letters', fg })
    line('↑', -0.24, G2 + 0.28, 0.32, 0.36, '#15181a')
    line('Coesfeld', 0.62, G2 + 0.38, 0.88, 0.17, '#15181a')
    line('MS-Roxel', 0.65, G2 + 0.17, 0.94, 0.17, '#15181a')
    line('←', -0.3, G1 + 0.44, 0.32, 0.34, '#15181a')
    line('A 1  Dortmund', 0.7, G1 + 0.66, 1.42, 0.17, '#ffffff')
    line('A 43', 0.2, G1 + 0.42, 0.42, 0.17, '#ffffff')
    line('B 54  Hamm', 0.42, G1 + 0.16, 1.06, 0.16, '#15181a')
    line('A 1  Bremen', 0.27, G0 + 0.19, 1.04, 0.17, '#ffffff')
    line('→', 1.3, G0 + 0.19, 0.34, 0.3, '#15181a')
    out.put(guide, on(37.65, 127.35), facing(74))

    // ---- steel posts between cyclists and people on foot, a few with red and white tape
    const post = new Part(),
      taped = new Part()
    box(post.m, [0, 0, -0.2], 0.065, 0.045, 1.15, 0, GALV)
    box(post.hit, [0, 0, 0], 0.22, 0.22, 0.95)
    tube(taped.m, [[0, 0, -0.2], [0, 0, 0.74]], 0.075, 10, { mat: 'paint', tint: '#75695f' }) // prettier-ignore
    tube(taped.m, [[0, 0, 0.74], [0, 0, 0.84]], 0.077, 10, WHITE) // prettier-ignore
    tube(taped.m, [[0, 0, 0.84], [0, 0, 0.97]], 0.077, 10, RED) // prettier-ignore
    lathe(taped.m, [0, 0, 0.97], [[0.077, 0], [0.07, 0.05], [0, 0.06]], 10, { mat: 'paint', tint: '#75695f' }) // prettier-ignore
    // it keeps cars out. Their bumper is a row of balls with a gap of up to thirty centimetres in the middle, so it is wider for them than it looks
    box(taped.hit, [0, 0, 0], 0.4, 0.4, 1)
    const r = random('posts'),
      tufts = ['a', 'b', 'c'].map(k => weeds(`weeds ${k}`))
    for (const [x, y] of [
      [48.3, 132.1], [51.4, 132.9], [54.5, 133.75], [57.6, 134.55], [60.65, 135.35], [63.68, 136.17], [67.75, 137.15], [73.75, 138.67], [76.68, 139.54],
      [88.13, 142.72], [91.07, 143.62], [93.82, 144.46], [96.75, 145.45], [99.6, 146.45], [102.45, 147.45], [105.3, 148.5],
    ]) {
      out.put(post, on(x, y), 1.2 + r.range(-0.2, 0.2))
      if (r.chance(0.7)) out.put(r.pick(tufts), on(x, y), r() * 6)
    } // prettier-ignore
    for (const [x, y] of [[76.3, 136], [83.9, 138], [44.2, 131.7], [31.1, 217.4], [34.9, 221.4], [34.5, 220]]) out.put(taped, on(x, y)) // prettier-ignore
    // two at the porch of the IT centre are taped from top to bottom
    const striped = new Part()
    for (let i = 0; i < 8; i++) tube(striped.m, [[0, 0, i * 0.121 - (i ? 0 : 0.2)], [0, 0, (i + 1) * 0.121]], 0.057, 10, i % 2 ? WHITE : RED) // prettier-ignore
    lathe(striped.m, [0, 0, 0.968], [[0.057, 0], [0.05, 0.03], [0, 0.04]], 10, { mat: 'paint', tint: '#75695f' }) // prettier-ignore
    box(striped.hit, [0, 0, 0], 0.4, 0.4, 1)
    for (const [x, y] of [[83.9, 166.3], [85.1, 166.7]]) out.put(striped, on(x, y)) // prettier-ignore

    // and along the feet of the walls, where nobody sweeps
    for (const [a, b, d] of [[WALL[0], WALL[1], 0.3], [[73.5, 141.4], [74.95, 141.9], 0.28], [[77.8, 143.6], [78.25, 149.7], -0.18], [[43.3, 150.3], [50.1, 144.3], -0.26], [[41.6, 151.6], [41.6, 159.8], 0.22], [[38.2, 142], [38.2, 149.3], 0.22]] as [V2, V2, number][]) {
      const L = far(a, b)
      for (let s = r.range(0.1, 0.5); s < L; s += r.range(0.16, 0.8)) {
        const [x, y] = [a[0] + ((b[0] - a[0]) * s + (b[1] - a[1]) * d) / L, a[1] + ((b[1] - a[1]) * s - (b[0] - a[0]) * d) / L]
        out.put(r.pick(tufts), on(x, y, 0.02), r() * 6)
      }
    } // prettier-ignore

    // ---- signs of the university: a dark stele at the path to the CIT, a plate on the wall, and the old one of the faculty
    const text = (p: Part, t: string, at: V3, w: number, h: number, fg = '#e8ebec', bearing = 180) =>
      p.signs.push({ text: t, at, bearing, w, h, kind: 'letters', fg })
    const stele = new Part()
    box(stele.m, [0, 0, -0.1], 1, 0.15, 2.96, 0, NIGHT)
    box(stele.hit, [0, 0, 0], 1, 0.16, 2.5)
    for (const s of [1, -1]) {
      const d = s * -0.085,
        b = s > 0 ? 180 : 0,
        u = (x: number) => x * s
      text(stele, 'Universität\nMünster', [u(0.21), d, 2.57], 0.36, 0.13, undefined, b)
      text(stele, 'Einsteinstraße', [u(0.26), d, 2.31], 0.36, 0.055, undefined, b)
      text(stele, '60', [u(0.3), d, 2.19], 0.26, 0.17, undefined, b)
      text(stele, 'CIT', [u(-0.24), d, 1.85], 0.3, 0.13, undefined, b)
      text(stele, 'Service und Beratung', [u(-0.13), d, 1.76], 0.5, 0.05, undefined, b)
      for (const [x, z, w, h] of [[0.22, 1.12, 0.14, 0.09], [0.32, 1.0, 0.12, 0.07], [0.26, 0.86, 0.1, 0.1]]) for (const [a, c, e, f] of [[0, 0, w, 0.008], [0, h, w, 0.008], [-w / 2, 0, 0.008, h], [w / 2, 0, 0.008, h]]) box(stele.m, [u(x + a), s * -0.077, z + c], e, 0.006, f, 0, WHITE) // prettier-ignore
    }
    out.put(stele, on(82.8, 145.3), facing(92))

    const name = new Part()
    box(name.m, [0, 0, 0], 2.12, 0.035, 0.6, 0, NIGHT, true)
    text(name, 'Universität\nMünster', [-0.68, -0.026, 0.435], 0.28, 0.1)
    text(name, 'CIT', [-0.95, -0.026, 0.205], 0.2, 0.1)
    text(name, 'Service und Beratung', [-0.66, -0.026, 0.185], 0.36, 0.045)
    text(name, 'Einsteinstraße', [0.52, -0.026, 0.165], 0.25, 0.045)
    text(name, '60', [0.78, -0.026, 0.195], 0.22, 0.14)
    for (const [x, z, w, h] of [[0.7, 0.45, 0.17, 0.075], [0.85, 0.455, 0.07, 0.06], [0.8, 0.33, 0.13, 0.08]]) box(name.m, [x, -0.02, z], w, 0.006, h, 0, { mat: 'paint', tint: '#c3c7c8' }) // prettier-ignore
    {
      // on the front of the wall, flush with its eastern end
      const turn = angle(...WALL),
        [c, s] = [Math.cos(turn), Math.sin(turn)],
        [x, y] = [WALL[1][0] - 1.08 * c + 0.268 * s, WALL[1][1] - 1.08 * s - 0.268 * c]
      out.put(name, [x - O[0], y - O[1], groundAt(x, y) - Z + 0.4], turn)
    }

    const faculty = new Part()
    box(faculty.m, [0, 0, 0], 1.75, 0.03, 0.36, 0, WHITE, true)
    faculty.signs.push({
      text: 'WESTFÄLISCHE WILHELMS-UNIVERSITÄT\nFACHBEREICH MATHEMATIK UND INFORMATIK',
      at: [0, -0.024, 0.18],
      bearing: 180,
      w: 1.68,
      h: 0.23,
      kind: 'letters',
      fg: '#1b1d1e',
    })
    out.put(faculty, on(45.6, 138.485, 0.5))

    // slim lamps with two white strips
    const light = new Part()
    tube(light.m, [[0, 0, -0.2], [0, 0, 1.9]], 0.035, 8, GALV) // prettier-ignore
    for (const x of [-0.09, 0.09]) box(light.m, [x, 0, 1.84], 0.1, 0.09, 1.26, 0, { mat: 'paint', tint: '#e9ebea' }, true)
    box(light.m, [0, 0, 1.84], 0.08, 0.07, 1.26, 0, CUBE, true)
    box(light.hit, [0, 0, 0], 0.12, 0.12, 2.4)
    for (const [x, y] of [[61.7, 159.5], [45.2, 160.1], [76.5, 159.5], [92.8, 161.3], [103.2, 159.8], [38.9, 134.4], [24.2, 148.6], [31, 197.3]]) out.put(light, on(x, y)) // prettier-ignore

    // the blackboard of the faculty, under a little roof
    const board = new Part()
    for (const x of [-1.6, -0.55, 0.55, 1.6]) box(board.m, [x, 0.03, -0.2], 0.05, 0.05, 2.32, 0, GALV)
    box(board.m, [0, 0, 0.82], 3.24, 0.05, 1.24, 0, GALV, true)
    box(board.m, [0, -0.028, 0.86], 3.16, 0.012, 1.16, 0, { mat: 'paint', tint: '#26463a' })
    box(board.m, [0, -0.07, 0.8], 3.2, 0.09, 0.03, 0, GALV, true)
    box(board.m, [0, -0.1, 2.12], 3.4, 0.42, 0.03, 0, CUBE, true)
    text(board, '∑ 1/k²  =  π²/6', [-0.6, -0.04, 1.62], 1.3, 0.17, '#b9c5bd')
    box(board.hit, [0, 0, 0.6], 3.3, 0.14, 1.6)
    out.put(board, on(58.7, 160.1))
    const note = new Part()
    box(note.m, [0, 0, -0.2], 0.05, 0.05, 1.5, 0, CUBE)
    box(note.m, [0, -0.03, 1.22], 0.36, 0.03, 0.42, 0, CUBE, true)
    box(note.hit, [0, 0, 0], 0.3, 0.1, 1.6)
    out.put(note, on(56.75, 160))
    const slope = new Part()
    box(slope.m, [0, 0, -0.2], 0.05, 0.05, 1.05, 0, GALV)
    slope.m.face([[-0.3, -0.2, 0.8], [0.3, -0.2, 0.8], [0.3, 0.16, 0.98], [-0.3, 0.16, 0.98]], WHITE) // prettier-ignore
    slope.m.face([[-0.3, 0.16, 0.975], [0.3, 0.16, 0.975], [0.3, -0.2, 0.795], [-0.3, -0.2, 0.795]], GALV) // prettier-ignore
    box(slope.hit, [0, 0, 0], 0.5, 0.3, 0.95)
    out.put(slope, on(58.7, 139.4), facing(160))

    // ---- benches and tables
    const [seat, long, wide, low] = [bench(2.05, true), bench(4.2, false), bench(2.1, true), bench(2, false)]
    for (const [x, y, b] of [[44.4, 149, 229], [46.5, 147.15, 229], [48.6, 145.3, 229], [48.1, 142.3, 318], [37.35, 143.4, 270], [37.35, 146.1, 270], [40.4, 156.4, 0], [44, 157.6, 0], [49, 157.7, 180], [53.2, 157.7, 180]]) out.put(seat, on(x, y), facing(b)) // prettier-ignore
    for (const [x, y] of [[34.35, 154.5], [34.35, 149.1]]) out.put(wide, on(x, y)) // prettier-ignore
    out.put(long, on(58.7, 155.6))
    for (const [x, y, b] of [[56.4, 157.6, 90], [61, 157.6, 90], [49, 155.5, 0], [53.2, 155.5, 0], [66, 155.5, 0], [73.3, 155.3, 0]]) out.put(low, on(x, y), facing(b)) // prettier-ignore
    const tennis = table()
    for (const [x, y] of [[66.1, 157.55], [73.5, 157.55]]) out.put(tennis, on(x, y)) // prettier-ignore
    const bin = new Part()
    lathe(bin.m, [0, 0, 0], [[0.2, 0], [0.22, 0.05], [0.22, 0.84], [0.24, 0.86], [0.24, 0.92], [0.12, 0.98], [0, 0.98]], 12, CUBE) // prettier-ignore
    box(bin.hit, [0, 0, 0], 0.44, 0.44, 0.95)
    for (const [x, y] of [[36.75, 156.1], [47, 158.6], [70.2, 156.2], [84.1, 171.9]]) out.put(bin, on(x, y)) // prettier-ignore

    // ---- grating over the light well at the foot of the tower, lids in the street
    const well = on(50.7, 163.65)
    box(m, [well[0], well[1], well[2] - 0.2], 6.1, 1.35, 0.27, 0, RAW)
    box(out.hit, [well[0], well[1], well[2] - 0.2], 6.1, 1.35, 0.296)
    box(m, [well[0], well[1], well[2] + 0.07], 5.8, 1.05, 0.012, 0, { mat: 'metal', tint: '#2b2e2f' })
    for (let i = 0; i <= 28; i++) box(m, [well[0] - 2.9 + (i * 5.8) / 28, well[1], well[2] + 0.082], 0.02, 1.05, 0.014, 0, GALV)
    // each lid lies in the slope of its street
    const cover = (x: number, y: number, pale = false) => {
      const ring = (R: number, up: number) =>
          Array.from({ length: 24 }, (_, i) => [x + Math.cos((i / 24) * 6.2832) * R, y + Math.sin((i / 24) * 6.2832) * R, up] as V3).map(
            q => on(q[0], q[1], q[2] - 0.06),
          ),
        // the yard of the garages is not as even as the street, so its lids lie a little higher
        up = pale ? 0.02 : 0,
        [a, b, c] = [
          ring(pale ? 0.38 : 0.42, pale ? -0.03 : 0.004),
          ring(pale ? 0.36 : 0.4, 0.016 + up),
          ring(pale ? 0.23 : 0.32, 0.018 + up),
        ],
        RIM: Paint = pale ? { mat: 'metal', tint: '#5a5853' } : { mat: 'concrete', tint: '#6f6e6a' },
        LID: Paint = pale ? { mat: 'concrete', tint: '#a39c92' } : { mat: 'metal', tint: '#3f4140' }
      for (let i = 0; i < 24; i++) {
        const j = (i + 1) % 24
        m.face([a[i], a[j], b[j], b[i]], RIM)
        m.face([b[i], b[j], c[j], c[i]], RIM)
        m.face([on(x, y, -0.042 + up), c[i], c[j]], LID)
      }
    }
    for (const [x, y] of [[89.3, 132.32], [69, 129.6], [109.6, 139.3], [146.3, 153.5], [186, 171.4], [226.4, 192.2], [48.4, 120.3]]) cover(x, y) // prettier-ignore
    // two in the yard of the garages have a filling of concrete
    for (const [x, y] of [[49.75, 26.7], [50.6, 25.7]]) cover(x, y, true) // prettier-ignore
    // in the red lane of Hittorfstraße the covers were painted over with it: only the iron rim shows, 0.76 m wide
    for (const [x, y] of [[91.05, 18.27], [92.28, 19.04], [94.05, 54.92], [95.08, 55.68], [92.6, 91.05], [93.5, 91.9], [87.95, 109.85]])
      for (let i = 0; i < 24; i++) {
        const q = (k: number, R: number) => on(x + Math.cos((k / 24) * 6.2832) * R, y + Math.sin((k / 24) * 6.2832) * R, -0.05)
        m.face([q(i, 0.27), q(i, 0.38), q(i + 1, 0.38), q(i + 1, 0.27)], { mat: 'asphalt', tint: '#6e3b3c' })
      } // prettier-ignore

    // ---- two bottle banks on the south side, faceted like boats turned over, and a bank for old clothes with a gable
    /** Rings of eight corners one above the other: half width, half depth, height. */
    const tub = (p: Part, rings: readonly V3[], cut: number, paints: readonly Paint[]) => {
      const ring = ([w, d, z]: V3): V3[] => [[-w + cut, -d, z], [w - cut, -d, z], [w, -d + cut, z], [w, d - cut, z], [w - cut, d, z], [-w + cut, d, z], [-w, d - cut, z], [-w, -d + cut, z]] // prettier-ignore
      for (let i = 0; i + 1 < rings.length; i++) {
        const [a, b] = [ring(rings[i]), ring(rings[i + 1])]
        for (let k = 0; k < 8; k++) p.m.face([a[k], a[(k + 1) % 8], b[(k + 1) % 8], b[k]], paints[i])
      }
      p.m.face(ring(rings[rings.length - 1]), paints[paints.length - 1])
    }
    /** An opening with a rubber lip on the slope of the lid, whose front goes from y0, z0 to y1, z1. */
    const mouth = (p: Part, x: number, [y0, z0]: V2, [y1, z1]: V2) => {
      const at = (R: number, d: number) =>
        Array.from({ length: 12 }, (_, i): V3 => {
          const [u, v] = [Math.cos((i / 12) * 6.2832) * R, 0.5 + (Math.sin((i / 12) * 6.2832) * R) / Math.hypot(y1 - y0, z1 - z0)] // prettier-ignore
          return [x + u, y0 + (y1 - y0) * v - d * 0.7, z0 + (z1 - z0) * v + d * 0.7]
        })
      p.m.face(at(0.135, 0.006), { mat: 'paint', tint: '#54595a' })
      p.m.face(at(0.095, 0.01), { mat: 'paint', tint: '#191b1c' })
    }
    const bank = (body: Paint, lid: Paint) => {
      const p = new Part()
      tub(p, [[0.6, 0.52, 0.16], [0.74, 0.66, 0.42], [0.74, 0.66, 1.1], [0.5, 0.36, 1.52]], 0.16, [body, body, lid, lid]) // prettier-ignore
      for (const [x, y] of [[-0.45, -0.4], [0.45, -0.4], [-0.45, 0.4], [0.45, 0.4]]) box(p.m, [x, y, -0.05], 0.14, 0.14, 0.3, 0, CUBE) // prettier-ignore
      for (const x of [-0.34, 0.34]) mouth(p, x, [-0.66, 1.1], [-0.36, 1.52])
      tube(p.m, [[-0.16, 0, 1.5], [-0.16, 0, 1.66], [0.16, 0, 1.66], [0.16, 0, 1.5]], 0.018, 6, GALV) // prettier-ignore
      box(p.hit, [0, 0, 0], 1.48, 1.32, 1.5)
      return p
    }
    const DULL: Paint = { mat: 'paint', tint: '#b4b7b2' }
    out.put(bank(DULL, DULL), on(150.2, 146.95), facing(336))
    out.put(bank(DULL, { mat: 'paint', tint: '#5f8f62' }), on(152.5, 147.9), facing(336))
    const clothes = new Part(),
      SEA: Paint = { mat: 'paint', tint: '#2f5a94' }
    box(clothes.m, [0, 0, 0.1], 1.15, 1.0, 1.7, 0, SEA)
    box(clothes.m, [0, 0, -0.05], 1.0, 0.86, 0.16, 0, CUBE)
    clothes.m.face([[-0.575, -0.5, 1.8], [0.575, -0.5, 1.8], [0, -0.5, 2.06]], SEA) // prettier-ignore
    clothes.m.face([[0.575, 0.5, 1.8], [-0.575, 0.5, 1.8], [0, 0.5, 2.06]], SEA) // prettier-ignore
    clothes.m.face([[0.62, -0.54, 1.78], [0.62, 0.54, 1.78], [0, 0.54, 2.07], [0, -0.54, 2.07]], SEA) // prettier-ignore
    clothes.m.face([[-0.62, 0.54, 1.78], [-0.62, -0.54, 1.78], [0, -0.54, 2.07], [0, 0.54, 2.07]], SEA) // prettier-ignore
    box(clothes.m, [0, -0.52, 1.16], 0.86, 0.05, 0.46, 0, { mat: 'paint', tint: '#1d2f4d' })
    tube(clothes.m, [[-0.3, -0.56, 1.3], [0.3, -0.56, 1.3]], 0.014, 6, GALV, true) // prettier-ignore
    box(clothes.m, [0, -0.505, 0.42], 0.8, 0.012, 0.56, 0, { mat: 'paint', tint: '#c9ccc8' })
    box(clothes.hit, [0, 0, 0], 1.15, 1.0, 2)
    for (const [x, y] of [[153.72, 148.82], [154.92, 149.36]]) out.put(clothes, on(x, y), facing(336)) // prettier-ignore

    // ---- the meadow behind the low blocks, and what grows round the posts
    meadow(out, [[57.9, 138.4], [66.5, 140.6], [72.4, 142.5], [72.9, 146.6], [62, 147.3], [54.9, 146.9], [54.8, 142.4], [57.5, 140.3]], (x, y) => on(x, y)) // prettier-ignore
    const hedge = bush('hedge', 2.78, 1.62)
    for (const a of [0, 0.5236, 1.0472]) box(hedge.hit, [0, 0, 0], 5, 1.45, 1.6, a), box(hedge.hit, [0, 0, 0], 1.45, 5, 1.6, a) // prettier-ignore
    out.put(hedge, on(85.3, 149.6))
    // ivy along the footpath in the south: on both sides of it, and up the trunks of the chestnuts
    // between the two paths it fills all the ground, knee-high at first, hip-high at the eastern end where they come closer to each other
    const beds = ([[2.95, 0.5], [2.6, 0.68], [2.15, 0.82], [2.15, 0.55], [2.2, 0.82]] as [number, number][]).map(([w, h], k) => [0, 1, 2, 3].map(i => ivy(`ivy ${k} ${i}`, w, h))), // prettier-ignore
      strip = (path: readonly V2[], south: number) => {
        for (let i = 0; i + 1 < path.length; i++) {
          const [a, b] = [path[i], path[i + 1]],
            n = Math.max(1, Math.round(far(a, b) / 1.12))
          for (let k = 0; k < n; k++) {
            const t = (k + 0.5) / n
            const x = a[0] + (b[0] - a[0]) * t
            out.put(
              r.pick(beds[south ? (x < 214 ? 3 : 4) : x < 214 ? 0 : x < 230 ? 1 : 2]),
              on(x, a[1] + (b[1] - a[1]) * t),
              angle(a, b) + (r.chance(0.5) ? Math.PI : 0),
            )
          }
        }
      }
    IVY.forEach(strip)
    for (const [i, [x, y, R, fork, up, bare]] of [[208.13, 173.87, 0.36, 4.9, 4.7, 3.4], [216.3, 178.5, 0.4, 5.3, 2.7, 3.2], [227.12, 184.32, 0.42, 4.7, 2.2, 3.6], [237.77, 189.71, 0.46, 6, 6.2, 5.2]].entries()) out.put(chestnut(`chestnut ${i}`, R, fork, up, bare), on(x, y)) // prettier-ignore
    out.put(climber('climber', 0.46, 3.2, 1), on(183.6, 154.01))
    // a post in the ivy
    box(m, on(206.05, 173.45, -0.2), 0.11, 0.11, 1, 0.5, { mat: 'paint', tint: '#b9b8ad' })
    box(out.hit, on(206.05, 173.45, -0.2), 0.16, 0.16, 1.1, 0.5)
    // in the lay-by two triangles of lighter pavers, one stone wide, their tips at the edge of the road
    for (const [x, y, dx, dy, h] of [
      [133.66, 144.74, 0.933, 0.359, 2.3],
      [153.99, 152.86, 0.886, 0.464, 2.1],
    ])
      for (const s of [-1, 1])
        for (let k = 0; k * 0.165 < h; k++) {
          const [u, v] = [s * (k * 0.165 + 0.05), k * 0.165 + 0.36],
            q = (a: number, b: number): V3 => on(x + dx * (u + a) + dy * (v + b), y + dy * (u + a) - dx * (v + b), -0.047)
          m.face([q(-0.1, 0.08), q(0.1, 0.08), q(0.1, -0.08), q(-0.1, -0.08)], { mat: 'concrete', tint: '#b7b5aa' })
        }
    // where a drive leaves the street for the wood: four stumps of pale stone, and a column for posters (street picture of August 2025). The posters are
    // plain fields of colour, so that nobody is advertised
    const stone = new Part(),
      STONE: Paint = { mat: 'stone', tint: '#a29d8b' }
    box(stone.m, [0, 0, -0.2], 0.34, 0.24, 0.78, 0, STONE)
    stone.m.face([[-0.17, -0.12, 0.58], [0.17, -0.12, 0.58], [0.17, 0.12, 0.64], [-0.17, 0.12, 0.64]], STONE) // prettier-ignore
    stone.m.face([[0.17, -0.12, 0.58], [0.17, 0.12, 0.58], [0.17, 0.12, 0.64]], STONE) // prettier-ignore
    stone.m.face([[-0.17, 0.12, 0.58], [-0.17, -0.12, 0.58], [-0.17, 0.12, 0.64]], STONE) // prettier-ignore
    stone.m.face([[0.17, 0.12, 0.58], [-0.17, 0.12, 0.58], [-0.17, 0.12, 0.64], [0.17, 0.12, 0.64]], STONE) // prettier-ignore
    box(stone.hit, [0, 0, 0], 0.36, 0.27, 0.66)
    for (const [x, y, a] of [[181.1, 161.95, 0.5], [189.3, 163.55, 0.2], [190.7, 159.35, 1.1], [184.5, 156.7, 0.8]]) out.put(stone, on(x, y), a) // prettier-ignore
    const poster = new Part(),
      arc = (r: number, z0: number, z1: number, a0: number, a1: number, p: Paint) => {
        for (let i = 0; i < 6; i++) {
          const [a, b] = [a0 + ((a1 - a0) * i) / 6, a0 + ((a1 - a0) * (i + 1)) / 6]
          poster.m.face([[Math.cos(a) * r, Math.sin(a) * r, z0], [Math.cos(b) * r, Math.sin(b) * r, z0], [Math.cos(b) * r, Math.sin(b) * r, z1], [Math.cos(a) * r, Math.sin(a) * r, z1]], p) // prettier-ignore
        }
      }
    lathe(poster.m, [0, 0, -0.2], [[0.58, 0], [0.58, 0.34], [0.55, 0.36]], 24, { mat: 'concrete', tint: '#85837b' }) // prettier-ignore
    lathe(poster.m, [0, 0, 0.15], [[0.56, 0], [0.62, 0.02], [0.62, 3.44], [0.56, 3.46]], 24, { mat: 'paint', tint: '#d5d7d4' }) // prettier-ignore
    lathe(poster.m, [0, 0, 3.61], [[0.6, 0], [0.68, 0.02], [0.68, 0.23], [0.6, 0.27], [0, 0.3]], 24, { mat: 'paint', tint: '#8a5063' }) // prettier-ignore
    // three posters between white frames, each a few fields of colour: height from, to, share of the width from, to
    for (const [k, fields] of POSTERS.entries()) {
      const a0 = 0.147 + (k * 6.2832) / 3
      for (const [i, [z0, z1, u0, u1, tint]] of fields.entries()) arc(0.625 + i * 0.0015, 0.35 + z0 * 3.06, 0.35 + z1 * 3.06, a0 + u0 * 1.85, a0 + u1 * 1.85, { mat: 'paint', tint }) // prettier-ignore
    }
    for (const a of [0, 0.7854]) box(poster.hit, [0, 0, 0], 1.16, 1.16, 3.8, a)
    out.put(poster, on(193.35, 167.8))

    const stub = new Part()
    box(stub.m, [0, 0, -0.2], 0.1, 0.1, 1.6, 0, GALV)
    box(stub.hit, [0, 0, 0], 0.12, 0.12, 1.4)
    out.put(stub, on(73.25, 141.8), 0.4)

    // ---- behind the tall block, among the trees: a steel container and a hut with a ribbed roof. The aerial picture gives their outline, their height is a guess
    const RIBBED: Paint = { mat: 'metal', tint: '#a59b82' },
      crate = new Part()
    {
      const [W, L, H] = [2.44, 5.95, 2.59]
      box(crate.m, [0, 0, 0.08], W - 0.13, L - 0.13, H - 0.12, 0, { mat: 'metal', tint: '#877e68' }, true)
      for (const x of [-1, 1]) for (const y of [-1, 1]) box(crate.m, [(x * (W - 0.12)) / 2, (y * (L - 0.12)) / 2, 0], 0.12, 0.12, H, 0, RIBBED) // prettier-ignore
      for (const z of [0, H - 0.12]) {
        for (const x of [-1, 1]) box(crate.m, [(x * (W - 0.06)) / 2, 0, z], 0.06, L - 0.24, 0.12, 0, RIBBED, true)
        for (const y of [-1, 1]) box(crate.m, [0, (y * (L - 0.06)) / 2, z], W - 0.24, 0.06, 0.12, 0, RIBBED, true)
      }
      for (let y = -L / 2 + 0.28; y < L / 2 - 0.2; y += 0.278) {
        for (const x of [-1, 1]) box(crate.m, [(x * (W - 0.06)) / 2, y, 0.12], 0.05, 0.14, H - 0.24, 0, RIBBED)
        box(crate.m, [0, y, H - 0.03], W - 0.16, 0.14, 0.025, 0, RIBBED)
      }
      for (let x = -0.98; x < 1; x += 0.278) box(crate.m, [x, (L - 0.06) / 2, 0.12], 0.14, 0.05, H - 0.24, 0, RIBBED)
      // the two leaves of the door and their bolts
      for (const x of [-0.55, 0.55]) box(crate.m, [x, -(L - 0.05) / 2, 0.14], 1.04, 0.05, H - 0.28, 0, RIBBED)
      for (const x of [-0.85, -0.3, 0.3, 0.85]) tube(crate.m, [[x, -L / 2 - 0.02, 0.1], [x, -L / 2 - 0.02, H - 0.1]], 0.017, 6, GALV) // prettier-ignore
      for (const x of [-0.85, -0.3, 0.3, 0.85]) box(crate.m, [x + 0.12, -L / 2 - 0.035, 1.05], 0.28, 0.02, 0.05, 0, GALV, true)
      box(crate.hit, [0, 0, 0], W, L, H)
    }
    out.put(crate, on(129.9, 122.7, 0.02), 0.06)
    const hut = new Part()
    {
      const [W, L, H, R] = [2.9, 8.2, 2.35, 2.8],
        BOARD: Paint = { mat: 'wood', tint: '#584a3c' },
        q = (x: number, y: number, z: number): V3 => [x, y, z]
      for (const s of [1, -1]) {
        // two long sides, two gables, two roof planes with ribs
        hut.m.face(
          s > 0
            ? [q(W / 2, -L / 2, 0), q(W / 2, L / 2, 0), q(W / 2, L / 2, H), q(W / 2, -L / 2, H)]
            : [q(-W / 2, L / 2, 0), q(-W / 2, -L / 2, 0), q(-W / 2, -L / 2, H), q(-W / 2, L / 2, H)],
          BOARD,
        )
        hut.m.face(
          s > 0
            ? [q(-W / 2, -L / 2, 0), q(W / 2, -L / 2, 0), q(W / 2, -L / 2, H), q(0, -L / 2, R), q(-W / 2, -L / 2, H)]
            : [q(W / 2, L / 2, 0), q(-W / 2, L / 2, 0), q(-W / 2, L / 2, H), q(0, L / 2, R), q(W / 2, L / 2, H)],
          BOARD,
        )
        const [e, y0, y1, fall] = [W / 2 + 0.18, -L / 2 - 0.15, L / 2 + 0.15, (R - H) / (W / 2)],
          roof = (x: number, y: number, up: number) => q(s * x, y, R + 0.05 + up - fall * x),
          both = (r: V3[]) => (hut.m.face(s > 0 ? r : [...r].reverse(), RIBBED), hut.m.face(s > 0 ? [...r].reverse() : r, RIBBED))
        both([roof(0, y0, 0), roof(e, y0, 0), roof(e, y1, 0), roof(0, y1, 0)])
        for (let y = y0 + 0.05; y < y1 - 0.1; y += 0.25)
          hut.m.face(
            (r => (s > 0 ? r : r.reverse()))([roof(0, y, 0.028), roof(e, y, 0.028), roof(e, y + 0.11, 0.028), roof(0, y + 0.11, 0.028)]),
            RIBBED,
          )
      }
      box(hut.m, [0, -L / 2 - 0.02, 0.05], 1.7, 0.05, 2.05, 0, { mat: 'wood', tint: '#4b4035' }, true)
      box(hut.m, [0, -L / 2 - 0.05, 0.05], 0.03, 0.03, 2.05, 0, BOARD)
      box(hut.hit, [0, 0, 0], W, L, R)
    }
    out.put(hut, on(149.25, 127.2, -0.02), 0.08)
    // a lid of concrete beside the path
    box(m, on(121.45, 130.25, -0.1), 0.95, 0.95, 0.15, 0.3, { mat: 'concrete', tint: '#a9a699' })

    // ---- where cars cross the pavement the kerb is laid flat: a wedge of the same grey pavers leads up to it
    const PAVERS: Paint = { mat: 'paving-red', tint: '#938a80' },
      wedge = (a: V2, b: V2) => {
        const L = far(a, b),
          [ux, uy] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
          // s metres along the kerb, d metres out into the street
          at = (s: number, d: number, up: number): V3 => on(a[0] + ux * s + uy * d, a[1] + uy * s - ux * d, up),
          [LOW, TOP] = [-0.052, 0.078]
        for (const t of [m, out.hit]) {
          t.paint(PAVERS)
          t.face([at(0, 0.85, LOW), at(L, 0.85, LOW), at(L, -0.16, TOP), at(0, -0.16, TOP)])
          t.face([at(-0.9, 0, LOW), at(0, 0.85, LOW), at(0, -0.16, TOP)])
          t.face([at(L, 0.85, LOW), at(L + 0.9, 0, LOW), at(L, -0.16, TOP)])
        }
      }
    wedge([77.05, 136.74], [82.9, 138.75])
    wedge([199.9, 186.77], [206.4, 190.09])

    // ---- three mirrors for those who turn out of the yards opposite: one on a lamp, two on wooden poles
    const mirror = new Part()
    box(mirror.m, [0, 0, -0.48], 1.12, 0.05, 0.96, 0, { mat: 'paint', tint: '#a9adab' }, true)
    for (let i = 0; i < 9; i++) for (const z of [-0.44, 0.44]) box(mirror.m, [-0.5 + i * 0.125, -0.028, z - 0.03], 0.062, 0.006, 0.06, 0, i % 2 ? RED : WHITE) // prettier-ignore
    for (let i = 0; i < 7; i++) for (const x of [-0.525, 0.525]) box(mirror.m, [x, -0.028, -0.4 + i * 0.125 - 0.031], 0.06, 0.006, 0.062, 0, i % 2 ? WHITE : RED) // prettier-ignore
    // what a mirror over a yard shows: trees, a strip of sky above them, the street below
    for (const [z0, z1, tint] of [[-0.4, -0.27, '#565a59'], [-0.27, 0.22, '#37413a'], [0.22, 0.4, '#8c9da6']] as const) box(mirror.m, [0, -0.03, z0], 0.98, 0.006, z1 - z0, 0, { mat: 'paint', tint }) // prettier-ignore
    for (const s of [1, -1]) tube(mirror.m, [[-0.5 * s, 0.045, -0.42], [0.5 * s, 0.045, 0.42]], 0.018, 5, CUBE) // prettier-ignore
    const lampAt = on(212.4, 176.4, 2.57)
    out.put(mirror, [lampAt[0] - 0.1, lampAt[1] + 0.04, lampAt[2]], facing(290))
    const pole2 = new Part()
    tube(pole2.m, [[0, 0, -0.3], [0.05, 0, 4.05]], 0.055, 8, { mat: 'plain', tint: '#655a4a' }, true) // prettier-ignore
    box(pole2.hit, [0, 0, 0], 0.14, 0.14, 2.5)
    for (const [x, y, b] of [
      [206.2, 171.8, 28],
      [122.7, 138.9, 24],
    ]) {
      // prettier-ignore
      const at = on(x, y)
      out.put(pole2, at)
      out.put(mirror, [at[0] + Math.sin((b * Math.PI) / 180) * 0.1, at[1] + Math.cos((b * Math.PI) / 180) * 0.1, at[2] + 3.42], facing(b))
    }
    return out
  },
})
