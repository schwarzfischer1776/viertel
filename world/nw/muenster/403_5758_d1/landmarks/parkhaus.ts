// The car park on the ring: folded white sheets in rows of 0.90 m round a double spiral of decks. Three rows make a storey of 2.70 m, and the
// rows step up where the ramps inside climb. You can drive in from Domagkstraße and up to the roof.
// Measured: outline from the survey, row height and steps from the edge of the surface model (78.6, 79.5, 80.4 and 81.3 m), decks and ramps from
// the same model, bays from the aerial picture, folds, joints, stair towers and the open ground floor from street pictures of 2021, 2025 and 2026.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, tube, type Random } from '../../../../../kit/shapes.ts'
import { barrier, DARKSTEEL, far, LAMP, panels, plate, quad, railing, side, smooth, STEEL, steps, type Coat } from './teile.ts'

const [W, L, ROW] = [29.38, 123.33, 0.9],
  /** Heights above sea level. Decks; the lowest storey is higher, for vans. */ F = [59.8, 63.4, 66.1, 68.8, 71.5, 74.2, 76.9, 79.6],
  TOP = 81.3,
  FOOT = 62.4,
  SHEET: Coat = { mat: 'paint', tint: '#a8b0b8' },
  BACK: Coat = { mat: 'paint', tint: '#565c5f' },
  LIP: Coat = { mat: 'paint', tint: '#4b5154' },
  DECK: Coat = { mat: 'asphalt', tint: '#6c6e6e' },
  SLAB: Coat = { mat: 'plaster', tint: '#63645f' },
  CONCRETE: Coat = { mat: 'plaster', tint: '#b3b0a6', uv: 0.6 },
  NET: Coat = { mat: 'paint', tint: '#454b4f' },
  MID = 14.7,
  /** Gap in the middle rail where the two spirals meet. */ [CUT0, CUT1] = [61.8, 67.2]

/** Height of the lower deck: it lies on the ground, and in the east the first ramp grows out of it. */
const ground = (x: number, y: number) => {
  const ramp = (3.6 * Math.max(0, Math.min(1, (y - 64) / 48))) as number,
    west = 0.5 * smooth((y - 85) / 30)
  if (x > MID + 0.05) return F[0] + ramp
  return F[0] + Math.max(west, ramp * smooth((x - 9.5) / 5) * (1 - smooth((y - 67) / 4)))
}
/** The eastern strip of storey k: up from the south, level where the strips meet, up again to the north. */
const east = (k: number): V2[] => {
  const p: V2[] =
    k === 1
      ? [[60, F[1]]]
      : [
          [0.6, F[k - 1]],
          [9, F[k - 1]],
          [60, F[k]],
        ]
  return k === 7 ? [...p, [77.4, F[7]]] : [...p, [70, F[k]], [112, F[k + 1]], [122.7, F[k + 1]]]
}
const heightOn = (p: readonly V2[], y: number) => {
  for (let i = 0; i + 1 < p.length; i++)
    if (y <= p[i + 1][0]) return p[i][1] + ((p[i + 1][1] - p[i][1]) * (y - p[i][0])) / (p[i + 1][0] - p[i][0])
  return p[p.length - 1][1]
}
/** How many rows of the cladding are missing at the top, seen along each side. */
const missing = (s: number, u: number) =>
  s === 0 ? 3 : s === 1 ? (u < 15.2 ? 3 : u < 40.5 ? 2 : u < 51 ? 1 : 0) : s === 2 ? 0 : u < L - 46.5 ? 0 : 3

/** One run of sheets. Most lie flat with a hint of a tilt; here and there a crease opens into a long lens that catches the light above and throws
 *  shade below. Cross-section: upper edge, crease, lower edge, and a lip that runs back behind both. */
function rows(m: Mesh, f: Face, len: number, s: number, r: Random, fine: boolean) {
  const count = Math.round((TOP - FOOT) / ROW),
    cuts = s === 1 ? [15.2, 40.5, 51] : s === 3 ? [L - 46.5] : []
  for (let k = 0; k < count; k++) {
    const z1 = TOP - k * ROW,
      z0 = z1 - 0.63
    // where the sheets meet
    const us = [0]
    for (let u = r.range(1.6, 4.4); u < len - 1; u += r.range(3.7, 4.5)) us.push(u)
    us.push(len)
    for (const c of cuts) {
      const near = us.findIndex(u => Math.abs(u - c) < 2.3)
      if (near > 0) us[near] = c
      else us.push(c)
    }
    us.sort((a, b) => a - b)
    const n = us.length,
      crease = us.map(() => 0),
      out = us.map(() => 0),
      tilt = us.map(() => r.range(-0.035, 0.05))
    for (let i = 1; i + 3 < n;) {
      if (!r.chance(0.34)) {
        i++
        continue
      }
      const wide = Math.min(n - 2 - i, 2 + Math.floor(r() * 4)),
        top = r.range(0.3, 0.72),
        peak = i + Math.max(1, Math.round(wide * r.range(0.3, 0.7))),
        p = r.range(0.14, 0.34)
      for (let q = i; q <= i + wide; q++) {
        const t = q <= peak ? (q - i) / (peak - i) : (i + wide - q) / Math.max(1, i + wide - peak)
        crease[q] = top * t
        out[q] = p * t
      }
      i += wide + 1
    }
    if (!fine) {
      const from = us.find((_, i) => i + 1 < n && missing(s, (us[i] + us[i + 1]) / 2) <= k) ?? -1,
        last = [...us].reverse().find((_, i) => i + 1 < n && missing(s, (us[n - 1 - i] + us[n - 2 - i]) / 2) <= k) ?? -1
      if (from >= 0 && last > from) m.face(quad(f, from, z0, last, z1, 0.06), SHEET)
      continue
    }
    // seen from outside the gap above a row is nearly black, from inside one looks out through it
    for (let i = 0, from = -1; i < n; i++) {
      const there = i + 1 < n && missing(s, (us[i] + us[i + 1]) / 2) <= k
      if (there && from < 0) from = us[i]
      if (there || from < 0) continue
      m.face(quad(f, from, z1 - 0.08, us[i], z1 + 0.42, -0.42), { mat: 'plaster', tint: '#1b1e20' })
      from = -1
    }
    for (let i = 0; i + 1 < n; i++) {
      if (missing(s, (us[i] + us[i + 1]) / 2) > k) continue
      const [a, b] = [us[i] + (i ? 0.007 : -0.06), us[i + 1] - (i + 2 < n ? 0.007 : -0.06)],
        h = z1 - z0,
        d = 0.06,
        [ta, tb] = [d + tilt[i], d + tilt[i + 1]],
        coat = { ...SHEET, k: r.range(0.965, 1.02) }
      if (crease[i] || crease[i + 1]) {
        const [ca, cb] = [z0 + h * crease[i], z0 + h * crease[i + 1]],
          [pa, pb] = [d + out[i], d + out[i + 1]],
          A = crease[i] ? f.at(a, ca, pa) : f.at(a, z0, ta),
          B = crease[i + 1] ? f.at(b, cb, pb) : f.at(b, z0, tb)
        m.face([A, B, f.at(b, z1, d)], coat)
        m.face([A, f.at(b, z1, d), f.at(a, z1, d)], coat)
        if (crease[i]) m.face([f.at(a, z0, ta), f.at(b, z0, tb), A], coat)
        if (crease[i + 1]) m.face(crease[i] ? [f.at(b, z0, tb), B, A] : [A, f.at(b, z0, tb), B], coat)
      } else m.face([f.at(a, z0, ta), f.at(b, z0, tb), f.at(b, z1, d), f.at(a, z1, d)], coat)
      // the lips: below it lies in shade, above it collects the dust of the ring
      m.face([f.at(a, z0, -0.1), f.at(b, z0, -0.1), f.at(b, z0, tb), f.at(a, z0, ta)], LIP)
      m.face([f.at(a, z1, d), f.at(b, z1, d), f.at(b, z1, -0.1), f.at(a, z1, -0.1)], { ...SHEET, k: 0.9 })
      m.face([f.at(b, z0, -0.02), f.at(a, z0, -0.02), f.at(a, z1, -0.02), f.at(b, z1, -0.02)], BACK)
    }
  }
}
/** The cap of the cladding: seen from above a white band of almost a metre all round. */
function caps(m: Mesh, f: Face, len: number, s: number, fine: boolean) {
  const cuts = [0, ...(s === 1 ? [15.2, 40.5, 51] : s === 3 ? [L - 46.5] : []), len]
  for (let i = 0; i + 1 < cuts.length; i++) {
    const z = TOP - missing(s, (cuts[i] + cuts[i + 1]) / 2) * ROW
    if (fine) f.block(m, cuts[i], z - 0.05, cuts[i + 1], z + 0.03, -0.86, 0.1, { ...SHEET, k: 0.97 })
    else m.face([f.at(cuts[i], z, 0.06), f.at(cuts[i + 1], z, 0.06), f.at(cuts[i + 1], z, -0.86), f.at(cuts[i], z, -0.86)], SHEET)
  }
}
/** A deck that only climbs to the north: top, underside and both long edges. */
function strip(m: Mesh, hit: Mesh, x0: number, x1: number, p: readonly V2[], fine: boolean, thick = 0.28) {
  for (let i = 0; i + 1 < p.length; i++) {
    const [[y0, a], [y1, b]] = [p[i], p[i + 1]],
      top: V3[] = [
        [x0, y0, a],
        [x1, y0, a],
        [x1, y1, b],
        [x0, y1, b],
      ],
      low = top.map(q => [q[0], q[1], q[2] - thick] as V3)
    m.face(top, DECK)
    hit.face(top)
    if (!fine) continue
    m.face([...low].reverse(), SLAB)
    m.face([low[0], low[3], top[3], top[0]].reverse(), SLAB)
    m.face([low[1], low[2], top[2], top[1]], SLAB)
    if (!i) m.face([low[0], low[1], top[1], top[0]], SLAB)
    if (i + 2 === p.length) m.face([low[2], low[3], top[3], top[2]], SLAB)
  }
}
/** The painted bays of a strip: slanted fields of 2.5 m with a grey gap, left and right of the lane. */
function bays(m: Mesh, at: (y: number) => number, x0: number, x1: number, y0: number, y1: number, lean: number, p: Paint) {
  const s = (x1 - x0) * lean
  for (let y = y0 + Math.max(0, -s); y + 2.5 + Math.max(0, s) <= y1; y += 3.02) {
    const q = (x: number, t: number): V3 => [x, t, at(t) + 0.018]
    m.face([q(x0, y), q(x1, y + s), q(x1, y + s + 2.5), q(x0, y + 2.5)], p)
  }
}
function arrow(m: Mesh, at: (y: number) => number, x: number, y: number, up: 1 | -1) {
  const q = (a: number, b: number): V3 => [x + a * up, y + b * up, at(y + b * up) + 0.02],
    P: Paint = { mat: 'paint', tint: '#c9c9c2' }
  m.face([q(-0.07, -2), q(0.07, -2), q(0.07, 0.6), q(-0.07, 0.6)], P)
  m.face([q(-0.28, 0.6), q(0.28, 0.6), q(0, 2)], P)
}
/** A stair tower: two walls of fair-faced concrete, glass between them, landings and flights behind it, a round lamp under each landing. */
function tower(
  out: Part,
  o: {
    /** Corner, size along x and y. */ at: V2
    w: number
    d: number
    z: number
    base: number
    top: (x: number, y: number) => number
    /** Which sides are concrete all the way up: south, east, north, west. */ solid: [boolean, boolean, boolean, boolean]
    /** Floors to stop at. */ floors: readonly number[]
    windows?: readonly (readonly [number, number, number, number])[]
  },
  r: Random,
  fine: boolean,
) {
  const m = out.m,
    [x0, y0] = o.at,
    [x1, y1] = [x0 + o.w, y0 + o.d],
    ring: V2[] = [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    // roof: a plate that falls to one side like the real one, with a raised white rim
    lid = (q: V2, h: number): V3 => [q[0], q[1], o.top(q[0], q[1]) + h]
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 4],
      f = side(a, b),
      l = far(a, b),
      [ha, hb] = [lid(a, 0)[2], lid(b, 0)[2]],
      full = Math.min(ha, hb) - 0.35,
      wall = o.solid[i] ? full : o.base,
      holes = i === 0 && o.windows ? o.windows : []
    panels(
      m,
      f,
      steps(0, l, Math.max(1, Math.round(l / 3.2))),
      steps(o.z, wall, Math.max(1, Math.round((wall - o.z) / 2.7))),
      CONCRETE,
      r,
      fine,
      holes,
      true,
    )
    for (const h of holes)
      out.panes.add(
        f,
        h[0],
        h[1],
        h[2],
        h[3],
        -0.14,
        {
          w: h[2] - h[0],
          h: h[3] - h[1],
          sill: 0,
          sashes: 2,
          transom: 0,
          bars: [1, 1],
          frame: '#767c7c',
          fw: 0.06,
          deep: 0.1,
          arch: 0,
          room: 'hall',
        },
        r(),
      )
    if (o.solid[i]) {
      if (fine) {
        // the inside of the wall, seen through the glass
        m.face([f.at(l, o.z, -0.25), f.at(0, o.z, -0.25), f.at(0, full, -0.25), f.at(l, full, -0.25)], { ...CONCRETE, k: 0.9 })
        out.stain('ledge', f, 0.05, full - 3, l - 0.05, full, 0.35)
      }
    } else if (fine) {
      const us = steps(0.1, l - 0.1, Math.max(2, Math.round(l / 1.35)))
      out.clear.face(quad(f, 0.06, o.base, l - 0.06, full, -0.03), { mat: 'lacquer', tint: '#9dbbae' })
      for (const u of us) f.block(m, u - 0.03, o.base, u + 0.03, full, -0.12, 0.01, STEEL)
      for (const z of [o.base + 0.03, ...o.floors.filter(z => z > o.base + 0.6 && z < full - 0.6).flatMap(z => [z, z + 1.0]), full - 0.03])
        f.block(m, 0.06, z - 0.03, l - 0.06, z + 0.03, -0.12, 0.012, STEEL)
    } else m.face(quad(f, 0, o.base, l, full, -0.03), { mat: 'paint', tint: '#8d9da0' })
    m.face([f.at(0, full, 0.04), f.at(l, full, 0.04), f.at(l, hb, 0.04), f.at(0, ha, 0.04)], { ...SHEET, k: 0.95 })
    if (fine) m.face([f.at(l, full, -0.3), f.at(0, full, -0.3), f.at(0, full, 0.04), f.at(l, full, 0.04)].reverse(), LIP)
  })
  m.face(
    ring.map(q => lid(q, -0.25)),
    { mat: 'roof-flat', tint: '#7d807a' },
  )
  if (fine)
    m.face(
      [...ring].reverse().map(q => lid(q, -0.4)),
      SLAB,
    )
  if (!fine) return
  // the stairs: landings at both ends, flights between them
  const along = o.w >= o.d,
    len = (along ? o.w : o.d) - 0.5,
    wide = (along ? o.d : o.w) - 0.5,
    to = (s: number, t: number, z: number): V3 => (along ? [x0 + 0.25 + s, y0 + 0.25 + t, z] : [x0 + 0.25 + t, y0 + 0.25 + s, z]),
    lay = (s0: number, s1: number, t0: number, t1: number, za: number, zb: number, thick: number) => {
      const top = [to(s0, t0, za), to(s1, t0, zb), to(s1, t1, zb), to(s0, t1, za)],
        t = along ? top : [...top].reverse()
      m.face(t, SLAB)
      m.face(
        [...t].reverse().map(q => [q[0], q[1], q[2] - thick] as V3),
        { ...SLAB, tint: '#c4c2ba' },
      )
      t.forEach((a, i) => {
        const b = t[(i + 1) % 4]
        m.face([[a[0], a[1], a[2] - thick], [b[0], b[1], b[2] - thick], b, a], SLAB)
      })
    },
    end = 1.35
  o.floors.forEach((z, i) => {
    lay(0, end, 0, wide, z, z, 0.18)
    const next = o.floors[i + 1]
    lathe(
      m,
      [...to(end / 2, wide / 2, z - 0.28)] as unknown as V3,
      [
        [0, 0],
        [0.22, 0.01],
        [0.24, 0.08],
        [0.2, 0.1],
      ],
      12,
      LAMP,
    )
    if (next === undefined) return
    const half = (z + next) / 2
    lay(end, len - end, 0, wide / 2 - 0.05, z, half, 0.16)
    lay(len - end, len, 0, wide, half, half, 0.18)
    lay(end, len - end, wide / 2 + 0.05, wide, next, half, 0.16)
    lathe(
      m,
      [...to(len - end / 2, wide / 2, half - 0.28)] as unknown as V3,
      [
        [0, 0],
        [0.22, 0.01],
        [0.24, 0.08],
        [0.2, 0.1],
      ],
      12,
      LAMP,
    )
    for (const [t, a, b] of [
      [wide / 2 - 0.08, z, half],
      [wide / 2 + 0.08, next, half],
    ]) {
      tube(m, [to(end, t, a + 0.95), to(len - end, t, b + 0.95)], 0.022, 5, STEEL)
      for (const s of [0.05, 0.35, 0.65, 0.95]) {
        const u = end + (len - 2 * end) * s,
          h = a + (b - a) * s
        tube(m, [to(u, t, h), to(u, t, h + 0.95)], 0.014, 4, STEEL)
      }
    }
  })
}

export default landmark({
  title: 'Parkhaus Coesfelder Kreuz',
  sources: [
    'https://www.mapillary.com/app/?pKey=1428571758941299',
    'https://www.mapillary.com/app/?pKey=1456521155639581',
    'https://www.mapillary.com/app/?pKey=601888434398336',
    'https://www.mapillary.com/app/?pKey=483371176355845',
    'Geobasis NRW: DOP10, DOM1, DGM1, building outlines',
  ],
  // the south-west corner; the long sides lean 4.2 degrees to the east
  at: [127.99, 116.89],
  bearing: 184.245,
  z: 0,
  build({ fine }) {
    const out = new Part(),
      { m, hit } = out,
      r = random('folded sheets'),
      ring: V2[] = [
        [0, 0],
        [W, 0],
        [W, L],
        [0, L],
      ],
      walls = ring.map((a, i) => side(a, ring[(i + 1) % 4])),
      lens = ring.map((a, i) => far(a, ring[(i + 1) % 4]))
    walls.forEach((f, s) => {
      rows(m, f, lens[s], s, r, fine)
      caps(m, f, lens[s], s, fine)
      // the joint between the two halves of the house, a dark line from top to bottom
      if (fine && s % 2)
        f.block(m, L / 2 - 0.07, FOOT, L / 2 + 0.07, TOP - missing(s, L / 2) * ROW, 0, 0.17, { mat: 'paint', tint: '#2a2e31' })
      if (!fine) {
        // from afar the gaps are one dark wall behind the sheets
        const cuts = [0, ...(s === 1 ? [15.2, 40.5, 51] : s === 3 ? [L - 46.5] : []), lens[s]]
        for (let i = 0; i + 1 < cuts.length; i++)
          m.face(quad(f, cuts[i], FOOT - 3.4, cuts[i + 1], TOP - missing(s, (cuts[i] + cuts[i + 1]) / 2) * ROW - 0.75, -0.25), {
            mat: 'paint',
            tint: '#23272a',
          })
      }
    })
    // ---- decks
    for (let k = 1; k <= 7; k++) {
      if (!fine && k < 6) continue
      strip(
        m,
        hit,
        0.75,
        MID - 0.15,
        [
          [k === 7 ? 46.5 : 0.6, F[k]],
          [122.7, F[k]],
        ],
        fine,
      )
      strip(m, hit, MID + 0.15, W - 0.75, east(k), fine)
      // the plate that joins both strips where the spirals meet, and at both ends
      for (const [a, b] of [...(k < 7 ? [[0.6, 9]] : []), [CUT0, CUT1], [112, 122.7]]) {
        const q: V3[] = [
          [MID - 0.15, a, F[k]],
          [MID + 0.15, a, F[k]],
          [MID + 0.15, b, F[k]],
          [MID - 0.15, b, F[k]],
        ]
        m.face(q, DECK)
        hit.face(q)
      }
    }
    // ---- bays and arrows of the roof
    const flat = (z: number) => () => z,
      S6 = (y: number) => heightOn(east(7), y),
      N6 = (y: number) => heightOn(east(6), y),
      PALE: Paint = { mat: 'concrete', tint: '#b6b6ae' },
      TAN: Paint = { mat: 'concrete', tint: '#a1896a' },
      BLUE: Paint = { mat: 'concrete', tint: '#a3b6be' }
    if (fine) {
      bays(m, flat(F[6]), 1.3, 5.2, 5, 46, 0.58, PALE)
      // the lowest deck has them too
      for (const [a, b] of [
        [6, 58],
        [78, 119],
      ]) {
        bays(m, y => ground(3, y), 1.3, 5.2, a, b, 0.58, PALE)
        bays(m, y => ground(12, y), 10.3, 14.2, a, b, -0.72, PALE)
      }
      bays(m, flat(F[6]), 10.3, 14.2, 10, 46, -0.72, PALE)
      bays(m, S6, 15.2, 19.1, 15, 62, -0.72, PALE)
      bays(m, S6, 24.6, 28.5, 9, 77, 0.58, PALE)
      bays(m, flat(F[7]), 1.3, 5.2, 48, 122, -0.6, TAN)
      bays(m, flat(F[7]), 10.3, 14.2, 68, 112, 0.6, TAN)
      bays(m, flat(F[7]), 10.3, 14.2, 49, 61, -0.72, TAN)
      bays(m, N6, 15.2, 19.1, 84.5, 113, 0.6, BLUE)
      bays(m, N6, 24.6, 28.5, 84.5, 119, -0.6, BLUE)
      for (const [x, y, z, up] of [
        [7.7, 18, flat(F[6]), -1],
        [7.7, 54, flat(F[7]), 1],
        [7.7, 82, flat(F[7]), 1],
        [7.7, 106, flat(F[7]), 1],
        [21.9, 22, S6, 1],
        [21.9, 55, S6, 1],
        [21.9, 102, N6, -1],
      ] as [number, number, (y: number) => number, 1 | -1][])
        arrow(m, z, x, y, up)
    } else
      for (const [x0, x1, y0, y1, at, p] of [
        [1.3, 5.2, 5, 46, flat(F[6]), PALE],
        [10.3, 14.2, 10, 46, flat(F[6]), PALE],
        [15.2, 19.1, 15, 60, S6, PALE],
        [24.6, 28.5, 9, 60, S6, PALE],
        [1.3, 5.2, 48, 122, flat(F[7]), TAN],
        [10.3, 14.2, 68, 112, flat(F[7]), TAN],
        [15.2, 19.1, 84.5, 112, N6, BLUE],
        [24.6, 28.5, 84.5, 112, N6, BLUE],
      ] as [number, number, number, number, (y: number) => number, Paint][])
        m.face(
          [
            [x0, y0, at(y0) + 0.12],
            [x1, y0, at(y0) + 0.12],
            [x1, y1, at(y1) + 0.12],
            [x0, y1, at(y1) + 0.12],
          ],
          p,
        )
    // ---- towers
    const floors = [59.8, 63.4, 66.1, 68.8, 71.5, 74.2, 76.9]
    tower(
      out,
      {
        at: [0, -4.54],
        w: 9.39,
        d: 3.24,
        z: 58.6,
        base: 65.6,
        top: x => 79.5 + 1.15 * smooth(x / 4.6),
        solid: [false, true, false, true],
        floors,
        windows: [[4.9, 62.1, 7.9, 62.95]],
      },
      r,
      fine,
    )
    tower(
      out,
      {
        at: [-4.53, 77.3],
        w: 3.24,
        d: 6.69,
        z: 58.6,
        base: 59.9,
        top: (_, y) => 82.5 - 1.3 * smooth((y - 80.5) / 3.5),
        solid: [true, false, false, false],
        floors: [...floors, 79.6],
      },
      r,
      fine,
    )
    tower(
      out,
      {
        at: [19.53, 124.67],
        w: 6.7,
        d: 3.25,
        z: 59.2,
        base: 61.9,
        top: x => 82.6 - 1.3 * smooth((x - 21.5) / 4.5),
        solid: [false, true, false, false],
        floors: [...floors, 79.6],
      },
      r,
      fine,
    )
    // the links between the towers and the decks
    for (const [x0, y0, x1, y1, z0, z1, door] of [
      [5.47, -1.32, 7.27, 0.1, 58.6, 79.24, 0],
      [-1.31, 77.3, 0.1, 79.15, 58.6, 81.9, 0],
      [19.53, 123.2, 21.4, 124.7, 59.2, 81.9, 0],
    ] as number[][]) {
      box(m, [(x0 + x1) / 2, (y0 + y1) / 2, z0], x1 - x0, y1 - y0, z1 - z0, door, CONCRETE)
      box(hit, [(x0 + x1) / 2, (y0 + y1) / 2, z0], x1 - x0, y1 - y0, z1 - z0)
    }
    // beside the southern tower a low store with a green roof
    box(m, [11.79, -2.92, 58.6], 4.8, 3.22, 3, 0, CONCRETE)
    m.face(
      [
        [9.5, -4.4, 61.62],
        [14.1, -4.4, 61.62],
        [14.1, -1.4, 61.62],
        [9.5, -1.4, 61.62],
      ],
      { mat: 'grass', tint: '#5d6242' },
    )
    box(hit, [7.1, -2.92, 58.6], 14.19, 3.24, 3)
    box(hit, [4.7, -2.92, 58.6], 9.39, 3.24, 21.5)
    box(hit, [-2.91, 80.64, 58.6], 3.24, 6.69, 23)
    box(hit, [22.88, 126.3, 59.2], 6.7, 3.25, 22.5)
    // ---- what stops a car: the outer walls with the way in, the edges of the open decks, the rail in the middle
    const [IN0, IN1] = [64.2, 70.6],
      wallTop = (s: number, u: number) => TOP - missing(s, u) * ROW
    barrier(hit, [0, 0], [W, 0], 58.6, wallTop(0, 5))
    for (const [a, b] of [
      [0, 15.2],
      [15.2, 40.5],
      [40.5, 51],
      [51, L],
    ])
      barrier(hit, [W - 0.3, a], [W - 0.3, b], 58.6, wallTop(1, (a + b) / 2))
    barrier(hit, [W, L - 0.3], [0, L - 0.3], 58.6, TOP)
    barrier(hit, [0.3, L], [0.3, IN1], 58.6, TOP)
    barrier(hit, [0.3, IN1], [0.3, IN0], FOOT, TOP)
    barrier(hit, [0.3, IN0], [0.3, 46.5], 58.6, TOP)
    barrier(hit, [0.3, 46.5], [0.3, 0], 58.6, TOP - 3 * ROW)
    // ---- lower deck
    const gx = [0.75, 3, 6, 9.5, 11, 12.5, 13.5, MID - 0.15],
      gy = [0.6, 12, 24, 36, 46, 56, 60, 62, 64, 66, 67, 68, 69, 70, 71, 78, 85, 92, 100, 108, 115, 122.7],
      ex = [MID + 0.15, 24.4],
      ey = [60, 64, 70, 78, 90, 102, 112]
    if (fine) {
      const field = (xs: number[], ys: number[]) => {
        for (let i = 0; i + 1 < xs.length; i++)
          for (let j = 0; j + 1 < ys.length; j++) {
            const q = (
              [
                [xs[i], ys[j]],
                [xs[i + 1], ys[j]],
                [xs[i + 1], ys[j + 1]],
                [xs[i], ys[j + 1]],
              ] as V2[]
            ).map(p => [p[0], p[1], ground(p[0], p[1])] as V3)
            m.face([q[0], q[1], q[2]], DECK)
            m.face([q[0], q[2], q[3]], DECK)
            hit.face([q[0], q[1], q[2]])
            hit.face([q[0], q[2], q[3]])
          }
      }
      field(gx, gy)
      field(ex, ey)
      // the landing at the top of the first ramp, where one turns round into the western strip
      strip(
        m,
        hit,
        MID + 0.15,
        W - 0.75,
        [
          [112, F[1]],
          [122.7, F[1]],
        ],
        true,
      )
      // the strip under the middle rail, and the way in from the street
      for (const [a, b] of [
        [60, 64],
        [64, 67],
      ]) {
        const q: V3[] = [
          [MID - 0.15, a, ground(14.55, a)],
          [MID + 0.15, a, ground(14.85, a)],
          [MID + 0.15, b, ground(14.85, b)],
          [MID - 0.15, b, ground(14.55, b)],
        ]
        m.face(q, DECK)
        hit.face(q)
      }
      const way: V3[] = [
        [-1.2, IN0, 59.62],
        [0.75, IN0, F[0]],
        [0.75, IN1, F[0]],
        [-1.2, IN1, 59.62],
      ]
      m.face(way, DECK)
      hit.face(way)
      // the earth behind the ring is held back by walls
      for (const [a, b] of [
        [
          [MID - 0.1, 0.6],
          [MID - 0.1, 60],
        ],
        [
          [MID - 0.1, 60],
          [24.4, 60],
        ],
        [
          [24.4, 60],
          [24.4, 112],
        ],
        [
          [24.4, 112],
          [W - 0.75, 112],
        ],
      ] as [V2, V2][]) {
        const f = side(b, a),
          l = far(a, b)
        m.face(quad(f, 0, 59, l, F[1] - 0.02), { ...CONCRETE, k: 0.8 })
        m.face(quad(f, 0, 59, l, F[1] - 0.02, -0.2).reverse(), { ...CONCRETE, k: 0.8 })
        barrier(hit, a, b, 59, F[1] - 0.3)
      }
      // ground floor: posts, girts and steel mesh behind the cladding
      const open = (s: number, u: number) => (s === 3 ? L - u > IN0 - 0.3 && L - u < IN1 + 0.3 : false)
      walls.forEach((f, s) => {
        if (s === 1) return m.face(quad(f, 0, 58.6, L, FOOT + 0.3, -0.5), { ...CONCRETE, k: 0.85 })
        const n = Math.round(lens[s] / 5),
          us = steps(0, lens[s], n)
        us.forEach((u, i) => {
          const a = Math.min(lens[s] - 0.1, Math.max(0.1, u))
          f.block(m, a - 0.07, 58.8, a + 0.07, FOOT + 0.25, -0.34, -0.2, STEEL)
          const b = us[i + 1]
          if (b === undefined || open(s, a + 0.5) || open(s, b - 0.5) || open(s, (a + b) / 2)) return
          for (const z of [60.02, 61.2, FOOT + 0.05]) f.block(m, a + 0.07, z - 0.04, b - 0.07, z + 0.04, -0.3, -0.22, STEEL)
          for (let z = 60.14; z < FOOT; z += 0.125) {
            m.face(quad(f, a + 0.07, z, b - 0.07, z + 0.055, -0.2), NET)
            m.face(quad(f, a + 0.07, z, b - 0.07, z + 0.055, -0.208).reverse(), NET)
          }
          for (let q = a + 0.5; q < b - 0.2; q += 0.5) m.face(quad(f, q - 0.012, 60.05, q + 0.012, FOOT, -0.205), NET)
          if (i % 5 === 2) tube(m, [f.at(a + 0.1, 60.05, -0.4), f.at(b - 0.1, FOOT + 0.1, -0.4)], 0.05, 6, STEEL)
        })
        f.block(m, 0, 58.6, s === 3 ? L - IN1 : lens[s], 60.0, -0.42, -0.16, { ...CONCRETE, k: 0.92 })
        if (s === 3) f.block(m, L - IN0, 58.6, L, 60.0, -0.42, -0.16, { ...CONCRETE, k: 0.92 })
      })
      // the way in: a dark header with a sign, grey pillars for tickets, arms up
      const wf = walls[3]
      wf.block(m, L - IN1, 62.1, L - IN0, 62.55, -0.5, -0.05, DARKSTEEL)
      for (const [u, t] of [
        [L - 65.6, 'P'],
        [L - 69.2, 'P'],
      ] as [number, string][]) {
        const at = wf.at(u, 62.32, -0.04)
        out.signs.push({ text: t, kind: 'board', at, bearing: 270, w: 0.5, h: 0.34, bg: '#1d4c94', fg: '#ffffff' })
      }
      // a red sign of light over the exit, two machines on the island in front of it, and the name of the staircase on its glass
      box(m, wf.at(L - 67.4, 62.2, 0.02), 0.34, 0.1, 0.16, Math.PI / 2, { mat: 'glow', tint: '#c23a2c' })
      for (const y of [66.2, 68.4]) {
        box(m, [-1.9, y, 59.45], 0.95, 0.5, 0.16, 0, CONCRETE)
        box(m, [-1.9, y, 59.6], 0.34, 0.26, 1.25, 0, { mat: 'paint', tint: '#b5babb' })
        box(m, [-1.9, y, 60.85], 0.42, 0.34, 0.06, 0, DARKSTEEL, true)
        // display, slot and button look to the lane, and the arm of the barrier stands open
        for (const s of [-1, 1]) box(m, [-1.9, y + s * 0.135, 60.45], 0.2, 0.02, 0.24, 0, { mat: 'lacquer', tint: '#20282b' }, true)
        for (const s of [-1, 1]) box(m, [-1.9, y + s * 0.135, 60.25], 0.07, 0.03, 0.07, 0, { mat: 'paint', tint: '#3f9a55' }, true)
        box(m, [-1.15, y, 59.6], 0.3, 0.3, 1, 0, { mat: 'paint', tint: '#d9a62c' }, true)
        for (let k = 0; k < 6; k++) {
          const q = (t: number): V3 => [-1.15, y + (y < 67 ? -1 : 1) * (0.1 + t * 0.35), 60.5 + t * 2.1]
          tube(m, [q(k / 6), q((k + 1) / 6)], 0.04, 6, { mat: 'paint', tint: k % 2 ? '#b5342c' : '#e8eaea' }, k === 5)
        }
        box(hit, [-1.9, y, 59.4], 0.5, 0.5, 1.4)
      }
      out.signs.push({ text: 'WEST', kind: 'letters', at: [-4.62, 79.1, 61], bearing: 270, w: 1.5, h: 0.46, bg: '#ffffff', fg: '#eef1f0' })
      // posts of the cladding and the beams under the decks
      const us = steps(1.6, L - 1.6, 24)
      for (const [s, f] of walls.entries()) {
        const list = s % 2 ? us : steps(1.2, W - 1.2, 6)
        for (const u of list) {
          const t = TOP - missing(s, u) * ROW - 0.06
          f.block(m, u - 0.05, FOOT, u + 0.05, t, -0.3, -0.16, STEEL)
        }
      }
      for (const y of us)
        for (let k = 1; k <= 7; k++) {
          const we = F[k] - 0.28,
            ee = (q: number) => heightOn(east(k), q) - 0.28
          if (k < 7 || y > 47) box(m, [(0.75 + MID) / 2, y, we - 0.34], MID - 1.1, 0.16, 0.34, 0, STEEL, true)
          const e0 = k === 1 ? 60.5 : 1,
            e1 = k === 7 ? 77 : 122
          if (y > e0 && y < e1) box(m, [(W - 0.75 + MID) / 2, y, ee(y) - 0.36], W - MID - 1.3, 0.16, 0.34, 0, STEEL, true)
          const lowest = k === 1 ? 59.2 : F[k - 1]
          if (k < 7 || y > 47)
            for (const x of [0.95, MID - 0.3])
              if (k > 1 || x > 1 || y < IN0 - 0.3 || y > IN1 + 0.3) box(m, [x, y, lowest], 0.2, 0.2, we - lowest - 0.02, 0, STEEL)
          if (y > e0 && y < e1) {
            const under = k === 1 ? ground(20, y) : heightOn(east(k - 1), y)
            for (const x of [MID + 0.3, W - 0.95])
              if (k > 1 || x < 20) box(m, [x, y, under - 0.05], 0.2, 0.2, Math.max(0.2, ee(y) - under), 0, STEEL)
          }
          // strips of light over the lanes, every second beam
          if (Math.round(y * 10) % 2 && (k < 7 || y > 47)) box(m, [7.6, y + 2.4, we - 0.09], 0.14, 1.5, 0.08, 0, LAMP, true)
          if (y > e0 && y < e1 - 4) box(m, [22, y + 2.4, ee(y + 2.4) - 0.09], 0.14, 1.5, 0.08, 0, LAMP, true)
        }
    }
    // ---- rails: in the middle between the strips, and where the roof decks end in the air
    const rail = (a: V3, b: V3) => {
      if (fine) {
        railing(m, [a, b], { h: 1.05, gap: 2.45, levels: 2, r: 0.035 }, true)
        tube(
          m,
          [
            [a[0], a[1], a[2] + 0.45],
            [b[0], b[1], b[2] + 0.45],
          ],
          0.06,
          6,
          STEEL,
        )
      } else if (a[2] > F[5]) m.face([a, b, [b[0], b[1], b[2] + 1], [a[0], a[1], a[2] + 1]], DARKSTEEL)
      barrier(hit, [a[0], a[1]], [b[0], b[1]], a[2] - 0.1, a[2] + 1.05, b[2] - 0.1, b[2] + 1.05, 0.16)
    }
    for (let k = 0; k <= 7; k++) {
      const W0 = F[k]
      if (k && k < 7) rail([MID - 0.2, 9, W0], [MID - 0.2, CUT0, W0])
      if (k === 7) rail([MID - 0.2, 46.7, W0], [MID - 0.2, CUT0, W0])
      rail([MID - 0.2, k ? CUT1 : 70, k ? W0 : ground(14, 72)], [MID - 0.2, 112, k ? W0 : ground(14, 112)])
      if (k < 6 && fine) {
        // on the side of the ramps
        if (k) rail([MID + 0.2, 9, F[k]], [MID + 0.2, CUT0 - 1, F[k + 1]])
        rail([MID + 0.2, 72, k ? heightOn(east(k), 72) : ground(20, 72)], [MID + 0.2, 111, k ? heightOn(east(k), 111) : ground(20, 111)])
      }
    }
    rail([MID + 0.2, 9, F[6]], [MID + 0.2, CUT0 - 1, F[7]])
    rail([MID + 0.2, 84, N6(84)], [MID + 0.2, 111, N6(111)])
    rail([0.8, 46.6, F[7]], [MID - 0.2, 46.6, F[7]])
    rail([MID + 0.2, 77.3, F[7]], [W - 0.8, 77.3, F[7]])
    rail([MID + 0.2, CUT1, F[7]], [MID + 0.2, 77.3, F[7]])
    if (fine) {
      // on the roof the lamps stand along the middle rail
      for (const [y, z] of [
        [17, F[6]],
        [33, F[6]],
        [44, F[6]],
        [57, F[7]],
        [75, F[7]],
        [88, F[7]],
        [103, F[7]],
      ]) {
        tube(
          m,
          [
            [MID, y, z],
            [MID, y, z + 5.2],
          ],
          0.055,
          8,
          STEEL,
        )
        box(m, [MID - 0.35, y, z + 5.2], 0.9, 0.24, 0.07, 0, DARKSTEEL, true)
        box(m, [MID + 0.35, y, z + 5.2], 0.9, 0.24, 0.07, 0, DARKSTEEL, true)
      }
      // the joint of the building crosses the roof
      box(m, [W / 2, 61, F[7] + 0.002], W - 1.6, 0.05, 0.012, 0, DARKSTEEL)
      // the frame with the height limits at the middle
      box(m, [MID, 63.4, F[7]], 7.6, 0.12, 0.9, 0, { mat: 'paint', tint: '#50575b' })
    }
    plate(
      m,
      [
        [0.7, 0.55],
        [W - 0.7, 0.55],
        [W - 0.7, 0.62],
        [0.7, 0.62],
      ],
      F[6] - 0.3,
      F[6] + 0.25,
      SLAB,
    )
    return out
  },
})
