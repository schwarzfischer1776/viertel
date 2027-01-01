// Schlossplatz 48, the house on the northern corner of the crossing: dark red brick, white shutter cases over every window, below them groups
// of narrow windows in cream stone, and a hipped roof with a long band of dormers. A restaurant has the ground floor.
//
// MEASURED: the south front on a frame of February 2026, the west front on one of March 2025, both solved on the corners, 2 to 5 pixels off.
// Roof from the surface model and the aerial picture: 45° on the long sides, about 60° on the hips, ridge 73.9. The name over the door is
// invented. North and east side are estimates in the same manner.
import { stoneWindow, type Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, lathe, sweep, tube } from '../../../../../kit/shapes.ts'
import {
  BARE,
  bump,
  chimney,
  clinker,
  dormerLean,
  foot,
  grid,
  house,
  letters,
  line,
  odd,
  overhang,
  pipe,
  recess,
  rect,
  roofWindow,
  skin,
  soldier,
  windows,
  type Win,
} from './fronts.ts'
import { arched, behind, deep, LEAD, open, outset, raise, slab, WHITE } from './graben.ts'

const BRICK = clinker('#80574d'),
  ODD = ['#5c3730', '#68403a', '#6d4339', '#55332d'],
  ROOF: Paint = { mat: 'roof-tile', tint: '#7a4438' },
  CREAM: Paint = { mat: 'stone', tint: '#dcd4bd' },
  BROWN: Paint = { mat: 'paint', tint: '#3a2f2a' },
  CASE: Paint = { mat: 'paint', tint: '#dfe1e0' },
  EAVE = 67.9,
  TOP = 73.9,
  OUT = 0.9,
  LOW = 56.9,
  NW: V2 = [32.82, 240.74],
  SW: V2 = [30.14, 229.03],
  SE: V2 = [49.57, 224.55],
  NE: V2 = [52.27, 236.28]

/** A round wall lamp that shines up and down. */
function lamp(out: Part, f: Face, u: number, v: number) {
  const [x, y, z] = f.at(u, v, 0.1)
  lathe(
    out.m,
    [x, y, z],
    [
      [0, 0],
      [0.055, 0],
      [0.055, 0.34],
      [0, 0.34],
    ],
    8,
    { mat: 'metal', tint: '#c9cccb' },
  )
  f.block(out.m, u - 0.03, v + 0.1, u + 0.03, v + 0.24, 0, 0.05, { mat: 'metal', tint: '#9b9fa0' })
}
/** The white case of a roller shutter over a window, rounded in front. */
function cases(out: Part, f: Face, list: readonly (readonly [number, number, number])[], fine: boolean) {
  for (const [u, v, w] of list)
    if (fine)
      sweep(
        out.m,
        [f.at(u - w / 2 - 0.1, v, 0), f.at(u + w / 2 + 0.1, v, 0)].map(([x, y]): V2 => [x, y]),
        [
          [0, 0],
          [0.15, 0],
          [0.17, 0.05],
          [0.14, 0.15],
          [0.06, 0.2],
          [0, 0.21],
        ],
        v,
        CASE,
        false,
        true,
      )
    else f.panel(out.m, u - w / 2 - 0.1, v, u + w / 2 + 0.1, v + 0.2, 0.08, CASE)
}

export function schlossplatz48(fine: boolean) {
  const at = ([x, y]: V2, z: number): V3 => [x, y, z],
    R0: V2 = [34.95, 233.98],
    R1: V2 = [47.5, 231.1],
    west = line(NW, SW, 0),
    south = line(SW, SE, 0),
    north = line(NE, NW, 0),
    tan = (TOP - EAVE) / 6,
    o = outset([SW, SE, NE, NW], OUT),
    /** Height of the gutter. */ G = EAVE - OUT * tan,
    plan = raise(
      'f1',
      LOW,
      [SW, SE, NE, NW],
      [
        [at(o[0], G), at(o[1], G), at(R1, TOP), at(R0, TOP)],
        [at(o[1], G), at(o[2], G), at(R1, TOP)],
        [at(o[2], G), at(o[3], G), at(R0, TOP), at(R1, TOP)],
        [at(o[3], G), at(o[0], G), at(R0, TOP)],
      ],
    ),
    out = house(
      plan,
      { ...BARE, style: 'town-brick', wall: BRICK, roof: ROOF, eave: 0.03, verge: 0.03, floors: 3, win: { frame: WHITE, w: 1.2, h: 1.25 } },
      [
        [NW, SW],
        [SW, SE],
        [NE, NW],
        [SE, NE],
      ],
      fine,
    ),
    m = out.m,
    W: Win = {
      w: 2.2,
      h: 1.25,
      sashes: [0.5, 0.5],
      frame: '#eef0f0',
      e: 0.085,
      deep: 0.07,
      side: BRICK,
      sill: LEAD,
      ledge: [0.04, 0.035, 0.03],
      shutter: '#cfd1cf',
      room: 'home',
    },
    made = new Map<number, ReturnType<typeof windows>>(),
    win = (w: number) => {
      const k = made.get(w) ?? windows({ ...W, w, sashes: w > 1.4 ? [0.5, 0.5] : [1] }, fine)
      made.set(w, k)
      return k
    },
    // a front with its two rows of windows; what stands below comes from the caller
    upper = (f: Face, L: number, list: readonly (readonly [number, number, number, number])[], more: readonly Opening[]) => {
      const all = [...list.map(([u, v, w, s]) => win(w)(u, v, s)), ...more]
      skin(out, f, rect(0, LOW, L, EAVE - 0.4), BRICK, all, fine, 0, 0.35)
      bump(out, f, 0, LOW, L, EAVE - 0.4)
      cases(
        out,
        f,
        list.map(([u, v, w]) => [u, v + 1.25, w] as const),
        fine,
      )
      if (!fine) return
      for (const [u, v, w] of list) soldier(m, f, u - w / 2 - 0.1, u + w / 2 + 0.1, v + 1.47, 0.24, 0.004, '#6a423a')
      odd(out, f, [0, 57.9, L, EAVE - 0.9], all, 0.5, ODD)
      foot(out, f, L, 0.55)
    },
    // three narrow windows side by side in cream stone
    slim = stoneWindow(
      {
        w: 0.56,
        h: 1.46,
        arch: 0.05,
        sashes: 1,
        transom: 0,
        bars: [2, 4],
        fw: 0.06,
        surround: 0,
        sill: 0,
        deep: 0.24,
        trim: CREAM,
        frame: '#eceeed',
        room: 'shop',
      },
      fine,
    ),
    group = (f: Face, u0: number, u1: number, v: number) => {
      const s = (u1 - u0 - 3 * 0.56) / 4
      slab(
        out,
        f,
        [u0, v, u1, v + 1.86],
        0.05,
        CREAM,
        [0, 1, 2].map(i => open(arched(slim, u0 + s + 0.28 + i * (0.56 + s), v + 0.2, 0.56, 1.46, 0.05))),
        fine,
      )
      if (!fine) return
      f.block(m, u0 - 0.04, v - 0.03, u1 + 0.04, v + 0.06, 0.04, 0.12, CREAM)
      // the stone runs on under the glass, or light from behind the wall shines through the joint
      f.block(m, u0 + s, v + 0.12, u1 - s, v + 0.206, -0.3, 0.045, CREAM)
    }

  // ---- south front over the terrace
  {
    const { f, L } = south,
      pairs: [number, number, number, number][] = [65.15, 62.35].flatMap((v, r) =>
        (
          [
            [2.22, 2.24, r ? 0 : 1],
            [5.3, 2.2, 0],
            [8.38, 2.24, 0],
            [11.08, 1.25, 0],
            [12.88, 1.25, 0],
            [14.68, 1.25, 0],
            [17.75, 2, r ? 0.85 : 0],
          ] as const
        ).map(([u, w, s]): [number, number, number, number] => [u, v, w, s]),
      ),
      small = windows({ ...W, w: 0.92, h: 1.45, sashes: [1], deep: 0.14, room: 'hall' }, fine)(17.35, 59.12),
      DOOR = [10.35, 57.5, 14.1, 60.75] as const
    upper(f, L, pairs, [behind(0.95, 59, 3.45, 60.86), behind(4.05, 59, 6.5, 60.86), behind(7.05, 59, 9.6, 60.86), behind(...DOOR), small])
    for (const [a, b] of [
      [0.95, 3.45],
      [4.05, 6.5],
      [7.05, 9.6],
    ])
      group(f, a, b, 59)
    slab(
      out,
      f,
      DOOR,
      0.05,
      CREAM,
      [
        deep(
          {
            w: 2.3,
            h: 2.45,
            cols: [
              [
                0.6,
                [
                  [0.5, 'solid'],
                  [0, 'glass'],
                ],
              ],
              [
                0,
                [
                  [2.05, 'leaf'],
                  [0, 'glass'],
                ],
              ],
              [
                0.6,
                [
                  [0.5, 'solid'],
                  [0, 'glass'],
                ],
              ],
            ],
            frame: { mat: 'wood', tint: '#4a3026' },
            fill: { mat: 'wood', tint: '#523529' },
            e: 0.07,
            deep: 0.5,
            side: CREAM,
            room: 'shop',
          },
          fine,
        )(11.0, 58.06),
      ],
      fine,
    )
    // the awning is rolled up in its case
    f.block(m, 1.2, 61.03, 10, 61.27, 0, 0.24, { mat: 'paint', tint: '#6f1f2b' })
    if (fine) {
      f.block(m, 1.2, 60.9, 10, 61.03, 0.19, 0.23, { mat: 'paint', tint: '#7c2431' })
      letters(out, f, 5.35, 61.66, 2.9, 0.42, 'Am Graben', '#d8788f', 0.06)
      tube(m, [f.at(2.9, 62.12, 0.3), f.at(7.8, 62.12, 0.3)], 0.012, 4, LEAD)
      for (const u of [3.3, 4.6, 6, 7.4]) {
        tube(m, [f.at(u, 62.12, 0), f.at(u, 62.12, 0.34)], 0.012, 4, LEAD)
        f.block(m, u - 0.09, 62.04, u + 0.09, 62.14, 0.3, 0.42, LEAD)
      }
      for (const u of [0.7, 3.75, 6.78, 15.85, 18.6]) lamp(out, f, u, 60.25)
      // boards with the menu
      for (const u of [3.62, 10.0]) {
        f.block(m, u - 0.16, 59.35, u + 0.16, 59.95, 0, 0.06, { mat: 'wood', tint: '#3b2a22' })
        f.panel(m, u - 0.13, 59.39, u + 0.13, 59.91, 0.062, { mat: 'paint', tint: '#d9d6c8' })
      }
      pipe(out, f, 0.35, 66.95, 57.95, 0.85, { mat: 'paint', tint: '#5a5553' })
      pipe(out, f, L - 0.3, 66.95, 57.9, 0.85, { mat: 'paint', tint: '#5a5553' })
    }
    tent(out, f, 10.3, 13.35, 0.35, 3.15, fine)
    // the long band of dormers
    const n = 11,
      a = 3.55,
      b = 16.45,
      step = (b - a - 0.3) / n
    dormerLean(
      out,
      f,
      { at: 0, eave: EAVE, tan },
      {
        u0: a,
        u1: b,
        v0: 68.1,
        v1: 69.28,
        rise: 0.6,
        front: BROWN,
        cheek: { mat: 'roof-tile', tint: '#8e4a3a' },
        tile: ROOF,
        soffit: BROWN,
        over: 0.3,
        list: Array.from({ length: n }, (_, i) =>
          windows({ ...W, w: 0.98, h: 0.92, sashes: [1], side: BROWN, deep: 0.03, e: 0.07 }, fine)(a + 0.15 + (i + 0.5) * step, 68.22),
        ),
        gutter: LEAD,
      },
      fine,
    )
    for (const [u, s] of [
      [1.95, 1.0],
      [4.2, 3.6],
      [7.4, 3.6],
      [10.7, 3.6],
      [14.15, 3.5],
    ])
      roofWindow(out, f, u, s, EAVE, tan, 0.62, 0.95)
  }
  // ---- west front on the pavement of Schlossplatz
  {
    const { f, L } = west,
      rows: [number, number, number, number][] = [65.13, 62.35].flatMap(v =>
        (
          [
            [3.15, 2.2],
            [6.42, 1.84],
            [9.62, 2.1],
          ] as const
        ).map(([u, w]): [number, number, number, number] => [u, v, w, 0]),
      ),
      E = [5.28, 57.5, 7.55, 60.84] as const
    upper(f, L, rows, [behind(1.75, 59, 4.35, 60.86), behind(...E), behind(8.15, 59, 10.75, 60.86)])
    group(f, 1.75, 4.35, 59)
    group(f, 8.15, 10.75, 59)
    // the porch: a flat arch of cream stone, two metres deep, the door at its back
    const way = new Part(),
      h = (g: Face, u: number, v: number) => arched(way, u, v, 1.9, 2.5, 0.16).ring(g, u, v)
    slab(out, f, E, 0.05, CREAM, [open({ u: 6.42, v: 58.16, part: way, ring: h })], fine)
    if (fine) {
      // the arch goes 40 centimetres deep, the lobby behind it has a level ceiling
      const [near, far] = [0.05, -0.38].map(d => h(new Face(f.at(0, 0, d), f.n, f.t), 6.42, 58.16))
      near.forEach((a, i) => {
        const k = (i + 1) % near.length
        if (i) m.face([a, far[i], far[k], near[k]].reverse(), CREAM)
      })
      const back = recess(
        out,
        new Face(f.at(0, 0, -0.34), f.n, f.t),
        5.36,
        58.16,
        7.48,
        60.74,
        1.26,
        { mat: 'plaster', tint: '#f3ead0' },
        { mat: 'stone', tint: '#8c8578' },
      )
      out.on(
        back,
        grid(
          {
            w: 2.12,
            h: 2.58,
            cols: [
              [
                0.38,
                [
                  [2.05, 'glass'],
                  [0, 'glass'],
                ],
              ],
              [
                0,
                [
                  [2.05, 'leaf'],
                  [0, 'glass'],
                ],
              ],
              [
                0.38,
                [
                  [2.05, 'glass'],
                  [0, 'glass'],
                ],
              ],
            ],
            frame: { mat: 'paint', tint: '#e2e1d9' },
            e: 0.07,
            deep: -0.07,
            side: CREAM,
            room: 'hall',
          },
          true,
        ),
        0,
        0,
      )
      // small panes: bars over the glass
      for (const v of [0.7, 1.12, 1.54]) back.block(m, 0.08, v - 0.012, 2.04, v + 0.012, 0.06, 0.1, { mat: 'paint', tint: '#e2e1d9' })
      for (const u of [0.8, 1.06, 1.32]) back.block(m, u - 0.012, 0.3, u + 0.012, 1.95, 0.06, 0.1, { mat: 'paint', tint: '#e2e1d9' })
      soldier(m, f, 5.28, 7.55, 60.85, 0.24, 0.006, '#6a423a')
      f.block(m, 0.55, 59.3, 1.4, 60.42, 0, 0.03, { mat: 'metal', tint: '#8b9497' })
      for (const u of [0.95, 4.72, 7.82, 11.2]) lamp(out, f, u, 60.55)
      letters(out, f, 6.35, 61.68, 2.3, 0.4, 'Am Graben', '#d8788f', 0.06)
      tube(m, [f.at(4.5, 62.1, 0.03), f.at(8.2, 62.1, 0.03)], 0.012, 4, LEAD)
      for (const u of [4.9, 5.9, 6.9, 7.9]) {
        tube(m, [f.at(u - 0.4, 62.12, 0.02), f.at(u, 62.2, 0.4)], 0.01, 4, LEAD)
        f.block(m, u - 0.1, 62.16, u + 0.1, 62.22, 0.34, 0.48, LEAD)
      }
      f.block(m, 4.55, 59.62, 5.05, 60.02, 0, 0.1, { mat: 'paint', tint: '#26282a' })
    } else f.panel(m, 5.47, 58.16, 7.37, 60.66, 0.06, { mat: 'plaster', tint: '#8f8672' })
    const hip = (TOP - G) / 4.45
    dormerLean(
      out,
      f,
      { at: 0, eave: G + OUT * hip, tan: hip },
      {
        u0: 4.75,
        u1: 8.45,
        v0: 68.42,
        v1: 69.66,
        rise: 0.68,
        front: BROWN,
        cheek: { mat: 'roof-tile', tint: '#8e4a3a' },
        tile: ROOF,
        soffit: BROWN,
        over: 0.34,
        list: [0, 1, 2].map(i =>
          windows({ ...W, w: 0.98, h: 0.92, sashes: [1], side: BROWN, deep: 0.03, e: 0.07 }, fine)(5.42 + i * 1.18, 68.54),
        ),
        gutter: LEAD,
      },
      fine,
    )
  }
  // ---- Wilmergasse and the court
  {
    const { f, L } = north,
      rows: [number, number, number, number][] = [65.13, 62.35].flatMap(v =>
        [2.2, 5.3, 8.4, 11.4, 14.4, 17.5].map((u, i): [number, number, number, number] => [u, v, i % 2 ? 1.25 : 2.1, 0]),
      ),
      low = windows({ ...W, w: 1.25, h: 1.1, sashes: [1], room: 'dark' }, fine)
    upper(
      f,
      L,
      rows,
      [2.2, 5.3, 8.4, 14.4, 17.5].map(u => low(u, 59.3)),
    )
    const e = line(SE, NE, 0)
    skin(out, e.f, rect(0, LOW, e.L, EAVE - 0.4), BRICK, [], fine)
    bump(out, e.f, 0, LOW, e.L, EAVE - 0.4)
    for (const [u, s] of [
      [3, 3.5],
      [8, 3.4],
      [12.5, 2.4],
      [15, 3.6],
    ])
      roofWindow(out, f, u, s, EAVE, tan, 0.62, 0.95)
  }
  overhang(out, [NW, SW, SE, NE, NW], EAVE, OUT, tan, BROWN, fine, BROWN, LEAD)
  if (fine)
    for (const [a, b] of [
      [o[0], R0],
      [o[3], R0],
      [o[1], R1],
      [o[2], R1],
      [R0, R1],
    ]) {
      const z = b === R1 && a === R0 ? TOP : G
      tube(
        m,
        [
          [a[0], a[1], z + 0.1],
          [b[0], b[1], TOP + 0.1],
        ],
        0.1,
        6,
        { mat: 'roof-tile', tint: '#8e4838' },
        true,
      )
    }
  const turn = Math.atan2(south.f.t[1], south.f.t[0])
  chimney(out, 37.9, 234.55, 71.5, 74.5, 1.25, 1.0, turn, clinker('#7d5147'), 0)
  if (fine) {
    // a flat hood on the chimney and a dish on the ridge
    const k: V3 = [37.9, 234.55, 74.8],
      hood = new Face(k, [0, 0, 1], [Math.cos(turn), Math.sin(turn), 0])
    hood.block(m, -0.85, -0.7, 0.85, 0.7, 0, 0.06, LEAD)
    for (const [a, b] of [
      [-0.5, -0.4],
      [0.5, -0.4],
      [0.5, 0.4],
      [-0.5, 0.4],
    ])
      tube(m, [hood.at(a, b, -0.3), hood.at(a, b, 0)], 0.025, 4, LEAD)
    tube(
      m,
      [
        [42.5, 231.9, 73.5],
        [42.5, 231.9, 74.5],
      ],
      0.02,
      5,
      { mat: 'metal', tint: '#8f9496' },
    )
    const dish = new Face([42.5, 231.85, 74.45], [0.1, -0.95, 0.3])
    for (const [s, d] of [
      [1, 0],
      [-1, -0.03],
    ])
      m.face(
        Array.from({ length: 14 }, (_, i) => dish.at(Math.cos((s * i * Math.PI) / 7) * 0.38, Math.sin((s * i * Math.PI) / 7) * 0.38, d)),
        { mat: 'paint', tint: '#7e8283' },
      )
  }
  out.put(court(fine), [0, 0, 0])
  return out
}

/** A white tent roof on four posts before the door. */
function tent(out: Part, f: Face, u0: number, u1: number, d0: number, d1: number, fine: boolean) {
  const m = out.m,
    CLOTH: Paint = { mat: 'plaster', tint: '#e9e9e4' },
    [lo, hi, top] = [60.3, 60.62, 61.3],
    c = f.at((u0 + u1) / 2, top, (d0 + d1) / 2),
    q = [
      [u0, d1],
      [u1, d1],
      [u1, d0],
      [u0, d0],
    ] as const
  q.forEach(([u, d], i) => {
    const [x, y] = q[(i + 1) % 4],
      roof = [f.at(u, hi, d), f.at(x, hi, y), c],
      skirt = [f.at(u, lo, d), f.at(x, lo, y), f.at(x, hi, y), f.at(u, hi, d)]
    m.face(roof, CLOTH)
    m.face([...roof].reverse(), { mat: 'plaster', tint: '#c9c9c3' })
    m.face(skirt, CLOTH)
    m.face([...skirt].reverse(), { mat: 'plaster', tint: '#c9c9c3' })
    if (fine) tube(m, [f.at(u, 57.9, d), f.at(u, hi, d)], 0.035, 6, { mat: 'paint', tint: '#d9dbda' }, true)
  })
}

/** The house behind it on Universitätsstraße, brick as well, lower. Its front is set back behind a yard and was seen only from the crossing. */
function court(fine: boolean) {
  const at = ([x, y]: V2, z: number): V3 => [x, y, z],
    A: V2 = [50.14, 227.0],
    B: V2 = [62.63, 224.1],
    C: V2 = [64.78, 233.41],
    D: V2 = [52.27, 236.28],
    r0: V2 = [51.2, 231.64],
    r1: V2 = [63.7, 228.76],
    [E, T] = [66.95, 70.95],
    { f, L } = line(A, B, 0),
    out = house(
      raise(
        'f2',
        LOW,
        [A, B, C, D],
        [
          [at(A, E), at(B, E), at(r1, T), at(r0, T)],
          [at(C, E), at(D, E), at(r0, T), at(r1, T)],
        ],
      ),
      {
        ...BARE,
        style: 'town-brick',
        wall: clinker('#84594d'),
        roof: ROOF,
        eave: 0.45,
        verge: 0.08,
        floors: 3,
        bay: 2.5,
        win: { frame: WHITE, w: 1.3, h: 1.35, sashes: 2 },
      },
      [
        [A, B],
        [D, A],
      ],
      fine,
    ),
    m = out.m,
    W: Win = { w: 1.9, h: 1.35, sashes: [0.5, 0.5], frame: '#eceeee', e: 0.07, deep: 0.12, side: BRICK, sill: LEAD, shutter: '#dcdedc' },
    w = windows(W, fine),
    tall = windows({ ...W, w: 1.9, h: 2.05 }, fine),
    list = [2, 4.9, 7.9, 10.8].flatMap((u, i) => [w(u, 64.35, i === 2 ? 0.3 : 0), tall(u, 61.0, i === 1 ? 0.4 : 0)]),
    low = windows({ ...W, w: 2.1, h: 1.5, room: 'dark' }, fine)
  const all = [...list, ...[2, 4.9, 7.9, 10.8].map(u => low(u, 58.6))]
  skin(out, f, rect(0, LOW, L, E), clinker('#84594d'), all, fine)
  bump(out, f, 0, LOW, L, E)
  // balconies with panes of mint-coloured glass
  f.block(m, 0.3, 60.72, L - 0.3, 60.9, 0, 1.25, { mat: 'concrete', tint: '#b9b7ae' })
  const MINT: Paint = { mat: 'paint', tint: '#a9c9bd' }
  for (let u = 0.34; u < L - 1; u += 1.02) f.block(m, u, 60.95, u + 0.96, 61.85, 1.2, 1.22, MINT)
  if (fine) {
    f.block(m, 0.3, 61.87, L - 0.3, 61.91, 1.18, 1.24, { mat: 'metal', tint: '#a5a9aa' })
    odd(out, f, [0, 57.9, L, 66.4], all, 0.4, ODD)
    foot(out, f, L, 0.5)
  }
  dormerLean(
    out,
    f,
    { at: 0, eave: E, tan: 0.85 },
    {
      u0: 2.4,
      u1: 9.4,
      v0: 67.4,
      v1: 68.5,
      rise: 0.4,
      front: BROWN,
      cheek: BROWN,
      tile: ROOF,
      soffit: BROWN,
      over: 0.25,
      list: [0, 1, 2, 3, 4, 5].map(i =>
        windows({ ...W, w: 0.95, h: 0.85, sashes: [1], side: BROWN, deep: 0.03 }, fine)(3.05 + i * 1.14, 67.52, i % 3 ? 0 : 1),
      ),
    },
    fine,
  )
  overhang(out, [A, B], E, 0.45, 0.85, BROWN, fine, BROWN, LEAD)
  overhang(out, [C, D], E, 0.45, 0.85, BROWN, fine, BROWN, LEAD)
  return out
}
