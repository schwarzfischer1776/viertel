// The signs of Hittorfstraße and Rottendorffweg, as they stood in February 2026: "Fahrradstraße" with cars and motorcycles let in, priority for those
// who ride along it, "give way" for those who come out of Rottendorffweg, "stop" at the end, and a dark notice at the lawn of Hittorfstraße 62. The
// names of the streets are white here, not blue.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, tube } from '../../../../../kit/shapes.ts'

const paint = (tint: string): Paint => ({ mat: 'paint', tint }),
  WHITE = paint('#dcdedb'),
  BLACK = paint('#1b1d1e'),
  BLUE = paint('#1f56a5'),
  RED = paint('#a5282c'),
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
  flat(m, oblong(x - w / 2 + 0.012, z + 0.012, x + w / 2 - 0.012, z + h - 0.012), 0.0525, BLACK)
  flat(m, oblong(x - w / 2 + 0.024, z + 0.024, x + w / 2 - 0.024, z + h - 0.024), 0.0535, WHITE)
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
  flat(m, round(0, z, 0.215 * k), 0.055, BLUE)
  for (const x of [-0.1, 0.1]) wheel(m, x * k, z - 0.035 * k, 0.058 * k, 0.012 * k, 0.057, WHITE)
  for (const [a, b] of [[[-0.1, -0.035], [-0.055, 0.045]], [[-0.055, 0.045], [0.06, 0.045]], [[0.06, 0.045], [-0.005, -0.035]], [[-0.005, -0.035], [-0.055, 0.045]], [[0.1, -0.035], [0.055, 0.075]], [[0.055, 0.075], [0.085, 0.08]], [[-0.07, 0.07], [-0.035, 0.07]], [[-0.055, 0.045], [-0.052, 0.07]]] as [V2, V2][]) stroke(m, q(a), q(b), 0.012 * k, 0.057, WHITE) // prettier-ignore
  p.signs.push({
    text: 'Fahrradstraße',
    at: [0, -0.056, z - 0.32 * k],
    bearing: 180,
    w: 0.52 * k,
    h: 0.085 * k,
    kind: 'letters',
    fg: '#1b1d1e',
  })
}
/** Motorcycles and cars may use it too: a plate `w` wide whose lower edge lies at `z`. */
function guests(p: Part, z: number, k: number) {
  const m = p.m,
    q = (l: V2[]) => l.map(([x, y]): V2 => [x * k, z + y * k]),
    [bx, bz] = [-0.12, 0.24]
  plate(m, 0, z, 0.56 * k, 0.35 * k)
  for (const x of [-0.045, 0.045]) wheel(m, (bx + x) * k, z + bz * k, 0.02 * k, 0.012 * k, 0.056, BLACK)
  flat(m, q([[bx - 0.05, bz + 0.012], [bx + 0.03, bz + 0.004], [bx + 0.055, bz + 0.05], [bx + 0.02, bz + 0.035], [bx - 0.06, bz + 0.032]]), 0.056, BLACK) // prettier-ignore
  flat(m, q([[bx - 0.02, bz + 0.03], [bx + 0.012, bz + 0.03], [bx + 0.004, bz + 0.085], [bx - 0.018, bz + 0.085]]), 0.056, BLACK) // prettier-ignore
  stroke(m, q([[-0.23, 0.19]])[0], q([[0.01, 0.19]])[0], 0.008 * k, 0.056, BLACK)
  flat(m, q([[-0.19, 0.06], [-0.05, 0.06], [-0.05, 0.105], [-0.075, 0.115], [-0.09, 0.16], [-0.15, 0.16], [-0.165, 0.115], [-0.19, 0.105]]), 0.056, BLACK) // prettier-ignore
  flat(m, q([[-0.147, 0.117], [-0.093, 0.117], [-0.1, 0.148], [-0.14, 0.148]]), 0.057, WHITE) // prettier-ignore
  for (const x of [-0.172, -0.068]) flat(m, round(x * k, z + 0.088 * k, 0.009 * k, 8), 0.057, WHITE)
  p.signs.push({
    text: 'frei',
    at: [0.13 * k, -0.057, z + 0.17 * k],
    bearing: 180,
    w: 0.2 * k,
    h: 0.12 * k,
    kind: 'letters',
    fg: '#1b1d1e',
  })
}
export function cycleStreet(): Part {
  const p = new Part()
  pole(p, 3.2)
  plate(p.m, 0, 2.52, 0.6, 0.68)
  disc(p, 2.92, 1)
  guests(p, 2.13, 1)
  return p
}
/** The narrow one for those who come down from Einsteinstraße; three plates, the lowest with a few lines of small print. */
export function cycleStreetNorth(): Part {
  const p = new Part()
  pole(p, 4.16, 0.038, true)
  plate(p.m, 0, 3.42, 0.42, 0.63)
  disc(p, 3.8, 0.78)
  guests(p, 3.08, 0.75)
  plate(p.m, 0, 2.44, 0.42, 0.63)
  for (const [i, w] of [0.26, 0.3, 0.22, 0.28, 0.18].entries())
    flat(p.m, oblong(-0.15, 2.92 - i * 0.075, -0.15 + w, 2.945 - i * 0.075), 0.0545, paint('#5d6163'))
  return p
}
/** The large one that hangs on the lamp post before no. 65, for the same people. */
export function cycleStreetLamp(): Part {
  const p = new Part()
  plate(p.m, 0, 2.86, 0.95, 1.1)
  disc(p, 3.5, 1.6)
  return p
}
/** A triangle of side `s` around x 0, z `z`, pointing up (1) or down (-1), with a red rim. */
function triangle(m: Mesh, z: number, s: number, up: 1 | -1) {
  const ring = (k: number): V2[] => {
    const R = (s / Math.sqrt(3)) * k,
      q: V2[] = [[-R * 0.866, -R * 0.5], [R * 0.866, -R * 0.5], [0, R]] // prettier-ignore
    return (up > 0 ? q : q.map(([x, y]): V2 => [-x, -y])).map(([x, y]): V2 => [x, z + y])
  }
  m.face(
    [...ring(1)].reverse().map(([x, y]): V3 => [x, -0.036, y]),
    BACK,
  )
  flat(m, ring(1), 0.045, WHITE)
  flat(m, ring(0.96), 0.047, RED)
  flat(m, ring(0.66), 0.049, WHITE)
}
/** Whoever follows the cycle street goes first at the next corner. */
export function priority(): Part {
  const p = new Part(),
    z = 4.12
  pole(p, 4.62, 0.038, true)
  triangle(p.m, z, 0.9, 1)
  flat(p.m, [[-0.035, z - 0.165], [0.035, z - 0.165], [0.035, z + 0.05], [0.075, z + 0.05], [0, z + 0.19], [-0.075, z + 0.05], [-0.035, z + 0.05]], 0.052, BLACK) // prettier-ignore
  flat(p.m, oblong(-0.14, z - 0.075, 0.14, z - 0.045), 0.052, BLACK)
  return p
}
export function giveWay(): Part {
  const p = new Part()
  pole(p, 4.3, 0.038)
  triangle(p.m, 3.98, 0.63, -1)
  return p
}
/** White plates with the names of streets, black letters on both sides: [text, bearing in which it reaches from the pole, height, or 0.5 to sit in its
 *  middle, length]. Drawn as the compass lies, not turned with the pole. `mast`: they have a pole of their own, so high. */
export function names(list: [text: string, bearing: number, z: number, from?: number, long?: number][], mast = 0): Part {
  const p = new Part()
  if (mast) pole(p, mast, 0.038)
  for (const [text, bearing, z, from = 0.03, w = 0.12 + text.length * 0.046] of list) {
    const a = (bearing * Math.PI) / 180,
      k = from === 0.5 ? 0 : w / 2 + from,
      [x, y] = [Math.sin(a) * k, Math.cos(a) * k]
    box(p.m, [x, y, z], w, 0.012, 0.15, Math.PI / 2 - a, WHITE, true)
    for (const s of [90, 270]) {
      const b = ((bearing + s) * Math.PI) / 180
      p.signs.push({
        text,
        at: [x + Math.sin(b) * 0.0085, y + Math.cos(b) * 0.0085, z + 0.075],
        bearing: (bearing + s) % 360,
        w: w - 0.05,
        h: 0.1,
        kind: 'letters',
        fg: '#1b1d1e',
      })
    }
  }
  return p
}
/** The kit puts up blue boards with the names of the streets by itself, one post at each of two corners here, and a block cannot take them away. In
 *  Münster names are black on white: so every blue board gets a white box round it. Their places come from the kit; should it move them or learn
 *  white ones, these have to go. [text, x, y, height above the sea, bearing it faces, length] */
const BOARDS: Record<'south' | 'north', [string, number, number, number, number, number][]> = {
  south: [
    ['Rottendorffweg', 85.401, 17.454, 64.909, 5.5, 1.55],
    ['Hittorfstraße', 86.3045, 18.127, 64.659, 97.7, 1.45],
  ],
  north: [
    ['Hittorfstraße', 76.75, 123.867, 64.822, 75.4, 1.45],
    ['Einsteinstraße', 77.3285, 124.8385, 64.572, 162.7, 1.55],
  ],
}
export function overBlue(out: Part, at: (x: number, y: number) => V2, base: number, where: 'south' | 'north') {
  for (const [text, x, y, z, bearing, w] of BOARDS[where]) {
    const [X, Y] = at(x, y),
      Z = z - base
    box(out.m, [X, Y, Z - 0.125], w + 0.03, 0.034, 0.25, (-bearing * Math.PI) / 180, WHITE, true)
    for (const s of [0, 180]) {
      const b = ((bearing + s) * Math.PI) / 180
      out.signs.push({
        text,
        at: [X + Math.sin(b) * 0.019, Y + Math.cos(b) * 0.019, Z],
        bearing: (bearing + s) % 360,
        w: w * 0.86,
        h: 0.17,
        kind: 'letters',
        fg: '#1b1d1e',
      })
    }
  }
}
export function stop(): Part {
  const p = new Part(),
    z = 2.4,
    eight = (r: number) =>
      Array.from({ length: 8 }, (_, i): V2 => [Math.cos(((i + 0.5) * Math.PI) / 4) * r, z + Math.sin(((i + 0.5) * Math.PI) / 4) * r])
  tube(p.m, [[0, 0, -0.25], [0, 0, 3.32]], 0.035, 8, { mat: 'metal', tint: '#5b4f47' }, true) // prettier-ignore
  box(p.hit, [0, 0, 0], 0.1, 0.1, 2.4)
  p.m.face(
    [...eight(0.487)].reverse().map(([x, y]): V3 => [x, -0.036, y]),
    BACK,
  )
  flat(p.m, eight(0.487), 0.045, WHITE)
  flat(p.m, eight(0.428), 0.047, RED)
  p.signs.push({ text: 'STOP', at: [0, -0.049, z], bearing: 180, w: 0.72, h: 0.3, kind: 'letters', fg: '#ecedea' })
  return p
}
/** No stopping, with the hours on a plate below. */
export function noStopping(): Part {
  const p = new Part(),
    z = 2.78,
    r = 0.21
  pole(p, 3.05)
  p.m.face(
    [...round(0, z, r)].reverse().map(([x, y]): V3 => [x, -0.036, y]),
    BACK,
  )
  flat(p.m, round(0, z, r), 0.045, RED)
  flat(p.m, round(0, z, r * 0.8), 0.047, BLUE)
  for (const s of [1, -1]) stroke(p.m, [-s * r * 0.62, z - r * 0.62], [s * r * 0.62, z + r * 0.62], 0.045, 0.049, RED)
  plate(p.m, 0, 2.12, 0.42, 0.4)
  for (const [i, w] of [0.28, 0.24, 0.3].entries())
    flat(p.m, oblong(-w / 2, 2.4 - i * 0.09, w / 2, 2.44 - i * 0.09), 0.0545, paint('#3c4042'))
  return p
}
/** Wide blue-green board of the university on two posts. What it says cannot be read on any photo, so there are only lines. */
export function info(): Part {
  const p = new Part(),
    m = p.m
  for (const x of [-0.52, 0.52]) box(m, [x, 0.035, -0.3], 0.06, 0.06, 3.5, 0, paint('#7d8284'))
  box(m, [0, -0.01, 2.15], 1.3, 0.03, 1, 0, paint('#8a9496'), true)
  flat(m, oblong(-0.635, 2.165, 0.635, 3.135), 0.0265, paint('#2c5562'))
  for (const [i, w] of [0.86, 0.5, 0.72, 0.4, 0.8, 0.66, 0.74].entries())
    flat(m, oblong(-w / 2, 2.98 - i * 0.115, w / 2, 3.015 - i * 0.115), 0.028, paint('#a8b9bd'))
  box(p.hit, [0, 0.03, 0], 1.3, 0.12, 3.2)
  return p
}
/** Dark notice on a pole that leans, a white one below it. */
export function notice(): Part {
  const p = new Part(),
    m = p.m
  box(m, [0, 0.03, -0.3], 0.07, 0.07, 2.3, 0, paint('#3a3430'))
  box(m, [0, -0.02, 1.56], 0.72, 0.02, 0.5, 0, WHITE, true)
  flat(m, oblong(-0.345, 1.575, 0.345, 2.045), 0.032, paint('#23262d'))
  p.signs.push({ text: 'Privatgelände', at: [0, -0.034, 1.95], bearing: 180, w: 0.42, h: 0.075, kind: 'letters', fg: '#d5d8da' })
  for (const [i, w] of [0.54, 0.5, 0.56, 0.38].entries())
    flat(m, oblong(-0.27, 1.83 - i * 0.055, -0.27 + w, 1.845 - i * 0.055), 0.0335, paint('#a9adb0'))
  box(m, [-0.02, -0.02, 1.06], 0.36, 0.016, 0.45, 0, WHITE, true)
  for (const [i, w] of [0.2, 0.24, 0.17].entries())
    flat(m, oblong(-0.1, 1.38 - i * 0.05, -0.1 + w, 1.395 - i * 0.05), 0.0295, paint('#8f3a36'))
  box(p.hit, [0, 0, 0], 0.4, 0.12, 2.1)
  return p
}
