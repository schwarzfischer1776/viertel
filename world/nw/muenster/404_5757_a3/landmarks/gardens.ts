// What stands between the pavements and the houses of Hittorfstraße: walls, fences, piers, gates, bins. Places are metres s and t as in `street.ts`, read off
// the flattened pictures of the drive of February 2026 and set right along the street by the aerial picture; heights are from the same pictures, to 10 cm.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, random, tube } from '../../../../../kit/shapes.ts'
import { curb, fence, pillar } from './fronts.ts'
import { even, evenHedge, evenPavement } from './pavement.ts'
import { ground } from './plans.ts'
import { on } from './street.ts'

const TURN = Math.atan2(0.8503, -0.5263),
  brick = (tint: string): Paint => ({ mat: 'brick', tint }),
  concrete = (tint: string): Paint => ({ mat: 'concrete', tint }),
  paint = (tint: string): Paint => ({ mat: 'paint', tint }),
  DARK = brick('#54403a'),
  /** The low wall of no. 8 is browner than its piers. */ BROWN = brick('#654a3d'),
  PIER = brick('#604b43'),
  CAP = concrete('#77726a'),
  GREY = concrete('#87827a'),
  IRON = paint('#747d80'),
  WHITE = paint('#dedcd5'),
  OLD: Paint = { mat: 'wood', tint: '#736d60' }
const along = (s0: number, s1: number, t: number, t1 = t): V2[] => [on(s0, t), on(s1, t1)]
const level = (s: number, t: number, v: number): V3 => {
  const [x, y] = on(s, t)
  return [x, y, ground(x, y) + v]
}

/** A wheeled bin with its lid, its front to the street. */
function bin(fine: boolean, lid: string): Part {
  const p = new Part()
  box(p.m, [0, 0, 0.06], 0.54, 0.6, 0.9, 0, paint('#2f3133'))
  box(p.m, [0, 0.01, 0.96], 0.58, 0.68, 0.07, 0, paint(lid), true)
  if (fine) {
    tube(p.m, [[-0.24, 0.37, 0.98], [0.24, 0.37, 0.98]], 0.016, 6, paint('#2f3133')) // prettier-ignore
    for (const x of [-0.25, 0.25]) tube(p.m, [[x - 0.02, 0.27, 0.1], [x + 0.02, 0.27, 0.1]], 0.1, 10, paint('#1c1d1e'), true) // prettier-ignore
  }
  box(p.hit, [0, 0, 0], 0.56, 0.66, 1)
  return p
}
/** One field of white steel tube as before no. 8: a frame with round corners from `lo` to `hi`, `n` bars between, upright tubes inside. */
function tubes(out: Part, a: V3, b: V3, lo: number, hi: number, n: number, posts: number, fine: boolean) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    at = (u: number, v: number): V3 => [a[0] + ((b[0] - a[0]) * u) / L, a[1] + ((b[1] - a[1]) * u) / L, a[2] + ((b[2] - a[2]) * u) / L + v],
    R = 0.07,
    r = fine ? 0.021 : 0.03,
    sides = fine ? 7 : 3,
    bow = (u: number, v: number, from: number) => (fine ? [0, 1, 2, 3] : [0]).map(i => { const w = from + (i * Math.PI) / 6; return at(u + Math.cos(w) * R, v + Math.sin(w) * R) }) // prettier-ignore
  tube(out.m, [...bow(R, lo + R, Math.PI), ...bow(L - R, lo + R, 1.5 * Math.PI), ...bow(L - R, hi - R, 0), ...bow(R, hi - R, Math.PI / 2), at(0, lo + R)], r, sides, WHITE) // prettier-ignore
  for (let i = 1; i <= n; i++) {
    const v = lo + ((hi - lo) * i) / (n + 1)
    tube(out.m, [at(0, v), at(L, v)], r * 0.85, sides, WHITE)
  }
  for (let i = 1; i <= posts; i++) tube(out.m, [at((L * i) / (posts + 1), lo), at((L * i) / (posts + 1), hi)], r, sides, WHITE)
  for (const [p, q] of [[0, L], [L, 0]] as const) out.hit.face([at(p, -0.1), at(q, -0.1), at(q, hi), at(p, hi)], 'plain') // prettier-ignore
}
/** A wall of field stones laid without mortar, each another size, moss in between. */
function dry(out: Part, s0: number, s1: number, t: number, h: number, fine: boolean) {
  const q = random(`dry ${s0}`)
  // earth behind them
  for (let s = s0; s < s1 - 0.01; s += 1) {
    const e = Math.min(s1, s + 1),
      p = (a: number, d: number, v: number): V3 => [...on(a, t + d), even(a) + v]
    out.m.face([p(e, 0.02, -0.3), p(s, 0.02, -0.3), p(s, 0.02, h - 0.06), p(e, 0.02, h - 0.06)], { mat: 'soil', tint: '#2b2a22' })
    out.m.face([p(e, 0.02, h - 0.06), p(s, 0.02, h - 0.06), p(s, 0.5, h - 0.04), p(e, 0.5, h - 0.04)], { mat: 'soil', tint: '#2b2a22' })
    out.hit.face([p(e, 0, -0.3), p(s, 0, -0.3), p(s, 0, h), p(e, 0, h)], 'plain')
  }
  if (!fine) return
  out.m.solid = true
  for (let v = -0.04; v < h - 0.08;) {
    const H = 0.13 + q() * 0.07
    for (let s = s0 + q() * 0.2; s < s1 - 0.12;) {
      const w = 0.2 + q() * 0.34,
        [x, y] = on(s + w / 2, t + 0.05 + q() * 0.06),
        z = even(s + w / 2) + v + q() * 0.03,
        g = 0.8 + q() * 0.4
      // a stone is a box whose corners are knocked about
      const c: V3[] = [-1, 1].flatMap(c => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]): V3 => { const u = (a * (w - 0.015) * (0.84 + q() * 0.16)) / 2, d = (b * 0.24 * (0.8 + q() * 0.2)) / 2; return [x - 0.5263 * u + 0.8503 * d, y + 0.8503 * u + 0.5263 * d, z + (c > 0 ? H * (0.82 + q() * 0.18) : 0)] })) // prettier-ignore
      out.m.paint({ mat: 'stone', tint: ['#746b5c', '#665f55', '#7d7260', '#5d584c', '#6a6752'][Math.floor(q() * 5)], k: g })
      for (let i = 0; i < 4; i++) out.m.face([c[4 + i], c[4 + ((i + 1) % 4)], c[(i + 1) % 4], c[i]])
      out.m.face([c[7], c[6], c[5], c[4]])
      s += w
    }
    v += H
  }
  out.m.solid = false
}
/** Old pales on two rails, no longer all upright. */
function pales(out: Part, s0: number, s1: number, t: number, lo: number, hi: number, fine: boolean) {
  const q = random(`pales ${s0}`)
  for (const v of [lo + 0.16, hi - 0.2])
    tube(out.m, [level(s0, t, v), level((s0 + s1) / 2, t, v - 0.02), level(s1, t, v)], 0.03, fine ? 4 : 3, OLD)
  if (fine)
    for (let s = s0; s < s1; s += 0.125) {
      if (q() < 0.06) continue
      const [x, y, z] = level(s, t - 0.035, lo + q() * 0.03)
      box(out.m, [x, y, z], 0.062, 0.02, hi - lo - q() * 0.05, TURN + (q() - 0.5) * 0.1, {
        ...(OLD as object),
        k: 0.68 + q() * 0.42,
      } as Paint)
    }
  const [a, b] = [level(s0, t, -0.1), level(s1, t, -0.1)]
  for (const [p, r] of [[a, b], [b, a]] as const) out.hit.face([p, r, [r[0], r[1], r[2] + hi], [p[0], p[1], p[2] + hi]], 'plain') // prettier-ignore
}
/** A small gate of white boards between two walls. */
function gate(out: Part, s0: number, s1: number, t: number, lo: number, hi: number, fine: boolean) {
  const mid = (s0 + s1) / 2,
    W = s1 - s0,
    put = (s: number, v: number, w: number, h: number, d = 0.035) => box(out.m, level(s, t, v), w, d, h, TURN, WHITE, true)
  put(mid, lo + 0.06, W, 0.09)
  put(mid, hi - 0.13, W, 0.09)
  for (const s of [s0 + 0.04, s1 - 0.04]) put(s, lo, 0.08, hi - lo, 0.045)
  if (fine) for (let i = 1; i < 6; i++) put(s0 + (W * i) / 6, lo + 0.1, 0.055, hi - lo - 0.2, 0.025)
  box(out.hit, level(mid, t, 0), W, 0.1, hi, TURN)
}

/** A locker for the bins of corrugated sheet steel between two thin slabs of concrete, its lid sloping to the street. Front at `t`. */
function binBox(out: Part, s: number, t: number, fine: boolean) {
  const [W, D, LO, HI] = [1.16, 0.95, 1.2, 1.46],
    z = level(s, t, 0)[2],
    p = (ds: number, d: number, v: number): V3 => [...on(s + ds, t + d), z + v],
    STEEL: Paint = { mat: 'metal', tint: '#6a6f73' },
    n = fine ? 8 : 0
  for (const e of [-1, 1]) {
    const [a, b] = [e * (W / 2), e * (W / 2 + 0.09)].sort((x, y) => x - y)
    for (const [q, r] of [[a, -1], [b, 1]] as const) { const f = [p(q, -0.04, -0.2), p(q, -0.04, HI), p(q, D, HI + 0.06), p(q, D, -0.2)]; out.m.face(r > 0 ? f : f.reverse(), { mat: 'concrete', tint: '#7b746a' }) } // prettier-ignore
    out.m.face([p(b, -0.04, -0.2), p(a, -0.04, -0.2), p(a, -0.04, HI), p(b, -0.04, HI)], { mat: 'concrete', tint: '#7b746a' })
    out.m.face([p(b, -0.04, HI), p(a, -0.04, HI), p(a, D, HI + 0.06), p(b, D, HI + 0.06)], { mat: 'concrete', tint: '#7b746a' })
  }
  // the door in folds, a dark gap under it, the lid with its handle
  out.m.face([p(W / 2, 0.06, 0), p(-W / 2, 0.06, 0), p(-W / 2, 0.06, 0.1), p(W / 2, 0.06, 0.1)], { mat: 'plain', tint: '#1c1c1b' })
  if (!n) out.m.face([p(W / 2, 0, 0.08), p(-W / 2, 0, 0.08), p(-W / 2, 0, LO), p(W / 2, 0, LO)], STEEL)
  for (let i = 0; i < n; i++) {
    const at = (k: number) => -W / 2 + (W * (i + k)) / n,
      fold = [[0, 0], [0.3, 0], [0.42, 0.035], [0.88, 0.035], [1, 0]] as const // prettier-ignore
    for (let j = 1; j < fold.length; j++) {
      const [[k0, d0], [k1, d1]] = [fold[j - 1], fold[j]]
      out.m.face([p(at(k1), d1, 0.08), p(at(k0), d0, 0.08), p(at(k0), d0, LO), p(at(k1), d1, LO)], STEEL)
    }
  }
  const LID: Paint = { mat: 'metal', tint: '#7f8588' }
  out.m.face([p(W / 2, -0.05, LO - 0.08), p(-W / 2, -0.05, LO - 0.08), p(-W / 2, -0.05, LO + 0.06), p(W / 2, -0.05, LO + 0.06)], LID)
  out.m.face([p(W / 2, -0.05, LO + 0.06), p(-W / 2, -0.05, LO + 0.06), p(-W / 2, 0.45, HI - 0.04), p(W / 2, 0.45, HI - 0.04)], LID)
  out.m.face([p(W / 2, 0.45, HI - 0.04), p(-W / 2, 0.45, HI - 0.04), p(-W / 2, D, HI), p(W / 2, D, HI)], LID)
  out.m.face([p(-W / 2, D, -0.2), p(W / 2, D, -0.2), p(W / 2, D, HI), p(-W / 2, D, HI)], STEEL)
  if (fine) tube(out.m, [p(-0.3, 0.1, LO + 0.12), p(-0.3, 0.07, LO + 0.17), p(0.3, 0.07, LO + 0.17), p(0.3, 0.1, LO + 0.12)], 0.012, 5, LID)
  const [x, y] = on(s, t + D / 2)
  box(out.hit, [x, y, z - 0.1], W + 0.18, D, HI + 0.1, TURN)
}

/** East side, from the south. */
function east(out: Part, fine: boolean) {
  const post = (s: number, t: number, w: number, h: number, p: Paint, cap: Paint, tip = 0) =>
      pillar(out, on(s, t), TURN, w, h, p, cap, fine, tip),
    /** A pier that is longer than it is deep. */
    pier = (s0: number, s1: number, t: number, h: number, p: Paint, d = 0.36) => curb(out, along(s0, s1, t), d, h, p, CAP, fine, 0.045)
  // no. 6: a steel box for the bins beside a low brick wall under ivy, then the pillar with the letterbox
  pier(-97.25, -95.85, 5.35, 1.02, brick('#6a3a33'), 0.3)
  evenHedge(out, -97.35, -95.75, 5.37, 0.5, 0.13, fine, s => level(s, 5.38, 1.04)[2], 0.1)
  binBox(out, -98.05, 5.3, fine)
  pier(-93.75, -92.9, 5.3, 1.1, DARK, 0.45)
  if (fine) box(out.m, level(-93.3, 5.05, 0.72), 0.26, 0.03, 0.17, TURN, WHITE, true)
  curb(out, along(-92.85, -82.1, 5.2), 0.2, 0.26, { mat: 'concrete', tint: '#57564a' }, null, fine)
  pales(out, -92.7, -82.2, 5.2, 0.3, 1.2, fine)
  pier(-82.05, -80.95, 5.25, 1.12, DARK, 0.3)
  gate(out, -80.9, -80.05, 5.25, 0.14, 1.0, fine)
  pier(-80, -78.6, 5.25, 1.22, DARK, 0.3)
  evenPavement(out)
  dry(out, -78.4, -64.15, 5, 0.52, fine)
  evenHedge(out, -77.7, -64.25, 5.75, 1.0, 1.62, fine)
  // no. 8: white tubes between brick piers, a small gate, a wide one before the bins
  for (const [a, b] of [[-64.1, -63.1], [-59.4, -58.2], [-54.6, -53.4], [-49.6, -48.35], [-47.45, -46.35], [-41.6, -40.5], [-37.6, -36.65]]) pier(a, b, 5.35, a < -64 ? 1.62 : 1.45, PIER, 0.38) // prettier-ignore
  for (const [a, b] of [
    [-63.1, -59.4],
    [-58.2, -54.6],
    [-53.4, -49.6],
    [-46.35, -41.6],
  ]) {
    curb(out, along(a, b, 5.35), 0.26, 0.46, BROWN, null, fine)
    if (fine) curb(out, along(a, b, 5.35), 0.29, 0.53, { mat: 'brick', tint: '#5d4338' }, null, fine)
    tubes(out, level(a + 0.08, 5.35, 0), level(b - 0.08, 5.35, 0), 0.62, 1.3, 2, 2, fine)
  }
  tubes(out, level(-48.28, 5.35, 0), level(-47.52, 5.35, 0), 0.14, 1.26, 3, 0, fine)
  tubes(out, level(-40.42, 5.35, 0), level(-37.68, 5.35, 0), 0.16, 1.22, 4, 1, fine)
  // no. 10: stone-grey pillars with slabs on top, iron bars on a low wall
  const STONE = concrete('#9a968d')
  for (const [s, w, h] of [[-36.2, 0.62, 1.68], [-32.95, 0.5, 1.5], [-30.05, 0.46, 1.52], [-27.5, 0.44, 1.5], [-25.6, 0.46, 1.5], [-22.55, 0.56, 1.55], [-16.65, 0.5, 1.4]]) post(s, 5.35, w, h, STONE, GREY, 0.03) // prettier-ignore
  for (const [a, b] of [
    [-35.88, -33.2],
    [-32.7, -30.28],
    [-29.82, -27.72],
    [-25.37, -22.83],
  ]) {
    curb(out, along(a, b, 5.35), 0.26, 0.6, GREY, null, fine)
    fence(out, along(a, b, 5.35), { h: 1.34, base: 0.6, kind: 'bars', p: IRON, pitch: 0.105, thick: 0.022, post: 9 }, fine)
  }
  fence(out, along(-27.25, -25.85, 5.35), { h: 1.34, base: 0.08, kind: 'bars', p: IRON, pitch: 0.105, thick: 0.022, post: 9 }, fine)
  // the drive beside it has two leaves; one stands open
  fence(out, along(-19.55, -16.95, 5.45), { h: 1.3, base: 0.06, kind: 'bars', p: IRON, pitch: 0.12, thick: 0.02, post: 2.5 }, fine)
  fence(out, [on(-22.2, 5.6), on(-22.1, 8.2)], { h: 1.3, base: 0.06, kind: 'bars', p: IRON, pitch: 0.12, thick: 0.02, post: 2.5 }, fine)
  // no. 12, as far as it lies here: a low wall of dark brick
  curb(out, along(-16.35, -15.45, 5.45), 0.3, 0.6, DARK, CAP, fine)
  curb(out, along(-13.75, -4.9, 5.45), 0.3, 0.55, DARK, CAP, fine)
}

/** West side, from the south. */
function west(out: Part, fine: boolean) {
  const pier = (s0: number, s1: number, h: number, p: Paint) => curb(out, along(s0, s1, -7.05), 0.36, h, p, CAP, fine, 0.045),
    HOUSE = brick('#643530')
  // no. 5: a brick pier and a low rendered wall under the ivy
  pier(-83.95, -83.3, 1.35, DARK)
  curb(out, along(-83.3, -69.2, -7.02), 0.22, 0.42, { mat: 'plaster', tint: '#8f8a80' }, null, fine)
  // nos. 7 and 9: low brick with a white balustrade on it
  for (const [a, b] of [[-66.3, -65.4], [-61.3, -60.5], [-55.2, -54.45], [-53.05, -52.3], [-46.1, -45.3]]) pier(a, b, 1.1, HOUSE) // prettier-ignore
  for (const [a, b] of [
    [-65.4, -61.3],
    [-60.5, -55.2],
    [-52.3, -46.1],
  ]) {
    curb(out, along(a, b, -7.05), 0.28, 0.6, HOUSE, CAP, fine)
    fence(out, along(a, b, -7.05), { h: 1.06, base: 0.66, kind: 'bars', p: WHITE, pitch: 0.12, thick: 0.03, post: 9 }, fine)
  }
}

export function gardens(out: Part, fine: boolean) {
  east(out, fine)
  west(out, fine)
  const [black, blue, yellow, brown] = ['#2c2e30', '#2d5f9e', '#c79a2c', '#5a4634'].map(c => bin(fine, c)),
    stand = (p: Part, s: number, t: number, b: number) => {
      const [x, y] = on(s, t)
      out.put(p, [x, y, ground(x, y)], ((180 - b) * Math.PI) / 180)
    }
  for (const [p, s, t, b] of [
    [black, -40.05, 6.15, 238], [yellow, -39.4, 6.15, 238], [blue, -38.75, 6.15, 238], [black, -38.1, 6.2, 238], [black, -69, -7.9, 58], [brown, -84.6, -7.9, 58], [blue, -110, -8.3, 58], [blue, -109.3, -8.3, 58], [black, -108.6, -8.3, 58], [yellow, -107.9, -8.3, 58],
  ] as const) stand(p, s, t, b) // prettier-ignore
}
