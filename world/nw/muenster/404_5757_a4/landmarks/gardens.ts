// What stands between the pavements and the houses: walls, fences, pillars, gates, bins. Places along Hittorfstraße are metres s and t as in `street.ts`,
// read off the flattened pictures of the drive of February 2026 and the aerial picture; heights are from the same pictures, to about 10 cm.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'
import { box, random, tube } from '../../../../../kit/shapes.ts'
import { curb, fence, letters, pillar } from './fronts.ts'
import { ground } from './plans.ts'
import { on } from './street.ts'

const TURN = Math.atan2(0.8503, -0.5263),
  brick = (tint: string): Paint => ({ mat: 'brick', tint }),
  stone = (tint: string): Paint => ({ mat: 'stone', tint }),
  concrete = (tint: string): Paint => ({ mat: 'concrete', tint }),
  paint = (tint: string): Paint => ({ mat: 'paint', tint }),
  DARK = brick('#54403a'),
  CAP = concrete('#77726a'),
  BLACK = paint('#232425'),
  MOSSY = paint('#2f3c35'),
  WHITE = paint('#dedcd5'),
  GREEN = paint('#4d6a58'),
  CREAM = paint('#dcebec'),
  SHADE = paint('#b4bab8'),
  GAP = paint('#8a8c8a')

const lineS = (s0: number, s1: number, t: number, t1 = t): V2[] => [on(s0, t), on(s1, t1)]
/** A wheeled bin with its lid, its front to the street. */
function bin(fine: boolean, lid: string): Part {
  const p = new Part()
  box(p.m, [0, 0, 0.06], 0.54, 0.6, 0.9, 0, { mat: 'paint', tint: '#2f3133' })
  box(p.m, [0, 0.01, 0.96], 0.58, 0.68, 0.07, 0, { mat: 'paint', tint: lid }, true)
  if (fine) {
    tube(p.m, [[-0.24, 0.37, 0.98], [0.24, 0.37, 0.98]], 0.016, 6, { mat: 'paint', tint: '#2f3133' }) // prettier-ignore
    for (const x of [-0.25, 0.25]) tube(p.m, [[x - 0.02, 0.27, 0.1], [x + 0.02, 0.27, 0.1]], 0.1, 10, { mat: 'paint', tint: '#1c1d1e' }, true) // prettier-ignore
  }
  box(p.hit, [0, 0, 0], 0.56, 0.66, 1)
  return p
}
/** One field of white wrought iron between two pillars: uprights, a frame, and a row of rings and lozenges in the middle. */
function wrought(out: Part, a: V2, b: V2, base: number, h: number, p: Paint, fine: boolean) {
  fence(out, [a, b], { h, base, kind: 'bars', p, pitch: 0.13, thick: 0.014, post: 9 }, fine)
  if (!fine) return
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    at = (u: number, v: number): V3 => [a[0] + ((b[0] - a[0]) * u) / L, a[1] + ((b[1] - a[1]) * u) / L, ground(a[0], a[1]) + v],
    mid = base + (h - base) * 0.52,
    n = Math.max(1, Math.round(L / 0.52))
  for (let i = 0; i < n; i++) {
    const c = ((i + 0.5) * L) / n,
      r = Math.min(0.2, L / n / 2 - 0.02)
    tube(out.m, Array.from({ length: 13 }, (_, k): V3 => at(c + Math.cos((k * Math.PI) / 6) * r, mid + Math.sin((k * Math.PI) / 6) * r)), 0.011, 4, p) // prettier-ignore
    tube(out.m, [at(c - r, mid), at(c, mid + r * 0.55), at(c + r, mid), at(c, mid - r * 0.55), at(c - r, mid)], 0.009, 4, p)
  }
  for (const v of [mid - 0.24, mid + 0.24]) tube(out.m, [at(0.02, v), at(L - 0.02, v)], 0.011, 4, p)
}
/** A yew clipped to a blunt cone. */
function cone(out: Part, at: V2, r: number, h: number, fine: boolean) {
  const q = random(`yew ${at[0]}`),
    n = fine ? 18 : 7,
    rows = [[0.86, 0], [1, 0.16], [0.9, 0.34], [0.68, 0.56], [0.44, 0.76], [0.2, 0.93], [0, 1]] as const, // prettier-ignore
    z = ground(...at),
    grid = rows.map(([w, v]) => Array.from({ length: n }, (_, i): V3 => { const a = (i / n) * 6.2832, k = w * r * (0.95 + q() * 0.1); return [at[0] + Math.cos(a) * k, at[1] + Math.sin(a) * k, z + h * v + (q() - 0.5) * 0.05 * w] })) // prettier-ignore
  out.m.solid = true
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n
      out.m.face(rows[j + 1][0] ? [grid[j][i], grid[j][k], grid[j + 1][k], grid[j + 1][i]] : [grid[j][i], grid[j][k], grid[j + 1][i]], { mat: 'foliage', tint: '#333f2b', k: 0.75 + (rows[j][1] * 0.35) }) // prettier-ignore
    }
  out.m.solid = false
  box(out.hit, [at[0], at[1], z], r * 1.4, r * 1.4, h * 0.7)
}
/** The fence of no. 24: upright cream boards that overlap like scales and end in a saw-tooth line. */
function blinds(out: Part, a: V2, b: V2, h: number, fine: boolean) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [x, y] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    f = new Face([a[0], a[1], 0], [y, -x, 0]),
    top = Math.max(ground(a[0], a[1]), ground(b[0], b[1])) + h,
    g = (u: number) => ground(a[0] + x * u, a[1] + y * u)
  if (!fine) {
    out.m.face([f.at(0, g(0), 0), f.at(L, g(L), 0), f.at(L, top, 0), f.at(0, top, 0)], CREAM)
    out.m.face([f.at(L, g(L), -0.05), f.at(0, g(0), -0.05), f.at(0, top, -0.05), f.at(L, top, -0.05)], CREAM)
  } else {
    // a board every 13.6 cm, turned a little so that each covers the next, its top cut slanting: 8 cm from one edge to the other
    const n = Math.round(L / 0.136),
      P = L / n
    for (let i = 0; i < n; i++) {
      const u = i * P - 0.004,
        v = u + P + 0.01,
        low = g(Math.min(L, u + P / 2)) + 0.03,
        q = (x: number, z: number, d: number) => f.at(x, z, d)
      // the next board's edge throws a shade on this one, soft first and then dark. Flat enough to be seen from along the pavement too
      const bands = [[0, 0.066, CREAM], [0.066, 0.108, SHADE], [0.108, v - u, GAP]] as const // prettier-ignore
      const deep = (x: number) => 0.016 - (0.018 * x) / (v - u),
        tip = (x: number) => top - (0.08 * x) / (v - u)
      for (const [x0, x1, p] of bands)
        out.m.face([q(u + x0, low, deep(x0)), q(u + x1, low, deep(x1)), q(u + x1, tip(x1), deep(x1)), q(u + x0, tip(x0), deep(x0))], p)
      out.m.face([q(v, low, -0.022), q(u, low, -0.004), q(u, top, -0.004), q(v, top - 0.08, -0.022)], CREAM)
      out.m.face([q(u, top, 0.016), q(v, top - 0.08, -0.002), q(v, top - 0.08, -0.022), q(u, top, -0.004)], CREAM)
      out.m.face([q(u, low, -0.004), q(u, low, 0.016), q(u, top, 0.016), q(u, top, -0.004)], GAP)
      out.m.face([q(v, low, -0.002), q(v, low, -0.022), q(v, top - 0.08, -0.022), q(v, top - 0.08, -0.002)], CREAM)
    }
    f.block(out.m, 0, top - 0.36, L, top - 0.33, -0.05, 0.005, CREAM)
    f.block(out.m, 0, Math.min(g(0), g(L)) - 0.1, L, Math.min(g(0), g(L)) + 0.07, -0.08, 0.03, CAP)
  }
  for (const [p, q] of [[0, L], [L, 0]] as const) out.hit.face([f.at(p, g(p) - 0.2), f.at(q, g(q) - 0.2), f.at(q, top), f.at(p, top)], 'plain') // prettier-ignore
}

/** East side, from the south. */
function east(out: Part, fine: boolean) {
  const post = (s: number, t: number, w: number, h: number, p: Paint, cap: Paint, tip = 0.05) =>
    pillar(out, on(s, t), TURN, w, h, p, cap, fine, tip)
  // 12 and 14
  curb(out, lineS(-2, 0, 5.5), 0.3, 0.8, DARK, CAP, fine)
  curb(out, lineS(1.3, 4, 5.45), 0.28, 0.45, DARK, CAP, fine)
  curb(out, lineS(4, 5.5, 5.45), 0.3, 0.85, DARK, CAP, fine)
  // 16: the bed beside its drive
  curb(out, [on(19.7, 8.4), on(19.7, 5.5), on(29.7, 5.5)], 0.25, 0.48, DARK, CAP, fine)
  // 24
  blinds(out, on(32.5, 9.5), on(32.5, 5.35), 1.78, fine)
  for (const [a, b] of [
    [32.5, 34.45],
    [34.55, 37.65],
    [37.75, 62.3],
    [62.45, 63.25],
  ])
    blinds(out, on(b, 5.3), on(a, 5.3), 1.78, fine)
  if (fine) {
    const f = new Face([...on(50.5, 5.3), ground(...on(50.2, 5.3))] as V3, [-0.8503, -0.5263, 0])
    // the plate with letterbox, number and bell, almost flush with the boards
    f.block(out.m, 0, 0.55, 0.62, 1.55, 0, 0.026, CREAM)
    f.block(out.m, 0.05, 1.03, 0.57, 1.045, 0.026, 0.028, paint('#6b6a65'))
    f.block(out.m, 0.28, 1.36, 0.34, 1.42, 0.026, 0.032, paint('#3b3a37'))
    letters(out, f, 0.31, 0.93, 0.13, 0.13, '24', '#4a4945', 0.029)
  }
  // 26: pillars and a black fence on a foot of stone
  const SAND = stone('#a99d86')
  for (const [s, w] of [
    [64.3, 0.42],
    [65.85, 0.78],
    [68.5, 0.72],
    [71.15, 0.72],
    [73.8, 0.7],
  ])
    post(s, 5.5, w, 1.4, SAND, stone('#978c77'))
  for (const [a, b] of [
    [66.25, 68.15],
    [68.85, 70.8],
    [71.5, 73.45],
  ]) {
    curb(out, lineS(a, b, 5.5), 0.3, 0.38, SAND, null, fine)
    fence(out, lineS(a, b, 5.5), { h: 1.22, base: 0.42, kind: 'bars', p: BLACK }, fine)
  }
  // clipped yews
  for (const [s, r, h] of [
    [67.5, 1.15, 2.35],
    [70.2, 0.95, 2.35],
    [72.7, 1, 2.6],
  ] as const)
    cone(out, on(s, 7), r, h, fine)
  fence(out, lineS(64.55, 65.42, 5.5), { h: 1.15, kind: 'bars', p: BLACK }, fine)
  // 28
  for (const [s, w] of [
    [74.5, 0.5],
    [81.1, 0.6],
    [82.4, 0.6],
  ])
    post(s, 5.5, w, 1.35, DARK, CAP)
  curb(out, lineS(77.6, 80.8, 5.5), 0.26, 0.4, DARK, CAP, fine)
  fence(out, lineS(77.6, 80.8, 5.5), { h: 1.1, base: 0.47, kind: 'bars', p: BLACK }, fine)
  fence(out, lineS(81.4, 82.1, 5.5), { h: 1.1, kind: 'bars', p: BLACK }, fine)
  // 30
  curb(out, lineS(82.8, 86.3, 5.45), 0.24, 0.3, DARK, CAP, fine)
  fence(out, lineS(82.8, 86.3, 5.45), { h: 0.95, base: 0.37, kind: 'grid', p: MOSSY }, fine)
  for (const s of [88.4, 92.5]) post(s, 5.5, 0.62, 1.2, DARK, CAP)
  curb(out, lineS(88.7, 92.2, 5.5), 0.24, 0.35, DARK, CAP, fine)
  // 32
  curb(out, lineS(93, 95.3, 5.5), 0.24, 0.3, DARK, CAP, fine)
  fence(out, lineS(93, 95.3, 5.5), { h: 1.15, base: 0.37, kind: 'bars', p: MOSSY }, fine)
  for (const [s, w] of [
    [95.9, 0.55],
    [96.8, 0.45],
    [102.7, 0.9],
  ])
    post(s, 5.5, w, 1.2, DARK, CAP)
  curb(out, lineS(97.1, 99.6, 5.5), 0.24, 0.3, DARK, CAP, fine)
  fence(out, lineS(97.1, 99.6, 5.5), { h: 1.15, base: 0.37, kind: 'bars', p: MOSSY }, fine)
  // 34: white wrought iron between brick pillars
  post(105.25, 5.45, 0.5, 1.4, DARK, CAP)
  post(107.9, 5.45, 0.5, 1.4, DARK, CAP)
  post(113.2, 5.45, 0.5, 1.4, DARK, CAP)
  for (const [a, b] of [
    [105.55, 107.6],
    [108.2, 110.3],
    [110.5, 112.9],
  ]) {
    curb(out, lineS(a, b, 5.45), 0.28, 0.42, DARK, CAP, fine)
    wrought(out, on(a, 5.45), on(b, 5.45), 0.5, 1.38, WHITE, fine)
  }
  wrought(out, on(104.35, 5.45), on(104.95, 5.9), 0.08, 1.5, WHITE, fine)
  // 36
  curb(out, lineS(116.7, 120, 5.35), 0.3, 1.0, brick('#54382f'), CAP, fine)
  // 38: white rods on brick, white posts at both gates
  for (const s of [128.35, 131.55, 132.75]) post(s, 5.15, 0.24, 1.5, paint('#d8d5cc'), paint('#c9c6bd'), 0)
  for (const [a, b] of [
    [128.5, 131.4],
    [132.9, 138],
  ]) {
    curb(out, lineS(a, b, 5.15, 5.1), 0.26, 0.42, DARK, CAP, fine)
    fence(out, lineS(a, b, 5.15, 5.1), { h: 1.36, base: 0.5, kind: 'bars', p: WHITE, pitch: 0.12 }, fine)
  }
  fence(out, lineS(131.68, 132.62, 5.15), { h: 1.36, kind: 'bars', p: WHITE, pitch: 0.12 }, fine)
  // 40: a planter that runs out with the slope
  const SLATE = concrete('#4d4b48')
  curb(out, lineS(138.15, 140.6, 4.95), 0.22, 0.9, SLATE, null, fine)
  curb(out, lineS(140.6, 143, 4.95, 4.85), 0.22, 0.6, SLATE, null, fine)
  curb(out, [on(138.15, 4.95), on(138.15, 8.4)], 0.22, 0.9, SLATE, null, fine)
  // 42: a forecourt between two white walls
  const PALE: Paint = { mat: 'plaster', tint: '#d9d7d0' }
  curb(out, [on(152.9, 10.6), on(152.9, 4.45), on(150.4, 4.55)], 0.24, 0.45, PALE, null, fine)
  curb(out, [on(160.3, 10.6), on(160.3, 4.1)], 0.24, 0.45, PALE, null, fine)
  // 46: black spears on a mossy foot of brick round the bend
  const bend: V2[] = [[96.5, 155.3], [94.2, 159], [92.3, 162.6], [90.8, 166.2], [90, 170.1], [89.65, 175], [89.72, 180.2]], // prettier-ignore
    MOSS = brick('#57493a')
  curb(out, bend, 0.3, 0.3, MOSS, null, fine)
  fence(out, bend, { h: 1.6, base: 0.3, kind: 'spears', p: BLACK, pitch: 0.13, thick: 0.018 }, fine)
  pillar(out, [89.78, 180.6], Math.PI / 2, 0.45, 1.5, concrete('#8c877c'), concrete('#7b766c'), fine)
  pillar(out, [90.0, 184.5], Math.PI / 2, 0.5, 1.3, DARK, CAP, fine)
  const rail: V2[] = [[89.85, 185.1], [90.3, 192], [90.75, 198]] // prettier-ignore
  fence(out, rail, { h: 0.55, kind: 'bars', p: BLACK, pitch: 9, post: 2.4 }, fine)
}

/** West side, from the south. */
function west(out: Part, fine: boolean) {
  const post = (s: number, t: number, w: number, h: number, p: Paint, cap: Paint, tip = 0.05) =>
    pillar(out, on(s, t), TURN, w, h, p, cap, fine, tip)
  // 19 and 21: a green fence on low brick before rhododendrons; 21a: black bars, two pillars beside the path, a gate before the garage
  curb(out, lineS(30.4, 40.4, -7.1), 0.25, 0.4, DARK, CAP, fine)
  fence(out, lineS(30.4, 40.4, -7.1), { h: 1.35, base: 0.47, kind: 'bars', p: GREEN }, fine)
  post(40.7, -7.1, 0.48, 1.35, DARK, CAP)
  curb(out, lineS(41, 47.5, -7.1), 0.25, 0.28, DARK, CAP, fine)
  fence(out, lineS(41, 47.5, -7.1), { h: 1.37, base: 0.34, kind: 'bars', p: BLACK, pitch: 0.13 }, fine)
  for (const s of [47.78, 49.6, 53.3]) post(s, -7.1, 0.5, 1.35, DARK, CAP)
  fence(out, [on(49.7, -7.45), on(49.85, -10.7)], { h: 1.05, kind: 'bars', p: BLACK, pitch: 0.12 }, fine)
  fence(out, lineS(49.9, 53, -7.1), { h: 1.2, kind: 'bars', p: MOSSY, pitch: 0.13, post: 1.55 }, fine)
  // 23 and 25, each with a small gate between two pillars
  for (const s of [56.35, 58, 65.95, 67.7]) post(s, -7.15, 0.48, 1.35, DARK, CAP)
  for (const [a, b] of [
    [53.6, 56.05],
    [58.3, 65.65],
    [68, 71.2],
  ]) {
    curb(out, lineS(a, b, -7.15), 0.25, 0.3, DARK, CAP, fine)
    fence(out, lineS(a, b, -7.15), { h: 1.2, base: 0.37, kind: 'bars', p: GREEN }, fine)
  }
  for (const [a, b] of [
    [56.62, 57.74],
    [66.22, 67.44],
  ])
    fence(out, lineS(a, b, -7.15), { h: 1.15, kind: 'bars', p: MOSSY, pitch: 0.12 }, fine)
  curb(out, lineS(71.25, 72.05, -7.35), 0.45, 1.35, DARK, CAP, fine)
  curb(out, lineS(72.1, 73.9, -7.4), 0.25, 0.28, DARK, CAP, fine)
  fence(out, lineS(72.1, 73.9, -7.4), { h: 1.4, base: 0.34, kind: 'bars', p: MOSSY, pitch: 0.13 }, fine)
  post(74.2, -7.45, 0.5, 1.4, DARK, CAP)
  // 27: a cabinet of grey steel for the bins, in a gap of the hedge
  {
    const [x, y] = on(75.95, -7.9)
    for (const m of [out.m, out.hit]) box(m, [x, y, ground(x, y) - 0.1], 0.6, 0.78, 1.9, TURN, { mat: 'metal', tint: '#686d6b' })
  }
  // 29 and 31: white iron with points
  curb(out, lineS(84.8, 102.7, -7.15), 0.24, 0.28, concrete('#a8a296'), null, fine)
  fence(out, lineS(84.8, 92.2, -7.15), { h: 1.62, base: 0.3, kind: 'spears', p: WHITE, pitch: 0.135 }, fine)
  fence(out, lineS(93.5, 102.7, -7.15), { h: 1.62, base: 0.3, kind: 'spears', p: WHITE, pitch: 0.135 }, fine)
  fence(out, lineS(92.25, 93.45, -7.15), { h: 1.55, kind: 'spears', p: WHITE, pitch: 0.135 }, fine)
  // 33 and 35
  curb(out, lineS(103.2, 110.9, -7.15), 0.3, 0.45, DARK, CAP, fine)
  fence(out, lineS(103.2, 110.9, -7.15), { h: 1.05, base: 0.52, kind: 'bars', p: BLACK }, fine)
  curb(out, [on(114.4, -7.3), on(119.6, -7.3), on(119.6, -10.6)], 0.32, 0.62, stone('#8a8173'), null, fine)
  // 37
  curb(out, lineS(121, 129.6, -7.3, -7.4), 0.26, 0.35, DARK, CAP, fine)
  // 39: white pillars at the drive, black rods on a white foot
  for (const s of [132.7, 136.6]) post(s, -7.6, 0.42, 1.6, { mat: 'plaster', tint: '#d4d1c8' }, CAP)
  curb(out, lineS(136.9, 148.8, -7.6, -7.75), 0.26, 0.48, { mat: 'plaster', tint: '#cfccc3' }, CAP, fine)
  fence(out, lineS(136.9, 148.8, -7.6, -7.75), { h: 1.58, base: 0.55, kind: 'bars', p: BLACK }, fine)
  // 41 and 43
  curb(out, lineS(149, 160.8, -7.8, -7.95), 0.24, 0.25, DARK, null, fine)
  fence(out, lineS(149, 160.8, -7.8, -7.95), { h: 1.0, base: 0.25, kind: 'bars', p: BLACK }, fine)
  fence(out, lineS(167.6, 178, -8.15), { h: 0.55, kind: 'bars', p: WHITE, pitch: 9, post: 2.1 }, fine)
  // 45
  curb(
    out,
    [
      [79.9, 157.6],
      [78.5, 160.2],
    ],
    0.3,
    0.55,
    DARK,
    CAP,
    fine,
  )
  // 47: grey boxes for the bins beside the drive
  const g = ground(75.9, 165.2),
    BOX = paint('#8b9092')
  for (let i = 0; i < 4; i++) {
    const at: V3 = [76.4 - i * 0.31, 163.8 + i * 0.7, g - 0.1]
    box(out.m, at, 0.74, 0.8, 1.15, Math.atan2(0.7, -0.33), BOX)
    box(out.m, [at[0], at[1], g + 1.05], 0.78, 0.86, 0.05, Math.atan2(0.7, -0.33), paint('#6c7173'), true)
    box(out.hit, at, 0.74, 0.8, 1.2, Math.atan2(0.7, -0.33))
  }
}

export function gardens(out: Part, fine: boolean) {
  east(out, fine)
  west(out, fine)
  if (!fine) return
  const [black, blue, yellow, brown] = ['#2c2e30', '#33507a', '#a98a2f', '#5a4634'].map(c => bin(fine, c)),
    stand = (p: Part, s: number, t: number, b: number) => {
      const [x, y] = on(s, t)
      out.put(p, [x, y, ground(x, y)], ((180 - b) * Math.PI) / 180)
    }
  for (const [p, s, t, b] of [[black, 112.4, -8, 58], [blue, 113.1, -8, 58], [yellow, 113.8, -8.1, 58], [black, 114, 6.2, 238], [brown, 114.7, 6.2, 238], [yellow, 45.75, -7.8, 58], [black, 46.35, -7.8, 58], [black, 46.95, -7.8, 58], [yellow, 98.9, 7.8, 238], [brown, 99.6, 7.8, 238]] as const) stand(p, s, t, b) // prettier-ignore
  for (const [p, x, y] of [[blue, 97.9, 155.25], [black, 98.55, 155.65], [black, 99.2, 156.05], [black, 92.4, 185.3], [yellow, 93.1, 185.35], [blue, 72.6, 217.8], [black, 71.9, 217.9]] as const) out.put(p, [x, y, ground(x, y)], 0) // prettier-ignore
}
