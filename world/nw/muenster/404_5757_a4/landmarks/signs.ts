// Lamps, street names and signs of Hittorfstraße. The street goes on in block 404_5758_a1, and most of these are the same things, copied from its
// `schilder.ts` so that both halves of the street look alike; places and heights are measured here.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, tube } from '../../../../../kit/shapes.ts'

const paint = (tint: string): Paint => ({ mat: 'paint', tint }),
  WHITE = paint('#dcdedb'),
  BLACK = paint('#1b1d1e'),
  BLUE = paint('#17396e'),
  RED = paint('#5a141a'),
  BACK: Paint = { mat: 'metal', tint: '#969b9c' },
  /** The back of a plate that hangs in a frame. */ REAR = paint('#2c3033')
/** A flat shape that faces south, `d` before the pole. */
const flat = (m: Mesh, ring: readonly V2[], d: number, p: Paint) =>
  m.face(
    ring.map(([x, z]): V3 => [x, -d, z]),
    p,
  )
const oblong = (x0: number, z0: number, x1: number, z1: number): V2[] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
]
const round = (x: number, z: number, r: number, n = 26) =>
  Array.from({ length: n }, (_, i): V2 => [x + Math.cos((i / n) * 6.2832) * r, z + Math.sin((i / n) * 6.2832) * r])
/** A stroke from a to b. */
function stroke(m: Mesh, a: V2, b: V2, w: number, d: number, p: Paint) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n: V2 = [(-(b[1] - a[1]) / l) * w * 0.5, ((b[0] - a[0]) / l) * w * 0.5]
  flat(m, [[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]], d, p) // prettier-ignore
}
const wheel = (m: Mesh, x: number, z: number, r: number, w: number, d: number, p: Paint) => {
  const ring = round(x, z, r, 12)
  ring.forEach((q, i) => stroke(m, q, ring[(i + 1) % 12], w, d, p))
}
/** A plate with a black line just inside its edge. */
function plate(m: Mesh, x: number, z: number, w: number, h: number) {
  box(m, [x, -0.045, z], w, 0.012, h, 0, WHITE, true)
  flat(m, oblong(x - w / 2 + 0.012, z + 0.012, x + w / 2 - 0.012, z + h - 0.012), 0.055, BLACK)
  flat(m, oblong(x - w / 2 + 0.024, z + 0.024, x + w / 2 - 0.024, z + h - 0.024), 0.059, WHITE)
  // dark behind, with a pale rim
  m.face(
    oblong(x - w / 2 + 0.015, z + 0.015, x + w / 2 - 0.015, z + h - 0.015)
      .reverse()
      .map(([a, b]): V3 => [a, -0.0315, b]),
    REAR,
  )
}
const pole = (p: Part, h: number, r = 0.03, band = false) => {
  tube(p.m, [[0, 0, -0.25], [0, 0, h]], r, 8, BACK, true) // prettier-ignore
  box(p.hit, [0, 0, 0], 0.1, 0.1, 2.4)
  if (!band) return
  // red and white at the height of a cyclist's eyes
  tube(p.m, [[0, 0, 1.1], [0, 0, 1.24]], r + 0.003, 8, WHITE) // prettier-ignore
  tube(p.m, [[0, 0, 1.24], [0, 0, 1.38]], r + 0.003, 8, RED) // prettier-ignore
}
/** The white bicycle on its blue disc with the word below it; `k` is its size beside the large sign. */
function disc(p: Part, z: number, k: number) {
  const m = p.m,
    q = ([x, y]: V2): V2 => [x * k, z + y * k]
  flat(m, round(0, z, 0.215 * k), 0.063, BLUE)
  for (const x of [-0.1, 0.1]) wheel(m, x * k, z - 0.035 * k, 0.058 * k, 0.012 * k, 0.067, WHITE)
  for (const [a, b] of [[[-0.1, -0.035], [-0.055, 0.045]], [[-0.055, 0.045], [0.06, 0.045]], [[0.06, 0.045], [-0.005, -0.035]], [[-0.005, -0.035], [-0.055, 0.045]], [[0.1, -0.035], [0.055, 0.075]], [[0.055, 0.075], [0.085, 0.08]], [[-0.07, 0.07], [-0.035, 0.07]], [[-0.055, 0.045], [-0.052, 0.07]]] as [V2, V2][]) stroke(m, q(a), q(b), 0.012 * k, 0.067, WHITE) // prettier-ignore
  p.signs.push({
    text: 'Fahrradstraße',
    at: [0, -0.068, z - 0.32 * k],
    bearing: 180,
    w: 0.52 * k,
    h: 0.085 * k,
    kind: 'letters',
    fg: '#1b1d1e',
  })
}
/** The large one on its own pole before no. 14, for those who come from the south: motorcycles and cars may use the street too. */
export function cycleStreetPost(): Part {
  const p = new Part(),
    m = p.m
  pole(p, 3.16)
  plate(m, 0, 2.3, 0.7, 0.86)
  disc(p, 2.84, 1.2)
  plate(m, 0, 1.88, 0.7, 0.4)
  stroke(m, [-0.28, 2.08], [0.06, 2.08], 0.014, 0.063, BLACK)
  // a motorcycle above the line, a car below it
  for (const x of [-0.2, -0.03]) wheel(m, x, 2.145, 0.032, 0.014, 0.063, BLACK)
  for (const [a, b] of [[[-0.2, 2.145], [-0.12, 2.19]], [[-0.12, 2.19], [-0.05, 2.19]], [[-0.05, 2.19], [-0.03, 2.145]], [[-0.13, 2.17], [-0.05, 2.16]]] as [V2, V2][]) stroke(m, a, b, 0.026, 0.063, BLACK) // prettier-ignore
  flat(m, [[-0.23, 1.965], [0.01, 1.965], [0.01, 2.0], [-0.03, 2.01], [-0.06, 2.045], [-0.16, 2.045], [-0.19, 2.01], [-0.23, 2.0]], 0.063, BLACK) // prettier-ignore
  for (const x of [-0.18, -0.04]) flat(m, round(x, 1.96, 0.022, 10), 0.066, BLACK)
  p.signs.push({ text: 'frei', at: [0.19, -0.068, 2.08], bearing: 180, w: 0.2, h: 0.13, kind: 'letters', fg: '#1b1d1e' })
  return p
}
/** A dead end, but not for those on foot or on a bicycle. */
export function deadEnd(): Part {
  const p = new Part(),
    m = p.m,
    [x, z, h] = [0.21, 2.42, 0.58]
  pole(p, 3.04)
  box(m, [0, -0.045, z], 2 * x, 0.012, h, 0, WHITE, true)
  flat(m, oblong(-x + 0.012, z + 0.012, x - 0.012, z + h - 0.012), 0.055, BLUE)
  flat(m, oblong(-0.03, z + 0.05, 0.03, z + 0.29), 0.059, WHITE)
  flat(m, oblong(-0.1, z + 0.29, 0.1, z + 0.345), 0.059, RED)
  flat(m, oblong(-x + 0.03, z + 0.37, x - 0.03, z + h - 0.03), 0.059, WHITE)
  // someone walking, a bicycle
  flat(m, round(-0.1, z + 0.52, 0.014, 8), 0.063, BLACK)
  for (const [a, b] of [[[-0.1, 0.5], [-0.1, 0.45]], [[-0.1, 0.45], [-0.125, 0.395]], [[-0.1, 0.45], [-0.08, 0.395]], [[-0.1, 0.49], [-0.07, 0.455]], [[0.02, 0.42], [0.05, 0.47]], [[0.05, 0.47], [0.1, 0.47]], [[0.1, 0.47], [0.07, 0.42]], [[0.13, 0.42], [0.1, 0.49]]] as [V2, V2][]) stroke(m, [a[0], z + a[1]], [b[0], z + b[1]], 0.012, 0.063, BLACK) // prettier-ignore
  for (const u of [0.02, 0.13]) wheel(m, u, z + 0.42, 0.026, 0.008, 0.063, BLACK)
  return p
}
/** The kit puts up blue boards with the names of the streets by itself, here on the very post that stands there, and a block cannot change them. In Münster
 *  names are black on white: so each blue board gets a white box round it. [text, x, y, height above the sea, bearing it faces, length] */
const BOARDS: [string, number, number, number, number, number][] = [
  ['Sertürnerstraße', 185.637, 7.448, 65.029, 150.4, 1.63],
  ['Hittorfstraße', 185.974, 8.509, 64.779, 57.5, 1.434],
]
export function overBlue(out: Part) {
  for (const [text, x, y, z, bearing, w] of BOARDS) {
    box(out.m, [x, y, z - 0.125], w + 0.03, 0.034, 0.25, (-bearing * Math.PI) / 180, WHITE, true)
    for (const s of [0, 180]) {
      const b = ((bearing + s) * Math.PI) / 180
      out.signs.push({ text, at: [x + Math.sin(b) * 0.019, y + Math.cos(b) * 0.019, z], bearing: (bearing + s) % 360, w: w * 0.86, h: 0.17, kind: 'letters', fg: '#1b1d1e' }) // prettier-ignore
    }
  }
}
/** No stopping, with the hours on a plate below where there are any. */
export function noStopping(hours = true): Part {
  const p = new Part(),
    z = 3.2,
    r = 0.21
  pole(p, 3.44)
  p.m.face(
    [...round(0, z, r)].reverse().map(([x, y]): V3 => [x, -0.036, y]),
    BACK,
  )
  flat(p.m, round(0, z, r), 0.045, RED)
  flat(p.m, round(0, z, r * 0.8), 0.049, BLUE)
  for (const s of [1, -1]) stroke(p.m, [-s * r * 0.62, z - r * 0.62], [s * r * 0.62, z + r * 0.62], 0.045, 0.053, RED)
  if (!hours) return p
  plate(p.m, 0, 2.54, 0.42, 0.4)
  for (const [i, w] of [0.28, 0.24, 0.3].entries())
    flat(p.m, oblong(-w / 2, 2.82 - i * 0.09, w / 2, 2.86 - i * 0.09), 0.063, paint('#3c4042'))
  return p
}
/** The street lamp of this quarter: a steel pole with a dark foot, a cup of frosted glass under a flat hat. Seven solved photos and the shadows in the
 *  aerial photo give 4.8 to 5.5 m; it stands at 5.05. The hat is 63 cm wide in four of them. The footpath of Einsteinstraße has slimmer ones: a
 *  narrow cup of clear glass on a long dark collar, the hat 53 cm. */
export function lantern(fine: boolean, slim = false): Part {
  const p = new Part(),
    n = fine ? 10 : 4,
    round = fine ? 16 : 6,
    FOOT = paint('#3a3b3a'),
    STEEL = paint('#8f9695'),
    HAT = paint('#5c5e5a')
  lathe(p.m, [0, 0, -0.2], [[0.078, 0], [0.078, 0.5]], n, FOOT) // prettier-ignore
  lathe(p.m, [0, 0, 0.3], [[0.072, 0], [0.068, 1.6], [0.052, 1.75], [0.039, 4.26]], n, STEEL) // prettier-ignore
  if (slim) {
    lathe(p.m, [0, 0, 4.5], [[0.039, 0], [0.047, 0.005], [0.047, 0.14], [0, 0.145]], n, FOOT) // prettier-ignore
    if (fine) {
      const cup: V2[] = [[0.045, 0], [0.062, 0.1], [0.1, 0.33]] // prettier-ignore
      lathe(p.clear, [0, 0, 4.64], cup, 14, 'plain') // prettier-ignore
      lathe(p.m, [0, 0, 4.64], [[0.016, 0], [0.016, 0.2], [0, 0.205]], 6, { mat: 'glow', tint: '#d6d6cc', k: 0.8 }) // prettier-ignore
      for (let i = 0; i < 4; i++) tube(p.m, [0, 1].map((k): V3 => [Math.cos(i * 1.571) * (0.047 + k * 0.054), Math.sin(i * 1.571) * (0.047 + k * 0.054), 4.64 + k * 0.33]), 0.0035, 4, paint('#a9aeac')) // prettier-ignore
    } else lathe(p.m, [0, 0, 4.64], [[0.045, 0], [0.1, 0.33]], 4, { mat: 'glow', tint: '#8d9184', k: 0.5 }) // prettier-ignore
    lathe(p.m, [0, 0, 4.96], [[0, 0.004], [0.258, 0], [0.265, 0.012], [0.25, 0.032], [0.15, 0.068], [0, 0.082]], round, HAT) // prettier-ignore
  } else {
    lathe(p.m, [0, 0, 4.54], [[0.039, 0], [0.09, 0.028], [0.098, 0.07]], n, paint('#39443c')) // prettier-ignore
    lathe(p.m, [0, 0, 4.61], [[0.098, 0], [0.122, 0.06], [0.135, 0.16], [0.147, 0.35]], fine ? 14 : 5, { mat: 'glow', tint: '#c4c6bd', k: 0.6 }) // prettier-ignore
    lathe(p.m, [0, 0, 4.95], [[0.147, 0], [0.308, 0.012], [0.316, 0.026], [0.3, 0.044], [0.15, 0.078], [0, 0.09]], round, HAT) // prettier-ignore
  }
  box(p.hit, [0, 0, 0], 0.4, 0.4, 2.6)
  return p
}
