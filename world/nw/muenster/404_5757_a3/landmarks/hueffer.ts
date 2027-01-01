// What stands along Hüfferstraße: the street lamps, the signs on the tree beds, the board before the ring, the mast on the brick house, and the
// lamps of the two side streets.
//
// MEASURED: places from pairs of street photos of January 2022 with solved cameras (along the street about 0.5 m), lamps at 27 m steps, 8 m high; the
// tall ones on the island from their shadows in the aerial picture. DRAWN FREELY: the board has arrows but no names, and the pharmacy a sign of its own.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, tube } from '../../../../../kit/shapes.ts'
import { ground } from './plans.ts'
import { flat, lantern, noStopping, oblong, paint, plate, pole, round, stroke } from './signs.ts'
import { on } from './street.ts'

const ZINC: Paint = { mat: 'metal', tint: '#979c9d' },
  HEAD = paint('#33373a'),
  WHITE = paint('#dcdedb'),
  BLACK = paint('#1b1d1e'),
  BLUE = paint('#17396e'),
  RED = paint('#8d1f22'),
  YELLOW = paint('#c9921b')
/** North side of the street, at the edge of the pavement. */
const LAMPS = [-21.3, -46.2, -76.4, -104.6, -129, -160.4, -188.8]
/** On the island before the ring: along, across. */
const TALL: readonly (readonly [number, number])[] = [[-259.5, -134.9], [-230.4, -135.6], [-209.8, -134.6]] // prettier-ignore
/** The lamps the survey puts into Möserweg, Paul-Wulf-Weg and Sertürnerstraße. */
const SIDE: readonly V2[] = [[99.3, 88.27], [86.8, 118.55], [63.04, 141.1], [53.03, 172.35], [111.3, 159.36], [88.14, 136.2], [164.74, 166.43], [145.34, 234.23], [135.06, 246.69], [114.43, 223.65], [92.65, 198.84], [61.94, 187.45], [38.03, 165.03], [6.29, 156.75]] // prettier-ignore

/** A plain steel pole with a flat head of light diodes, tipped up a little. Its head points south. */
function led(fine: boolean): Part {
  const p = new Part()
  lathe(p.m, [0, 0, -0.2], [[0.085, 0], [0.085, 1.3], [0.062, 1.42], [0.045, 8.2]], fine ? 10 : 4, ZINC) // prettier-ignore
  const q = (y: number, z: number, s: number): V3 => [s * 0.15, -y, z],
    ring: V2[] = [[-0.06, 7.98], [0.74, 8.17], [0.74, 8.23], [0.05, 8.09], [-0.06, 8.08]], // prettier-ignore
    side = (s: number) => ring.map(([y, z]) => q(y, z, s))
  p.m.face(side(1), HEAD)
  p.m.face(side(-1).reverse(), HEAD)
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    p.m.face([q(a[0], a[1], -1), q(b[0], b[1], -1), q(b[0], b[1], 1), q(a[0], a[1], 1)], HEAD)
  })
  box(p.hit, [0, 0, 0], 0.3, 0.3, 2.6)
  return p
}
/** A tall pole with an arm to either side. */
function double(fine: boolean): Part {
  const p = new Part()
  lathe(p.m, [0, 0, -0.2], [[0.11, 0], [0.11, 1.6], [0.085, 1.75], [0.05, 10.2]], fine ? 10 : 4, ZINC) // prettier-ignore
  tube(p.m, [[0, -1.55, 10.16], [0, -0.5, 9.98], [0, 0.5, 9.98], [0, 1.55, 10.16]], 0.032, fine ? 6 : 3, ZINC, true) // prettier-ignore
  for (const s of [-1, 1]) box(p.m, [0, s * 1.5, 10.1], 0.26, 0.72, 0.11, 0, HEAD, true)
  box(p.hit, [0, 0, 0], 0.35, 0.35, 2.6)
  return p
}
const word = (p: Part, text: string, x: number, z: number, w: number, h: number, d: number, fg = '#1b1d1e') =>
  p.signs.push({ text, at: [x, -d, z], bearing: 180, w, h, kind: 'letters', fg })
const back = (p: Part, ring: readonly V2[], d = 0.036) =>
  p.m.face(
    [...ring].reverse().map(([x, z]): V3 => [x, -d, z]),
    ZINC,
  )
/** A yellow square on its corner with a white rim: this road has priority. */
function priority(): Part {
  const p = new Part(),
    lozenge = (r: number): V2[] => [[0, 2.95 - r], [r, 2.95], [0, 2.95 + r], [-r, 2.95]] // prettier-ignore
  pole(p, 3.3)
  back(p, lozenge(0.43))
  flat(p.m, lozenge(0.43), 0.045, WHITE)
  flat(p.m, lozenge(0.41), 0.048, BLACK)
  flat(p.m, lozenge(0.4), 0.051, WHITE)
  flat(p.m, lozenge(0.27), 0.055, YELLOW)
  return p
}
const ring30 = (p: Part, z: number, r: number, d = 0) => {
  back(p, round(0, z, r), 0.036 + d)
  flat(p.m, round(0, z, r), 0.045 + d, RED)
  flat(p.m, round(0, z, r * 0.78), 0.049 + d, WHITE)
  word(p, '30', 0, z, r * 1.05, r * 0.8, 0.054 + d)
}
/** 30 km/h because of the nursery school, with its hours. */
function thirty(): Part {
  const p = new Part()
  pole(p, 3.5)
  ring30(p, 3.18, 0.3)
  plate(p.m, 0, 2.46, 0.66, 0.34)
  word(p, 'Kindergarten', 0, 2.63, 0.54, 0.1, 0.064)
  plate(p.m, 0, 2.14, 0.5, 0.28)
  word(p, 'Mo - Fr', 0, 2.34, 0.26, 0.075, 0.064)
  word(p, '7 - 17 h', 0, 2.22, 0.28, 0.075, 0.064)
  return p
}
/** The white board at the beginning of a zone. */
function zone(): Part {
  const p = new Part()
  pole(p, 3.05)
  plate(p.m, 0, 2.2, 0.6, 0.78)
  ring30(p, 2.67, 0.24, 0.02)
  word(p, 'ZONE', 0, 2.31, 0.38, 0.12, 0.064)
  return p
}
/** A road that ends, and no stopping below. */
function deadEnd(): Part {
  const p = new Part(),
    ring = oblong(-0.24, 2.9, 0.24, 3.38)
  p.put(noStopping(true), [0, 0, -0.62])
  tube(p.m, [[0, 0, 2.6], [0, 0, 3.4]], 0.03, 8, ZINC, true) // prettier-ignore
  back(p, ring)
  flat(p.m, ring, 0.045, WHITE)
  flat(p.m, oblong(-0.225, 2.915, 0.225, 3.365), 0.049, BLUE)
  flat(p.m, oblong(-0.045, 2.96, 0.045, 3.2), 0.053, WHITE)
  flat(p.m, oblong(-0.15, 3.2, 0.15, 3.29), 0.053, RED)
  return p
}
/** No way for motor vehicles, with a plate. */
function closed(): Part {
  const p = new Part(),
    z = 2.82
  pole(p, 3.1)
  back(p, round(0, z, 0.24))
  flat(p.m, round(0, z, 0.24), 0.045, RED)
  flat(p.m, round(0, z, 0.185), 0.049, WHITE)
  flat(p.m, oblong(-0.11, z - 0.11, 0.11, z - 0.03), 0.053, BLACK)
  flat(p.m, [[-0.08, z - 0.03], [0.08, z - 0.03], [0.05, z + 0.02], [-0.05, z + 0.02]], 0.053, BLACK) // prettier-ignore
  flat(p.m, oblong(-0.1, z + 0.07, 0.1, z + 0.095), 0.053, BLACK)
  plate(p.m, 0, 2.24, 0.44, 0.26)
  word(p, 'Anlieger frei', 0, 2.37, 0.34, 0.1, 0.064)
  return p
}
/** A way for bicycles and people on foot, side by side: a blue disc that hangs on a lamp. */
function shared(out: Part, z: number) {
  back(out, round(0, z, 0.3), 0.07)
  flat(out.m, round(0, z, 0.3), 0.08, WHITE)
  flat(out.m, round(0, z, 0.285), 0.084, BLUE)
  flat(out.m, oblong(-0.008, z - 0.24, 0.008, z + 0.24), 0.088, WHITE)
  for (const x of [-0.19, -0.07]) round(x, z - 0.04, 0.05, 10).forEach((a, i, r) => stroke(out.m, a, r[(i + 1) % 10], 0.013, 0.088, WHITE))
  for (const [a, b] of [[[-0.19, -0.04], [-0.16, 0.05]], [[-0.16, 0.05], [-0.09, 0.05]], [[-0.07, -0.04], [-0.1, 0.08]], [[-0.13, -0.04], [-0.16, 0.05]]] as [V2, V2][]) stroke(out.m, [a[0], z + a[1]], [b[0], z + b[1]], 0.014, 0.088, WHITE) // prettier-ignore
  for (const [x, k] of [
    [0.09, 1],
    [0.19, 0.72],
  ] as const) {
    // prettier-ignore
    flat(out.m, round(x, z + 0.1 * k, 0.026 * k, 10), 0.088, WHITE)
    flat(out.m, [[x - 0.03 * k, z - 0.02], [x + 0.03 * k, z - 0.02], [x + 0.022 * k, z + 0.07 * k], [x - 0.022 * k, z + 0.07 * k]], 0.088, WHITE) // prettier-ignore
    for (const s of [-1, 1]) stroke(out.m, [x + s * 0.01, z - 0.02], [x + s * 0.028 * k, z - 0.14 * k], 0.017 * k, 0.088, WHITE)
  }
}
/** Pass on the right, at the head of an island. */
function keepRight(): Part {
  const p = new Part(),
    z = 1.35
  pole(p, 1.72)
  back(p, round(0, z, 0.3))
  flat(p.m, round(0, z, 0.3), 0.045, WHITE)
  flat(p.m, round(0, z, 0.285), 0.049, BLUE)
  stroke(p.m, [-0.14, z + 0.14], [0.1, z - 0.1], 0.07, 0.053, WHITE)
  flat(p.m, [[0.17, z - 0.17], [0.15, z + 0.03], [-0.03, z - 0.15]], 0.053, WHITE) // prettier-ignore
  box(p.m, [0, 0, 0], 0.3, 0.2, 0.9, 0, YELLOW, true)
  return p
}
/** The large yellow board before the ring: which lane goes where. */
function board(): Part {
  const p = new Part(),
    [w, lo, hi] = [1.48, 4.05, 6.25]
  for (const x of [-0.95, 0.95]) {
    tube(p.m, [[x, 0.1, -0.3], [x, 0.1, hi]], 0.07, 8, ZINC, true) // prettier-ignore
    box(p.hit, [x, 0.1, 0], 0.25, 0.25, 2.6)
  }
  back(p, oblong(-w, lo, w, hi), 0.01)
  flat(p.m, oblong(-w, lo, w, hi), 0.04, BLACK)
  flat(p.m, oblong(-w + 0.03, lo + 0.03, w - 0.03, hi - 0.03), 0.045, YELLOW)
  // three ways out of one stem; where they lead stays blank
  const arrow = (a: V2, b: V2) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      [x, y] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
    stroke(p.m, a, b, 0.085, 0.05, BLACK)
    flat(p.m, [[b[0] + y * 0.12, b[1] - x * 0.12], [b[0] + x * 0.2, b[1] + y * 0.2], [b[0] - y * 0.12, b[1] + x * 0.12]], 0.05, BLACK) // prettier-ignore
  }
  arrow([0, lo + 0.25], [0, lo + 1.15])
  stroke(p.m, [-0.9, lo + 0.62], [0.9, lo + 0.62], 0.085, 0.05, BLACK)
  arrow([-0.86, lo + 0.62], [-1.12, lo + 0.62])
  arrow([0.86, lo + 0.62], [1.12, lo + 0.62])
  for (const [x, z, n] of [
    [-1.3, lo + 0.95, 2],
    [-0.62, lo + 1.45, 3],
    [0.38, lo + 0.95, 2],
  ] as const)
    // prettier-ignore
    for (let i = 0; i < n; i++) flat(p.m, oblong(x, z + i * 0.2, x + 0.78 - ((i * 7) % 3) * 0.14, z + i * 0.2 + 0.1), 0.05, i % 2 ? BLUE : BLACK)
  return p
}
/** The mast of a mobile network: a lattice of pipes, three aerials. */
function mast(): Part {
  const p = new Part(),
    DARK = paint('#54585a')
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094,
      [x, y] = [Math.cos(a), Math.sin(a)]
    tube(p.m, [[x * 0.16, y * 0.16, 0], [x * 0.16, y * 0.16, 5.4]], 0.024, 4, DARK) // prettier-ignore
    for (let k = 0; k < 12; k++) {
      const b = a + 2.094 * (k % 2 ? 1 : -1)
      tube(p.m, [[x * 0.16, y * 0.16, k * 0.45], [Math.cos(b) * 0.16, Math.sin(b) * 0.16, (k + 1) * 0.45]], 0.011, 3, DARK) // prettier-ignore
    }
    box(p.m, [x * 0.24, y * 0.24, 5.3], 0.11, 0.26, 2, a, paint('#b5b8b6'), true)
  }
  tube(p.m, [[0, 0, 5], [0, 0, 7.5]], 0.045, 6, DARK, true) // prettier-ignore
  tube(p.m, [[0, 0, 7.4], [0, 0, 8.3]], 0.012, 4, DARK) // prettier-ignore
  return p
}
/** The pillar before the pharmacy: yellow, orange and green, a white box on top. Its sign is not the real one. */
function pharmacy(out: Part) {
  const p = new Part()
  box(p.m, [0, 0, -0.1], 0.66, 0.22, 1.6, 0, paint('#1f6c3a'))
  box(p.m, [0, 0, 1.5], 0.66, 0.22, 1.1, 0, paint('#c98a1e'))
  box(p.m, [0.04, 0, 2.55], 1.02, 0.28, 0.92, 0, paint('#e0e1dd'), true)
  box(p.m, [0.04, 0, 3.47], 0.7, 0.24, 0.08, 0, paint('#c98a1e'), true)
  for (const s of [0, 180]) {
    const d = s ? 0.146 : -0.146
    p.signs.push({ text: 'Apotheke', at: [0.04, d, 3.05], bearing: 180 - s, w: 0.88, h: 0.24, kind: 'letters', fg: '#a3221f' })
    p.signs.push({
      text: 'P',
      at: [0, (d / 0.146) * 0.116, 2.2],
      bearing: 180 - s,
      w: 0.3,
      h: 0.3,
      kind: 'board',
      bg: '#17396e',
      fg: '#e4e6e4',
    })
  }
  box(p.hit, [0, 0, 0], 0.9, 0.4, 2.6)
  out.put(p, [...on(-122.75, -25.1), ground(...on(-122.75, -25.1))], 0.55 - 1.2)
}

const facing = (b: number) => ((180 - b) * Math.PI) / 180
/** Arrows on the lanes before the ring, tail and tip and the way they bend, read off the aerial picture. */
const ARROWS: readonly (readonly [V2, V2, number])[] = [
  [[34.1, 10.2], [30, 8.5], 1],
  [[35.3, 7.6], [31.2, 5.8], 0],
  [[30.9, 1.7], [26.8, -0.4], 0],
  [[33.7, -0.9], [29.3, -3.3], -1],
  [[17.5, -1.8], [13.2, -2.4], 0],
]
/** One arrow laid on the road a few millimetres above it. `bend` 1 turns its head to the right, -1 to the left, 0 leaves it straight. */
function arrow(out: Part, [a, b, bend]: (typeof ARROWS)[number]) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [x, y] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    // u along the lane, v to its right
    lay = (ring: readonly V2[]) => out.m.face(ring.map(([u, v]): V3 => { const p: V2 = [a[0] + x * u + y * v, a[1] + y * u - x * v]; return [...p, ground(...p) + 0.012] }), paint('#c9c8c0')) // prettier-ignore
  out.m.solid = false
  for (let i = 0; i < 4; i++) lay([[((L - 1) * i) / 4, 0.08], [((L - 1) * (i + 1)) / 4, 0.08], [((L - 1) * (i + 1)) / 4, -0.08], [((L - 1) * i) / 4, -0.08]]) // prettier-ignore
  if (!bend)
    lay([[L - 1.05, 0.28], [L, 0], [L - 1.05, -0.28]]) // prettier-ignore
  else {
    const k = (ring: readonly V2[]) => lay(bend > 0 ? ring : ring.map(([u, v]): V2 => [u, -v]).reverse())
    k([[L - 1, 0.08], [L - 0.45, 0.42], [L - 0.28, 0.24], [L - 1, -0.08]]) // prettier-ignore
    k([[L - 0.72, 0.62], [L + 0.05, 0.95], [L - 0.05, -0.02]]) // prettier-ignore
  }
  out.m.solid = true
}
/** The high pale kerb of the bus stop; from above it looks like a white line. */
function busKerb(out: Part) {
  const line = [[-206.2, -127.85], [-210, -127.1], [-215, -126.15], [-220, -125.1], [-225.5, -124.05]].map(([t, s]) => on(s, t)) // prettier-ignore
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      [x, y] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      // the level of the pavement, half a metre behind the kerb
      z = ground(x - 0.35, y + 0.55)
    box(out.m, [x, y, z - 0.22], L + 0.02, 0.2, 0.235, Math.atan2(b[1] - a[1], b[0] - a[0]), { mat: 'concrete', tint: '#b3b0a6' })
  })
}
/** In the block's metres and in heights above sea level. */
export function hueffer(fine: boolean): Part {
  const out = new Part(),
    stand = (p: Part, [x, y]: V2, b = 148, up = 0) => out.put(p, [x, y, ground(x, y) + up], facing(b)),
    lamp = led(fine),
    tall = double(fine),
    small = lantern(fine)
  if (fine) for (const a of ARROWS) arrow(out, a)
  if (fine) busKerb(out)
  for (const t of LAMPS) stand(lamp, on(-125.35, t))
  for (const [t, s] of TALL) stand(tall, on(s, t))
  for (const at of SIDE) stand(small, at)
  out.put(mast(), [...on(-111.2, -142.2), 72.2], 0)
  stand(board(), on(-125.1, -190), 62)
  if (!fine) return out
  const east = 62 // the signs of the north side face those who come from the east
  for (const t of [-58, -142.8]) stand(priority(), on(-129, t), east)
  const school = thirty()
  for (const t of [-33.6, -72]) stand(school, on(-129.1, t), east)
  stand(zone(), on(-125.35, -62.3), 148)
  stand(deadEnd(), on(-122.9, -60.2), 148)
  stand(closed(), on(-125.4, -143.7), 130)
  const both = new Part()
  shared(both, 2.85)
  stand(both, on(-125.35, -160.4), east)
  stand(keepRight(), on(-134.9, -208.7), east)
  pharmacy(out)
  return out
}
