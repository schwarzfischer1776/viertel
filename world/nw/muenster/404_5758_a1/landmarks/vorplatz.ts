// The forecourt of the maths complex and the kerb of Einsteinstraße: concrete walls, planters and blocks from the seventies, benches of wood on dark
// cubes, two table tennis tables, a blackboard under the open sky, three flagpoles, the signs of the university, tall street lamps, thin steel posts.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, facing, lathe, prism, random, tube } from '../../../../../kit/shapes.ts'
import { far, railing } from './bauteile.ts'
import { groundAt } from './boden.ts'

const O: V2 = [50, 150],
  Z = 62,
  /** A point of the block on the ground, or `up` metres above it. */
  on = (x: number, y: number, up = 0): V3 => [x - O[0], y - O[1], groundAt(x, y) - Z + up],
  RAW: Paint = { mat: 'concrete', tint: '#827e74' },
  CAST: Paint = { mat: 'concrete', tint: '#77736a' },
  PALE: Paint = { mat: 'concrete', tint: '#c2c1ba' },
  WOOD: Paint = { mat: 'wood', tint: '#8d6848' },
  CUBE: Paint = { mat: 'paint', tint: '#2b3135' },
  NIGHT: Paint = { mat: 'paint', tint: '#1f272c' },
  GALV: Paint = { mat: 'metal', tint: '#8f9698' },
  MAST: Paint = { mat: 'paint', tint: '#8b8d8a' },
  WHITE: Paint = { mat: 'paint', tint: '#dfe1df' },
  RED: Paint = { mat: 'paint', tint: '#a5282c' },
  BLUE: Paint = { mat: 'paint', tint: '#1f56a5' },
  YELLOW: Paint = { mat: 'paint', tint: '#dca520' },
  SOIL: Paint = { mat: 'soil', tint: '#4f4234' },
  LEAF: Paint = { mat: 'foliage', tint: '#3b4b22' }
const angle = (a: V2, b: V2) => Math.atan2(b[1] - a[1], b[0] - a[0])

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
}
/** Rows of heavy blocks, a metre long, no two quite level. */
function blocks(out: Part, path: readonly V2[], h: number, fine: boolean, seed: string) {
  const r = random(seed)
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]],
      L = far(a, b),
      n = fine ? Math.max(1, Math.round(L / 1.03)) : 1,
      turn = angle(a, b)
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n,
        q = on(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
      box(out.m, [q[0], q[1], q[2] - 0.3], L / n - (fine ? 0.04 : 0), 0.3, h + 0.3 + (fine ? r.range(-0.03, 0.02) : 0), turn + (fine ? r.range(-0.012, 0.012) : 0), CAST)
    }
    const m = on((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    box(out.hit, [m[0], m[1], m[2] - 0.3], L, 0.3, h + 0.3, turn)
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
  box(p.hit, [0, back ? 0.05 : 0, 0], w, back ? 0.55 : 0.48, back ? 0.86 : 0.45)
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
  const ring = (R: number, y: number) => Array.from({ length: 28 }, (_, i): V3 => [Math.cos((i / 28) * 6.2832) * R, y, z + Math.sin((i / 28) * 6.2832) * R])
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
/** Blue disc: cycles on the left, people on foot on the right. */
function shared(m: Part['m'], z: number) {
  disc(m, z, 0.21, BLUE, WHITE)
  stroke(m, z, [0, -0.17], [0, 0.17], 0.014, WHITE)
  wheel(m, z, -0.125, -0.03, 0.038)
  wheel(m, z, -0.045, -0.03, 0.038)
  stroke(m, z, [-0.125, -0.03], [-0.095, 0.03], 0.012, WHITE)
  stroke(m, z, [-0.095, 0.03], [-0.055, 0.03], 0.012, WHITE)
  stroke(m, z, [-0.045, -0.03], [-0.06, 0.055], 0.012, WHITE)
  stroke(m, z, [0.085, 0.085], [0.085, 0.115], 0.035, WHITE)
  stroke(m, z, [0.085, 0.075], [0.085, 0], 0.045, WHITE)
  stroke(m, z, [0.08, 0.005], [0.055, -0.09], 0.02, WHITE)
  stroke(m, z, [0.09, 0.005], [0.115, -0.09], 0.02, WHITE)
}

export default landmark({
  title: 'Forecourt of the maths complex, and the kerb of Einsteinstraße',
  at: O,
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
    blocks(out, [[27.95, 138.3], [27.75, 132.1], [20, 130.2], [9.4, 127.7]], 0.42, fine, 'bed') // prettier-ignore
    blocks(out, [[47.2, 134.9], [57.2, 137], [66.6, 139.5]], 0.36, fine, 'lawn')
    blocks(out, [[77.75, 143.5], [78.25, 149.7]], 0.36, fine, 'path')
    wall(out, [73.9, 141.4], [75.15, 141.95], 0.5, 0.5, fine, CAST)
    wall(out, [75.25, 142.15], [77.4, 143.3], 0.5, 1.08, fine)

    // two steps down from the terrace, four at the house of seminar rooms with a rail beside them, and its raised bed
    const flight = (x0: number, x1: number, ys: readonly number[], zs: readonly number[]) => {
      for (let i = 0; i < zs.length; i++) box(m, [(x0 + x1) / 2 - O[0], (ys[i] + ys[i + 1]) / 2 - O[1], zs[i] - 0.5 - Z], x1 - x0, ys[i + 1] - ys[i], 0.5, 0, RAW)
      const [a, b] = [ys[1] - O[1], ys[ys.length - 1] - O[1]],
        [u, v] = [zs[0] - Z, zs[zs.length - 1] - Z]
      out.hit.face([
        [x0 - O[0], ys[0] - O[1], u],
        [x1 - O[0], ys[0] - O[1], u],
        [x1 - O[0], a, u],
        [x0 - O[0], a, u],
      ])
      out.hit.face([
        [x0 - O[0], a, u],
        [x1 - O[0], a, u],
        [x1 - O[0], b, v],
        [x0 - O[0], b, v],
      ])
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
    for (const [x, y] of [[68.65, 154.85], [68.95, 149.6], [69.1, 144.9]]) out.put(pole, on(x, y)) // prettier-ignore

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
      [37.6, 127.75, 162],
      [79.2, 141.0, 160],
      [122.4, 156.2, 157],
      [164.3, 175, 155],
      [207.4, 196.2, 153],
      [246, 214.4, 153],
    ])
      out.put(lamp, on(x, y), facing(b))

    // the smaller lamps of the footpath in the south: a clear cone under a flat hat
    const hat = new Part()
    lathe(
      hat.m,
      [0, 0, -0.2],
      [
        [0.07, 0],
        [0.07, 1.4],
        [0.055, 1.45],
        [0.045, 4.95],
        [0.07, 5],
        [0.07, 5.06],
      ],
      fine ? 10 : 4,
      GALV,
    )
    lathe(
      hat.m,
      [0, 0, 4.86],
      [
        [0.08, 0],
        [0.17, 0.42],
      ],
      fine ? 14 : 5,
      { mat: 'glow', tint: '#c4c6bd', k: 0.6 },
    )
    lathe(
      hat.m,
      [0, 0, 5.28],
      [
        [0.17, 0],
        [0.4, 0.02],
        [0.4, 0.05],
        [0.1, 0.12],
        [0, 0.12],
      ],
      fine ? 18 : 6,
      CUBE,
    )
    box(hat.hit, [0, 0, 0], 0.18, 0.18, 2.5)
    for (const [x, y] of [[114.2, 133.4], [158.5, 149.9], [206, 175.4]]) out.put(hat, on(x, y)) // prettier-ignore

    // bus stop Försterstraße: a shelter of brown steel and glass under a pale roof
    const stop = new Part(),
      s = stop.m,
      BROWN: Paint = { mat: 'paint', tint: '#40342d' },
      [SW, SD] = [2.1, 0.92]
    for (const x of fine ? [-SW + 0.05, -0.72, 0.72, SW - 0.05] : [-SW + 0.05, SW - 0.05]) for (const y of [-SD + 0.08, SD - 0.05]) if (y > 0 || Math.abs(x) > 1) box(s, [x, y, -0.2], 0.06, 0.06, 2.5, 0, BROWN)
    box(s, [0, 0, 2.3], 2 * SW + 0.24, 2 * SD + 0.3, 0.17, 0, { mat: 'paint', tint: '#b9b8b0' }, true)
    if (fine) {
      box(s, [0, 0, 2.24], 2 * SW - 0.06, 2 * SD - 0.1, 0.06, 0, BROWN, true)
      for (const z of [0.12, 1.02, 2.1]) {
        box(s, [0, SD - 0.05, z], 2 * SW - 0.1, 0.035, 0.045, 0, BROWN, true)
        for (const x of [-SW + 0.05, SW - 0.05]) box(s, [x, 0.02, z], 0.035, 2 * SD - 0.14, 0.045, 0, BROWN, true)
      }
      const glass = (a: V3, b: V3) => {
        const q: V3[] = [[a[0], a[1], 0.17], [b[0], b[1], 0.17], [b[0], b[1], 2.1], [a[0], a[1], 2.1]] // prettier-ignore
        stop.clear.face(q, 'plain')
        stop.clear.face([...q].reverse(), 'plain')
      }
      glass([-SW + 0.05, SD - 0.05, 0], [SW - 0.05, SD - 0.05, 0])
      for (const x of [-SW + 0.05, SW - 0.05]) glass([x, -SD + 0.08, 0], [x, SD - 0.05, 0])
      for (const y of [0.42, 0.56, 0.7]) box(s, [-0.35, y, 0.44], 2.4, 0.11, 0.035, 0, WOOD, true)
      for (const x of [-1.35, -0.35, 0.65]) box(s, [x, 0.56, -0.1], 0.05, 0.3, 0.54, 0, BROWN)
      stop.signs.push({ text: 'Försterstr.', at: [-0.9, -SD - 0.16, 2.385], bearing: 180, w: 0.95, h: 0.13, kind: 'letters', fg: '#33302c' })
    }
    box(stop.hit, [0, SD - 0.05, 0], 2 * SW, 0.08, 2.4)
    for (const x of [-SW + 0.05, SW - 0.05]) box(stop.hit, [x, 0, 0], 0.08, 2 * SD, 2.4)
    out.put(stop, on(238, 207.35), Math.atan2(1.9, 3.9))
    if (!fine) return out

    // its sign: a green H on yellow, the timetable beside it
    const h = new Part()
    tube(h.m, [[0, 0, -0.2], [0, 0, 3.05]], 0.045, 8, CUBE, true) // prettier-ignore
    for (const k of [1, -1]) {
      const y = k * -0.03,
        ring = (R: number, d: number, p: Paint) =>
          h.m.face(
            Array.from({ length: 24 }, (_, i): V3 => [0.33 + Math.cos((k * i * 6.2832) / 24) * R, y - k * d, 2.72 + Math.sin((k * i * 6.2832) / 24) * R]),
            p,
          ),
        bar = (x0: number, z0: number, x1: number, z1: number, d: number, p: Paint) =>
          h.m.face(
            (k > 0 ? [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] : [[x1, z0], [x0, z0], [x0, z1], [x1, z1]]).map(([x, z]): V3 => [x, y - k * d, z]), // prettier-ignore
            p,
          )
      bar(0.06, 2.33, 0.6, 3.0, 0, WHITE)
      bar(-0.6, 2.33, -0.06, 3.0, 0, { mat: 'paint', tint: '#cfd3d4' })
      bar(0.06, 2.4, 0.6, 2.47, 0.004, RED)
      for (let i = 0; i < 6; i++) bar(-0.57, 2.42 + i * 0.09, -0.1, 2.43 + i * 0.09, 0.004, BLUE)
      const GREEN: Paint = { mat: 'paint', tint: '#1f7a43' }
      ring(0.215, 0.004, GREEN)
      ring(0.17, 0.006, YELLOW)
      bar(0.24, 2.62, 0.285, 2.82, 0.008, GREEN)
      bar(0.375, 2.62, 0.42, 2.82, 0.008, GREEN)
      bar(0.285, 2.7, 0.375, 2.745, 0.008, GREEN)
    }
    box(h.hit, [0, 0, 0], 0.12, 0.12, 2.6)
    out.put(h, on(234.8, 204.7), facing(240))

    // ---- signs of the traffic
    const plate = new Part()
    tube(plate.m, [[0, 0, -0.2], [0, 0, 2.52]], 0.03, 8, GALV, true) // prettier-ignore
    shared(plate.m, 2.3)
    box(plate.hit, [0, 0, 0], 0.1, 0.1, 2.4)
    out.put(plate, on(26, 129.55), facing(70))
    const high = new Part()
    shared(high.m, 2.72)
    out.put(high, on(79.2, 140.94), facing(100))
    const halt = new Part()
    tube(halt.m, [[0, 0, -0.2], [0, 0, 3.52]], 0.03, 8, GALV, true) // prettier-ignore
    disc(halt.m, 3.28, 0.21, BLUE, RED)
    stroke(halt.m, 3.28, [-0.13, -0.13], [0.13, 0.13], 0.045, RED)
    stroke(halt.m, 3.28, [-0.13, 0.13], [0.13, -0.13], 0.045, RED, 0.06)
    box(halt.m, [0, -0.045, 2.83], 0.42, 0.012, 0.2, 0, WHITE, true)
    box(halt.hit, [0, 0, 0], 0.1, 0.1, 2.4)
    out.put(halt, on(71.6, 137.35), facing(110))
    out.put(halt, on(89.8, 126.4), facing(250))
    out.put(plate, on(88.4, 123.6), facing(252))

    // the yellow direction sign faces those who drive west
    const guide = new Part(),
      g = guide.m
    for (const x of [-0.42, 0.42]) tube(g, [[x, 0.05, -0.2], [x, 0.05, 4.35]], 0.045, 8, GALV, true) // prettier-ignore
    for (const [z, h] of [[2.42, 0.36], [2.84, 0.76], [3.66, 0.54]]) box(g, [0, 0, z], 1.62, 0.03, h, 0, YELLOW, true) // prettier-ignore
    box(g, [0, -0.018, 2.48], 0.92, 0.004, 0.24, 0, BLUE)
    box(g, [0.18, -0.018, 3.09], 1.12, 0.004, 0.44, 0, BLUE)
    const line = (text: string, x: number, z: number, w: number, h: number, fg: string) =>
      guide.signs.push({ text, at: [x, -0.026, z], bearing: 180, w, h, kind: 'letters', fg })
    line('↑', -0.62, 3.93, 0.3, 0.34, '#15181a')
    line('Coesfeld', 0.1, 4.05, 0.9, 0.17, '#15181a')
    line('MS-Roxel', 0.1, 3.82, 0.9, 0.17, '#15181a')
    line('←', -0.62, 3.24, 0.32, 0.34, '#15181a')
    line('A 1  Dortmund', 0.18, 3.42, 1.02, 0.17, '#ffffff')
    line('A 43', -0.1, 3.2, 0.5, 0.17, '#ffffff')
    line('B 54  Hamm', 0.05, 2.95, 0.9, 0.15, '#15181a')
    line('A 1  Bremen', 0, 2.6, 0.86, 0.18, '#ffffff')
    line('→', 0.63, 2.6, 0.3, 0.3, '#15181a')
    box(guide.hit, [0, 0.05, 0], 0.95, 0.12, 2.6)
    out.put(guide, on(39.4, 128.35), facing(72))

    // ---- steel posts between cyclists and people on foot, a few with red and white tape
    const post = new Part(),
      taped = new Part()
    box(post.m, [0, 0, -0.2], 0.065, 0.045, 1.15, 0, GALV)
    box(post.hit, [0, 0, 0], 0.08, 0.08, 0.95)
    tube(taped.m, [[0, 0, -0.2], [0, 0, 0.74]], 0.075, 10, { mat: 'metal', tint: '#6d6158' }) // prettier-ignore
    tube(taped.m, [[0, 0, 0.74], [0, 0, 0.84]], 0.077, 10, WHITE) // prettier-ignore
    tube(taped.m, [[0, 0, 0.84], [0, 0, 0.97]], 0.077, 10, RED) // prettier-ignore
    lathe(taped.m, [0, 0, 0.97], [[0.077, 0], [0.07, 0.05], [0, 0.06]], 10, { mat: 'metal', tint: '#6d6158' }) // prettier-ignore
    box(taped.hit, [0, 0, 0], 0.16, 0.16, 1)
    const r = random('posts')
    for (const [x, y] of [
      [48.3, 132.1], [51.4, 132.9], [54.5, 133.75], [57.6, 134.55], [60.65, 135.35], [63.68, 136.17], [66.1, 137.26], [71.75, 139.44], [74.8, 140.45],
      [87.43, 143.6], [90.39, 144.86], [93.3, 145.95], [96.25, 147], [99.2, 148.05], [102.2, 149.1], [105.2, 150.2],
    ]) out.put(post, on(x, y), 1.2 + r.range(-0.2, 0.2)) // prettier-ignore
    for (const [x, y] of [[75.98, 136.07], [83.02, 138.5], [44.2, 131.7], [31.1, 217.4], [34.9, 221.4], [34.5, 220], [84.6, 166.6], [88.7, 169.6]]) out.put(taped, on(x, y)) // prettier-ignore

    // ---- signs of the university: a dark stele at the path to the CIT, a plate on the wall, and the old one of the faculty
    const text = (p: Part, t: string, at: V3, w: number, h: number, fg = '#e8ebec', bearing = 180) => p.signs.push({ text: t, at, bearing, w, h, kind: 'letters', fg })
    const stele = new Part()
    box(stele.m, [0, 0, -0.1], 1, 0.15, 2.62, 0, NIGHT)
    box(stele.hit, [0, 0, 0], 1, 0.16, 2.5)
    for (const s of [1, -1]) {
      const d = s * -0.085,
        b = s > 0 ? 180 : 0,
        u = (x: number) => x * s
      for (const [z, w] of [[2.27, 0.3], [2.235, 0.3], [2.2, 0.3]]) box(stele.m, [u(-0.16), s * -0.077, z], w, 0.006, 0.012, 0, WHITE) // prettier-ignore
      text(stele, 'Universität\nMünster', [u(0.21), d, 2.24], 0.36, 0.13, undefined, b)
      text(stele, 'Einsteinstraße', [u(0.26), d, 1.98], 0.36, 0.055, undefined, b)
      text(stele, '60', [u(0.3), d, 1.86], 0.26, 0.17, undefined, b)
      text(stele, 'CIT', [u(-0.24), d, 1.52], 0.3, 0.13, undefined, b)
      text(stele, 'Service und Beratung', [u(-0.13), d, 1.43], 0.5, 0.05, undefined, b)
      for (const [x, z, w, h] of [[0.22, 1.12, 0.14, 0.09], [0.32, 1.0, 0.12, 0.07], [0.26, 0.86, 0.1, 0.1]]) for (const [a, c, e, f] of [[0, 0, w, 0.008], [0, h, w, 0.008], [-w / 2, 0, 0.008, h], [w / 2, 0, 0.008, h]]) box(stele.m, [u(x + a), s * -0.077, z + c], e, 0.006, f, 0, WHITE) // prettier-ignore
    }
    out.put(stele, on(82.75, 145.65), facing(100))

    const name = new Part()
    box(name.m, [0, 0, 0], 1.5, 0.035, 0.6, 0, NIGHT, true)
    for (const z of [0.47, 0.44, 0.41]) box(name.m, [-0.55, -0.02, z], 0.18, 0.006, 0.01, 0, WHITE)
    text(name, 'Universität\nMünster', [-0.3, -0.026, 0.445], 0.28, 0.1)
    text(name, 'CIT', [-0.56, -0.026, 0.16], 0.24, 0.115)
    text(name, 'Service und Beratung', [-0.22, -0.026, 0.135], 0.4, 0.045)
    text(name, 'Einsteinstraße', [0.35, -0.026, 0.135], 0.28, 0.045)
    text(name, '60', [0.6, -0.026, 0.165], 0.22, 0.14)
    out.put(name, [76.42 + 0.27 * Math.sin(2.65) - O[0], 142.72 - 0.27 * Math.cos(0.49) - O[1], groundAt(76.4, 142.7) - Z + 0.36], angle([75.25, 142.15], [77.4, 143.3]))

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
    for (const [x, y] of [[61.7, 159.5], [45.2, 160.1], [76.5, 159.5], [92.7, 162.5], [38.9, 134.4], [24.2, 148.6], [31, 197.3]]) out.put(light, on(x, y)) // prettier-ignore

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
    out.put(note, on(56.75, 160))
    const slope = new Part()
    box(slope.m, [0, 0, -0.2], 0.05, 0.05, 1.05, 0, GALV)
    slope.m.face([[-0.3, -0.2, 0.8], [0.3, -0.2, 0.8], [0.3, 0.16, 0.98], [-0.3, 0.16, 0.98]], WHITE) // prettier-ignore
    slope.m.face([[-0.3, 0.16, 0.975], [0.3, 0.16, 0.975], [0.3, -0.2, 0.795], [-0.3, -0.2, 0.795]], GALV) // prettier-ignore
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
    box(m, [well[0], well[1], well[2] + 0.07], 5.8, 1.05, 0.012, 0, { mat: 'metal', tint: '#2b2e2f' })
    for (let i = 0; i <= 28; i++) box(m, [well[0] - 2.9 + (i * 5.8) / 28, well[1], well[2] + 0.082], 0.02, 1.05, 0.014, 0, GALV)
    const cover = new Part()
    lathe(cover.m, [0, 0, -0.1], [[0.41, 0], [0.41, 0.108], [0.33, 0.112]], 24, { mat: 'concrete', tint: '#6f6e6a' }) // prettier-ignore
    lathe(cover.m, [0, 0, -0.1], [[0.33, 0.112], [0.32, 0.109], [0, 0.11]], 24, { mat: 'metal', tint: '#3f4140' }) // prettier-ignore
    for (const [x, y] of [[89.3, 132.32], [69, 129.6], [109.6, 139.3], [146.3, 153.5], [186, 171.4], [226.4, 192.2], [48.4, 120.3]]) out.put(cover, on(x, y, -0.12)) // prettier-ignore

    // ---- bottle banks on the south side, the bins of the houses behind
    const bank = (tint: string) => {
      const p = new Part()
      box(p.m, [0, 0, 0.08], 1.5, 1.3, 1.35, 0, { mat: 'paint', tint }, true)
      box(p.m, [0, 0, 0], 1.3, 1.1, 0.08, 0, CUBE)
      prism(p.m, [[-0.75, -0.5], [0.75, -0.5], [0.75, 0.5], [-0.75, 0.5]], 1.43, 1.68, { mat: 'paint', tint }) // prettier-ignore
      
      for (const x of [-0.38, 0.38]) box(p.m, [x, -0.655, 1.1], 0.24, 0.02, 0.2, 0, CUBE, true)
      box(p.hit, [0, 0, 0], 1.5, 1.3, 1.7)
      return p
    }
    out.put(bank('#b9bdbb'), on(150.2, 147.1), facing(336))
    out.put(bank('#3d7a4c'), on(152.4, 148.1), facing(336))
    out.put(bank('#2f5c96'), on(154.3, 149), facing(336))
    return out
  },
})
