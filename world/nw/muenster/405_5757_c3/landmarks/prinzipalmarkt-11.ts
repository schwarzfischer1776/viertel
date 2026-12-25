// Prinzipalmarkt 11, beside the town hall: a broad front of old sandstone under a stepped gable full of tracery. Rows of 4, 4, 4,
// 3 and 2 windows, each a stone cross with leaded lights; nine pinnacles, and between them blind panels in the storeys and open
// ones on the steps. Measured on six photos whose cameras were solved together: heights within 3 cm, widths within 5.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, random, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { type Arch, F, houseNo, lampOf, name, PALE, passage, pipe, site, spotOf } from './markt-parts.ts'
import { blindOf, endOf, H, mirrored, openOf, pinnacleOf, prow, SILL, TIP, tone } from './prinzipalmarkt-11-giebel.ts'
import { showroom } from './prinzipalmarkt-11-laden.ts'
import { arch, columnOf, edgeOf, HALF, LIP, SPRING } from './prinzipalmarkt-11-laube.ts'

const L = 12.97,
  t = 0.78, // the wall over the arcade
  T = 0.3, // the gable
  D = 3.17, // from the front to the shop, where the body of the house begins
  TOP = 4.76, // ceiling of the passage, guessed: a little above the arches
  // ---- colours, measured on two overcast photos against No 12, whose tint is known
  wall = (tint: string): Paint => ({ mat: 'dressed', tint, uv: 1.35 }),
  LOW = wall('#9c8e75'), // between the arches, yellow and dirty
  WALL = ['#b0a289', '#b8ae97', '#beb19d', '#b4aa9a', '#a99f90', '#8b8376'].map(wall), // from the first floor up to the last step
  BAND: Paint = { mat: 'stone', tint: '#a29486' }, // stones round the windows, a little pinker than the wall
  CHEEK: Paint = { mat: 'stone', tint: '#8f8678' },
  BAR: Paint = { mat: 'stone', tint: '#9a9184' }, // the stone crosses
  ROLL: Paint = { mat: 'stone', tint: '#a59d8b' }, // under the ledges of the gable
  SOOT: Paint = { mat: 'stone', tint: '#3d372e' }, // in the hollow of every ledge
  NOSE: Paint = { mat: 'stone', tint: '#857d6f' },
  SLOPE: Paint = { mat: 'stone', tint: '#7b7163' }, // rain and moss
  LIME: Paint = { mat: 'plaster', tint: '#b9b2a5' }, // the side to the lane
  TILE: Paint = { mat: 'roof-tile', tint: '#8e5544' },
  ZINC: Paint = { mat: 'metal', tint: '#3f3e3d' },
  IRON: Paint = { mat: 'paint', tint: '#38332f' },
  WOOD = '#2c2622'

// ---- windows -------------------------------------------------------------------------------------------------------
type Row = {
  /** Sill, height of the opening, lower edge of the crossbar above the sill, width. */ v: number
  h: number
  bar: number
  w: number
  at: number[]
  /** Leaded panes, across and up, in a lower and in an upper light. */ low: [number, number]
  up: [number, number]
  /** Two lights side by side, or one. */ single?: boolean
  /** Wedge stones over the lintel. */ wedge?: boolean
}
const ROWS: Row[] = [
  { v: 5.72, h: 2.867, bar: 1.71, w: 1.542, at: [2.12, 4.996, 7.87, 10.763], low: [6, 11], up: [6, 7], wedge: true },
  { v: 10.16, h: 2.24, bar: 1.39, w: 1.542, at: [2.11, 4.984, 7.853, 10.755], low: [6, 9], up: [6, 5], wedge: true },
  { v: 13.6, h: 2.055, bar: 1.26, w: 1.367, at: [3.228, 5.369, 7.513, 9.658], low: [5, 8], up: [5, 5] },
  { v: 16.52, h: 1.715, bar: 1.16, w: 1.265, at: [4.41, 6.45, 8.5], low: [5, 7], up: [5, 3] },
  { v: 19.13, h: 1.745, bar: 1.15, w: 0.68, at: [5.726, 7.185], low: [5, 7], up: [5, 3], single: true },
]
/** Pane with lead bars. The window shader draws bars 2.6 cm wide; told that the pane is twice as large as it is, it draws them as thin as lead. */
function leaded(out: Part, u0: number, v0: number, u1: number, v1: number, d: number, bars: [number, number], seed: number) {
  const { uv, dim } = out.panes,
    [a, b] = [uv.length, dim.length],
    k = 2.1,
    look: WindowLook = { w: u1 - u0, h: v1 - v0, sill: 0, sashes: 1, transom: 0, bars, frame: WOOD, fw: 0.045 * k, deep: 0.2, arch: 0, room: 'office' }
  out.panes.add(F, u0, v0, u1, v1, d, look, seed)
  for (let i = a; i < uv.length; i++) uv[i] *= k
  for (let i = b; i < dim.length; i += 4) {
    dim[i] *= k
    dim[i + 1] *= k
  }
}
/** One window of a row. Origin in the middle of its sill, in the plane of the wall. */
function windowOf(o: Row, seed: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    a = o.w / 2,
    { h, bar } = o
  if (!fine) {
    out.panes.add(F, -a, 0, a, h, 0.015, { w: o.w, h, sill: 0, sashes: o.single ? 1 : 2, transom: (bar + 0.02) / h, bars: [2, 3], frame: '#8f8678', fw: 0.1, deep: 0.2, arch: 0, room: 'office' }, 0.5)
    return out
  }
  const r = random(`fenster11${seed}`),
    e = 0.035,
    q = (u0: number, v0: number, d0: number, u1: number, v1: number, d1: number, p?: Paint) => m.face([F.at(u0, v0, d0), F.at(u1, v0, d0), F.at(u1, v1, d1), F.at(u0, v1, d1)], p),
    // stones round the opening, long and short in turn
    stone = (u0: number, v0: number, u1: number, v1: number) => F.panel(m, u0, v0, u1, v1, LIP, { ...BAND, k: r.range(0.93, 1.06) }),
    cuts = o.single ? [0, h * 0.36, bar, h + 0.165] : [0, bar * 0.3, bar * 0.66, bar, h + 0.165]
  for (const s of [-1, 1])
    for (let i = 0; i + 1 < cuts.length; i++) {
      const w = i === cuts.length - 2 ? 0.17 : [0.29, 0.22, 0.31][(i + (s > 0 ? 1 : 0)) % 3]
      stone(s < 0 ? -a - w : a, cuts[i], s < 0 ? -a : a + w, cuts[i + 1])
    }
  if (o.wedge) {
    const [b, c] = [a * 0.36, a * 0.6]
    stone(-a, h, -b, h + 0.165)
    stone(-b, h, b, h + 0.165)
    stone(b, h, a, h + 0.165)
    for (const [k, [u0, u1, x0, x1]] of [[-a - 0.12, -b - 0.02, -a - 0.28, -c], [-b, b, -c + 0.02, c - 0.02], [b + 0.02, a + 0.12, c, a + 0.28]].entries())
      m.face([F.at(u0, h + 0.17, LIP), F.at(u1, h + 0.17, LIP), F.at(x1, h + 0.5, LIP), F.at(x0, h + 0.5, LIP)], { mat: 'plain', tint: ['#aa9c84', '#a69a86', '#b0a089'][k] })
  } else stone(-a, h, a, h + 0.165)
  // the cut edge of the wall: a slanting strip, then straight back
  for (const s of [-1, 1]) {
    const l: V3[][] = [[0, 0], [e, -e], [e + 0.01, -0.22]].map(([x, d]) => [F.at(s * (a - x), 0, d), F.at(s * (a - x), h, d)])
    for (let i = 0; i < 2; i++) {
      const k = [l[i][0], l[i + 1][0], l[i + 1][1], l[i][1]]
      m.face(s < 0 ? k : k.reverse(), i ? CHEEK : tone(CHEEK, 1.1))
    }
  }
  q(-a + e, h - e, -e, a - e, h, 0, tone(CHEEK, 0.8))
  q(-a + e, h - e - 0.01, -0.16, a - e, h - e, -e, tone(CHEEK, 0.62))
  q(-a, 0, 0, a, 0.065, -0.22, tone(CHEEK, 1.12))
  // the crossbar: a nose in the plane of the front, a slope to the upper glass, under it a dark gap and a small roll
  const n = bar + 0.042
  q(-a, bar, 0.003, a, n, 0.003, BAR)
  q(-a, n, 0.003, a, n + 0.055, -0.15, tone(BAR, 1.08))
  q(-a, bar, -0.05, a, bar, 0.003, SOOT)
  q(-a, bar - 0.03, -0.05, a, bar + 0.004, -0.05)
  q(-a, bar - 0.062, -0.026, a, bar - 0.022, -0.026, tone(BAR, 0.9))
  q(-a, bar - 0.064, -0.22, a, bar - 0.062, -0.026, tone(SOOT, 1.3))
  if (!o.single) {
    // the upright has a narrow edge in front and widens to the glass
    F.panel(m, -0.02, 0, 0.02, h, 0.001, BAR)
    m.face([F.at(-0.056, 0, -0.22), F.at(-0.02, 0, 0), F.at(-0.02, h, 0), F.at(-0.056, h, -0.22)], tone(BAR, 0.86))
    m.face([F.at(0.02, 0, 0), F.at(0.056, 0, -0.22), F.at(0.056, h, -0.22), F.at(0.02, h, 0)])
  }
  const x = a - e - 0.005
  for (const [u0, u1] of o.single ? [[-x, x]] : [[-x, -0.05], [0.05, x]]) {
    leaded(out, u0, 0.055, u1, bar - 0.055, -0.205, o.low, r())
    leaded(out, u0, n + 0.045, u1, h - e, -0.14, o.up, r())
  }
  out.stain('sill', F, -a - 0.1, -0.7, a + 0.1, 0, 0.5)
  return out
}

// ---- string courses --------------------------------------------------------------------------------------------------
type Strip = [V2[], Paint]
/** Sections of the ledges, [out of the wall, up from the lower edge]: a dark hollow, a nose, and a slope that sheds the water. Those of the gable have a pale roll below. */
const PLAIN: Strip[] = [
    [[[0, 0], [0.033, 0.015], [0.055, 0.056], [0.1, 0.07]], SOOT],
    [[[0.1, 0.07], [0.1, 0.097]], NOSE],
    [[[0.1, 0.097], [0, 0.177]], SLOPE],
  ],
  RICH: Strip[] = [
    [[[0, 0], [0.04, 0.01], [0.03, 0.05]], ROLL],
    [[[0.03, 0.05], [0.1, 0.045]], SOOT],
    [[[0.1, 0.045], [0.112, 0.072]], NOSE],
    [[[0.112, 0.072], [0, 0.21]], SLOPE],
  ]
/** Ledge along a path on the ground plan, x and depth behind the front, from left to right. `v` is its lower edge at the wall. */
function ledge(m: Mesh, path: readonly V2[], v: number, fine: boolean, strips = RICH) {
  if (!fine) return sweep(m, path, [[0, 0], [0.11, 0.06], [0, 0.2]], v, tone(SLOPE, 0.8), false, false)
  for (const [l, p] of strips) sweep(m, path, l, v, p, false, false)
}

// ---- the gable ---------------------------------------------------------------------------------------------------------
const AX = (k: number) => 0.02 + 1.61 * k, // axes of the nine pinnacles
  BACK = 0.205, // they stand so far behind the front
  /** Lower edges of the ledges: under every storey of the gable, and on top of the last one. */ LINES = [13.325, 16.26, 18.87, 21.515, 24.2],
  UP = 0.2, // the wall goes on so far above the lower edge of a ledge
  STAND = 0.175 // and there the pinnacles stand
/** Path of a ledge round the piers of storey k, which reaches from pinnacle k to pinnacle 8 − k. */
function round(k: number): V2[] {
  const nose = H - BACK,
    [a, b] = [AX(k), AX(8 - k)],
    mid = k < 3 ? [k + 1, 7 - k] : [4]
  return [[a, BACK + H], [a - H, BACK], [a, -nose], [a + 0.165, 0], ...mid.flatMap((i): V2[] => [[AX(i) - 0.165, 0], [AX(i), -nose], [AX(i) + 0.165, 0]]), [b - 0.165, 0], [b, -nose], [b + H, BACK], [b, BACK + H]]
}
function gable(out: Part, windows: Part[], fine: boolean) {
  const m = out.m,
    open = openOf(T, fine),
    turned = mirrored(open)
  for (let k = 0; k < 4; k++) {
    const v0 = LINES[k] + UP,
      foot = LINES[k] + (k ? STAND : 0.09), // the lowest piers stand on the slope of the cornice
      v1 = LINES[k + 1],
      [a, b] = [AX(k), AX(8 - k)],
      row = ROWS[k + 2],
      tip = [16.112, 18.703, 21.332, 24.02][k],
      sill = [13.735, 16.68, 19.28, 21.92][k],
      p = WALL[k + 2],
      hole = (u0: number, w0: number, u1: number, w1: number): V3[] => [F.at(u0, w0), F.at(u1, w0), F.at(u1, w1), F.at(u0, w1)],
      blind = blindOf(tip - sill, k, fine),
      fields = [AX(k + 0.5), AX(7.5 - k)],
      e = 0.555
    m.face(
      hole(a, v0, b, v1 + 0.03),
      p,
      fine ? [...(row?.at ?? []).map(u => hole(u - row.w / 2, row.v, u + row.w / 2, row.v + row.h)), ...fields.map(u => hole(u - e, sill, u + e, tip))] : [],
    )
    for (const u of row?.at ?? []) out.on(F, windows[k + 2], u, row.v)
    for (const u of fields) out.on(F, blind, u, tip)
    m.face([F.at(b, k ? LINES[k] + SILL : 13.3, -T), F.at(a, k ? LINES[k] + SILL : 13.3, -T), F.at(a, v1 + SILL, -T), F.at(b, v1 + SILL, -T)], p)
    // piers: the outer ones carry pinnacles, the inner ones run on into the next storey
    const end = endOf(v1 - foot + 0.05, BACK, fine)
    out.on(F, end, a, foot, -BACK).on(F, mirrored(end), b, foot, -BACK)
    if (fine) for (const i of k < 3 ? [k + 1, 7 - k] : [4]) prow(m, AX(i), foot, v1 + 0.05, BACK)
    ledge(m, fine ? round(k) : [[a - H, BACK], [a - 0.1, -0.02], [b + 0.1, -0.02], [b + H, BACK]], v1, fine)
    // where the next storey is narrower the slope runs on to the sill of the open panel, and the wall ends there
    for (const [x0, x1] of k < 3 ? [[a, AX(k + 1)], [AX(7 - k), b]] : [[a, b]]) {
      const [y, z] = [v1 + (fine ? 0.205 : 0.19), v1 + SILL]
      m.face([F.at(x0, y, 0.004), F.at(x1, y, 0.004), F.at(x1, z, -0.115), F.at(x0, z, -0.115)], SLOPE)
      m.face([F.at(x0, z, -0.115), F.at(x1, z, -0.115), F.at(x1, z, -T), F.at(x0, z, -T)])
    }
    // the open panel rises to the right on the left side of the gable
    out.on(F, turned, k < 3 ? AX(k + 0.5) : AX(3.5), v1 + TIP).on(F, open, k < 3 ? AX(7.5 - k) : AX(4.5), v1 + TIP)
  }
  const tower = pinnacleOf(0, fine),
    high = pinnacleOf(0.47, fine)
  for (let i = 0; i < 9; i++) out.on(F, i === 4 ? high : tower, AX(i), LINES[Math.min(4, 1 + Math.min(i, 8 - i))] + STAND, -BACK)
  if (!fine) return
  // iron posts behind the free pinnacles, each with a stay down to the roof
  for (let i = 0; i < 9; i++) {
    if (i === 4) continue
    const s = i < 4 ? 1 : -1,
      v = LINES[1 + Math.min(i, 8 - i)],
      u = AX(i) - s * 0.1,
      y = BACK + H + 0.1
    box(m, [u, y, v - 1.6], 0.06, 0.06, 3.65, 0, IRON)
    box(m, [u, y - 0.08, v + 1.98], 0.1, 0.2, 0.05, 0, IRON, true)
    tube(m, [[u, y, v + 1.7], [u + s * 0.35, y + 1.45, v - 0.2]], 0.03, 4, IRON)
  }
}
/** Stone under each end of the cornice, flush with the wall, its end cut to two rolls: half of the last pinnacle stands on it. Points: beyond the wall, height. */
const KNEE: V2[] = [[0, 13], [0.022, 13.02], [0.064, 13.049], [0.14, 13.052], [0.117, 13.147], [0.179, 13.169], [0.25, 13.202], [0.265, 13.34]]
function kneeler(m: Mesh, s: -1 | 1) {
  const at = ([x, v]: V2, d = 0) => F.at(s < 0 ? -x : L + x, v, d),
    face = (q: V3[], k: number) => m.face(s < 0 ? q.reverse() : q, tone(WALL[1], k))
  face([...KNEE.map(q => at(q)), at([0, 13.34])], 1.02)
  for (let i = 0; i + 1 < KNEE.length; i++) face([at(KNEE[i]), at(KNEE[i], -0.5), at(KNEE[i + 1], -0.5), at(KNEE[i + 1])], i % 4 < 2 ? 0.55 : 0.8)
}

// ---- iron on the wall ------------------------------------------------------------------------------------------------
/** Anchors that hold the floors: foot (u, v), height, and how far they lean to the right at the top. */
const ANCHORS: [number, number, number, number][] = [
  ...[0.47, 3.53, 6.3, 9.17, 12.28].map((u): [number, number, number, number] => [u, 12.83, 0.47, 0]),
  [6.13, 12.45, 0.55, 0.02], [0.68, 9.2, 0.55, -0.06], [3.52, 9.15, 0.6, 0], [6.6, 9.2, 0.55, 0.04], [6.3, 8.85, 0.57, -0.05], [9.36, 9.2, 0.55, -0.05], [12.13, 9.2, 0.5, -0.04],
  [1.0, 4.45, 0.6, 0], [3.4, 4.48, 0.56, 0], [6.37, 4.47, 0.57, -0.05], [9.52, 4.5, 0.55, -0.1], [11.82, 4.48, 0.55, 0.02],
]
function anchor(m: Mesh, [u, v, h, lean]: [number, number, number, number]) {
  const at = (x: number, k: number, d: number) => F.at(u + lean * k + x, v + h * k, d)
  m.paint(IRON)
  for (const [w, d, k0, k1] of [[0.02, 0.04, 0, 1], [0.034, 0.062, 0.5, 0.62]]) {
    m.face([at(-w, k0, d), at(w, k0, d), at(w * 0.8, k1, d), at(-w * 0.8, k1, d)])
    m.face([at(-w, k0, 0), at(-w, k0, d), at(-w * 0.8, k1, d), at(-w * 0.8, k1, 0)])
    m.face([at(w, k0, d), at(w, k0, 0), at(w * 0.8, k1, 0), at(w * 0.8, k1, d)])
    m.face([at(-w, k0, 0), at(w, k0, 0), at(w, k0, d), at(-w, k0, d)])
  }
}

// ---- the side to the lane ------------------------------------------------------------------------------------------------
const CORNER: V2 = [0.08, 3.13], // where the front piece of the survey ends
  WIDE = Math.hypot(...CORNER),
  LANE = new Face([CORNER[0], CORNER[1], 0], [-CORNER[1] / WIDE, CORNER[0] / WIDE, 0]),
  GATE = 1.25, // middle of its arch, from the far end
  EAVE = 13.6
function lane(out: Part, fine: boolean) {
  const m = out.m,
    at = (l: V2[], d = 0) => l.map(q => LANE.at(q[0], q[1], d))
  m.face(at([[0, -0.25], [GATE - HALF, -0.25], ...(fine ? edgeOf(GATE, true) : edgeOf(GATE, false)), [WIDE, SPRING], [WIDE, 5.55], [0, 5.55]]), LOW)
  arch(m, LANE, GATE, 0.86, 5, fine)
  // its foot at the shop is a plain pier
  m.face([LANE.at(GATE - HALF, -0.25, 0), LANE.at(GATE - HALF, -0.25, -0.86), LANE.at(GATE - HALF, SPRING, -0.86), LANE.at(GATE - HALF, SPRING, 0)], tone(LOW, 0.9))
  // the inner side of this wall, seen from the passage
  const inner = new Face([0.86, 0, 0], [1, 0, 0]),
    mid = 1.88
  m.face([[D, -0.25], [D, TOP], [t, TOP], [t, SPRING], ...edgeOf(mid, fine), [mid + HALF, -0.25]].map(q => inner.at(q[0], q[1], 0)), PALE)
  // above the ledge: plaster, and on the corner blocks of stone, long and short in turn
  const n = 25,
    z = (i: number) => 5.55 + ((EAVE + 0.1 - 5.55) * i) / n,
    tooth: V2[] = fine ? Array.from({ length: n }, (_, i): V2[] => [[WIDE - (i % 2 ? 0.85 : 1.15), z(i)], [WIDE - (i % 2 ? 0.85 : 1.15), z(i + 1)]]).flat() : [[WIDE - 1, z(0)], [WIDE - 1, z(n)]]
  m.face(at([...[...tooth].reverse(), [WIDE, z(0)], [WIDE, z(n)]]), WALL[1])
  m.face(at([[0, z(0)], ...tooth, [0, z(n)]]), LIME)
}

export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    mids = [1.98, 4.985, 8.0, 11.02],
    arches: Arch[] = mids.map(u => ({ u0: u - HALF, u1: u + HALF, spring: SPRING, rise: HALF * Math.sqrt(3), kind: 'pointed' })),
    windows = ROWS.map((o, i) => windowOf(o, i, fine))

  // ---- the arcade
  passage(out, { L, arches, t, D, top: TOP, ends: ['open', 'arch'] }, fine)
  const column = columnOf(fine)
  for (const u of [0.43, 3.482, 6.492, 9.51, 12.555]) out.put(column, [u, 0.42, 0])
  m.face([[0, SPRING], ...mids.flatMap(u => edgeOf(u, fine)), [L, SPRING], [L, 5.56], [0, 5.56]].map(q => F.at(q[0], q[1])), LOW)
  mids.forEach((u, i) => arch(m, F, u, t, i, fine))
  lane(out, fine)
  out.hit.face([F.at(0, SPRING), F.at(L, SPRING), F.at(L, LINES[0]), F.at(0, LINES[0])])

  // ---- two storeys of the front, then the gable
  for (const [i, v0, v1] of [[0, 5.55, 9.97], [1, 9.96, 13.44]]) {
    const o = ROWS[i],
      hole = (u: number): V3[] => [F.at(u - o.w / 2, o.v), F.at(u + o.w / 2, o.v), F.at(u + o.w / 2, o.v + o.h), F.at(u - o.w / 2, o.v + o.h)]
    m.face([F.at(0, v0), F.at(L, v0), F.at(L, v1), F.at(0, v1)], WALL[i], fine ? o.at.map(hole) : [])
    for (const u of o.at) out.on(F, windows[i], u, o.v)
  }
  gable(out, windows, fine)
  ledge(m, [CORNER, [0, 0], [L, 0]], 5.475, fine, PLAIN)
  ledge(m, [[0.03, 1.15], [0, 0], [L, 0]], 9.89, fine, PLAIN)
  ledge(m, [[-0.265, 0.5], [-0.265, 0], [L + 0.265, 0], [L + 0.265, 0.5]], LINES[0], fine)
  kneeler(m, -1)
  kneeler(m, 1)

  // ---- roof between the gable and the body of the house, on the planes of the survey
  const up = 0.13, // the kit lays its tiles so far above them
    y = T + 0.02, // not further forward, or its edge would show in the blind panels
    [l, r, k]: V3[][] = [[[0, y, 13.69 + up], [CORNER[0], CORNER[1], 13.69 + up]], [[L, y, 13.69 + up], [12.91, 3.21, 13.69 + up]], [[6.48, y, 23.79 + up], [6.5, 3.17, 23.79 + up]]]
  m.face([l[0], k[0], k[1], l[1]], TILE)
  m.face([k[0], r[0], r[1], k[1]])
  m.face([r[1], l[1], k[1]], PALE)
  // ---- what hangs on the front
  name(out, 'Kontor am Bogen', 6.97, 4.92, 3.75, 0.42, '#2a2725', 0.05)
  if (!fine) return out
  for (const q of ANCHORS) anchor(m, q)
  out.on(F, lampOf(true), 0.6, 3.42)
  for (const u of [3.48, 9.5]) out.on(F, spotOf(true), u, 3.36)
  pipe(out, L - 0.06, 2.6, 10.9, {}, true)
  houseNo(out, '11', 12.5, 2.95, 0.014, 0.16)
  // soot and lime below the ledges
  for (const [v, h, k] of [[13.32, 0.34, 0.5], [9.88, 0.5, 0.75], [5.46, 0.75, 0.6]]) out.stain('ledge', F, 0.1, v - h, L - 0.1, v, k)
  const glass = (u0: number, u1: number) => ({ u0, u1, kind: 'glass' as const, v0: 0.42, v1: 2.75 })
  showroom(
    out,
    { L, D, top: TOP, wall: { mat: 'stone', tint: '#a59b8b' }, goods: 'mode', seed: 11, depth: 3.4, bays: [glass(0.95, 3.1), glass(3.75, 6.2), { u0: 6.95, u1: 9.05, kind: 'door', v0: 0.03, v1: 2.75 }, glass(9.75, 12.2)] },
    [0, 1, 3],
    true,
  )
  return out
}
export default landmark({
  title: 'Prinzipalmarkt 11',
  sources: [
    'https://commons.wikimedia.org/wiki/File:20190531_Giebelh%C3%A4user_Prinzipalmarkt_11-13,_M%C3%BCnster_(03539).jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Prinzipalmarkt_11.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster-100725-16075-Prinzipalmarkt.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Prinzipalmarkt11Giebel_7205.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_11_--_2022_--_0257.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Prinzipalmarkt_3201.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site([224.0, 152.37], [217.82, 140.97], 60.04),
  build: ({ fine }) => build(fine),
})
