// Mensa am Aasee: what lies behind the old hall. The western hall in white corrugated sheet, the stair tower, offices, the kitchen under
// its five glass sheds, the Agora with the glass roof before it, and the flat white house no. 11b.
//
// MEASURED: outlines and heights from the building model and the surface model, roofs (parapets, rooflights, vents, sheds, the unit on the
// roof) from the aerial picture. The hall's side to the lane: one picture, s23b 1, shows its first five metres with the sheet, one glazed
// field and the green door. GUESSED, because no photo shows them: the hall's other two fields (they follow the landings in the aerial
// picture), all walls of the tower, the offices, the kitchen, the Agora and no. 11b.
import type { Part } from '../../../../../kit/landmark.ts'
import { cross, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { Face, lathe, prism, tube } from '../../../../../kit/shapes.ts'
import { bump, type Grid, gridAt, line, rect, skin, type Win, windows } from './fronts.ts'
import {
  ALU,
  BASE,
  BOX,
  BOXTUBES,
  CAP,
  dome,
  dim,
  flat,
  glass,
  landing,
  mirror,
  P,
  PALE,
  POST,
  Q,
  STEEL,
  wall,
  ZERO,
} from './mensa-glas.ts'
import { PLAN } from './plan-mensa.ts'

const WHITE: Paint = { mat: 'plaster', tint: '#d6d5d2' },
  SHEET: Paint = { mat: 'lacquer', tint: '#cfd1ce' },
  GREEN: Paint = { mat: 'paint', tint: '#8fbfa4' },
  GREY: Paint = { mat: 'paint', tint: '#8e9393' },
  MOSS: Paint = { mat: 'roof-flat', tint: '#6f756b' }
const foot = (id: keyof typeof PLAN): V2[] => {
  const r = PLAN[id].foot[0],
    out: V2[] = []
  for (let i = 0; i < r.length; i += 2) out.push([r[i] / 100, r[i + 1] / 100])
  const area = out.reduce((s, p, i) => {
    const n = out[(i + 1) % out.length]
    return s + p[0] * n[1] - n[0] * p[1]
  }, 0)
  return area > 0 ? out : out.reverse()
}

/** Corrugated sheet laid level: a wave every 11 cm. */
function sheet(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, fine: boolean) {
  m.paint(SHEET)
  if (!fine) return f.panel(m, u0, v0, u1, v1, 0.02)
  const n = Math.max(1, Math.round((v1 - v0) / 0.11)),
    h = (v1 - v0) / n,
    row = (a: number, da: number, b: number, db: number) => m.face([f.at(u0, a, da), f.at(u1, a, da), f.at(u1, b, db), f.at(u0, b, db)])
  for (let i = 0; i < n; i++) {
    const v = v0 + i * h
    row(v, 0.005, v + h * 0.3, 0.005)
    row(v + h * 0.3, 0.005, v + h * 0.5, 0.036)
    row(v + h * 0.5, 0.036, v + h * 0.8, 0.036)
    row(v + h * 0.8, 0.036, v + h, 0.005)
  }
}

export function hall(out: Part, fine: boolean) {
  const m = out.m,
    a = BOX.sw,
    b: V2 = [43.72, 26.5],
    c: V2 = [35.9, 26.3],
    d = BOX.se,
    top = 66.95,
    { f, L } = wall(a, b, ZERO),
    V = top - ZERO
  m.solid = false
  flat(
    out,
    [a, b, c, d].map(q => P(q[0], q[1])),
    { z0: 57.3, roof: 66.72, top, w: 0.45, walls: null, felt: { mat: 'roof-flat', tint: '#70746f' } },
  )
  bump(out, f, 0, -1, L, V)
  // three glazed fields in the sheet, each in a white frame, with posts and tubes like the glass front
  const fields = [1.15, 7.6, 14.05].map(u => [u, u + 5.2] as const),
    up = 7.85,
    low = 0.35
  let u = 0.12
  for (const [p, q] of fields) {
    sheet(m, f, u, low, p, V, fine)
    sheet(m, f, p, up, q, V, fine)
    u = q
  }
  sheet(m, f, u, low, L - 0.12, V, fine)
  for (const e of [0, L - 0.14]) f.block(m, e, low, e + 0.14, V, -0.1, 0.06, CAP)
  f.block(m, 0, -0.6, L, low, -0.1, 0.01, BASE)
  f.block(m, 0, V, L, V + 0.03, -0.3, 0.07, CAP)
  fields.forEach(([p, q], k) => {
    const door = k < 2,
      posts = [p + 0.8, p + 2.25, p + 3.4, q - 0.45]
    f.panel(m, p, low, q, up, -0.3, { mat: 'plain', tint: '#1b1d1d' })
    for (const [l, r] of [
      [p - 0.02, p + 0.11],
      [q - 0.11, q + 0.02],
    ])
      f.block(m, l, low, r, up, -0.3, 0.1, CAP)
    f.block(m, p - 0.02, up - 0.02, q + 0.02, up + 0.12, -0.3, 0.1, CAP)
    f.block(m, p + 0.1, low, q - 0.1, low + 0.12, -0.3, 0.06, ALU)
    const cuts = [p + 0.11, ...posts, q - 0.11]
    for (let i = 0; i + 1 < cuts.length; i++) {
      let v = door && !i ? 2.9 : low + 0.12
      for (const w of [2.93, 5.33, up - 0.02]) {
        if (w < v + 0.3) continue
        mirror(m, f, cuts[i], v, cuts[i + 1], w, [], -0.2)
        v = w
      }
    }
    for (const w of posts) f.block(m, w - 0.032, low, w + 0.032, up, -0.2, 0.02, PALE)
    for (const v of BOXTUBES) {
      if (v > up - 0.1) continue
      const l = door && v < 2.9 ? p + 0.83 : p + 0.1
      f.block(m, l, v - 0.032, q - 0.1, v + 0.032, 0.05, 0.11, PALE)
    }
    if (!door) return
    f.block(m, p + 0.1, 0.55, p + 0.79, 2.9, -0.16, -0.1, CAP)
    f.block(m, p + 0.16, 0.6, p + 0.74, 2.82, -0.1, -0.07, GREEN)
    if (fine) tube(m, [f.at(p + 0.66, 1.5, -0.03), f.at(p + 0.66, 1.75, -0.03)], 0.014, 6, STEEL, true)
    landing(out, f, p - 0.35, p + 2.2, 0.58, fine)
  })
  // the side to the yard, and what is seen of the other two above their neighbours
  const back = wall(b, c)
  sheet(m, back.f, 0.12, 57.9, back.L - 0.1, top, fine)
  back.f.panel(m, 0, 57.3, back.L, 57.9, 0.01, BASE)
  bump(out, back.f, 0, 57.3, back.L, top)
  back.f.block(m, 2.4, 57.7, 4.5, 60.5, 0, 0.05, GREY)
  for (const e of [0, back.L - 0.12]) back.f.block(m, e, 57.9, e + 0.12, top, 0, 0.06, CAP)
  const north = wall(d, a)
  north.f.panel(m, 0, 57.3, north.L, 65.7, 0, WHITE)
  sheet(m, north.f, 0, 65.6, north.L, top, fine)
  const east = wall(c, d)
  east.f.panel(m, 0, 57.3, east.L, top, 0, WHITE)
  // three open drums of sheet metal on its corner, one dark and two green
  for (const [s, t, z, p] of [
    [36.15, 9.75, 68.05, '#3f7652'],
    [36.25, 8.95, 68.42, '#3c4a57'],
    [36.15, 8.1, 68.1, '#3a7350'],
  ] as const)
    lathe(
      m,
      Q(s, t, 66.7),
      [
        [0.37, 0],
        [0.37, z - 66.75],
        [0.395, z - 66.75],
        [0.395, z - 66.7],
        [0.35, z - 66.7],
        [0.35, z - 67.3],
        [0, z - 67.3],
      ],
      fine ? 20 : 8,
      { mat: 'paint', tint: p },
    )
  dome(m, Q(36.9, 24.1, 66.72), 0.8)
  dome(m, Q(36.1, 24.6, 66.72), 0.8)
}

const look = (w: number, h: number, n: number, room: Win['room'] = 'office'): Win => ({
  w,
  h,
  sashes: Array.from({ length: n }, () => 1 / n),
  frame: '#c9cbc8',
  e: 0.05,
  deep: 0.16,
  side: WHITE,
  sill: { mat: 'metal', tint: '#a5a9a8' },
  ledge: [0.05, 0.035, 0.02],
  room,
})
/** A plain wall with rows of equal windows, as the sides of the later buildings are drawn here. */
function plain(
  out: Part,
  a: V2,
  b: V2,
  z0: number,
  z1: number,
  rows: readonly number[],
  win: Win,
  pitch: number,
  fine: boolean,
  p: Paint = WHITE,
) {
  const { f, L } = line(a, b, 0),
    n = Math.max(0, Math.floor((L - 0.9) / pitch)),
    hang = windows(win, fine)
  skin(
    out,
    f,
    rect(0, z0, L, z1),
    p,
    rows.flatMap(v => Array.from({ length: n }, (_, i) => hang(L / 2 + (i - (n - 1) / 2) * pitch, v))),
    fine,
  )
  bump(out, f, 0, z0, L, z1)
  return { f, L }
}

export function rear(out: Part, fine: boolean) {
  const m = out.m
  m.solid = false
  m.wear = 0.6
  // ---- the offices behind the foyer
  const nb = foot('b2dbe')
  flat(
    out,
    [
      P(-13.82, 18.5),
      P(0.35, 18.5),
      P(0.66, 28.2),
      P(-1.2, 28.25),
      P(-1.13, 32.66),
      P(-3.72, 32.69),
      P(-3.33, 48.7),
      P(-12.67, 48.8),
      P(-12.74, 45.22),
      P(-13.11, 26.39),
      P(-13.82, 26.3),
    ],
    {
      z0: 57.3,
      roof: 65.98,
      top: 66.16,
      w: 0.28,
      walls: null,
      cap: { mat: 'metal', tint: '#a2a6a4' },
      felt: MOSS,
    },
  )
  nb.forEach((a, i) => {
    const b = nb[(i + 1) % nb.length],
      mid: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      [dx, dy] = [mid[0] - 216.41, mid[1] - 253.15],
      s = -0.75166 * dx - 0.65955 * dy,
      t = 0.65955 * dx - 0.75166 * dy
    // the glass front and the old hall have their own walls
    if (t < 12 || (s > -0.2 && t < 27)) return
    const { f, L } = line(a, b, 0)
    f.panel(m, 0, 57.3, L, 66.1, 0, WHITE)
    f.panel(m, 0, 65.9, L, 66.16, 0.02, { mat: 'metal', tint: '#a2a6a4' })
    bump(out, f, 0, 57.3, L, 66.1)
  })
  // the same wall above the lower wing next door, up to the foyer's roof
  const east = wall([-13.82, 18.6], [-13.82, 12.2])
  east.f.panel(m, 0, 57.3, east.L, 66.66, 0, WHITE)
  const lip = wall([0.4, 18.5], [-13.82, 18.5])
  lip.f.panel(m, 0, 65.6, lip.L, 66.16, 0, { mat: 'metal', tint: '#a2a6a4' })
  for (const [s, t] of [
    [-6.1, 22.8],
    [-5.95, 26.0],
  ]) {
    // two long rooflights with a white kerb
    const g = [P(s - 1.5, t - 0.7), P(s + 1.5, t - 0.7), P(s + 1.5, t + 0.7), P(s - 1.5, t + 0.7)]
    flat(out, g, { z0: 65.9, roof: 66.3, top: 66.42, w: 0.28, walls: CAP, felt: { mat: 'lacquer', tint: '#31393b' } })
  }
  if (fine)
    for (const [s, t] of [
      [-10.5, 28.8],
      [-10.6, 30.2],
    ])
      lathe(
        m,
        Q(s, t, 65.98),
        [
          [0.5, 0],
          [0.5, 0.55],
          [0.62, 0.6],
          [0.62, 0.75],
          [0.3, 0.75],
          [0.3, 0.6],
          [0, 0.6],
        ],
        16,
        GREY,
      )

  // ---- stair tower and the lower head beside it
  const t1 = [P(24, 26.1), P(31.1, 26.1), P(31.1, 32.9), P(24, 32.9)],
    t2 = [P(23.2, 20.3), P(27, 20.3), P(27, 26.1), P(23.2, 26.1)]
  flat(out, t1, { z0: 57.3, roof: 72.12, top: 72.7, w: 0.45, walls: null, skip: [] })
  flat(out, t2, { z0: 66, roof: 72.05, top: 72.5, w: 0.42, walls: SHEET })
  sides4(t1).forEach(([a, b], i) => {
    if (i === 1) plain(out, a, b, 57.3, 72.7, [59.2, 62.8, 66.4, 69.6], look(1.3, 1.9, 1), 3.2, fine)
    else {
      const { f, L } = line(a, b, 0)
      f.panel(m, 0, 57.3, L, 72.7, 0, WHITE)
      bump(out, f, 0, 57.3, L, 72.7)
    }
  })
  dome(m, Q(29.3, 28.1, 72.12), 1.1)
  dome(m, Q(25.9, 30.9, 72.12), 1.1)
  dome(m, Q(25.1, 24.2, 72.05), 1.1)

  // ---- the long flat building behind it
  const five = foot('b5ce4'),
    grey: Paint = { mat: 'plaster', tint: '#c2c2bc' }
  flat(out, five, { z0: 57.3, roof: 69.5, top: 69.62, w: 0.2, walls: null, cap: { mat: 'metal', tint: '#8f948f' }, felt: MOSS })
  five.forEach((a, i) => {
    const b = five[(i + 1) % five.length],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n: V2 = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L],
      lake = n[0] * 0.66 - n[1] * 0.75 < -0.5, // turned to the old hall
      yard = n[0] * 0.66 - n[1] * 0.75 > 0.5,
      lane = n[0] * -0.75 - n[1] * 0.66 > 0.5,
      low = lane && L > 10 ? 63 : 57.3
    if (lake || L < 2.5) {
      const { f } = line(a, b, 0)
      f.panel(m, 0, 57.3, L, 69.62, 0, grey)
      bump(out, f, 0, 57.3, L, 69.62)
    } else plain(out, a, b, low, 69.62, yard ? [58.5, 62.2, 65.8] : lane ? [64.4, 67] : [66.6], look(1.9, 1.5, 2), 2.6, fine, grey)
  })
  if (fine) {
    for (let i = 0; i < 24; i++)
      lathe(
        m,
        Q(24.4, 33.9 + i * 0.64, 69.5),
        [
          [0.15, 0],
          [0.15, 0.22],
          [0.2, 0.24],
          [0.2, 0.34],
          [0, 0.4],
        ],
        10,
        GREY,
      )
    for (let i = 0; i < 12; i++) tube(m, [Q(23, 34.2 + i * 1.3, 69.5), Q(23, 34.2 + i * 1.3, 69.95)], 0.05, 6, GREY, true)
  }
  // the unit on its roof, open at the top behind white walls
  const unit = [P(20.75, 49.6), P(25.05, 49.6), P(25.05, 58.35), P(20.75, 58.35)]
  flat(out, unit, { z0: 69.4, roof: 72.95, top: 73.9, w: 0.4, walls: SHEET, felt: { mat: 'metal', tint: '#6f7675' } })
  if (fine)
    for (const t of [51.2, 53.4, 55.6])
      lathe(
        m,
        Q(22.9, t, 72.95),
        [
          [0.62, 0],
          [0.62, 0.5],
          [0.5, 0.5],
          [0.5, 0.3],
          [0, 0.3],
        ],
        16,
        GREY,
      )

  // ---- the low piece in front of it, with a white box on its roof
  const low = foot('b379d')
  flat(out, low, { z0: 57.3, roof: 63, top: 63.22, w: 0.42, walls: null, felt: MOSS })
  low.forEach((a, i) => {
    const b = low[(i + 1) % low.length],
      L = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (L > 12) plain(out, a, b, 57.3, 63.22, [58.7], look(2, 2.3, 2, 'hall'), 2.9, fine)
    else {
      const { f } = line(a, b, 0)
      f.panel(m, 0, 57.3, L, 63.22, 0, WHITE)
      bump(out, f, 0, 57.3, L, 63.22)
    }
  })
  prism(m, [P(33.1, 35.2), P(38.1, 35.2), P(38.1, 37.4), P(33.1, 37.4)], 62.9, 66.6, SHEET, { mat: 'paint', tint: '#cfd0cb' })

  kitchen(out, fine)
  agora(out, fine)
  eleven(out, fine)
}
const sides4 = (r: readonly V2[]) => r.map((a, i): [V2, V2] => [a, r[(i + 1) % r.length]])

/** Flat roofs round a field of five sheds: glass leans back towards the lake, steep white backs catch the sun. */
function kitchen(out: Part, fine: boolean) {
  const m = out.m,
    ring = foot('b0201'),
    FRAME: Paint = { mat: 'paint', tint: '#a9adaa' }
  m.face(
    ring.map((q): V3 => [q[0], q[1], 62.95]),
    MOSS,
  )
  ring.forEach((a, i) => {
    const { f, L } = line(a, ring[(i + 1) % ring.length], 0)
    f.panel(m, 0, 57.3, L, 63.05, 0, WHITE)
    bump(out, f, 0, 57.3, L, 63.05)
  })
  const [s0, s1] = [-1, 18.1]
  for (let k = 0; k < 5; k++) {
    const t = 27.75 + k * 3.95,
      peak = t + 2.95,
      foot = t + 3.75,
      { f, L } = wall([s0, t], [s1, t])
    if (peak > 47.6) break
    m.face([Q(s0, t, 63.6), Q(s1, t, 63.6), Q(s1, peak, 65.4), Q(s0, peak, 65.4)], { mat: 'plain', tint: '#1b1d1d' })
    // the glass in fields of 1.2 m between thin bars
    const g = f,
      n = fine ? 16 : 4,
      w = L / n,
      slope = Math.hypot(2.95, 1.8),
      up: V3 = [(Q(s0, peak, 0)[0] - Q(s0, t, 0)[0]) / slope, (Q(s0, peak, 0)[1] - Q(s0, t, 0)[1]) / slope, 1.8 / slope],
      tilt = lean(g, up, Q(s0, t, 63.6))
    for (let i = 0; i < n; i++) {
      glass(out, tilt, i * w + 0.03, 0.1, (i + 1) * w - 0.03, slope - 0.1, 0.05, 'dark', '#a9adaa', 0.02)
      if (fine) tilt.block(m, i * w - 0.03, 0, i * w + 0.03, slope, 0.02, 0.1, FRAME)
    }
    m.face([Q(s1, foot, 63.5), Q(s0, foot, 63.5), Q(s0, peak, 65.4), Q(s1, peak, 65.4)], CAP)
    for (const [a, b, c] of [
      [Q(s0, foot, 63), Q(s0, t, 63), Q(s0, peak, 65.42)],
      [Q(s1, t, 63), Q(s1, foot, 63), Q(s1, peak, 65.42)],
    ])
      m.face([a, b, c], FRAME)
    m.face([Q(s0, t, 62.95), Q(s1, t, 62.95), Q(s1, t, 63.62), Q(s0, t, 63.62)], FRAME)
    if (fine) tube(m, [Q(s0, peak, 65.42), Q(s1, peak, 65.42)], 0.09, 6, CAP, true)
  }
}
/** The sheet of a slope: u level to the right, v up the slope. */
const lean = (f: Face, up: V3, o: V3) => new Face(o, cross(f.t, up), f.t)

/** The Agora: one glazed storey under a pale ribbed roof, and the passage before it under glass. */
function agora(out: Part, fine: boolean) {
  const m = out.m,
    z = 57.6,
    RIB: Paint = { mat: 'copper', tint: '#bfc0b6' },
    hi = 62.86,
    lo = 62.3,
    ring: V2[] = [P(43.3, 33), P(51.2, 32.8), P(51.5, 46.85), P(43.5, 47)]
  // the roof falls gently away from the passage and stands out a metre towards the garden
  const [a, b, c, d] = [Q(42.95, 32.35, hi), Q(52.25, 32.2, lo), Q(52.4, 47.3, lo), Q(42.95, 47.45, hi)],
    down = (q: V3, k: number): V3 => [q[0], q[1], q[2] - k]
  m.face([a, b, c, d], RIB)
  m.face([down(d, 0.3), down(c, 0.3), down(b, 0.3), down(a, 0.3)], { mat: 'paint', tint: '#b9b8b0' })
  for (const [p, q] of [
    [a, b],
    [b, c],
    [c, d],
    [d, a],
  ])
    m.face([down(p, 0.3), down(q, 0.3), q, p], PALE)
  if (fine) tube(m, [down(b, 0.05), down(c, 0.05)], 0.07, 8, STEEL, true)
  ring.forEach((p, i) => {
    const { f, L } = line(p, ring[(i + 1) % 4], 0),
      n = Math.round(L / 1.97),
      w = L / n,
      door = i === 0 ? 1 : i === 2 ? n - 2 : -1
    bump(out, f, 0, z - 0.5, L, 62.3)
    f.block(m, 0, z - 0.6, L, z + 0.14, -0.14, 0, BASE)
    f.panel(m, 0, 61.6, L, 62.7, -0.02, { mat: 'paint', tint: '#a9adab' })
    for (let k = 0; k < n; k++) {
      const o: Grid = {
          w: w - 0.14,
          h: 3.86,
          cols:
            k === door
              ? [
                  [
                    0,
                    [
                      [2.25, 'leaf'],
                      [0, 'glass'],
                    ],
                  ],
                  [
                    0,
                    [
                      [2.25, 'leaf'],
                      [0, 'glass'],
                    ],
                  ],
                ]
              : [
                  [
                    0,
                    [
                      [0, 'glass'],
                      [0.95, 'glass'],
                    ],
                  ],
                ],
          frame: POST,
          e: 0.06,
          deep: 0.06,
          side: POST,
          room: 'hall',
          seed: k + i * 9,
        },
        h = gridAt(o, fine)(k * w + 0.07, z + 0.14)
      out.on(f, h.part, h.u, h.v)
      f.block(m, k * w - 0.07, z, k * w + 0.07, 61.7, -0.14, 0.05, PALE)
    }
    f.block(m, L - 0.07, z, L + 0.07, 61.7, -0.14, 0.05, PALE)
  })
  // two sheets of glass that fall towards a gutter in the middle
  const [u0, u1] = [32.45, 47.55],
    n = fine ? 14 : 1
  for (const [p, zp, q, zq] of [
    [38.15, 63.1, 41.1, 62.15],
    [41.1, 62.15, 42.95, 62.78],
  ] as const) {
    const at = (k: number, t: number, up = 0): V3 => Q(k ? q : p, t, (k ? zq : zp) + up)
    for (let i = 0; i < n; i++) {
      const [t, r] = [u0 + ((u1 - u0) * i) / n, u0 + ((u1 - u0) * (i + 1)) / n]
      if (fine) out.clear.face([at(0, t, 0.05), at(1, t, 0.05), at(1, r, 0.05), at(0, r, 0.05)], { mat: 'lacquer', tint: '#a9c4bc' })
      else m.face([at(0, t), at(1, t), at(1, r), at(0, r)], { mat: 'lacquer', tint: '#6f8a86' })
      if (fine) tube(m, [at(0, t), at(1, t)], 0.045, 4, CAP)
    }
    if (fine) tube(m, [at(0, u1), at(1, u1)], 0.045, 4, CAP)
  }
  const mid = wall([41.1, u0], [41.1, u1])
  mid.f.block(m, 0, 61.95, mid.L, 62.15, -0.12, 0.12, ALU)
  for (let i = 0; i <= 5; i++) tube(m, [Q(41.1, u0 + 0.4 + i * 2.86, 57.4), Q(41.1, u0 + 0.4 + i * 2.86, 62)], 0.06, fine ? 10 : 4, PALE)
  for (const [x, y] of [
    [
      [38.05, 32.6],
      [43.3, 32.6],
    ],
    [
      [43.5, 47.4],
      [38.15, 47.4],
    ],
  ] as [V2, V2][]) {
    const { f, L } = wall(x, y),
      w = L / 4,
      // where its glass roof passes over this wall: high at both sides, low over the gutter
      over = (u: number) => {
        const r = x[0] + ((y[0] - x[0]) * u) / L
        return r < 41.1 ? 62.15 + (0.95 * (41.1 - r)) / 2.95 : 62.15 + (0.63 * (r - 41.1)) / 1.85
      },
      low = (41.1 - x[0]) / (y[0] - x[0])
    for (let k = 0; k < 4; k++) {
      const g = gridAt(
        {
          w: w - 0.08,
          h: 4.3,
          cols: [
            [
              0,
              k === 1 || k === 2
                ? [
                    [2.25, 'leaf'],
                    [0, 'glass'],
                  ]
                : [
                    [0, 'glass'],
                    [1, 'glass'],
                  ],
            ],
          ],
          frame: POST,
          e: 0.06,
          deep: 0.05,
          side: POST,
          room: 'hall',
          hand: k === 1 ? 1 : -1,
          seed: k,
        },
        fine,
      )(k * w + 0.04, z + 0.06)
      out.on(f, g.part, g.u, g.v)
    }
    for (let k = 0; k <= 4; k++) f.block(m, k * w - 0.045, z, k * w + 0.045, z + 4.4, -0.12, 0.03, PALE)
    f.block(m, 0, z - 0.5, L, z + 0.06, -0.1, 0, BASE)
    for (const d of [0.01, -0.06]) {
      const q = [f.at(0, z + 4.34, d), f.at(L, z + 4.34, d), f.at(L, over(L) + 0.05, d), f.at(L * low, 62.2, d), f.at(0, over(0) + 0.05, d)]
      m.face(d > 0 ? q : q.reverse(), ALU)
    }
    bump(out, f, 0, z - 0.5, L, 62)
  }
}

/** No. 11b: two flat storeys, white, with a broad pale parapet. */
function eleven(out: Part, fine: boolean) {
  const m = out.m,
    // one outline round the four pieces of the survey
    body: V2[] = [
      [207.78, 166.56],
      [213.16, 157.1],
      [234.08, 169],
      [237.16, 170.76],
      [243.26, 174.22],
      [239.21, 181.26],
      [228.87, 175.31],
      [224.61, 180.48],
      [212.77, 170.69],
    ]
  const ccw =
    body.reduce((s, p, i) => s + p[0] * body[(i + 1) % body.length][1] - body[(i + 1) % body.length][0] * p[1], 0) > 0
      ? body
      : [...body].reverse()
  flat(out, ccw, { z0: 57, roof: 64.35, top: 64.9, w: 0.45, walls: null, felt: { mat: 'roof-flat', tint: '#63655f' } })
  ccw.forEach((a, i) => {
    const b = ccw[(i + 1) % ccw.length],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      { f } = plain(out, a, b, 57, 64.9, L > 5 ? [58.5, 61.6] : [], look(1.5, 1.45, 2, 'home'), 2.55, fine)
    f.block(m, 0, 56.8, L, 57.75, 0, 0.03, BASE)
  })
  for (const [x, y] of [
    [211.6, 166],
    [213.5, 166.9],
    [225.2, 169.8],
  ] as V2[])
    dome(m, [x, y, 64.35], 0.9, [0.87, 0.5])
  for (const [x, y] of [
    [223, 169],
    [227.6, 167.6],
  ] as V2[])
    prism(
      m,
      [
        [x - 0.5, y - 0.4],
        [x + 0.5, y - 0.4],
        [x + 0.5, y + 0.4],
        [x - 0.5, y + 0.4],
      ],
      64.3,
      65,
      { mat: 'paint', tint: '#a3553f' },
    )
}
