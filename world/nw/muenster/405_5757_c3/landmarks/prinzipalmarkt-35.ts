// Prinzipalmarkt 35: a smooth plastered front with flush sandstone round its windows. Three round arches on thick columns, two rows
// of four wide windows, a steep gable with toothed stones along its slopes, green copper on the edge and a square block with a plain
// shield on top.
import { mould } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { shine, shop } from './markt-laden.ts'
import { type Arch, back, BLACK, course, edges, F, front, hangBoard, lampOf, name, PALE, passage, roof, row, site, type Spot, type Win } from './markt-parts.ts'

const L = 8.58,
  END = 8.36, // above the ground floor the wall ends here: the rain pipe runs in a slot before No 36 begins
  SLOT = 0.15, // how deep that slot is
  T = 0.26, // thickness of the gable
  t = 0.72, // and of the wall over the arches
  D = 3.5,
  TOP = 3.85, // ceiling of the passage
  DEEP = 2.4, // of the shop
  // arches
  AXES = [1.59, 4.31, 7.03],
  R = 1.07, // at the face of the wall
  CUT = 0.045, // the bead and the groove along their edge
  RING = 0.21, // width of their stones
  SPRING = 2.32, // the middle of the half circles; below it their feet run down straight
  SLAB = 2.21, // upper edge of the slabs on the columns
  COLUMNS = [0.23, 2.95, 5.67, 8.39],
  // storeys
  BELT = 4.49, // lower edge of the first string course
  BELT2 = 11.045,
  ROWS = [[4.93, 6.9], [8.18, 10.2]] as const, // the openings of the two large rows
  AT = [1.79, 3.462, 5.131, 6.808],
  WIDE = 1.455,
  // gable: the outer edge of its slopes, from the kneelers to the blocks at its shoulders
  KNEE = 12.41,
  HIP = 16.85,
  LEAN = 0.54,
  LEFT = (v: number): V2 => [2.875 - (16.605 - v) * LEAN, v],
  RIGHT = (v: number): V2 => [5.785 + (16.605 - v) * LEAN, v],
  CROWN = [3.07, 5.588, 18.7] as const, // the block on top: left, right, upper edge
  // colours, all measured against the plaster of this front
  WALL: Paint = { mat: 'plaster', tint: '#b5a891' },
  stone = (tint: string, k = 1): Paint => ({ mat: 'plain', tint, k }),
  FRAME = '#ad9470', // round the windows
  VAULT = '#a2896a', // arches
  LIGHT = '#c0b09a', // the teeth along the slopes
  HEAD = '#b5aea4', // the block on top
  BAND = stone('#ab9468'), // string courses and cornices
  SHAFT = stone('#b09c7e'),
  MORTAR: Paint = { mat: 'plain', tint: '#c9bfaa' },
  SHADE: Paint = { mat: 'plain', tint: '#5c5040' }, // the thin dark line where stones stand over plaster
  SHEET: Paint = { mat: 'plain', tint: '#3a3733' }, // old lead and copper, nearly black
  GREEN: Paint = { mat: 'copper', tint: '#6fa08c' },
  WHITE = '#e0dfd9',
  PIPE: Paint = { mat: 'metal', tint: '#383431' },
  ROOF: Paint = { mat: 'roof-tile', tint: '#7b4e39' } // as the kit builds the house behind

// ---- columns ---------------------------------------------------------------------------------------------
/** Skin between outlines at different heights, from below. Every outline runs counter-clockwise and has the same number of points. */
function stack(m: Mesh, l: readonly [ring: V2[], z: number][], p: Paint) {
  m.paint(p)
  for (let i = 0; i + 1 < l.length; i++) {
    const [[a, z0], [b, z1]] = [l[i], l[i + 1]]
    a.forEach((q, k) => {
      const n = (k + 1) % a.length
      m.face([[...q, z0], [...a[n], z0], [...b[n], z1], [...b[k], z1]])
    })
  }
  const [q, z] = l[l.length - 1]
  m.face(q.map((v): V3 => [v[0], v[1], z]))
}
/** Profile of the column, [radius, height]: a roll and a fillet at its foot, a roll under the slabs. */
const TURNED: V2[] = [
  [0.33, 0.07], [0.352, 0.09], [0.357, 0.125], [0.35, 0.158], [0.325, 0.176], [0.314, 0.18], [0.314, 0.202], [0.298, 0.208],
  [0.298, 2.005], [0.325, 2.014], [0.344, 2.04], [0.342, 2.066], [0.326, 2.09], [0.326, 2.12],
]
/** A column with the middle at u. The last one ends flat at the party wall. */
function column(out: Part, u: number, fine: boolean) {
  const m = out.m,
    y = t / 2,
    last = u + 0.3 > L,
    x1 = last ? L : u + 0.298
  box(out.hit, [(u - 0.298 + x1) / 2, y, -0.25], x1 - u + 0.298, 0.6, SLAB + 0.25, 0, 'plain')
  if (!fine) {
    box(m, [(u - 0.28 + x1) / 2, y, -0.25], x1 - u + 0.28, 0.56, 2.1 + 0.25, 0, SHAFT)
    return box(m, [(u - 0.39 + Math.min(L, u + 0.39)) / 2, y, 2.1], Math.min(L, u + 0.39) - u + 0.39, 0.78, SLAB - 2.1, 0, SHAFT, true)
  }
  const turn = last ? Math.acos((L - u) / 0.298) : 0,
    /** Square of half width w, or with its corners cut off by k. */
    ring = (w: number, k = 0): V2[] => {
      const r = Math.min(L, u + w)
      if (!k) return [[u - w, y - w], [r, y - w], [r, y + w], [u - w, y + w]]
      if (last) return [[u - w + k, y - w], [r, y - w], [r, y + w], [u - w + k, y + w], [u - w, y + w - k], [u - w, y - w + k]]
      return [[u - w + k, y - w], [u + w - k, y - w], [u + w, y - w + k], [u + w, y + w - k], [u + w - k, y + w], [u - w + k, y + w], [u - w, y + w - k], [u - w, y - w + k]]
    }
  stack(m, [[ring(0.4, 0.15), -0.25], [ring(0.4, 0.15), 0.06], [ring(0.39, 0.146), 0.076]], stone('#a8987f'))
  lathe(m, [u, y, 0], TURNED, last ? 11 : 16, SHAFT, last ? turn : -Math.PI / 2, last ? Math.PI * 2 - turn : Math.PI * 1.5)
  for (const z of [0.865, u < 4 ? 1.52 : 1.37]) lathe(m, [u, y, z], [[0.2985, 0], [0.2985, 0.007]], last ? 11 : 16, stone('#c4b498'), last ? turn : -Math.PI / 2, last ? Math.PI * 2 - turn : Math.PI * 1.5)
  if (last) m.face([[L, y - 0.25, 0], [L, y + 0.25, 0], [L, y + 0.25, SLAB], [L, y - 0.25, SLAB]])
  // two square slabs with a groove between them
  stack(m, [[ring(0.22), 2.115], [ring(0.387), 2.115], [ring(0.387), 2.148], [ring(0.366), 2.15], [ring(0.366), 2.166], [ring(0.396), 2.166], [ring(0.41), 2.176], [ring(0.41), SLAB]], stone('#b8a588'))
}

// ---- arches ----------------------------------------------------------------------------------------------
const RAD = Math.PI / 180,
  FOOT = (SPRING - SLAB) / R / RAD, // the straight feet, counted in degrees like the arch itself
  /** Joints between the stones of each arch in degrees, counted from its right foot. */
  JOINTS = [
    [2.5, 32.5, 55, 77, 98, 122, 148, 177],
    [3, 38, 55, 89, 111.5, 136, 153, 177.5],
    [7, 28.5, 68.5, 84, 100, 119, 137.5, 177],
  ]
/** Stones, groove, bead and underside of the arch round c. */
function archOf(m: Mesh, c: number, joints: number[]) {
  const spot = (s: number, r: number): V2 => {
      const w = Math.max(0, Math.min(180, s)) * RAD
      return [c + Math.cos(w) * r, SPRING + Math.sin(w) * r - Math.max(0, -s, s - 180) * RAD * R]
    },
    on = (s: number, r: number, d: number) => F.at(...spot(s, r), d),
    /** Towards the middle of the arch, leaning to the street by `out`. */
    turn = (s: number, out: number): V3 => {
      const w = Math.max(0, Math.min(180, s)) * RAD,
        k = Math.sqrt(1 - out * out)
      return [-Math.cos(w) * k, -out, -Math.sin(w) * k]
    },
    r = random(`arch35${c}`),
    list = [-FOOT, ...joints, 180 + FOOT],
    // bead and underside: radius, depth, and how much the surface looks to the street
    hollow: [number, number, number][] = [[R - 0.021, -0.012, 0.95], [R - 0.033, -0.001, 0.9], [R - CUT, -0.013, 0.2], [R - CUT, -t - 0.01, 0]]
  for (let i = 0; i + 1 < list.length; i++) {
    const [a, b] = [list[i] + (i ? 0.17 : 0), list[i + 1] - (i + 2 < list.length ? 0.17 : 0)],
      cuts = [a, ...[0, 180].filter(q => q > a + 0.5 && q < b - 0.5), b].flatMap((q, j, all) => {
        if (!j) return [q]
        const p = all[j - 1],
          n = q <= 0 || p >= 180 ? 1 : Math.ceil((q - p) / 10.5)
        return Array.from({ length: n }, (_, e) => p + ((q - p) * (e + 1)) / n)
      }),
      paint = stone(VAULT, r.range(0.93, 1.07))
    m.paint(paint)
    m.sheet(hollow.length, cuts.length, (q, e) => ({ p: on(cuts[e], hollow[q][0], hollow[q][1]), n: turn(cuts[e], hollow[q][2]), u: hollow[q][1], v: cuts[e] * RAD * R }))
    for (let e = 0; e + 1 < cuts.length; e++) {
      const [f, g] = [cuts[e], cuts[e + 1]]
      m.face([on(f, R, 0.008), on(f, R + RING, 0.008), on(g, R + RING, 0.008), on(g, R, 0.008)], paint)
      m.face([on(f, R - CUT, -t - 0.008), on(g, R - CUT, -t - 0.008), on(g, R + 0.055, -t - 0.008), on(f, R + 0.055, -t - 0.008)])
      m.face([on(f, R, -0.022), on(f, R, 0.008), on(g, R, 0.008), on(g, R, -0.022)], SHADE)
      m.face([on(f, R - 0.024, -0.02), on(f, R + 0.002, -0.02), on(g, R + 0.002, -0.02), on(g, R - 0.024, -0.02)])
    }
  }
  // pale mortar in the joints
  m.paint(MORTAR)
  for (const s of joints) {
    const [f, g] = [s - 0.5, s + 0.5]
    m.face([on(f, R - 0.036, 0.004), on(f, R + RING, 0.004), on(g, R + RING, 0.004), on(g, R - 0.036, 0.004)].map((q, j): V3 => (j === 0 || j === 3 ? [q[0], 0.003, q[2]] : q)))
    m.face([on(f, R - CUT + 0.003, -t), on(f, R - CUT + 0.003, -0.012), on(g, R - CUT + 0.003, -0.012), on(g, R - CUT + 0.003, -t)])
  }
}

// ---- windows ---------------------------------------------------------------------------------------------
const FLUSH = 0.01 // how far the stones stand before the plaster
/** White window of two sashes (or one) with small panes. The stone jambs lean inwards. Origin: middle of the lower edge of the opening. */
function pane(w: number, h: number, sashes: 1 | 2, rows: number, seed: number, jamb: string, fine: boolean): Win {
  const part = new Part(),
    m = part.m,
    a = w / 2,
    look = { w, h, sill: 0, sashes, transom: 0, bars: [2, rows] as [number, number], frame: WHITE, fw: 0.072, deep: 0.25, arch: 0, room: 'office' as const },
    ring: V2[] = [[-a, 0], [a, 0], [a, h], [-a, h]],
    s = random(`w35${seed}`)()
  if (!fine) {
    part.panes.add(F, -a, 0, a, h, 0.03, { ...look, fw: 0.1 }, 0.5)
    return { part, ring }
  }
  const lean = 0.05,
    deep = -0.165,
    b = a - lean,
    q = (u: number, v: number, d: number) => F.at(u, v, d),
    white = (k: number): Paint => ({ mat: 'paint', tint: WHITE, k })
  m.paint(stone(jamb, 0.96))
  m.face([q(-a, 0, FLUSH), q(-a, h, FLUSH), q(-b, h, deep), q(-b, 0, deep)].reverse())
  m.face([q(a, 0, FLUSH), q(b, 0, deep), q(b, h, deep), q(a, h, FLUSH)].reverse())
  m.face([q(-a, h, FLUSH), q(-b, h, deep), q(b, h, deep), q(a, h, FLUSH)])
  part.panes.add(F, -b - 0.004, 0.04, b + 0.004, h - 0.042, deep, look, s)
  // the board in the head of the window lies in the shade of the lintel
  m.face([q(-b, h - 0.067, -0.13), q(b, h - 0.067, -0.13), q(b, h, -0.13), q(-b, h, -0.13)], white(0.72))
  m.face([q(-b, h - 0.067, deep), q(b, h - 0.067, deep), q(b, h - 0.067, -0.13), q(-b, h - 0.067, -0.13)], white(0.6))
  if (sashes === 2) {
    // where the sashes meet, a post stands out
    const [e, d] = [0.06, -0.135]
    F.panel(m, -e, 0.06, e, h - 0.067, d, white(1))
    m.face([q(-e, 0.06, deep), q(-e, 0.06, d), q(-e, h - 0.067, d), q(-e, h - 0.067, deep)], white(0.9))
    m.face([q(e, 0.06, d), q(e, 0.06, deep), q(e, h - 0.067, deep), q(e, h - 0.067, d)])
  }
  // weather board and metal sill
  F.panel(m, -b - 0.01, 0, b + 0.01, 0.062, -0.115, white(1))
  m.face([q(-b - 0.01, 0.062, -0.115), q(b + 0.01, 0.062, -0.115), q(b + 0.01, 0.07, deep), q(-b - 0.01, 0.07, deep)])
  m.paint(SHEET)
  m.face([q(-a, 0, FLUSH), q(a, 0, FLUSH), q(b, 0.012, deep), q(-b, 0.012, deep)])
  F.block(m, -a - 0.02, -0.065, a + 0.02, 0.002, 0, 0.075, SHEET)
  part.stain('sill', F, -a - 0.05, -0.55, a + 0.05, -0.065, 0.3)
  return { part, ring }
}

// ---- flush stones ------------------------------------------------------------------------------------------
/** A row of stones between v0 and v1 with upright joints at `us`, on a bed of pale mortar. With `drop` a dark line runs along the lower edge. */
function layer(m: Mesh, v0: number, v1: number, us: readonly number[], tint: string, drop = false, seed = '') {
  const e = 0.0035,
    r = random(`35${v0}${us[0]}${seed}`)
  F.panel(m, us[0], v0, us[us.length - 1], v1, FLUSH - 0.005, MORTAR)
  for (let i = 0; i + 1 < us.length; i++) F.panel(m, us[i] + (i ? e : 0), v0 + (drop ? 0 : e), us[i + 1] - (i + 2 < us.length ? e : 0), v1 - e, FLUSH, stone(tint, r.range(0.94, 1.06)))
  if (drop) F.panel(m, us[0], v0 - 0.009, us[us.length - 1], v0 + 0.001, FLUSH - 0.003, SHADE)
}
/** Everything of stone round a row of four windows: lintels over the whole width, sills, and jambs of three stones each, whose middle ones run on to the edges of the house. */
function dressing(m: Mesh, lo: number, hi: number, mid: V2, top: number, foot: number, lineBelow: boolean) {
  const a = WIDE / 2,
    sill = lo - 0.0
  layer(m, hi, top, [0, 0.608, 0.936, 2.603, 4.277, 5.957, 7.635, END], FRAME)
  layer(m, foot, sill, [0, 0.93, 1.76, 2.6, 3.42, 4.275, 5.106, 5.944, 6.783, 7.628, END], FRAME, lineBelow)
  const posts: V2[] = [[0.845, AT[0] - a], ...[0, 1, 2].map((i): V2 => [AT[i] + a, AT[i + 1] - a]), [AT[3] + a, 7.74]]
  posts.forEach((p, i) => {
    layer(m, lo, mid[0], p, FRAME, false, `a${i}`)
    layer(m, mid[1], hi, p, FRAME, false, `b${i}`)
    if (i && i < 4) layer(m, mid[0], mid[1], p, FRAME, false, `c${i}`)
  })
  layer(m, mid[0], mid[1], [0, 0.697, AT[0] - a], FRAME, true)
  layer(m, mid[0], mid[1], [AT[3] + a, 7.99, END], FRAME, true)
  for (const [u0, u1] of [[0, 0.845], [7.74, END]]) F.panel(m, u0, hi - 0.008, u1, hi, FLUSH - 0.003, SHADE)
}

// ---- mouldings -------------------------------------------------------------------------------------------
/** String course: [out of the wall, up] from below; its upper edge lies at 0. */
const STRING: V2[] = [
    [0, -0.2], [0.012, -0.199], [0.012, -0.186], [0.019, -0.18], [0.031, -0.157], [0.053, -0.142], [0.044, -0.139], [0.044, -0.132], [0.06, -0.131], [0.06, -0.112],
    [0.067, -0.106], [0.08, -0.069], [0.108, -0.043], [0.116, -0.04], [0.116, -0.02], [0.1, -0.015], [0.1, 0],
  ],
  STRIP: V2[] = [[0.1, -0.004], [0.146, -0.008], [0.15, 0.014], [0, 0.03]],
  /** The moulding that runs up the slopes and turns level at the shoulders, from its inner edge to the outer one. */
  RAKE: V2[] = [
    [0, -0.2], [0.01, -0.199], [0.01, -0.124], [0.002, -0.122], [0.002, -0.117], [0.016, -0.115], [0.016, -0.108], [0.021, -0.107], [0.036, -0.088], [0.043, -0.06], [0.034, -0.057], [0.034, -0.051],
    [0.075, -0.05], [0.078, -0.004], [0.06, 0],
  ],
  /** What stands above it at the shoulders and goes round their ends. */
  SHOULDER: V2[] = [[0, 0], [0.088, 0], [0.093, 0.004], [0.106, 0.018], [0.115, 0.042], [0.105, 0.045], [0.105, 0.05], [0.14, 0.051], [0.14, 0.066]],
  LID: V2[] = [[0.12, 0.062], [0.188, 0.062], [0.188, 0.036], [0.2, 0.036], [0.2, 0.074], [0, 0.086]],
  KNEELER: V2[] = [[0, 0], [0.022, 0.002], [0.048, 0.018], [0.086, 0.046], [0.11, 0.082], [0.122, 0.084], [0.122, 0.1], [0.106, 0.102], [0.106, 0.118]],
  COVER: V2[] = [[0.1, 0.116], [0.19, 0.116], [0.19, 0.11], [0.2, 0.11], [0.2, 0.142], [0, 0.15]],
  CAP: V2[] = [
    [0, 0], [0.006, 0.002], [0.006, 0.014], [0.015, 0.019], [0.015, 0.056], [0.021, 0.058], [0.021, 0.073], [0.012, 0.075], [0.015, 0.079], [0.036, 0.092], [0.053, 0.114], [0.044, 0.117], [0.044, 0.134],
    [0.08, 0.136], [0.08, 0.162],
  ]
const low = (l: V2[]): V2[] => [l[0], [Math.max(...l.map(q => q[0])), l[l.length - 1][1]]]
/** Moulding along a path in the plan, with stone below and sheet metal on top; `ends` closes its cut ends. */
function crownpiece(m: Mesh, path: V2[], z: number, body: V2[], lid: V2[], metal: Paint, fine: boolean) {
  sweep(m, path, fine ? body : low(body), z, BAND, false, false)
  sweep(m, path, fine ? lid : [lid[lid.length - 2], lid[lid.length - 1]], z, metal, false, false)
}
/** One slope of the gable: the moulding in stones, and the copper on its edge with bent-over front, seams and studs. */
function slope(out: Part, right: boolean, fine: boolean) {
  const m = out.m,
    side = right ? RIGHT : LEFT,
    // from its foot to the shoulder, and level to the inner end of the shoulder
    inner = right ? 5.125 : 3.515,
    line = (v0: number, v1: number): V2[] => (right ? [side(v1), side(v0)] : [side(v0), side(v1)]),
    metal = right ? SHEET : GREEN,
    corner: V2[] = right ? [[inner, HIP], side(HIP), side(16.2)] : [side(16.2), side(HIP), [inner, HIP]]
  if (!fine) {
    mould(m, F, right ? [[inner, HIP], side(HIP), side(KNEE)] : [side(KNEE), side(HIP), [inner, HIP]], [[0, -0.2], [0.09, 0]], BAND)
    mould(m, F, line(KNEE, HIP), [[0.11, 0.005], [-T - 0.03, 0.005]], metal)
    return
  }
  const r = random(`slope35${right}`),
    // a stone ends at the top of every tooth
    cuts = [KNEE, 12.98, 13.5, 14.05, 14.58, 15.11, 15.65, 16.2]
  for (let i = 0; i + 1 < cuts.length; i++) mould(m, F, line(cuts[i] + 0.003, cuts[i + 1] - 0.003), RAKE, stone('#b09a72', r.range(0.94, 1.06)))
  mould(m, F, corner, RAKE, stone('#b09a72'))
  // mortar shows in the joints, a little lower than the stone
  mould(m, F, line(KNEE + 0.02, HIP - 0.3), RAKE.filter((_, i) => ![3, 4, 5, 8, 10, 11].includes(i)).map((q): V2 => [q[0] - 0.005, q[1]]), MORTAR)
  // the end of the level piece, seen from the middle of the front
  sweep(m, right ? [[inner, 0.01], [inner, 0], [inner + 0.03, 0]] : [[inner - 0.03, 0], [inner, 0], [inner, 0.01]], RAKE, HIP, BAND, false, false)
  // copper: a fold in front, the sheet over the whole wall, a small step at every seam
  const seams = [KNEE, 14.17, 14.914, 15.752, 16.604, HIP - 0.045]
  seams.unshift(13.33)
  seams.sort((a, b) => a - b)
  for (let i = 0; i + 1 < seams.length; i++) {
    const lift = 0.012 + 0.005 * ((seams.length - i) % 2)
    mould(m, F, line(seams[i], seams[i + 1]), [[0.07, -0.024], [0.108, -0.03], [0.111, lift], [-T - 0.03, lift], [-T - 0.03, -0.03]], metal)
  }
  // studs in two rows, a pair below every seam and one in the middle of every sheet
  m.paint(right ? { mat: 'metal', tint: '#4d4c45' } : { mat: 'copper', tint: '#8fb3a0' })
  const [a, b] = [side(KNEE), side(HIP)],
    len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    up: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len],
    off: V2 = right ? [up[1], -up[0]] : [-up[1], up[0]]
  for (let i = 0; i + 1 < seams.length; i++)
    for (const v of [(seams[i] + seams[i + 1]) / 2, seams[i + 1] - 0.075])
      for (const d of [0.02, -0.2]) {
        const c = side(v),
          p = (x: number, y: number, h: number) => F.at(c[0] + up[0] * x + off[0] * h, c[1] + up[1] * x + off[1] * h, d + y),
          l = [p(-0.026, 0, 0.012), p(0, 0.026, 0.012), p(0.026, 0, 0.012), p(0, -0.026, 0.012)]
        l.forEach((q, j) => {
          const f = [q, l[(j + 1) % 4], p(0, 0, 0.034)]
          m.face(right ? f.reverse() : f)
        })
      }
}
/** The teeth: stones with an upright inner edge and a level lower one, whose third side is the moulding of the slope. [inner edge, bottom, top] */
const TEETH: [V3[], V3[]] = [
  [[1.06, KNEE, 12.98], [1.645, 13.478, 14.05], [2.247, 14.564, 15.11], [2.836, 15.63, 16.2]],
  [[7.58, KNEE, 12.98], [7, 13.47, 14.04], [6.4, 14.567, 15.11], [5.81, 15.635, 16.19]],
]
function teeth(m: Mesh, right: boolean) {
  const r = random(`teeth${right}`),
    // inner edge of the moulding
    edge = (v: number) => (right ? RIGHT(v)[0] - 0.225 : LEFT(v)[0] + 0.225)
  for (const [u, v0, v1] of TEETH[+right]) {
    const l: V2[] = right ? [[u, v0], [edge(v0), v0], [edge(v1), v1], [u, v1]] : [[edge(v0), v0], [u, v0], [u, v1], [edge(v1), v1]],
      p = stone(right ? '#bba586' : LIGHT, r.range(0.96, 1.05))
    m.face(l.map(q => F.at(...q, FLUSH)), p)
    if (v0 > KNEE) F.panel(m, Math.min(u, edge(v0)), v0 - 0.01, Math.max(u, edge(v0)), v0 + 0.001, FLUSH - 0.003, SHADE)
    F.panel(m, u - 0.004, v0, u + 0.004, v1, FLUSH - 0.004, MORTAR)
  }
}

// ---- the block on top --------------------------------------------------------------------------------------
/** Plate with a given outline, counter-clockwise, from d0 to d1. */
function plate(m: Mesh, l: V2[], d0: number, d1: number, p: Paint) {
  m.paint(p)
  m.face(l.map(q => F.at(...q, d1)))
  l.forEach((q, i) => {
    const e = l[(i + 1) % l.length]
    m.face([F.at(...q, d1), F.at(...q, d0), F.at(...e, d0), F.at(...e, d1)])
  })
}
function crown(m: Mesh, fine: boolean) {
  const [a, b, top] = CROWN,
    round: V2[] = [[a, 0], [b, 0], [b, T], [a, T]]
  sweep(m, round, fine ? CAP : low(CAP), top, BAND, true)
  F.block(m, a - 0.113, top + 0.16, b + 0.131, top + 0.2, -T - 0.11, 0.12, SHEET)
  m.face([F.at(b + 0.131, top + 0.16, -T - 0.11), F.at(a - 0.113, top + 0.16, -T - 0.11), F.at(a - 0.113, top + 0.2, -T - 0.11), F.at(b + 0.131, top + 0.2, -T - 0.11)])
  // the shield: what was carved on it is left out, its maker is not known
  const half = (s: number): V2[] => [[0.205, 17.33], [0.36, 17.47], [0.43, 17.66], [0.447, 17.9], [0.462, 18.13], [0.44, 18.43]].map(([x, y]): V2 => [4.345 + s * x, y]),
    shield: V2[] = [[4.345, 17.25], ...half(1), [4.58, 18.385], [4.36, 18.37], [4.12, 18.385], ...half(-1).reverse()]
  if (!fine) {
    F.panel(m, a, 16.64, b, top, 0.01, stone(HEAD))
    m.face(shield.filter((_, i) => i % 2 === 0 || i === 6 || i === 10).map(q => F.at(...q, 0.03)), stone(HEAD, 0.95))
    return
  }
  // blocks, course by course; every one of them has a colour of its own
  const rows: [number, number, number[]][] = [
    [16.65, 16.82, [a, 3.5, 5.13, b]], [16.82, 17.12, [a, 3.97, 4.7, b]], [17.12, 17.53, [a, 3.26, 3.54, 3.836, 4.825, 5.108, b]], [17.53, 17.89, [a, 3.378, 3.86, 4.83, 5.289, b]],
    [17.89, 18.33, [a, 3.378, 3.86, 4.83, 5.289, b]], [18.33, top, [a, 3.608, 5.053, b]],
  ]
  rows.forEach(([v0, v1, us], i) => layer(m, v0, v1, us, i < 2 ? '#bdb5ac' : HEAD, i === 0))
  F.panel(m, 3.385, 17.71, 3.83, 17.88, FLUSH + 0.003, stone('#bdac79'))
  plate(m, shield, 0, 0.042, stone('#b7ad9c'))
  const over: V2[] = [[3.84, 18.1], [3.925, 18.42], [4.12, 18.395], [4.36, 18.38], [4.58, 18.395], [4.77, 18.42], [4.865, 18.1]]
  mould(m, F, over, [[0.03, -0.03], [0.1, -0.03], [0.1, 0.012], [0, 0.02]], SHEET)
}

/** The jeweller's shop. On the shelves most of the busts give way to small cases, as they cost ten times as many triangles and stand far behind the glass. */
function jeweller(out: Part, fine: boolean) {
  const shell = new Part()
  shop(
    shell,
    {
      L, D, top: TOP, wall: { mat: 'plaster', tint: '#c9c4b8' }, base: { mat: 'stone', tint: '#4f4b47' }, goods: 'schmuck', seed: 35, depth: DEEP,
      bays: [
        { u0: 0.35, u1: 2.95, kind: 'glass', v0: 0.42, v1: 2.86 },
        { u0: 3.4, u1: 5.2, kind: 'door', v1: 2.86 },
        { u0: 5.6, u1: 8.1, kind: 'glass', v0: 0.42, v1: 2.86 },
      ],
    },
    fine,
  )
  for (const { part } of shell.uses) {
    const r = random('cases35'),
      cases = new Part(),
      shelf = part.uses.filter(u => u.at[1] > D + DEEP - 0.3 && u.at[2] < 2)
    if (!shelf.length) continue
    part.uses = part.uses.filter(u => (shelf.includes(u) ? r() < 0.1 : u.at[2] !== 0.77 || r() < 0.3))
    for (const { at } of shelf) {
      if (part.uses.some(u => u.at === at)) continue
      const h = r.range(0.05, 0.17),
        w = r.range(0.1, 0.2)
      box(cases.m, at, w, 0.12, h, r.range(-0.2, 0.2), { mat: 'paint', tint: ['#27324a', '#d8d0c0', '#5a2430', '#c9c4ba'][Math.floor(r() * 4)] })
      if (r() < 0.5) box(cases.m, [at[0], at[1], at[2] + h], 0.03, 0.03, 0.02, 0.6, { mat: 'metal', tint: '#d8a93f' })
    }
    part.put(shine(cases), [0, 0, 0])
  }
  out.put(shell, [0, 0, 0])
}

// ---- the house -------------------------------------------------------------------------------------------
export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    under: Arch[] = AXES.map(c => ({ u0: c - R + CUT, u1: c + R - CUT, spring: SPRING }))
  // ---- ground floor
  passage(out, { L, arches: under, t, D, top: TOP }, fine)
  jeweller(out, fine)
  for (const u of COLUMNS) column(out, u, fine)
  // the blocks between slab and arches, towards the passage and in the arches
  const back0 = (u0: number, u1: number) => m.face([F.at(u1, SLAB, -t), F.at(u0, SLAB, -t), F.at(u0, SPRING, -t), F.at(u1, SPRING, -t)], PALE)
  if (fine) [0, ...AXES.map(c => c + R - CUT)].forEach((u, i) => back0(u, [...AXES.map(c => c - R + CUT), L][i]))

  // ---- the wall
  const large = pane(WIDE, 1.97, 2, 6, 1, FRAME, fine),
    second = pane(WIDE, 2.02, 2, 6, 2, FRAME, fine),
    third = pane(1.265, 1.807, 2, 5, 3, FRAME, fine),
    small = pane(0.552, 0.865, 1, 2, 4, FRAME, fine),
    spots: Spot[] = [...row(large, ROWS[0][0], AT), ...row(second, ROWS[1][0], AT), ...row(third, 11.46, [3.57, 5.05]), { u: 4.336, v: 14.79, win: small }],
    n = fine ? 14 : 6,
    // along the arches the plaster ends under the middle of their stones
    r = fine ? R + RING / 2 : R - CUT,
    feet = AXES.flatMap((c): V2[] => [[c - r, SLAB], ...Array.from({ length: n + 1 }, (_, i): V2 => [c - Math.cos((i * Math.PI) / n) * r, SPRING + Math.sin((i * Math.PI) / n) * r]), [c + r, SLAB]]),
    [a, b, top] = CROWN,
    gable: V2[] = [[END, KNEE], RIGHT(KNEE), RIGHT(HIP), [b, HIP], [b, top + 0.02], [a, top + 0.02], [a, HIP], LEFT(HIP), LEFT(KNEE), [0, KNEE]]
  front(out, [[0, SLAB], ...feet, [L, SLAB], [L, BELT + 0.1], [END, BELT + 0.1], ...gable], WALL, spots, fine)
  back(m, [[END, 10.5], ...gable, [0, 10.5]], T, WALL)
  edges(m, [[END, 10.5], [END, KNEE]], T, WALL)
  edges(m, [[b, HIP], [b, top]], T, stone(HEAD))
  edges(m, [[a, top], [a, HIP]], T, stone(HEAD))
  edges(m, [[0, KNEE], [0, 10.5]], T, WALL)
  // the slot at No 36
  m.face([F.at(END, BELT + 0.1, 0), F.at(END, BELT + 0.1, -SLOT), F.at(END, 10.6, -SLOT), F.at(END, 10.6, 0)], WALL)
  F.panel(m, END - 0.01, BELT + 0.05, L, 12, -SLOT, { mat: 'plaster', tint: '#6f675b' })
  m.face([F.at(L - 0.004, BELT + 0.1, -SLOT), F.at(L - 0.004, BELT + 0.1, 0), F.at(L - 0.004, 12, 0), F.at(L - 0.004, 12, -SLOT)], { mat: 'plaster', tint: '#8f8778' })

  // ---- string courses
  course(out, 0, END, 4.69, STRING, BAND, fine, 0.3)
  course(out, 0, END, 11.195, STRING.map((q): V2 => [q[0], q[1] * 0.75]), BAND, fine, 0.3)
  if (fine) for (const v of [4.69, 11.195]) course(out, 0, END + 0.005, v, STRIP, SHEET, true, 0)

  // ---- stone
  if (fine) {
    AXES.forEach((c, i) => archOf(m, c, JOINTS[i]))
    dressing(m, ROWS[0][0], ROWS[0][1], [5.765, 6.05], 7.115, 4.72, false)
    dressing(m, ROWS[1][0], ROWS[1][1], [9.04, 9.345], 10.403, 7.98, true)
    // round the pair in the gable
    layer(m, 11.21, 11.46, [0, 0.91, 1.61, 2.3, 2.82, 4.31, 5.81, 6.9, 7.71, END], LIGHT)
    layer(m, 13.267, 13.46, [2.6, 6.04], '#c1b5a3', true)
    for (const [u0, u1] of [[2.742, 2.9375], [4.2025, 4.4175], [5.6825, 5.873]])
      for (const [v0, v1] of [[11.46, 12.26], [12.48, 13.267]]) layer(m, v0, v1, [u0, u1], FRAME, false, `${v0}`)
    layer(m, 12.26, 12.48, [1.07, 1.63, 2.576, 2.9375], '#bcad95', true)
    layer(m, 12.26, 12.48, [4.2025, 4.4175], '#bcad95')
    layer(m, 12.26, 12.48, [5.6825, 6.65, 7.5], '#bcad95', true)
    // corner stones between the second string course and the kneelers
    for (const [v0, v1] of [[11.49, 11.736], [11.736, 12.03], [12.03, 12.27]]) layer(m, v0, v1, [0, 0.91], '#b29b7b', false, `${v0}`)
    for (const [v0, v1] of [[11.47, 11.7], [11.7, 12.01], [12.01, 12.27]]) layer(m, v0, v1, [7.71, END], '#bda88b', false, `${v0}`)
    // round the small window
    layer(m, 15.655, 15.867, [3.818, 4.858], '#bcad95', true)
    layer(m, 14.579, 14.79, [3.822, 4.86], '#bcad95', true)
    for (const [u0, u1] of [[3.912, 4.06], [4.612, 4.767]]) layer(m, 14.79, 15.655, [u0, u1], '#bcad95', false, `${u0}`)
    teeth(m, false)
    teeth(m, true)
    for (const [u, v] of [[0.595, 12.1], [8.02, 12.09]]) plate(m, Array.from({ length: 10 }, (_, i): V2 => [u + Math.cos(i * 36 * RAD) * 0.05, v + Math.sin(i * 36 * RAD) * 0.05]), 0, 0.03, { mat: 'metal', tint: '#8d8a83' })
  } else {
    for (const [lo, hi] of [[4.72, 7.115], [7.98, 10.403]]) F.panel(m, 0.85, lo, 7.74, hi, 0.01, stone(FRAME))
    F.panel(m, 2.74, 11.2, 5.87, 13.46, 0.01, stone(FRAME))
  }

  // ---- gable
  crownpiece(m, [[0, 0], [0.91, 0], [0.91, 0.01]], 12.26, KNEELER, COVER, SHEET, fine)
  crownpiece(m, [[7.69, 0.01], [7.69, 0], [END - 0.06, 0], [END - 0.06, T]], 12.26, KNEELER, COVER, SHEET, fine)
  if (fine) m.face([...KNEELER, [0.2, 0.118], [0.2, 0.142], [0, 0.15]].map(q => F.at(0, 12.26 + q[1], q[0])), BAND)
  F.block(m, 0, KNEE - 0.02, LEFT(KNEE)[0] + 0.02, KNEE, -T, 0.01, SHEET)
  F.block(m, RIGHT(KNEE)[0] - 0.02, KNEE - 0.02, END, KNEE, -T, 0.01, SHEET)
  slope(out, false, fine)
  slope(out, true, fine)
  crownpiece(m, [[a, T], [a, 0], [3.515, 0], [3.515, 0.01]], HIP, SHOULDER, LID, GREEN, fine)
  crownpiece(m, [[5.125, 0.01], [5.125, 0], [b, 0], [b, T]], HIP, SHOULDER, LID, GREEN, fine)
  crown(m, fine)

  // ---- roof: on the planes of the body behind, in front a little lower, because it stays under the edge of the gable
  roof(out, { left: [[0, T + 0.03, 11.2], [-0.01, 3.61, 11.42]], ridge: [[4.28, T + 0.03, 17.9], [4.28, 3.52, 18.21]], right: [[L, T + 0.03, 11.2], [8.57, 3.41, 11.43]], tile: ROOF }, fine)
  if (fine) {
    spout(out)
    // spotlights beside the arches
    for (const u of [2.94, 5.675]) {
      F.block(m, u - 0.06, 2.76, u + 0.06, 3.02, 0, 0.07, BLACK)
      tube(m, [F.at(u, 2.95, 0.07), F.at(u + 0.02, 2.95, 0.5)], 0.011, 4)
      lathe(m, F.at(u + 0.02, 2.83, 0.55), [[0.001, 0], [0.055, 0.002], [0.055, 0.19], [0.001, 0.192]], 8)
    }
  }
  out.on(F, lampOf(fine), 0.03, 3.45)
  name(out, 'Juwelier Schulze Wierling', 4.31, 4.05, 4.6, 0.3, '#94702f', 0.012)
  out.signs.push({ text: '35', at: F.at(0.36, 2.56, 0.014), bearing: 180, w: 0.14, h: 0.18, kind: 'number' })
  hangBoard(out, 'Schulze Wierling', 4.31, 2.1, TOP, { w: 1.7, h: 0.42, bg: { mat: 'lacquer', tint: '#7a2118' }, fg: '#e2c49c' }, fine)
  return out
}

/** Rain pipe at No 36: a square hopper, a square pipe down the slot, which bends forward over the first string course, and a round one before the column. */
function spout(out: Part) {
  const m = out.m,
    u = 8.465,
    duct = (w: number, th: number, path: V2[]) => {
      for (let i = 0; i + 1 < path.length; i++) {
        const [[v0, d0], [v1, d1]] = [path[i], path[i + 1]]
        m.face([F.at(u - w, v0, d0), F.at(u + w, v0, d0), F.at(u + w, v1, d1), F.at(u - w, v1, d1)])
        m.face([F.at(u - w, v0, d0 - th), F.at(u - w, v0, d0), F.at(u - w, v1, d1), F.at(u - w, v1, d1 - th)])
        m.face([F.at(u + w, v0, d0), F.at(u + w, v0, d0 - th), F.at(u + w, v1, d1 - th), F.at(u + w, v1, d1)])
      }
    }
  m.paint(PIPE)
  const ring = (w: number, d: number, v: number): [V2[], number] => [[[u - w, -d], [u + w, -d], [u + w, 0.1], [u - w, 0.1]], v]
  stack(m, [ring(0.07, 0, 11.48), ring(0.135, 0.13, 11.7), ring(0.135, 0.13, 11.87), ring(0.15, 0.145, 11.875), ring(0.15, 0.145, 11.9)], PIPE)
  duct(0.066, 0.11, [[4.24, 0.13], [4.42, 0.17], [4.66, 0.27], [5.07, 0.005], [11.5, 0.005]])
  m.face([F.at(u - 0.066, 4.24, 0.02), F.at(u + 0.066, 4.24, 0.02), F.at(u + 0.066, 4.24, 0.13), F.at(u - 0.066, 4.24, 0.13)])
  duct(0.073, 0.125, [[5.03, 0.04], [5.09, 0.013]])
  tube(m, [F.at(u, 4.26, 0.075), F.at(u, -0.1, 0.075)], 0.052, 9)
  for (const v of [4.16, 1.95, 0.35]) lathe(m, F.at(u, v, 0.075), [[0.052, 0], [0.066, 0.006], [0.066, 0.05], [0.052, 0.056]], 9)
}

export default landmark({
  title: 'Prinzipalmarkt 35',
  sources: ['Geobasis NRW: building models and terrain'],
  ...site([235.84, 226.38], [238.85, 234.41], 61.02),
  build: ({ fine }) => build(fine),
})
