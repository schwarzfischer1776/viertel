// Am Stadtgraben 3 and its neighbour up to the café: two flat houses of the 1950s under one roof. The northern one is of redder brick with
// windows in white frames, the southern one of pale brick with a glazed stair, a porch of sandstone slabs and small arches beside it.
//
// MEASURED: both fronts on two frames from opposite directions (April 2026 and March 2025), which agree within 15 cm. Roof from the surface
// model: 45°, ridge 72.6. The porch is reckoned from both frames: it stands 1.75 m before the wall. The court side is an estimate.
import { stoneWindow, type Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box as cube, Face, tube } from '../../../../../kit/shapes.ts'
import {
  BARE,
  bump,
  chimney,
  clinker,
  dormerLean,
  flank,
  foot,
  gap,
  grid,
  house,
  letters,
  line,
  odd,
  overhang,
  pipe,
  rect,
  recess,
  roofWindow,
  skin,
  sunk,
  windows,
  ZINC,
  type Win,
} from './fronts.ts'
import { arched, behind, deep, joints, LEAD, raise, SAND, slab, WHITE } from './graben.ts'
import { ground } from './plans.ts'

const RED = clinker('#7f5247'),
  PALE = clinker('#9c8170'),
  ROOF: Paint = { mat: 'roof-tile', tint: '#774437' },
  BOARD: Paint = { mat: 'paint', tint: '#3b302c' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#4b4c4e' },
  EAVE = 66.87,
  TOP = 72.6,
  LOW = 56.6,
  A: V2 = [41.94, 177.43],
  B: V2 = [40.01, 155.68],
  C: V2 = [51.46, 155.58],
  D: V2 = [53.23, 175.66],
  /** Where the two houses meet. */ P = 9.4

/** A group of three little arches in a frame of sandstone, its zero in the lower left corner. */
function arches(out: Part, f: Face, u: number, v: number, w: number, h: number, fine: boolean) {
  const arch = stoneWindow(
      {
        w: 0.46,
        h: 1.3,
        arch: 0.5,
        sashes: 1,
        transom: 0,
        bars: [1, 1],
        surround: 0,
        sill: 0,
        deep: 0.3,
        trim: SAND,
        frame: '#4a4038',
        room: 'dark',
      },
      fine,
    ),
    s = (w - 3 * 0.46) / 4,
    list: Opening[] = [0, 1, 2].map(i => arched(arch, u + s + 0.23 + i * (0.46 + s), v + 0.25, 0.46, 1.3, 0.5 * 0.46))
  slab(out, f, [u, v, u + w, v + h], 0.07, SAND, list, fine)
  f.block(out.m, u - 0.06, v + h, u + w + 0.06, v + h + 0.09, 0, 0.2, { mat: 'stone', tint: '#8f8471' })
}

export function amStadtgraben3(fine: boolean) {
  const at = ([x, y]: V2, z: number): V3 => [x, y, z],
    S: V2 = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2],
    N: V2 = [48.1, 182.29],
    west = line(A, B, 0),
    south = line(B, C, 0),
    { f, L } = west,
    tan = (TOP - EAVE) / 5.74,
    plan = raise(
      'n1',
      LOW,
      [A, B, C, D],
      [
        [at(A, EAVE), at(B, EAVE), at(S, TOP), at(N, TOP)],
        [at(C, EAVE), at(D, EAVE), at(N, TOP), at(S, TOP)],
      ],
    ),
    out = house(
      plan,
      {
        ...BARE,
        style: 'town-brick',
        wall: PALE,
        roof: ROOF,
        eave: 0.45,
        verge: 0.1,
        floors: 3,
        bay: 2.9,
        win: { frame: WHITE, w: 1.6, h: 1.3, sashes: 2 },
      },
      [
        [A, B],
        [B, C],
        [D, A],
      ],
      fine,
    ),
    m = out.m,
    // ---- the front, two kinds of brick
    R: Win = {
      w: 1.88,
      h: 1.3,
      sashes: [0.5, 0.5],
      frame: '#eceeee',
      e: 0.07,
      deep: 0.13,
      side: RED,
      sill: clinker('#5d3c34', true),
      ledge: [0.04, 0.06, 0.06],
      lintel: clinker('#6b443b', true),
      shutter: '#e0e1de',
    },
    Q: Win = { ...R, w: 1.7, side: PALE, sill: clinker('#513d35', true), lintel: clinker('#7a5c4c', true) },
    r2 = windows(R, fine),
    r1 = windows({ ...R, w: 1.12, sashes: [1] }, fine),
    q2 = windows(Q, fine),
    G: Win = {
      w: 1.1,
      h: 1.38,
      sashes: [1],
      frame: WHITE,
      e: 0.06,
      deep: 0.14,
      side: { mat: 'plaster', tint: '#dcdad2' },
      stone: { e: 0.14, foot: 0.14, d: 0.035, p: { mat: 'plaster', tint: '#dddbd3' } },
      sill: { mat: 'stone', tint: '#c9c5b8' },
      room: 'office',
    },
    g = windows(G, fine),
    DOOR = [4.62, 57.3, 6.18, 60.28] as const,
    redList = [
      r1(1.1, 64.56),
      r2(4.0, 64.56, 0.45),
      r2(7.25, 64.56, 0.5),
      r1(1.1, 61.84),
      r2(4.0, 61.84),
      r2(7.25, 61.84),
      g(1.22, 58.75),
      g(3.3, 58.75),
      g(7.52, 58.75),
      behind(...DOOR),
    ],
    STAIR = [9.72, 57.6, 11.66, 66.12] as const,
    T1 = [11.95, 57.5, 14.35, 60.2] as const,
    T2 = [19.05, 57.5, 21.4, 60.2] as const,
    paleList = [
      ...[13.1, 16.2, 19.25].flatMap((u, i) => [q2(u, 64.56, i ? 0 : 1), q2(u, 61.84)]),
      gap(...STAIR),
      behind(...T1),
      behind(...T2),
    ]
  skin(out, f, rect(0, LOW, P, EAVE), RED, redList, fine)
  skin(out, f, rect(P, LOW, L, EAVE), PALE, paleList, fine)
  bump(out, f, 0, LOW, L, EAVE)
  // ---- red house: a string course, the door in its stone frame, a plaque
  f.block(m, 0, 60.97, 9.15, 61.05, 0, 0.07, SAND)
  f.block(m, 0, 60.92, 9.15, 60.97, 0, 0.045, LEAD)
  slab(
    out,
    f,
    DOOR,
    0.05,
    SAND,
    [
      deep(
        {
          w: 1.04,
          h: 2.25,
          cols: [[0, [[0, 'leaf']]]],
          frame: { mat: 'paint', tint: '#e6e6e1' },
          e: 0.06,
          deep: 0.42,
          side: SAND,
          room: 'hall',
          hand: -1,
        },
        fine,
      )(4.88, 57.82),
    ],
    fine,
  )
  // ---- pale house: the glazed stair from the door up to the eaves
  {
    const d = 0.13,
      w = STAIR[2] - STAIR[0],
      back = new Face(f.at(STAIR[0], 0, -d), f.n, f.t),
      FR: Paint = { mat: 'paint', tint: '#e3e6e6' },
      part = (v0: number, v1: number, two: boolean) =>
        out.on(
          back,
          grid(
            {
              w,
              h: v1 - v0,
              cols: two
                ? [
                    [0, [[0, 'glass']]],
                    [0, [[0, 'glass']]],
                  ]
                : [[0, [[0, 'glass']]]],
              frame: FR,
              e: 0.085,
              deep: 0.005,
              side: FR,
              room: 'hall',
              seed: 7,
            },
            fine,
          ),
          0,
          v0,
        )
    sunk(m, f, ...STAIR, d, PALE)
    part(65.12, 66.12, false)
    part(63.62, 65.12, true)
    part(62.4, 63.62, false)
    part(61.02, 62.4, true)
    part(60.05, 61.02, false)
    back.block(m, 0, 59.72, w, 60.05, -0.02, 0.02, FR)
    out.on(
      back,
      grid(
        {
          w,
          h: 2.12,
          cols: [
            [0.72, [[0, 'glass']]],
            [0, [[0, 'leaf']]],
          ],
          frame: FR,
          e: 0.07,
          deep: 0.005,
          side: FR,
          room: 'hall',
        },
        fine,
      ),
      0,
      57.6,
    )
    // the slab over the door carries the number
    f.block(m, 9.28, 59.85, 11.85, 60.06, 0, 0.62, { mat: 'paint', tint: '#dfe2e1' })
    if (fine) letters(out, f, 11.55, 59.96, 0.12, 0.15, '3', '#3b3d3f', 0.63)
  }
  arches(out, f, T1[0], 58.2, 2.4, 1.98, fine)
  arches(out, f, T2[0], 58.2, 2.35, 1.98, fine)
  for (const t of [T1, T2]) f.panel(m, t[0], t[1], t[2], 58.22, 0.004, PALE)
  // ---- the porch: slabs of sandstone, a dark roof, the door far back in it
  {
    const [u0, u1, d, v0, v1] = [15.6, 17.62, 1.75, 57.2, 60.72],
      SLAB: Paint = { mat: 'stone', tint: '#c9b995' },
      DK: Paint = { mat: 'stone', tint: '#b7a581' },
      fr = new Face(f.at(0, 0, d), f.n, f.t),
      [o0, o1, o2] = [16.02, 17.2, 59.92],
      l = flank(f, u0, 0, d, 'left'),
      q = flank(f, u1, 0, d, 'right')
    skin(out, fr, rect(u0, v0, u1, v1), SLAB, [gap(o0, 57.62, o1, o2)], fine, 0, 0)
    if (fine) {
      const b = recess(out, fr, o0, 57.62, o1, o2, 1.3, DK, { mat: 'stone', tint: '#8f887a' })
      out.on(
        b,
        grid(
          {
            w: o1 - o0,
            h: o2 - 57.62,
            cols: [[0, [[0, 'wood']]]],
            frame: { mat: 'wood', tint: '#4c3527' },
            door: { mat: 'wood', tint: '#5a4030' },
            leaf: 'boards',
            e: 0.06,
            deep: -0.07,
            side: DK,
          },
          fine,
        ),
        0,
        0,
      )
    } else fr.panel(m, o0, 57.62, o1, o2, 0.02, { mat: 'plain', tint: '#37302a' })
    for (const s of [l, q]) {
      s.f.panel(m, 0, v0, s.L, v1, 0, SLAB)
      bump(out, s.f, 0, v0, s.L, v1)
      if (fine) {
        joints(
          m,
          s.f,
          [
            [0, 58.5, s.L, 58.5],
            [0, 59.4, s.L, 59.4],
            [0, 60.2, s.L, 60.2],
            [s.L * 0.42, 58.5, s.L * 0.42, 59.4],
            [s.L * 0.68, 59.4, s.L * 0.68, 60.2],
            [s.L * 0.34, 60.2, s.L * 0.34, v1],
            [s.L * 0.7, v0, s.L * 0.7, 58.5],
          ],
          0,
        )
        // no two slabs have the same colour
        s.f.panel(m, s.L * 0.42, 58.5, s.L, 59.4, 0.001, { mat: 'stone', tint: '#d2c5a3' })
        s.f.panel(m, 0, 59.4, s.L * 0.68, 60.2, 0.001, { mat: 'stone', tint: '#bfae89' })
        out.stain('ledge', s.f, 0, 59.9, s.L, v1, 0.7)
        out.stain('damp', s.f, 0, 57.4, s.L, 58.2, 0.6)
      }
    }
    if (fine)
      joints(
        m,
        fr,
        [
          [u0, 58.7, o0, 58.7],
          [o1, 58.7, u1, 58.7],
          [u0, o2, u1, o2],
          [(u0 + u1) / 2, o2, (u0 + u1) / 2, v1],
        ],
        0,
      )
    // one can step into it, as far as the door
    for (const [a, b] of [
      [u0, o0],
      [o1, u1],
    ])
      bump(out, fr, a, v0, b, v1)
    f.block(m, u0 - 0.16, v1, u1 + 0.16, v1 + 0.13, 0, d + 0.18, { mat: 'paint', tint: '#45413d' })
  }
  // ---- the blank gable with its broad chimney, and the arches behind the evergreen
  {
    const { f: s, L: W } = south,
      up = (u: number) => TOP - Math.abs(u - W / 2) * tan,
      AR = [1.0, 57.4, 3.4, 59.6] as const,
      list = [behind(...AR)]
    skin(
      out,
      s,
      [
        [0, LOW],
        [W, LOW],
        [W, EAVE],
        [W / 2, TOP],
        [0, EAVE],
      ],
      PALE,
      list,
      fine,
    )
    bump(out, s, 0, LOW, W, EAVE)
    arches(out, s, AR[0], 57.5, 2.4, 2, fine)
    const [cx, cy] = s.at(5.9, 0, -0.46),
      turn = Math.atan2(s.t[1], s.t[0])
    cube(m, [cx, cy, 70.6], 2.9, 0.97, 3.6, turn, PALE)
    cube(m, [cx, cy, 74.2], 3.06, 1.13, 0.12, turn, { mat: 'concrete', tint: '#8b867d' }, true)
    if (fine) {
      for (const u of [4.95, 5.9, 6.85]) {
        const [x, y] = s.at(u, 0, -0.46)
        cube(m, [x, y, 74.32], 0.26, 0.28, 0.3, turn, { mat: 'paint', tint: '#7d4c3b' })
      }
      odd(out, s, [0, 57.6, W, 66.6], list, 0.2, ['#a08270', '#765a4b', '#97705c'])
      foot(out, s, W, 0.6)
      out.stain('ledge', s, 4.45, 72.9, 7.35, 74.2, 1)
      // tiles on edge along the verge
      for (const [a, b] of [
        [-0.3, W / 2],
        [W + 0.3, W / 2],
      ])
        tube(m, [s.at(a, up(a) + 0.1, 0.1), s.at(b, up(b) + 0.1, 0.1)], 0.09, 6, { mat: 'roof-tile', tint: '#9a5743' }, true)
    }
  }
  // ---- dormers: long flat boxes with one window beside the other
  const slope = { at: 0, eave: EAVE, tan },
    W: Win = {
      w: 0.86,
      h: 0.86,
      sashes: [1],
      frame: WHITE,
      e: 0.06,
      deep: 0.05,
      side: LEAD,
      sill: LEAD,
      ledge: [0.05, 0.03, 0.02],
      room: 'home',
    }
  const box = (u0: number, u1: number, ws: readonly (readonly [number, number])[], skinOf: Paint, tile: Paint, fins: boolean) => {
    dormerLean(
      out,
      f,
      slope,
      {
        u0,
        u1,
        v0: 67.1,
        v1: 68.34,
        rise: 0.62,
        front: skinOf,
        cheek: skinOf,
        tile,
        soffit: BOARD,
        over: 0.24,
        list: ws.map(([a, b]) => windows({ ...W, w: b - a, sashes: b - a > 1.2 ? [0.5, 0.5] : [1] }, fine)((a + b) / 2, 67.24)),
      },
      fine,
    )
    if (!fins || !fine) return
    // boards stand out between the windows like the leaves of a book
    const k = new Face(f.at(0, 0, -(67.1 - EAVE) / tan), f.n, f.t),
      edge = [u0 + 0.03, ...ws.slice(1).map(([a], i) => (a + ws[i][1]) / 2), u1 - 0.03]
    for (const u of edge) k.block(m, u - 0.035, 67.12, u + 0.035, 68.3, 0, 0.2, BOARD)
  }
  box(0.95, 2.45, [[1.25, 2.15]], SLATE, { mat: 'roof-tile', tint: '#6f625b' }, false)
  box(
    3.5,
    7.98,
    [
      [3.75, 4.62],
      [4.78, 5.65],
      [5.83, 6.7],
      [6.86, 7.73],
    ],
    SLATE,
    { mat: 'roof-tile', tint: '#6f625b' },
    false,
  )
  box(
    9.65,
    14.5,
    [
      [10.02, 10.66],
      [11.18, 11.82],
      [12.35, 13.95],
    ],
    BOARD,
    { mat: 'roof-tile', tint: '#7d4a3b' },
    true,
  )
  box(
    15.45,
    21.3,
    [
      [15.8, 16.42],
      [16.84, 17.46],
      [17.9, 18.52],
      [18.94, 19.56],
      [20.0, 20.62],
    ],
    BOARD,
    { mat: 'roof-tile', tint: '#7d4a3b' },
    true,
  )
  for (const [u, s] of [
    [3.45, 3.95],
    [12.85, 3.6],
    [16.6, 3.55],
  ])
    roofWindow(out, f, u, s, EAVE, tan, 0.95, 1.2)
  // ---- the same on the court side, simpler
  {
    const e = line(C, D, 0)
    for (const [a, b] of [
      [0.5, 6.6],
      [8.2, 10.8],
      [12.3, 19.3],
    ]) {
      const n = Math.round((b - a) / 1.3)
      dormerLean(
        out,
        e.f,
        slope,
        {
          u0: a,
          u1: b,
          v0: 67.1,
          v1: 68.3,
          rise: 0.62,
          front: BOARD,
          cheek: BOARD,
          tile: ROOF,
          soffit: BOARD,
          over: 0.2,
          list: Array.from({ length: n }, (_, i) => windows({ ...W, w: 0.8 }, fine)(a + ((i + 0.5) * (b - a)) / n, 67.24)),
        },
        fine,
      )
    }
    overhang(out, [C, D], EAVE, 0.45, tan, BOARD, fine, BOARD, ZINC)
  }
  overhang(out, [A, B], EAVE, 0.45, tan, BOARD, fine, BOARD, { mat: 'metal', tint: '#6b6e70' })
  // ---- chimneys
  const turn = Math.atan2(f.t[1], f.t[0]) + Math.PI / 2
  chimney(out, 46.95, 167.9, 71.2, 73.75, 1.95, 0.75, turn, clinker('#9a4f3c'), 0)
  if (fine) {
    // a hood on four posts, and a dish beside it
    cube(m, [46.95, 167.9, 74.02], 2.3, 1.1, 0.07, turn, { mat: 'paint', tint: '#3b3d3e' }, true)
    for (const [a, b] of [
      [-0.9, -0.3],
      [0.9, -0.3],
      [0.9, 0.3],
      [-0.9, 0.3],
    ]) {
      const [c, k] = [Math.cos(turn), Math.sin(turn)]
      cube(m, [46.95 + a * c - b * k, 167.9 + a * k + b * c, 73.8], 0.05, 0.05, 0.24, turn, LEAD)
    }
    tube(
      m,
      [
        [45.75, 167.6, 72.1],
        [45.75, 167.6, 74.05],
      ],
      0.025,
      5,
      { mat: 'metal', tint: '#8f9496' },
    )
    const dish = new Face([45.7, 167.35, 74], [-0.35, -0.9, 0.3]),
      round = (s: number, d: number) =>
        Array.from({ length: 14 }, (_, i) => dish.at(Math.cos((s * i * Math.PI) / 7) * 0.42, Math.sin((s * i * Math.PI) / 7) * 0.42, d))
    m.face(round(1, 0), { mat: 'paint', tint: '#b9bdbd' })
    m.face(round(-1, -0.03), { mat: 'paint', tint: '#9a9fa0' })
  }
  // grey boxes for the dustbins before the red house
  for (const y of [173.9, 172.45, 171]) {
    const z = ground(39.3, y)
    cube(m, [39.3, y, z], 1.3, 0.85, 1.2, turn, { mat: 'paint', tint: '#63686a' })
    cube(m, [39.3, y, z + 1.2], 1.36, 0.92, 0.07, turn, { mat: 'paint', tint: '#4d5254' }, true)
    cube(out.hit, [39.3, y, z], 1.3, 0.85, 1.25, turn)
    if (fine) cube(m, [38.86, y + 0.06, z + 0.55], 0.03, 0.16, 0.05, turn, LEAD)
  }
  chimney(out, 45.9, 177.6, 70, 72.7, 0.7, 1.5, turn, clinker('#9a4f3c'), 2)
  if (fine) {
    odd(out, f, [0, 57.8, P, 66.3], redList, 0.16, ['#68423a', '#93645a', '#7a4a3c'])
    odd(out, f, [P, 57.8, L, 66.3], paleList, 0.24, ['#a58775', '#74594b', '#98725e'])
    f.block(m, 8.35, 60.1, 8.87, 60.6, 0, 0.03, SAND)
    foot(out, f, L, 0.55)
    pipe(out, f, 9.32, 66.3, 57.5, 0.44, { mat: 'paint', tint: '#6e7173' })
  }
  // ---- the low wing in the court
  const low = raise(
    'n2',
    LOW,
    [
      [51.47, 155.57],
      [55.39, 155.54],
      [57.62, 166.64],
      [52.5, 167.08],
    ],
    [
      [
        [51.47, 155.57, 61],
        [55.39, 155.54, 61],
        [57.62, 166.64, 61],
        [52.5, 167.08, 61],
      ],
    ],
  )
  out.put(house(low, { ...BARE, style: 'garage', wall: PALE, roof: { mat: 'roof-flat', tint: '#6c6862' }, floors: 1 }, [], fine), [0, 0, 0])
  return out
}
