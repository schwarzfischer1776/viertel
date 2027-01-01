// Hotel at the corner of Aegidiistraße and Grüne Gasse. The survey knows only a slab of 4 m on its footprint.
//
// Footprint: survey. Heights: official surface model, read every metre (main wing 15.3 m with a tiled roof up to 20.4 m on
// it, wing at the back 6.9 m, vaulted hall 8.8 m, dark house in the east 9.6 rising to 13.9 m). Roofs: aerial picture 2026.
// Fronts: street pictures of 5 August 2016 (Mapillary, mpw) from Grüne Gasse, of 10 August and 19 September 2025 (Mapillary, Morina) from
// Aegidiistraße; that front was straightened onto a metre grid, good to about 0.3 m. ASSUMED: everything in the courtyard, the attic windows.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism } from '../../../../../kit/shapes.ts'
import { fenster } from './fassade.ts'
import { ccw, evenly, letter, local, pane, rail, rim, saddle, volume } from './teile.ts'

const WHITE: Paint = { mat: 'plaster', tint: '#dcdbd6' },
  /** Blocks of pale, sandy concrete stone. */
  CLAD: Paint = { mat: 'dressed', tint: '#958b78' },
  BAND: Paint = { mat: 'concrete', tint: '#b5ae9f' },
  TAUPE: Paint = { mat: 'plaster', tint: '#8d857c' },
  BOX: Paint = { mat: 'plaster', tint: '#cfd0cf' },
  BLACK: Paint = { mat: 'metal', tint: '#26282b' },
  GREY: Paint = { mat: 'metal', tint: '#7b8186' },
  RED: Paint = { mat: 'paint', tint: '#8e2a22' },
  DARK: Paint = { mat: 'concrete', tint: '#4a4b50' },
  GLASS: Paint = { mat: 'metal', tint: '#2b3034' },
  GRAVEL: Paint = { mat: 'gravel', tint: '#938c80' },
  TILE: Paint = { mat: 'roof-tile', tint: '#94492d' },
  SILVER: Paint = { mat: 'metal', tint: '#aeb4b6' },
  PALE: Paint = { mat: 'metal', tint: '#d3d6d6' }

/** Axes of the corner's front to Grüne Gasse; the first four metres stay closed. */
const CORNER_AXES = [5.6, 8.5, 11.4, 14.4]
const PILLAR: Paint = { mat: 'concrete', tint: '#c9c8c3' }
const AT = [120, 100] as const,
  A: V2 = [82.7 - AT[0], 123.1 - AT[1]],
  T: V2 = [0.815, -0.579],
  N: V2 = [0.579, 0.815],
  LOW = -0.8
/** s metres along Grüne Gasse from the corner, o metres into the plot. */
const P = (s: number, o: number): V2 => [A[0] + T[0] * s + N[0] * o, A[1] + T[1] * s + N[1] * o]
const quad = (s0: number, s1: number, o0: number, o1: number): V2[] => [P(s0, o0), P(s1, o0), P(s1, o1), P(s0, o1)]

/** Ground floor behind round columns: dark glass between posts, set back under the floor above. */
function open(out: Part, s0: number, s1: number, back: number, h: number, step: number, fine: boolean, post: Paint, from = 0) {
  const m = out.m,
    L = s1 - s0,
    a = P(s0, back),
    f = new Face([a[0], a[1], 0], [-N[0], -N[1], 0])
  m.face([f.at(from, LOW), f.at(L, LOW), f.at(L, h), f.at(from, h)], GLASS)
  m.face(
    [P(s0, back), P(s1, back), P(s1, 0), P(s0, 0)].map(q => [q[0], q[1], h] as V3),
    WHITE,
  )
  if (!fine) return
  out.panes.add(
    f,
    from + 0.05,
    0.75,
    L - 0.05,
    h - 0.1,
    0.02,
    {
      w: 3,
      h: 2.6,
      sill: 0,
      sashes: Math.max(1, Math.round(L / 2.2)),
      transom: 0.78,
      bars: [1, 1],
      frame: '#3c4145',
      fw: 0.07,
      deep: 0,
      arch: 0,
      room: 'shop',
    },
    0.3,
  )
  const n = Math.max(1, Math.round(L / step))
  for (let i = 0; i <= n; i++) {
    const q = P(s0 + 0.35 + ((L - 0.7) * i) / n, 0.42)
    lathe(
      m,
      [q[0], q[1], LOW],
      [
        [0.24, 0],
        [0.24, h - LOW],
      ],
      12,
      post,
    )
    box(out.hit, [q[0], q[1], LOW], 0.45, 0.45, h - LOW)
  }
}

export default landmark({
  title: 'Corner hotel, Aegidiistraße 21',
  sources: [
    'Geobasis NRW: LoD2 (footprint), DOM/DGM (heights), DOP of 27 February 2026 (roofs), dl-de/zero-2-0',
    'https://www.mapillary.com/app/?pKey=3940701522691354 and the pictures after it, mpw, 5 August 2016, CC BY-SA 4.0',
  ],
  at: [AT[0], AT[1]],
  bearing: 180,
  z: 57.8,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    const TOP = 15.3,
      DEEP = 14.2,
      END = 65,
      tallWin = pane(fine, 1.05, 1.85, { sashes: 1, frame: '#8a8d8f' }),
      pair = pane(fine, 1.9, 1.65, { sashes: 2, frame: '#6f7375' })

    // ---- corner, clad in pale brick, with two white storeys let into it
    const corner = (L: number, inner = 0) =>
      CORNER_AXES.filter(u => u < L - inner).flatMap(u =>
        [4.75, 7.65, 10.4, 13.05].map(v => (v > 7 && v < 11 ? pair(u, v) : tallWin(u, v - 0.1))),
      )
    const c = volume(out, quad(0, 16.7, 0, DEEP), 3.7, TOP, CLAD, null, fine, (i, L) => (i === 0 ? corner(L) : []), [1, 2, 3])
    if (fine) {
      // white field: a thin sheet round the openings of the two storeys
      for (const [z0, z1] of [
        [7.05, 7.62],
        [9.33, 10.37],
        [12.08, 12.5],
      ])
        c[0].block(m, 4, z0, 16.4, z1, 0, 0.05, WHITE)
      for (const z of [6.72, 9.75]) c[0].block(m, 0, z, 4, z + 0.32, 0, 0.03, BAND)
      for (const z of [3.7, 12.5]) c[0].block(m, 0, z, 16.7, z + 0.3, 0, 0.03, BAND)
      const us = CORNER_AXES
      ;[4, ...us.map(u => u + 0.97)].forEach((u, i) => {
        const e = i < us.length ? us[i] - 0.97 : 16.4
        for (const [z0, z1] of [
          [7.62, 9.33],
          [10.37, 12.08],
        ])
          c[0].block(m, u, z0, e, z1, 0, 0.05, WHITE)
      })
    }
    open(out, 0, 16.7, 1.5, 3.7, 4, fine, PILLAR, 0.84)
    box(out.hit, mid(quad(0, 16.7, 1.5, DEEP), LOW), 16.7, DEEP - 1.5, 16, turn)

    // ---- front to Aegidiistraße. u runs from the neighbour to the corner, d out of the wall
    const loc = (x: number, y: number): V2 => [x - AT[0], y - AT[1]],
      g0 = loc(95.5, 139.9),
      g1 = loc(84.5, 126.5),
      LS = Math.hypot(g1[0] - g0[0], g1[1] - g0[1]),
      nS: V3 = [(g1[1] - g0[1]) / LS, (g0[0] - g1[0]) / LS, 0],
      fS = new Face([g0[0], g0[1], 0], nS),
      U = (u: number, d: number): V2 => {
        const q = fS.at(u, 0, d)
        return [q[0], q[1]]
      },
      k0 = loc(82.7, 123.1),
      yardRing = [loc(101.16, 135.29), loc(97.52, 130.9), loc(101.5, 127.3)],
      /** Inner corner of the glass behind the columns. */ G = loc(84.25, 123.83),
      BU = 14.9,
      BZ0 = 7,
      BZ1 = 13.5,
      SET = -0.9,
      tower = fenster(fine, { w: 0.9, h: 1.6, deep: 0.25, reveal: CLAD, frame: '#6a6d6f' })
    // ground floor, closed up to the columns; the storeys of pale stone stand on them
    const lower = [U(0, 0), U(8.6, 0), U(15.4, 0), U(15.4, -1.5), G, P(9.6, 1.5), loc(93, 121), yardRing[2], yardRing[1], yardRing[0]],
      upper = [U(0, SET), U(BU, SET), U(BU, 0), g1, k0, P(9.6, 0.4), loc(93, 121), yardRing[2], yardRing[1], yardRing[0]]
    volume(out, lower, LOW, 3.7, TAUPE, null, fine, () => [], [0, 1, 3, 4, 5])
    const stone = volume(
      out,
      upper,
      3.7,
      TOP,
      CLAD,
      GRAVEL,
      fine,
      (i, L) =>
        i === 8
          ? evenly(L, 3, 1.7).flatMap(u => [7.5, 10.3, 12.95].map(v => tallWin(u, v)))
          : i === 2
            ? [7.6, 10.35, 12.9].map(v => tower(L / 2, v))
            : [],
      [0, 1, 4, 5],
    )
    prism(out.hit, ccw(lower), LOW, TOP)
    m.face(
      [k0, P(0.84, 0.2), G, U(15.4, -1.5), U(15.4, 0), g1].reverse().map(q => [q[0], q[1], 3.7] as V3),
      WHITE,
    )
    // glass behind the columns
    const gl = U(15.4, -1.5),
      lG = Math.hypot(G[0] - gl[0], G[1] - gl[1]),
      fG = new Face([gl[0], gl[1], 0], nS)
    fG.panel(m, 0, LOW, lG, 3.7, 0, GLASS)
    if (fine)
      out.panes.add(
        fG,
        0.05,
        0.75,
        lG - 0.02,
        3.6,
        0.02,
        { w: 2, h: 2.6, sill: 0, sashes: 2, transom: 0.78, bars: [1, 1], frame: '#3c4145', fw: 0.07, deep: 0, arch: 0, room: 'shop' },
        0.3,
      )
    for (const q of [P(0.35, 0.42), U(LS - 0.1, -0.38), U(15.75, -0.35)]) {
      lathe(
        m,
        [q[0], q[1], LOW],
        [
          [0.24, 0],
          [0.24, 3.7 - LOW],
        ],
        fine ? 14 : 6,
        PILLAR,
      )
      box(out.hit, [q[0], q[1], LOW], 0.45, 0.45, 3.7 - LOW)
    }
    // plaster base: glass over two storeys beside the neighbour, then two axes of tall windows
    const tall = fenster(fine, { w: 1.1, h: 2.55, deep: 0.3, reveal: TAUPE, frame: '#55595c' }),
      high = fenster(fine, { w: 1.1, h: 1.9, deep: 0.3, reveal: TAUPE, frame: '#55595c' }),
      baseWin = [tall(11, 0.95), tall(14, 0.95), high(11, 5), high(14, 5)]
    m.face(
      [fS.at(8.6, LOW), fS.at(15.4, LOW), fS.at(15.4, BZ0), fS.at(8.6, BZ0)],
      TAUPE,
      fine ? baseWin.map(o => o.ring(fS, o.u, o.v)) : [],
    )
    for (const o of baseWin) out.on(fS, o.part, o.u, o.v)
    m.face([fS.at(15.4, 3.7), fS.at(LS, 3.7), fS.at(LS, BZ0), fS.at(15.4, BZ0)], CLAD)
    fS.panel(m, 0, LOW, 0.35, BZ0, 0, TAUPE)
    m.face([fS.at(8.6, LOW, 0), fS.at(8.6, BZ0, 0), fS.at(8.6, BZ0, -0.35), fS.at(8.6, LOW, -0.35)], TAUPE)
    const fI = new Face(fS.at(0, 0, -0.35), nS)
    fI.panel(m, 0.35, LOW, 8.6, BZ0, 0, GLASS)
    for (const [v0, v1, room] of [
      [0.15, 4.15, 'shop'],
      [5.05, 6.9, 'office'],
    ] as const)
      out.panes.add(
        fI,
        0.4,
        v0,
        8.55,
        v1,
        0.03,
        {
          w: 1.35,
          h: v1 - v0,
          sill: 0,
          sashes: 6,
          transom: v1 > 5 ? 0 : 0.68,
          bars: [1, 1],
          frame: '#33373a',
          fw: 0.06,
          deep: 0,
          arch: 0,
          room,
        },
        0.4,
      )
    fI.block(m, 0.35, 4.2, 8.6, 5, 0, 0.1, { mat: 'metal', tint: '#3a3d40' })
    // the white box that hangs over the pavement
    const fB = new Face(fS.at(0, 0, 0.7), nS),
      small = fenster(fine, { w: 0.85, h: 1.65, deep: 0.25, reveal: BOX, frame: '#6a6d6f', sill: GREY }),
      tiny = fenster(fine, { w: 0.55, h: 0.75, deep: 0.25, reveal: BOX, frame: '#6a6d6f' }),
      door = fenster(fine, { w: 0.95, h: 2.35, deep: 0.25, reveal: BOX, frame: '#6a6d6f' }),
      boxWin = [8.35, 11.2].flatMap((z, i) => [
        ...[2.55, 4.65, 8.55, 10.65].map(u => small(u, z)),
        door(12.95, z - 0.3),
        ...(i ? [tiny(14.3, z + 0.8)] : [tiny(14.3, z + 0.8)]),
      ])
    m.face([fB.at(0, BZ0), fB.at(BU, BZ0), fB.at(BU, BZ1), fB.at(0, BZ1)], BOX, fine ? boxWin.map(o => o.ring(fB, o.u, o.v)) : [])
    for (const o of boxWin) out.on(fB, o.part, o.u, o.v)
    m.face([fS.at(BU, BZ0, 0.7), fS.at(BU, BZ0, 0), fS.at(BU, BZ1, 0), fS.at(BU, BZ1, 0.7)], BOX)
    m.face([fS.at(0, BZ0, SET), fS.at(0, BZ0, 0.7), fS.at(0, BZ1, 0.7), fS.at(0, BZ1, SET)], BOX)
    m.face([fS.at(0, BZ0, -0.35), fS.at(BU, BZ0, -0.35), fS.at(BU, BZ0, 0.7), fS.at(0, BZ0, 0.7)], WHITE)
    m.face([fS.at(0, BZ1, 0.7), fS.at(BU, BZ1, 0.7), fS.at(BU, BZ1, SET), fS.at(0, BZ1, SET)], GRAVEL)
    fB.block(m, 0, BZ1, BU, BZ1 + 0.09, -0.25, 0.05, GREY)
    // attic behind it
    const fA = new Face(fS.at(0, 0, SET), nS)
    fA.panel(m, 0, BZ1, BU, TOP, 0, { mat: 'metal', tint: '#b9bbba' })
    for (const [u0, u1] of [
      [1, 4.3],
      [6.2, 9.5],
      [11.4, 14],
    ]) {
      fA.block(m, u0, BZ1, u1, TOP + 0.35, 0, 0.35, { mat: 'metal', tint: '#5b5f63' })
      out.panes.add(
        fA,
        u0 + 0.1,
        BZ1 + 0.2,
        u1 - 0.1,
        TOP + 0.1,
        0.37,
        { w: 1.5, h: 1.8, sill: 0, sashes: 3, transom: 0, bars: [1, 1], frame: '#3c4043', fw: 0.06, deep: 0, arch: 0, room: 'home' },
        (u0 * 0.37) % 1,
      )
    }
    // glass roof on steel arms, all along the front
    const CAN: Paint = { mat: 'metal', tint: '#7e878a' }
    m.face([fS.at(0.2, 4.72, 0), fS.at(15.9, 4.72, 0), fS.at(15.9, 4.5, 1.35), fS.at(0.2, 4.5, 1.35)].reverse(), CAN)
    m.face([fS.at(0.2, 4.7, 0), fS.at(15.9, 4.7, 0), fS.at(15.9, 4.48, 1.35), fS.at(0.2, 4.48, 1.35)], CAN)
    fS.block(m, 0.2, 4.42, 15.9, 4.52, 1.3, 1.36, BLACK)
    if (fine) {
      for (let u = 0.5; u < 16; u += 1.9) {
        m.face([fS.at(u, 4.42, 0), fS.at(u, 4.38, 1.3), fS.at(u, 4.47, 1.3), fS.at(u, 4.68, 0)], BLACK)
        m.face([fS.at(u + 0.05, 4.42, 0), fS.at(u + 0.05, 4.68, 0), fS.at(u + 0.05, 4.47, 1.3), fS.at(u + 0.05, 4.38, 1.3)], BLACK)
        fS.block(m, u, 4.36, u + 0.05, 4.42, 0, 1.3, BLACK)
      }
      // small steel balconies
      for (const z of [8.05, 10.9]) {
        fB.block(m, 12.3, z - 0.08, 13.6, z, 0, 0.42, BLACK)
        rail(out, fB, 12.3, 13.6, z + 0.05, z + 1, 0.42, BLACK, 0.1)
      }
      // pale bands on the stone of the corner
      for (const f of [stone[2], stone[3]])
        for (const z of [3.7, 6.72, 9.75, 12.5]) f.block(m, 0, z, f === stone[2] ? LS - BU : 3.72, z + 0.3, 0, 0.03, BAND)
      // a case for the menu, the house's name
      fS.block(m, 14.75, 1.9, 15.25, 2.4, 0, 0.06, BLACK)
      letter(out, fS, 'Hotel am Kirchplatz', 16.9, 4.05, 2.9, 0.34, '#7d2530', 0.06)
    }
    const yard = ccw(
      local(
        [
          [101.16, 135.29],
          [97.52, 130.9],
          [101.5, 127.3],
          [104.2, 131.2],
        ],
        AT,
      ),
    )
    // low roof in the corner of the yard, 4 m above the street
    volume(out, yard, LOW, 4, WHITE, GRAVEL, fine)
    prism(out.hit, yard, LOW, 4)
    const w = (x: number, y: number): V2 => [x - AT[0], y - AT[1]]
    saddle(out, w(90.4, 129.8), w(97.3, 138.1), w(100, 135.9), w(93.1, 127.6), w(91.8, 128.7), w(98.7, 137), TOP, 16.8, TILE, WHITE)
    // the open ground floor of the corner ends at a wall towards the yard, and a solid part joins the two wings
    const yardWall = new Face([...P(16.7, DEEP), 0], [N[0], N[1], 0])
    yardWall.panel(m, 0, LOW, 16.7, 3.72, 0, WHITE)
    // above it the corner shows a strip of wall between that part and the pale stone
    yardWall.panel(m, 0, 3.72, 3.9, TOP, 0, WHITE)
    volume(out, quad(16.6, 20.1, 4, DEEP), LOW, TOP, WHITE, GRAVEL, fine, (i, L) =>
      i === 2 ? [4.6, 7.5, 10.25].map(v => tallWin(L / 2, v)) : [],
    )

    // ---- lift and stairs between corner and main wing
    volume(out, quad(16.7, 20, -0.12, 4), LOW, 17.3, GREY, GREY, fine)
    prism(m, quad(16.2, 20.5, -0.7, 4.4), 17.3, 17.6, GREY)
    if (fine) {
      const f = new Face([...P(16.7, -0.12), 0], [-N[0], -N[1], 0])
      for (let z = 4; z < 17; z += 0.42) f.block(m, 0.3, z, 3, z + 0.1, 0, 0.07, PALE)
      f.block(m, 0.9, 0, 2.4, 2.6, 0, 0.05, GLASS)
    }

    // ---- main wing: columns, a red storey with a ribbon of windows, two white storeys, a metal attic
    const S0 = 20,
      len = END - S0,
      RIB0 = 9.5,
      RIB1 = 33.5,
      us = evenly(len, 2.95, 1.5)
    volume(
      out,
      quad(S0, END, 0, DEEP),
      3.6,
      12.5,
      WHITE,
      null,
      fine,
      (i, L) =>
        i === 0
          ? us.flatMap(u => [...(u > RIB0 - 0.8 && u < RIB1 + 0.8 ? [] : [tallWin(u, 4.6)]), tallWin(u, 7.5), tallWin(u, 10.25)])
          : i === 2
            ? evenly(L, 3, 1.6).flatMap(u => [7.5, 10.25].map(v => tallWin(u, v)))
            : evenly(L, 3.2, 2.4).flatMap(u => [7.5, 10.25].map(v => tallWin(u, v))),
      [3],
    )
    open(out, S0, END - 13.2, 1.9, 3.6, 4.2, fine, { mat: 'metal', tint: '#6b6f73' })
    volume(out, quad(END - 13.2, END, 0, DEEP), LOW, 3.6, WHITE, null, fine)
    box(out.hit, mid(quad(S0, END, 1.9, DEEP), LOW), len, DEEP - 1.9, 16, turn)
    const f0 = new Face([...P(S0, 0), 0], [-N[0], -N[1], 0])
    f0.block(m, RIB0, 3.55, RIB1, 7, 0, 0.3, RED)
    f0.block(m, RIB0 + 0.2, 4.75, RIB1 - 0.2, 6.05, 0.3, 0.33, GLASS)
    if (fine) {
      const g = new Face(f0.at(0, 0, 0.35), f0.n)
      out.panes.add(
        g,
        RIB0 + 0.2,
        4.75,
        RIB1 - 0.2,
        6.05,
        0.01,
        { w: 1.7, h: 1.3, sill: 0, sashes: 14, transom: 0, bars: [1, 1], frame: '#c9cacb', fw: 0.06, deep: 0, arch: 0, room: 'office' },
        0.6,
      )
      f0.block(m, RIB0 - 0.05, 6.98, RIB1 + 0.05, 7.08, 0, 0.36, GREY)
    }
    // attic leaning back a little, then the flat strip and the tiled roof standing on it
    const att = (s: number, o: number, z: number): V3 => [...P(s, o), z]
    m.face([att(S0, 0.1, 12.5), att(END, 0.1, 12.5), att(END, 0.75, TOP), att(S0, 0.75, TOP)], GREY)
    m.face([att(END, 0.1, 12.5), att(END, DEEP, 12.5), att(END, DEEP, TOP), att(END, 0.75, TOP)], GREY)
    m.face([att(END, DEEP, 12.5), att(S0 - 3.3, DEEP, 12.5), att(S0 - 3.3, DEEP, TOP), att(END, DEEP, TOP)], WHITE)
    m.face([att(0, 0, TOP), att(16.7, 0, TOP), att(16.7, DEEP, TOP), att(1.3, DEEP, TOP)], GRAVEL)
    m.face([att(16.7, 0.75, TOP), att(END, 0.75, TOP), att(END, DEEP, TOP), att(16.7, DEEP, TOP)], GRAVEL)
    if (fine) {
      const slope = Math.hypot(0.65, TOP - 12.5),
        k = 0.65 / slope,
        o0 = att(S0, 0.1, 12.5),
        nz = k,
        nh = (TOP - 12.5) / slope,
        g = new Face(o0, [-N[0] * nh, -N[1] * nh, nz], [T[0], T[1], 0])
      for (const u of us)
        out.panes.add(
          new Face(g.at(u - 0.5, 0.75, 0.05), g.n, g.t),
          0,
          0,
          1,
          1.6,
          0,
          { w: 1, h: 1.6, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#54585b', fw: 0.07, deep: 0, arch: 0, room: 'home' },
          (u * 7) % 1,
        )
      for (let u = 0.4; u < len; u += 0.6) if (!us.some(v => Math.abs(v - u) < 0.6)) g.block(m, u, 0, u + 0.04, slope - 0.05, 0, 0.05, GREY)
      f0.block(m, 0, 12.4, len, 12.58, 0, 0.12, GREY)
      rim(out, [...upper.slice(0, 5), P(16.7, 0), P(16.7, DEEP), ...yardRing.toReversed()], TOP, 0.35, PALE)
    }
    saddle(out, P(2.6, 3), P(END, 3), P(END, 12.3), P(2.6, 12.3), P(2.6, 7.7), P(END, 7.7), TOP + 0.05, 20.4, TILE, WHITE)
    if (fine) {
      for (const [s, o, a, b, z] of [
        [21.2, 10.2, 2.8, 2.8, 18.6],
        [27, 5.2, 0.8, 0.5, 18.6],
        [34, 5, 0.6, 0.5, 18.4],
        [42, 5.1, 0.6, 0.5, 18.4],
        [52, 5, 1.6, 1.2, 18.2],
      ])
        box(m, [...P(s, o), 15], a, b, z - 15, turn, o > 8 ? WHITE : GREY)
      prism(m, quad(4, 11, 4.4, 5.6), 16.6, 17.6, PALE)
    }

    // ---- canopy over the entrance
    const roofRing = ccw(
      local(
        [
          [107.2, 103.8],
          [110, 101.8],
          [113.3, 99.6],
          [116.8, 97.8],
          [119.2, 96.6],
          [121.9, 95.3],
          [125, 93],
          [108.3, 105],
        ],
        AT,
      ),
    )
    prism(m, roofRing, 2.95, 3.3, PALE, { mat: 'gravel', tint: '#a9a294' })
    m.face(
      [...roofRing].reverse().map(q => [q[0], q[1], 2.95] as V3),
      WHITE,
    )

    // ---- back: two storeys, then the vaulted hall
    volume(
      out,
      quad(20.6, 48.5, DEEP, 19.65),
      LOW,
      6.9,
      WHITE,
      GRAVEL,
      fine,
      (i, L) => (i === 2 ? evenly(L, 3.2, 2).flatMap(u => [1.2, 4.2].map(v => tallWin(u, v))) : []),
      [0],
    )
    prism(out.hit, quad(20.6, 48.5, DEEP, 19.65), LOW, 6.9)
    // behind the end of the main wing the ground floor is closed as well
    new Face([...P(END - 13, DEEP), 0], [N[0], N[1], 0]).panel(m, 0, LOW, END - 13 - 48.4, 3.65, 0.01, WHITE)
    const h0 = 25.8,
      h1 = 48.8,
      o0 = 19.65,
      o1 = 29.2,
      n = fine ? 12 : 5
    volume(out, quad(h0, h1, o0, o1), LOW, 6.4, WHITE, null, fine, (i, L) => (i === 2 ? evenly(L, 3.6, 2).map(u => pair(u, 3)) : []), [0])
    const arch = Array.from({ length: n + 1 }, (_, i) => {
      const k = i / n
      return [o0 - 0.2 + (o1 - o0 + 0.4) * k, 6.4 + 2.4 * Math.sin(Math.PI * k) ** 0.8] as V2
    })
    for (let i = 0; i < n; i++) {
      const [a, b] = [arch[i], arch[i + 1]]
      m.face([att(h0, a[0], a[1]), att(h1, a[0], a[1]), att(h1, b[0], b[1]), att(h0, b[0], b[1])], SILVER)
    }
    m.face(
      [...arch].reverse().map(([o, z]) => att(h0, o, z)),
      WHITE,
    )
    m.face(
      arch.map(([o, z]) => att(h1, o, z)),
      WHITE,
    )
    prism(out.hit, quad(h0, h1, o0, o1), LOW, 8.4)

    // ---- east: low part with a planted roof, a flat house behind, the dark house with its white pitched roof on the lane
    const east = ccw(
      local(
        [
          [145.6, 95.8],
          [147.9, 99],
          [141.8, 103.3],
          [148.9, 113.4],
          [159.6, 105.8],
          [155.9, 100.7],
          [160.1, 97.7],
          [154.4, 89.8],
          [150.6, 84.5],
          [147, 90],
        ],
        AT,
      ),
    )
    volume(out, east, LOW, 7.6, WHITE, { mat: 'grass', tint: '#6d6a48' }, fine, (_, L) =>
      L > 5 ? evenly(L, 3, 1.8).flatMap(u => [2, 5].map(v => tallWin(u, v))) : [],
    )
    if (fine) rim(out, east, 7.6, 0.35, PALE)
    prism(out.hit, east, LOW, 7.6)
    const flat = ccw([
      P(END, 3),
      ...local(
        [
          [146.8, 78.9],
          [150.6, 84.5],
          [147.6, 90],
          [146.6, 96],
          [143.9, 97],
        ],
        AT,
      ),
    ])
    volume(out, flat, LOW, 14.2, WHITE, GRAVEL, fine, (_, L) =>
      L > 5 ? evenly(L, 2.9, 1.6).flatMap(u => [8.6, 11.4].map(v => tallWin(u, v))) : [],
    )
    prism(out.hit, flat, LOW, 14.2)

    const terrace = ccw(
      local(
        [
          [122.6, 89.3],
          [132.6, 82.1],
          [135.6, 86.2],
          [125.2, 92.9],
        ],
        AT,
      ),
    )
    volume(out, terrace, LOW, 4, DARK, { mat: 'paving', tint: '#b9b2a6' }, fine)
    if (fine) rim(out, terrace, 4, 0.9, DARK, 0.2)
    prism(out.hit, terrace, LOW, 4)

    const d: V2[] = local(
        [
          [132.6, 82.1],
          [143.4, 74.5],
          [146.8, 78.9],
          [135.6, 86.2],
        ],
        AT,
      ),
      french = pane(fine, 1.15, 2.35, { frame: '#5a5d61', deep: 0.3, sashes: 1 }),
      wide = pane(fine, 2.1, 2.35, { frame: '#5a5d61', deep: 0.3, sashes: 2 }),
      EAVE = 10.3,
      BACK = 14.1
    const faces = volume(out, d, LOW, EAVE, DARK, null, fine, (i, L) =>
      i === 0
        ? [1.6, 4.4, 8, 11.5].flatMap((u, k) => [5.1, 7.8].map(v => (k === 1 || k === 2 ? wide : french)(u, v)))
        : i === 3
          ? [french(L - 2.6, 5.1), french(L - 2.6, 7.8)]
          : [],
    )
    const [p0, p1, p2, p3] = d
    const up = (q: V2, z: number): V3 => [q[0], q[1], z]
    m.face([up(p0, EAVE), up(p1, EAVE), up(p2, BACK), up(p3, BACK)], PALE)
    m.face([up(p1, EAVE), up(p2, EAVE), up(p2, BACK)], DARK)
    m.face([up(p2, EAVE), up(p3, EAVE), up(p3, BACK), up(p2, BACK)], DARK)
    m.face([up(p3, EAVE), up(p0, EAVE), up(p3, BACK)], DARK)
    prism(out.hit, d, LOW, 12)
    if (fine) {
      const f = faces[0]
      // joints of the slabs, slotted vents on the ground floor, glass rails in front of the French windows
      for (const v of [4.6, 7.4]) f.block(m, 0, v, 13.2, v + 0.03, 0, 0.012, GLASS)
      for (let u = 1; u < 13; u += 1.6) f.block(m, u, LOW, u + 0.025, 4.6, 0, 0.012, GLASS)
      for (const u of [1.25, 2.1, 4.1, 5, 9.6, 10.5])
        for (let k = 0; k < 10; k++) f.block(m, u, 1.7 + k * 0.24, u + 0.62, 1.79 + k * 0.24, 0, 0.012, { mat: 'metal', tint: '#17181a' })
      f.block(m, 6.7, 0.75, 8.1, 3.3, 0, 0.02, GLASS)
      for (const [u, w2] of [
        [1.6, 1.15],
        [4.4, 2.1],
        [8, 2.1],
        [11.5, 1.15],
      ])
        for (const v of [5.1, 7.8]) f.block(m, u - w2 / 2, v + 0.05, u + w2 / 2, v + 0.98, 0.02, 0.05, { mat: 'metal', tint: '#6f7a7d' })
      const g = (s: number, t: number): V3 => {
        const x = p0[0] + (p1[0] - p0[0]) * s + (p3[0] - p0[0]) * t,
          y = p0[1] + (p1[1] - p0[1]) * s + (p3[1] - p0[1]) * t
        return [x, y, EAVE + (BACK - EAVE) * t + 0.05]
      }
      for (const s of [0.24, 0.5, 0.76])
        lathe(
          m,
          g(s, 0.45),
          [
            [0.62, -0.2],
            [0.62, 0.16],
            [0.5, 0.3],
            [0, 0.34],
          ],
          14,
          GLASS,
        )
    }
    return out
  },
})
const turn = Math.atan2(T[1], T[0])
const mid = (r: V2[], z: number): V3 => [r.reduce((s, q) => s + q[0], 0) / r.length, r.reduce((s, q) => s + q[1], 0) / r.length, z]
