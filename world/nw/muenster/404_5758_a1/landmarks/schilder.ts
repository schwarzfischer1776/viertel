// The signs of the cycle street, as they stood in February 2026: "Fahrradstraße" with cars and motorcycles let in, priority for those who
// ride along it, "give way" for those who come out of Rottendorffweg, and a dark notice at the lawn of Hittorfstraße 62.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, tube } from '../../../../../kit/shapes.ts'

const paint = (tint: string): Paint => ({ mat: 'paint', tint }),
  WHITE = paint('#dcdedb'),
  BLACK = paint('#1b1d1e'),
  BLUE = paint('#1f56a5'),
  RED = paint('#a5282c'),
  BACK: Paint = { mat: 'metal', tint: '#7e8486' }
/** A flat shape that faces south, `d` before the pole. */
const flat = (m: Mesh, ring: readonly V2[], d: number, p: Paint) => m.face(ring.map(([x, z]): V3 => [x, -d, z]), p)
const oblong = (x0: number, z0: number, x1: number, z1: number): V2[] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
]
const round = (x: number, z: number, r: number, n = 26) => Array.from({ length: n }, (_, i): V2 => [x + Math.cos((i / n) * 6.2832) * r, z + Math.sin((i / n) * 6.2832) * r])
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
}
const pole = (p: Part, h: number, r = 0.03) => {
  tube(p.m, [[0, 0, -0.25], [0, 0, h]], r, 8, BACK, true) // prettier-ignore
  box(p.hit, [0, 0, 0], 0.1, 0.1, 2.4)
}
export function cycleStreet(): Part {
  const p = new Part(),
    m = p.m
  pole(p, 3.2)
  plate(m, 0, 2.52, 0.6, 0.68)
  flat(m, round(0, 2.92, 0.215), 0.055, BLUE)
  for (const x of [-0.1, 0.1]) wheel(m, x, 2.885, 0.058, 0.012, 0.057, WHITE)
  for (const [a, b] of [[[-0.1, 2.885], [-0.055, 2.965]], [[-0.055, 2.965], [0.06, 2.965]], [[0.06, 2.965], [-0.005, 2.885]], [[-0.005, 2.885], [-0.055, 2.965]], [[0.1, 2.885], [0.055, 2.995]], [[0.055, 2.995], [0.085, 3]], [[-0.07, 2.99], [-0.035, 2.99]], [[-0.055, 2.965], [-0.052, 2.99]], [[-0.005, 2.885], [0.0, 2.885]]] as [V2, V2][]) stroke(m, a, b, 0.012, 0.057, WHITE) // prettier-ignore
  p.signs.push({ text: 'Fahrradstraße', at: [0, -0.056, 2.6], bearing: 180, w: 0.52, h: 0.085, kind: 'letters', fg: '#1b1d1e' })
  // motorcycles and cars may use it too
  plate(m, 0, 2.13, 0.56, 0.35)
  const [bx, bz] = [-0.12, 2.37]
  for (const x of [-0.045, 0.045]) wheel(m, bx + x, bz, 0.02, 0.012, 0.056, BLACK)
  flat(m, [[bx - 0.05, bz + 0.012], [bx + 0.03, bz + 0.004], [bx + 0.055, bz + 0.05], [bx + 0.02, bz + 0.035], [bx - 0.06, bz + 0.032]], 0.056, BLACK) // prettier-ignore
  flat(m, [[bx - 0.02, bz + 0.03], [bx + 0.012, bz + 0.03], [bx + 0.004, bz + 0.085], [bx - 0.018, bz + 0.085]], 0.056, BLACK) // prettier-ignore
  stroke(m, [-0.23, 2.32], [0.01, 2.32], 0.008, 0.056, BLACK)
  flat(m, [[-0.19, 2.19], [-0.05, 2.19], [-0.05, 2.235], [-0.075, 2.245], [-0.09, 2.29], [-0.15, 2.29], [-0.165, 2.245], [-0.19, 2.235]], 0.056, BLACK) // prettier-ignore
  flat(m, [[-0.147, 2.247], [-0.093, 2.247], [-0.1, 2.278], [-0.14, 2.278]], 0.057, WHITE)
  for (const x of [-0.172, -0.068]) flat(m, round(x, 2.218, 0.009, 8), 0.057, WHITE)
  p.signs.push({ text: 'frei', at: [0.13, -0.057, 2.3], bearing: 180, w: 0.2, h: 0.12, kind: 'letters', fg: '#1b1d1e' })
  return p
}
/** A triangle of side `s` around x 0, z `z`, pointing up (1) or down (-1), with a red rim. */
function triangle(m: Mesh, z: number, s: number, up: 1 | -1) {
  const ring = (k: number): V2[] => {
    const R = (s / Math.sqrt(3)) * k,
      q: V2[] = [[-R * 0.866, -R * 0.5], [R * 0.866, -R * 0.5], [0, R]] // prettier-ignore
    return (up > 0 ? q : q.map(([x, y]): V2 => [-x, -y])).map(([x, y]): V2 => [x, z + y])
  }
  m.face([...ring(1)].reverse().map(([x, y]): V3 => [x, -0.036, y]), BACK)
  flat(m, ring(1), 0.045, WHITE)
  flat(m, ring(0.96), 0.047, RED)
  flat(m, ring(0.66), 0.049, WHITE)
}
/** Whoever follows the cycle street goes first at the next corner. */
export function priority(): Part {
  const p = new Part(),
    z = 4.12
  pole(p, 4.62, 0.038)
  triangle(p.m, z, 0.9, 1)
  flat(p.m, [[-0.035, z - 0.165], [0.035, z - 0.165], [0.035, z + 0.05], [0.075, z + 0.05], [0, z + 0.19], [-0.075, z + 0.05], [-0.035, z + 0.05]], 0.052, BLACK) // prettier-ignore
  flat(p.m, oblong(-0.14, z - 0.075, 0.14, z - 0.045), 0.052, BLACK)
  // a band of red and white on the pole, at the height of a cyclist's eyes
  tube(p.m, [[0, 0, 1.1], [0, 0, 1.24]], 0.041, 8, WHITE) // prettier-ignore
  tube(p.m, [[0, 0, 1.24], [0, 0, 1.38]], 0.041, 8, RED) // prettier-ignore
  return p
}
export function giveWay(): Part {
  const p = new Part()
  pole(p, 3.42)
  triangle(p.m, 3.24, 0.63, -1)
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
  for (const [i, w] of [0.54, 0.5, 0.56, 0.38].entries()) flat(m, oblong(-0.27, 1.83 - i * 0.055, -0.27 + w, 1.845 - i * 0.055), 0.0335, paint('#a9adb0'))
  box(m, [-0.02, -0.02, 1.06], 0.36, 0.016, 0.45, 0, WHITE, true)
  for (const [i, w] of [0.2, 0.24, 0.17].entries()) flat(m, oblong(-0.1, 1.38 - i * 0.05, -0.1 + w, 1.395 - i * 0.05), 0.0295, paint('#8f3a36'))
  box(p.hit, [0, 0, 0], 0.4, 0.12, 2.1)
  return p
}
