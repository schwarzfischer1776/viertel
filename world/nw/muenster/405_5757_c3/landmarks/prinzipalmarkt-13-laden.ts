// The bakery in the arcade of Prinzipalmarkt 13: a pale wall with two shop windows and a glass door, and behind them one real
// room, because one walks past it at arm's length. Counter and shelves full of loaves stand opposite the door, two small
// tables at the left window. Name and goods are made up; what is sold there in the photos is left out.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, tube } from '../../../../../kit/shapes.ts'
import { shine } from './markt-laden.ts'

const paint = (tint: string): Paint => ({ mat: 'paint', tint }),
  OAK = paint('#a07d55'),
  DARK = paint('#3a322b'),
  CREAM = paint('#d9d2c2'),
  FRAME: Paint = { mat: 'metal', tint: '#3b3129' },
  CRUST = ['#a8713a', '#8f5a2c', '#b98549', '#7d4b26', '#c4975a'] as const
type Hole = { u0: number; u1: number; v0: number; v1: number; posts?: number[]; beam?: number; door?: boolean }
const HOLES: Hole[] = [
  { u0: 0.62, u1: 3.3, v0: 0.52, v1: 2.78, posts: [1.96], beam: 2.3 },
  { u0: 4.12, u1: 6.62, v0: 0.02, v1: 2.78, posts: [4.62, 6.12], beam: 2.3, door: true },
  { u0: 7.25, u1: 9.55, v0: 0.52, v1: 2.78, posts: [8.4], beam: 2.3 },
]
/** Loaf of bread, `a` long and `b` wide: a flat-bottomed lens with soft light. */
function loaf(a: number, b: number, h: number, tint: string): Part {
  const out = new Part(),
    n = 7
  out.m.paint(paint(tint)).sheet(3, n + 1, (r, c) => {
    const t = (c / n) * Math.PI * 2,
      [k, z] = [[1, 0.25], [0.8, 0.75], [0, 1]][r],
      [x, y] = [Math.cos(t), Math.sin(t)],
      up = [0.15, 0.6, 1][r],
      s = Math.sqrt(1 - up * up)
    return { p: [x * a * k, y * b * k, z * h], n: [x * s, y * s, up], u: x, v: y }
  })
  return out
}
/** Small round table with two chairs. */
function table(): Part {
  const out = new Part(),
    m = out.m
  lathe(m, [0, 0, 0], [[0.2, 0], [0.03, 0.03], [0.03, 0.72]], 7, DARK)
  lathe(m, [0, 0, 0.72], [[0.34, 0], [0.34, 0.03], [0.001, 0.032]], 12, OAK)
  for (const s of [-1, 1]) {
    box(m, [s * 0.6, 0.05, 0.43], 0.38, 0.4, 0.035, 0, OAK, true)
    box(m, [s * 0.78, 0.05, 0.62], 0.025, 0.4, 0.26, 0, OAK, true)
    for (const [x, y] of [[-0.16, -0.12], [0.16, -0.12], [-0.16, 0.22], [0.16, 0.22]]) tube(m, [[s * (0.6 + x), y, 0], [s * (0.6 + x), y, s * x > 0 ? 0.64 : 0.43]], 0.014, 4, DARK)
    lathe(m, [s * 0.14, -0.08, 0.752], [[0.06, 0], [0.025, 0.006], [0.036, 0.06]], 7, CREAM)
  }
  return out
}
/** Cake on a stand. */
function cake(tint: string, h: number): Part {
  const out = new Part()
  lathe(out.m, [0, 0, 0], [[0.075, 0], [0.018, 0.02], [0.018, h], [0.15, h + 0.01], [0.15, h + 0.022]], 9, CREAM)
  lathe(out.m, [0, 0, h + 0.022], [[0.12, 0], [0.12, 0.075], [0.001, 0.085]], 10, paint(tint))
  return out
}
export function bakery(out: Part, o: { L: number; D: number; top: number; wall: Paint }, fine: boolean) {
  const { L, D, top } = o,
    f = new Face([0, D, 0], [0, -1, 0]),
    m = out.m,
    rect = (h: Hole): V3[] => [f.at(h.u0, h.v0), f.at(h.u1, h.v0), f.at(h.u1, h.v1), f.at(h.u0, h.v1)],
    whole = [f.at(0, -0.3), f.at(L, -0.3), f.at(L, top), f.at(0, top)]
  m.face(whole, o.wall, fine ? HOLES.map(rect) : [])
  out.hit.face(whole)
  if (!fine) {
    for (const h of HOLES) out.panes.add(f, h.u0, h.v0, h.u1, h.v1, 0.02, { w: 1, h: 1, sill: 0, sashes: 2, transom: 0, bars: [1, 1], frame: '#3b3129', fw: 0.06, deep: 0.1, arch: 0, room: 'shop' }, 0.4)
    return
  }
  for (const h of HOLES) glazing(out, f, h, o.wall)
  // a plinth of dark stone, and one low step before the door
  for (const [a, b] of [[0.17, 4.02], [6.72, L]] as V2[]) f.panel(m, a, -0.3, b, 0.36, 0.014, { mat: 'stone', tint: '#6d665c' })
  // name on the wall, two small lamps above it
  out.signs.push({ text: 'Backhaus am Turm', at: f.at(5.37, 3.1, 0.02), bearing: 180, w: 2.5, h: 0.24, kind: 'letters', fg: '#5b4630' })

  // ---- the room
  const inside = new Part(),
    i = inside.m,
    r = random('bakery13'),
    [x0, x1, y0, y1, z1] = [0.66, 9.7, D + 0.14, D + 3.7, 2.98],
    shade = (q: V3) => 0.7 + 0.3 / (1 + Math.max(0, q[1] - y0) * 0.5)
  for (let k = 0; k < 14; k++) {
    const [a, b] = [x0 + ((x1 - x0) * k) / 14, x0 + ((x1 - x0) * (k + 1)) / 14]
    i.face([[a, y0 - 0.1, 0.01], [b, y0 - 0.1, 0.01], [b, y1, 0.01], [a, y1, 0.01]], { mat: 'paint', tint: '#8b6a49', k: r.range(0.88, 1.06) }, [], shade)
  }
  i.face([[x0, y1, z1], [x1, y1, z1], [x1, y0, z1], [x0, y0, z1]], { mat: 'plaster', tint: '#dedbd3' }, [], shade)
  i.paint({ mat: 'plaster', tint: '#c7b08c' })
  i.face([[x0, y1, 0], [x1, y1, 0], [x1, y1, z1], [x0, y1, z1]], undefined, [], shade)
  i.face([[x0, y0, 0], [x0, y1, 0], [x0, y1, z1], [x0, y0, z1]], undefined, [], shade)
  i.face([[x1, y1, 0], [x1, y0, 0], [x1, y0, z1], [x1, y1, z1]], undefined, [], shade)
  // wainscot and a rail over it, a board without writing
  box(i, [2.35, y1 - 0.02, 0], 3.7, 0.04, 1.05, 0, paint('#7a5c40'))
  box(i, [2.35, y1 - 0.04, 1.05], 3.7, 0.08, 0.035, 0, OAK)
  box(i, [2.3, y1 - 0.02, 1.5], 1.5, 0.03, 0.85, 0, paint('#2f3533'), true)
  box(i, [2.3, y1 - 0.015, 1.46], 1.6, 0.03, 0.93, 0, OAK, true)
  // shelves with bread
  const loaves = CRUST.map((t, k) => loaf([0.15, 0.13, 0.2, 0.12, 0.17][k], [0.1, 0.12, 0.075, 0.11, 0.09][k], [0.1, 0.11, 0.08, 0.1, 0.09][k], t)),
    [sx0, sx1] = [4.7, 9.3]
  for (let k = 0; k <= 3; k++) box(i, [sx0 + ((sx1 - sx0) * k) / 3, y1 - 0.18, 0.4], 0.04, 0.34, 2.0, 0, OAK)
  for (const z of [0.95, 1.3, 1.65, 2.0]) {
    box(i, [(sx0 + sx1) / 2, y1 - 0.18, z - 0.03], sx1 - sx0, 0.34, 0.03, 0, OAK, true)
    let x = sx0 + 0.2
    while (x < sx1 - 0.15) {
      const k = Math.floor(r() * 5)
      if (r() < 0.9) inside.put(loaves[k], [x, y1 - 0.2 + r.range(-0.03, 0.03), z], r.range(-0.25, 0.25))
      x += [0.36, 0.33, 0.44, 0.3, 0.4][k]
    }
  }
  // the counter: wood below, a pale top, trays of rolls
  box(i, [7.1, y1 - 1.35, 0], 4.4, 0.62, 0.92, 0, paint('#7a5c40'))
  box(i, [7.1, y1 - 1.35, 0.92], 4.5, 0.7, 0.045, 0, CREAM)
  for (let k = 0; k < 5; k++) i.face([[5.05 + k * 0.86, y1 - 1.675, 0.12], [5.75 + k * 0.86, y1 - 1.675, 0.12], [5.75 + k * 0.86, y1 - 1.675, 0.8], [5.05 + k * 0.86, y1 - 1.675, 0.8]], paint('#8b6b4b'))
  const roll = loaf(0.055, 0.045, 0.05, '#c1925a')
  for (const x of [5.5, 6.5, 8.2]) {
    box(i, [x, y1 - 1.45, 0.965], 0.62, 0.36, 0.02, 0, paint('#b7b2a6'))
    for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) inside.put(roll, [x - 0.22 + a * 0.145, y1 - 1.55 + b * 0.18, 0.98])
  }
  // till
  box(i, [7.4, y1 - 1.35, 0.965], 0.34, 0.3, 0.12, 0, paint('#2c2d30'))
  box(i, [7.4, y1 - 1.28, 1.08], 0.3, 0.03, 0.24, 0, paint('#2c2d30'))
  // tables at the left window, cakes and baskets in the windows
  const t = table()
  inside.put(t, [1.55, y0 + 1.75, 0], 0.15)
  inside.put(t, [3.1, y0 + 2.1, 0], -0.2)
  for (const h of [HOLES[0], HOLES[2]]) box(i, [(h.u0 + h.u1) / 2, y0 + 0.24, 0], h.u1 - h.u0 + 0.1, 0.56, 0.45, 0, OAK)
  const cakes = ['#8a5230', '#d8b06a', '#6b3a30'].map((c, k) => cake(c, [0.16, 0.26, 0.1][k]))
  for (const [k, x] of [7.6, 8.05, 8.75, 9.2].entries()) inside.put(cakes[k % 3], [x, y0 + 0.24 + (k % 2) * 0.08, 0.45])
  for (const x of [1.05, 1.7, 2.3, 2.9]) {
    box(i, [x, y0 + 0.24, 0.45], 0.48, 0.34, 0.12, 0, paint('#94703f'))
    for (const [dx, dy, k] of [[-0.12, 0.05, 0], [0.12, 0.06, 4], [0, -0.08, 2]]) inside.put(loaves[k], [x + dx, y0 + 0.24 + dy, 0.54], dx * 3)
  }
  // lamps: three over the counter, two over the tables, and small ones in the ceiling
  for (const [x, y] of [[5.6, y1 - 1.35], [7.1, y1 - 1.35], [8.6, y1 - 1.35], [1.55, y0 + 1.75], [3.1, y0 + 2.1]] as V2[]) {
    tube(i, [[x, y, 2.05], [x, y, z1]], 0.006, 3, DARK)
    lathe(i, [x, y, 1.84], [[0.16, 0], [0.06, 0.16], [0.02, 0.21]], 8, paint('#6d5637'))
    lathe(i, [x, y, 1.855], [[0.001, 0], [0.12, 0.01]], 8, { mat: 'glow', tint: '#ffd79c' })
  }
  for (const y of [y0 + 0.7, y0 + 1.9]) for (let x = 1.2; x < x1; x += 1.6) lathe(i, [x, y, z1 - 0.012], [[0.001, 0], [0.06, 0]], 6, { mat: 'glow', tint: '#ffd79c' })
  out.put(shine(inside), [0, 0, 0.1])
  // hidden skins behind and above the room keep the sun out of its corners
  const skin = (q: V3[]) => m.face(q, { mat: 'plaster', tint: '#8a857b' })
  const [a, b] = [0.42, x1 + 0.3]
  for (const e of [0.2, 0.4]) skin([[a, y1 + e, z1 + e], [b, y1 + e, z1 + e], [b, y0 - 0.1, z1 + e], [a, y0 - 0.1, z1 + e]])
  skin([[a, y1 + 0.2, 0], [a, y1 + 0.2, z1 + 0.4], [b, y1 + 0.2, z1 + 0.4], [b, y1 + 0.2, 0]])
}
/** One opening: reveal, metal frame, posts, a beam under the fanlight, clear glass; the door with its handles. */
function glazing(out: Part, f: Face, h: Hole, wall: Paint) {
  const m: Mesh = out.m,
    { u0, u1, v0, v1 } = h,
    e = -0.12,
    w = 0.055,
    B = (a: number, c: number, g: number, k: number, front = e + 0.05) => f.block(m, a, c, g, k, e - 0.02, front, FRAME)
  for (const [p, q] of [[[u0, v0], [u1, v0]], [[u1, v0], [u1, v1]], [[u1, v1], [u0, v1]], [[u0, v1], [u0, v0]]] as [V2, V2][]) m.face([f.at(...p, 0), f.at(...q, 0), f.at(...q, e), f.at(...p, e)], wall)
  B(u0, v0, u0 + w, v1)
  B(u1 - w, v0, u1, v1)
  B(u0 + w, v1 - w, u1 - w, v1)
  B(u0 + w, v0, u1 - w, v0 + (h.door ? 0.1 : w))
  for (const u of h.posts ?? []) B(u - w / 2, v0 + w, u + w / 2, v1 - w, e + 0.045)
  if (h.beam) B(u0 + w, h.beam - w / 2, u1 - w, h.beam + w / 2, e + 0.04)
  if (!h.door) f.block(m, u0 - 0.05, v0 - 0.05, u1 + 0.05, v0 + 0.012, -0.08, 0.05, { mat: 'stone', tint: '#8f8779' })
  else {
    const c = (u0 + u1) / 2
    B(c - 0.05, v0 + 0.1, c + 0.05, h.beam ?? v1, e + 0.045)
    for (const s of [-1, 1]) tube(m, [f.at(c + s * 0.11, 0.85, e + 0.05), f.at(c + s * 0.11, 0.88, e + 0.095), f.at(c + s * 0.11, 1.5, e + 0.095), f.at(c + s * 0.11, 1.53, e + 0.05)], 0.014, 5, { mat: 'metal', tint: '#b9a27a' })
  }
  out.clear.face([f.at(u0 + w, v0 + w, e + 0.01), f.at(u1 - w, v0 + w, e + 0.01), f.at(u1 - w, v1 - w, e + 0.01), f.at(u0 + w, v1 - w, e + 0.01)], 'plain')
}
