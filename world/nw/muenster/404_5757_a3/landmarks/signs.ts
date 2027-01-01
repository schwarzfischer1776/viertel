// Lamps, street names and signs of Hittorfstraße. The street goes on in blocks 404_5757_a4 and 404_5758_a1, and some of these are the same things, copied
// from there so that the whole street looks alike; places and heights are measured here.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random, tube } from '../../../../../kit/shapes.ts'

export const paint = (tint: string): Paint => ({ mat: 'paint', tint }),
  WHITE = paint('#dcdedb'),
  BLACK = paint('#1b1d1e'),
  BLUE = paint('#17396e'),
  RED = paint('#5a141a'),
  BACK: Paint = { mat: 'metal', tint: '#969b9c' },
  /** The back of a plate that hangs in a frame. */ REAR = paint('#2c3033')
/** A flat shape that faces south, `d` before the pole. */
export const flat = (m: Mesh, ring: readonly V2[], d: number, p: Paint) =>
  m.face(
    ring.map(([x, z]): V3 => [x, -d, z]),
    p,
  )
export const oblong = (x0: number, z0: number, x1: number, z1: number): V2[] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
]
export const round = (x: number, z: number, r: number, n = 26) =>
  Array.from({ length: n }, (_, i): V2 => [x + Math.cos((i / n) * 6.2832) * r, z + Math.sin((i / n) * 6.2832) * r])
/** A stroke from a to b. */
export function stroke(m: Mesh, a: V2, b: V2, w: number, d: number, p: Paint) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n: V2 = [(-(b[1] - a[1]) / l) * w * 0.5, ((b[0] - a[0]) / l) * w * 0.5]
  flat(m, [[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]], d, p) // prettier-ignore
}
const wheel = (m: Mesh, x: number, z: number, r: number, w: number, d: number, p: Paint) => {
  const ring = round(x, z, r, 12)
  ring.forEach((q, i) => stroke(m, q, ring[(i + 1) % 12], w, d, p))
}
/** A plate with a black line just inside its edge. */
export function plate(m: Mesh, x: number, z: number, w: number, h: number) {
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
export const pole = (p: Part, h: number, r = 0.03, band = false) => {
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
/** The large one on its own pole at the mouth of the street, for those who come from Hüfferstraße: motorcycles and cars may use the street too. */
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
/** The large board the city has hung on a lamp of its cycle streets, drawn freely: who rides comes first, cars are guests. Faces south, centre at `z`. */
export function guests(z: number): Part {
  const p = new Part(),
    m = p.m,
    [W, H] = [0.49, 0.63],
    TEAL = paint('#a9cfca'),
    DEEP = paint('#1d5c6b'),
    CRIMSON = paint('#a3202b')
  box(m, [0, -0.075, z - H], 2 * W, 0.02, 2 * H, 0, WHITE, true)
  m.face(oblong(-W, z - H, W, z + H).reverse().map(([x, y]): V3 => [x, -0.063, y]), BACK) // prettier-ignore
  flat(m, oblong(-W + 0.03, z - H + 0.03, W - 0.03, z + H - 0.03), 0.088, TEAL)
  flat(m, [[-W + 0.03, z - H + 0.03], [W - 0.03, z - H + 0.03], [W - 0.03, z - 0.17], [-W + 0.03, z + 0.05]], 0.092, CRIMSON) // prettier-ignore
  // a car from the front left, someone on a bicycle on the right
  flat(m, [[-0.38, z - 0.14], [-0.03, z - 0.17], [-0.03, z - 0.03], [-0.09, z + 0.0], [-0.13, z + 0.1], [-0.32, z + 0.11], [-0.37, z + 0.01]], 0.096, DEEP) // prettier-ignore
  flat(m, [[-0.15, z + 0.015], [-0.17, z + 0.075], [-0.29, z + 0.08], [-0.32, z + 0.02]], 0.099, TEAL) // prettier-ignore
  for (const x of [-0.33, -0.1]) flat(m, round(x, z - 0.15, 0.035, 10), 0.099, DEEP)
  for (const x of [0.12, 0.35]) wheel(m, x, z - 0.24, 0.1, 0.018, 0.099, DEEP)
  for (const [a, b, w] of [[[0.12, -0.24], [0.19, -0.06], 0.02], [[0.19, -0.06], [0.33, -0.08], 0.02], [[0.33, -0.08], [0.35, -0.24], 0.02], [[0.22, -0.02], [0.24, 0.16], 0.13], [[0.22, 0], [0.27, -0.2], 0.06], [[0.24, 0.13], [0.35, 0.0], 0.045]] as [V2, V2, number][])
    stroke(m, [a[0], a[1] + z], [b[0], b[1] + z], w, 0.102, DEEP) // prettier-ignore
  flat(m, round(0.24, z + 0.24, 0.06, 14), 0.102, DEEP)
  for (const [text, x, y, w, h, fg] of [['FAHRRAD', -0.06, 0.47, 0.72, 0.15, '#1d5c6b'], ['Straße', -0.14, 0.32, 0.42, 0.13, '#a3202b'], ['AUTOS', -0.2, -0.33, 0.34, 0.1, '#e8e6e0'], ['ZU GAST', -0.18, -0.46, 0.4, 0.1, '#e8e6e0']] as const)
    p.signs.push({ text, at: [x, -0.1, z + y], bearing: 180, w, h, kind: 'letters', fg }) // prettier-ignore
  return p
}
/** Children on their way: the red triangle with a plate that names the kindergarten of the street. Lower tip at `z`. */
export function children(z: number): Part {
  const p = new Part(),
    m = p.m,
    tri = (r: number, d: number, paint: Paint) => flat(m, [[-r * 0.866, z + 0.26 - r / 2], [r * 0.866, z + 0.26 - r / 2], [0, z + 0.26 + r]], d, paint) // prettier-ignore
  tri(0.52, 0.06, paint('#8d1620'))
  tri(0.37, 0.064, WHITE)
  m.face([[0.45, -0.052, z], [-0.45, -0.052, z], [0, -0.052, z + 0.78]], BACK) // prettier-ignore
  // two small figures, hand in hand
  for (const [x, k] of [
    [-0.075, 1],
    [0.08, 0.86],
  ] as const) {
    flat(m, round(x, z + 0.16 + 0.245 * k, 0.026, 10), 0.068, BLACK)
    for (const [a, b, w] of [[[0, 0.21], [0, 0.11], 0.05], [[-0.005, 0.12], [-0.05, 0], 0.022], [[0.005, 0.12], [0.045, 0.005], 0.022], [[0, 0.2], [-0.065, 0.13], 0.018], [[0, 0.2], [0.065, 0.14], 0.018]] as [V2, V2, number][])
      stroke(m, [x + a[0] * k, z + 0.13 + a[1] * k], [x + b[0] * k, z + 0.13 + b[1] * k], w, 0.068, BLACK) // prettier-ignore
  }
  plate(m, 0, z - 0.3, 0.62, 0.24)
  p.signs.push({ text: 'Kindergarten', at: [0, -0.066, z - 0.18], bearing: 180, w: 0.52, h: 0.09, kind: 'letters', fg: '#1b1d1e' })
  return p
}
/** Keep clear for the fire brigade: a white plate with a red edge on a thin post of its own. */
export function fireDrive(): Part {
  const p = new Part()
  pole(p, 1.95, 0.022)
  box(p.m, [0, -0.035, 1.56], 0.5, 0.012, 0.34, 0, RED, true)
  flat(p.m, oblong(-0.225, 1.585, 0.225, 1.875), 0.045, WHITE)
  p.signs.push({ text: 'Feuerwehrzufahrt', at: [0, -0.05, 1.78], bearing: 180, w: 0.4, h: 0.07, kind: 'letters', fg: '#1b1d1e' })
  for (const [i, w] of [0.34, 0.28].entries()) flat(p.m, oblong(-w / 2, 1.68 - i * 0.055, w / 2, 1.7 - i * 0.055), 0.047, paint('#55595b'))
  return p
}
/** A round steel post that somebody left standing beside the lamp before no. 6. */
export function stump(): Part {
  const p = new Part()
  lathe(p.m, [0, 0, -0.1], [[0.062, 0], [0.062, 1.72], [0.05, 1.75], [0, 1.755]], 12, { mat: 'metal', tint: '#8f9596' }) // prettier-ignore
  box(p.hit, [0, 0, 0], 0.13, 0.13, 1.65)
  return p
}
/** The kit puts up blue boards with the names of the streets by itself, here on the very post that stands there, and a block cannot change them. In Münster
 *  names are black on white: so each blue board gets a white box round it. [text, x, y, height above the sea, bearing it faces, length] */
const BOARDS: [string, number, number, number, number, number][] = [
  ['Hüfferstraße', 198.057, 102.751, 63.396, 148.8, 1.336],
  ['Möserweg', 198.38, 103.545, 63.146, 56.4, 0.944],
  ['Paul-Wulf-Weg', 128.408, 62.286, 63.972, 55.2, 1.434],
  ['Hüfferstraße', 128.237, 61.292, 63.722, 148.3, 1.336],
  ['Paul-Wulf-Weg', 44.141, 174.764, 64.504, 61.8, 1.434],
  ['Sertürnerstraße', 43.064, 174.97, 64.254, 147.3, 1.63],
  ['Möserweg', 69.669, 132.363, 63.601, 147.5, 0.944],
  ['Paul-Wulf-Weg', 68.805, 132.709, 63.351, 55.2, 1.434],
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
/** The glass case for notices at the corner of Hüfferstraße: a dark red frame on a foot, pale sheets behind glass on both sides. */
export function glassCase(): Part {
  const p = new Part(),
    m = p.m,
    FRAME = paint('#43151b')
  box(m, [0, 0, -0.1], 1.3, 0.2, 0.42, 0, FRAME)
  box(m, [0, 0, 1.96], 1.3, 0.2, 0.13, 0, FRAME, true)
  for (const x of [-0.6, 0.6]) box(m, [x, 0, 0.3], 0.1, 0.2, 1.68, 0, FRAME)
  box(m, [0, 0, 0.32], 1.1, 0.03, 1.64, 0, paint('#b9bdb9'))
  const q = random('case')
  for (const s of [1, -1]) {
    for (let i = 0; i < 9; i++) {
      const [w, h] = [0.21 + q() * 0.08, 0.28 + q() * 0.12],
        [x, z] = [-0.36 + (i % 3) * 0.36, 0.44 + Math.floor(i / 3) * 0.5]
      m.face([[x - (s * w) / 2, -s * 0.018, z], [x + (s * w) / 2, -s * 0.018, z], [x + (s * w) / 2, -s * 0.018, z + h], [x - (s * w) / 2, -s * 0.018, z + h]], paint(['#d9d6cc', '#c9d4d8', '#d8c9a8', '#c4c9bf'][i % 4])) // prettier-ignore
    }
    p.clear.face([[-s * 0.55, -s * 0.085, 0.32], [s * 0.55, -s * 0.085, 0.32], [s * 0.55, -s * 0.085, 1.96], [-s * 0.55, -s * 0.085, 1.96]], 'plain') // prettier-ignore
  }
  box(p.hit, [0, 0, 0], 1.3, 0.25, 2.1)
  return p
}
