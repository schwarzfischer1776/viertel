// The west side of Berliner Platz from Windthorststraße to Herwarthstraße: a long office block in white and dark bands, a grey house with a
// dark shaft, a house of pale concrete, a house of white bars and brick, and the brick house at the corner.
//
// MEASURED: outlines and heights from the survey; storeys, windows and their order from street photos (Mapillary 2025 and 2026, one Commons
// photo of the corner). ASSUMED: widths of single windows (about 0.2 m), everything towards the yards.
// LEFT OUT: the names of shops and hotels, which are brands. The names on the boards are invented.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { awning, clinker, gridAt, house, letters, line, pipe, rect, skin, windows, type Field } from './fronts.ts'
import { axes, board, canopy, DARK, flag, front, parapet, rails, shop, SOOT, TIN } from './haus.ts'
import { PLANS } from './plans.ts'
import { turm } from './turm.ts'

const Z = 58.9,
  WHITE: Paint = { mat: 'plaster', tint: '#d9d5cb' },
  BAND: Paint = { mat: 'paint', tint: '#36383b' },
  ROOF: Paint = { mat: 'roof-flat', tint: '#596168' }

/** White bands, and between them dark ones with groups of windows. `groups`: left edge and number of lights, each 0.86 m wide. */
function bands(
  out: Part,
  a: V2,
  b: V2,
  z: number,
  o: {
    from: number
    to: number
    groups: readonly (readonly [number, number])[]
    rows: number
    v0: number
    pitch: number
    top: number
    seed: number
  },
  fine: boolean,
) {
  const { f, L } = line(a, b, z),
    cols: [number, [number, Field][]][] = []
  let u = o.from
  for (const [g, n] of o.groups) {
    if (g - u > 0.02) cols.push([g - u, [[0, 'solid']]])
    for (let i = 0; i < n; i++) cols.push([0.88, [[0, 'glass']]])
    u = g + n * 0.88
  }
  if (o.to - u > 0.02) cols.push([0, [[0, 'solid']]])
  const list = Array.from({ length: o.rows }, (_, j) =>
    gridAt(
      {
        w: o.to - o.from,
        h: 1.5,
        cols,
        frame: DARK,
        e: 0.075,
        deep: 0.1,
        side: WHITE,
        fill: BAND,
        sill: TIN,
        ledge: [0.04, 0.03, 0],
        room: 'office',
        seed: o.seed + j,
      },
      fine,
    )(o.from, o.v0 + j * o.pitch),
  )
  skin(out, f, rect(0, o.v0 - 1.05, L, o.top), WHITE, list, fine, 0, 0.3)
  if (fine)
    for (let j = 0; j < o.rows; j++)
      for (let u = 5.3; u < L; u += 5.34)
        f.panel(out.m, u - 0.005, o.v0 + 1.53 + j * o.pitch, u + 0.005, o.v0 - 0.05 + (j + 1) * o.pitch, 0.004, {
          mat: 'plain',
          tint: '#9b978d',
        })
  f.block(out.m, 0, o.top, L, o.top + 0.12, -0.3, 0.06, TIN)
  return { f, L }
}

function offices(out: Part, fine: boolean) {
  const S: V2 = [81.62, 74.67],
    M: V2 = [89.33, 88.78],
    N: V2 = [106.19, 121.57],
    NW: V2 = [93.89, 126.81],
    W: V2 = [66.13, 138.63],
    SW: V2 = [59.29, 126.56],
    edit = { style: 'block-60s', wall: WHITE, roof: ROOF, shop: [] }
  out.put(
    house(
      PLANS.zeile,
      edit,
      [
        [S, M],
        [M, N],
        [N, NW],
      ],
      fine,
    ),
    [0, 0, 0],
  )
  out.put(
    house(
      PLANS.zeileWest,
      edit,
      [
        [NW, W],
        [W, SW],
      ],
      fine,
    ),
    [0, 0, 0],
  )
  const row = { rows: 5, v0: 5.25, pitch: 2.9, top: 19.45 }
  bands(
    out,
    S,
    M,
    Z,
    {
      ...row,
      from: 0.15,
      to: 15.95,
      groups: [
        [0.5, 4],
        [6.0, 3],
        [11.4, 3],
      ],
      seed: 1,
    },
    fine,
  )
  bands(
    out,
    M,
    N,
    Z,
    {
      ...row,
      from: 0,
      to: 32,
      groups: [
        [0.9, 3],
        [6.3, 3],
        [11.7, 3],
        [17.1, 3],
        [22.5, 3],
        [27.9, 4],
      ],
      seed: 9,
    },
    fine,
  )
  // the end towards Windthorststraße is closed
  const e = front(out, N, NW, Z, { top: 19.57, wall: WHITE, v0: 4.3 }, fine)
  if (fine)
    for (const u of [2.2, 5.6, 9, 12])
      for (const v of [7.6, 10.4, 13.2, 16])
        e.f.block(out.m, u - 0.05, v - 0.05, u + 0.05, v + 0.05, 0, 0.03, { mat: 'paint', tint: '#a9a59b' })
  bands(
    out,
    NW,
    W,
    Z + 0.1,
    {
      rows: 4,
      v0: 5.15,
      pitch: 2.85,
      top: 15.9,
      from: 0.15,
      to: 21.3,
      groups: [
        [0.5, 3],
        [5.0, 3],
        [9.5, 3],
        [14, 3],
        [18.5, 3],
      ],
      seed: 21,
    },
    fine,
  )
  const w = line(NW, W, Z + 0.1),
    pair = windows({ w: 2.5, h: 1.5, sashes: [1, 1, 1], frame: '#e6e7e4', side: WHITE, sill: TIN, room: 'office' }, fine)
  void w
  const g = line(W, SW, Z + 0.3)
  skin(
    out,
    g.f,
    rect(0, 4.2, g.L, 15.8),
    WHITE,
    [0, 1, 2, 3].flatMap(j => [3.4, 8].map(u => pair(u, 5.1 + j * 2.85))),
    fine,
    0,
    0.3,
  )

  // ground floor: dark fascia with pale names, a thin canopy, shop windows between black piers
  const kinds: Field[][] = [
      ['show', 'leaf', 'show'],
      ['show', 'show', 'leaf'],
      ['glass', 'leaf', 'glass'],
      ['show', 'show', 'show'],
    ],
    goods = ['books', 'food', 'cloth', 'pots', 'plants', 'cloth', 'food', 'books'] as const,
    shops = (a: V2, b: V2, z: number, n: number, names: readonly (readonly [string, string])[], seed: number, h = 3.2) => {
      const { L } = line(a, b, z),
        s = L / n,
        list = Array.from({ length: n }, (_, i) =>
          shop(
            {
              u0: i * s + 0.22,
              u1: (i + 1) * s - 0.22,
              h,
              cols: kinds[(i + seed) % 4].map(k => [k === 'leaf' ? 1.05 : 0, k] as const),
              goods: goods[(i + seed) % 8],
              wall: ['#b5aea0', '#4b4036', '#c9c2b4', '#77858a'][(i + seed) % 4],
              lamps: true,
              seed: seed + i,
            },
            fine,
          ),
        ),
        { f } = front(out, a, b, z, { top: 4.25, wall: { mat: 'paint', tint: '#2c2e31' }, list }, fine)
      f.block(out.m, 0, 3.42, L, 4.22, 0, 0.12, { mat: 'paint', tint: '#232528' })
      canopy(out, f, 0, L, 3.28, 0.13, 1.15, { mat: 'paint', tint: '#3a3d40' }, { mat: 'paint', tint: '#8b8d8c' }, fine)
      names.forEach(
        ([t, c], i) =>
          t && letters(out, f, (i + 0.5) * (L / names.length), 3.82, Math.min(L / names.length - 0.5, t.length * 0.3), 0.42, t, c, 0.14),
      )
      return f
    }
  shops(
    S,
    M,
    Z + 0.25,
    3,
    [
      ['Druck & Kopie', '#e7e8e5'],
      ['Reisebüro', '#e7c94a'],
    ],
    0,
  )
  shops(
    M,
    N,
    Z + 0.1,
    7,
    [
      ['Optik am Platz', '#e9ebe8'],
      ['Nagelstudio', '#e36aa0'],
      ['ASIA IMBISS', '#e5552e'],
      ['Friseur', '#e9ebe8'],
      ['Zeitungen Tabak', '#e7c94a'],
    ],
    2,
  )
  shops(
    N,
    NW,
    Z,
    2,
    [
      ['Fotofix', '#e8c11c'],
      ['Backstube', '#e9ebe8'],
    ],
    5,
  )
  const q = shops(
    NW,
    W,
    Z + 0.1,
    6,
    [
      ['SCHUHE', '#e9ebe8'],
      ['Modehaus Aa', '#e9ebe8'],
      ['Café Linde', '#e9ebe8'],
      ['Naschwerk', '#ef8fb4'],
    ],
    3,
  )
  q.block(out.m, 23, 3.42, 30.1, 4.22, 0.12, 0.14, { mat: 'paint', tint: '#3b3134' })
  shops(
    W,
    SW,
    Z + 0.3,
    2,
    [
      ['Naschwerk', '#ef8fb4'],
      ['', ''],
    ],
    7,
  )
}

/** Grey sheets with small square windows, a black box of slanted cheeks over the doors, and a dark ribbed shaft beside it. */
function grey(out: Part, fine: boolean) {
  const S: V2 = [76.17, 65.18],
    N: V2 = [81.62, 74.67],
    m = out.m,
    SHEET: Paint = { mat: 'paint', tint: '#a4a7ab' }
  out.put(
    house(
      PLANS.bp13,
      { style: 'block-60s', wall: { mat: 'plaster', tint: '#c9c5bb' }, roof: { mat: 'roof-slate', tint: '#4d5054' }, shop: [] },
      [[S, N]],
      fine,
    ),
    [0, 0, 0],
  )
  const win = windows(
      { w: 1.14, h: 1.18, frame: '#3b4044', side: SHEET, sill: TIN, deep: 0.12, e: 0.05, room: 'office', shutter: '#d5d8d8' },
      fine,
    ),
    list = [0, 1, 2, 3].flatMap(j => [1.25, 3.3, 5.35, 7.35].map((u, i) => win(u, 7.55 + j * 2.86, (i * 5 + j * 3) % 7 === 0 ? 0.3 : 0))),
    { f, L } = front(out, S, N, Z + 0.35, { top: 18.9, wall: SHEET, v0: 6.55, list }, fine)
  if (fine) for (let v = 7.35; v < 18.6; v += 1.43) f.panel(m, 0, v - 0.006, 8.45, v + 0.006, 0.004, SOOT)
  f.block(m, -0.02, 18.9, 8.5, 19.02, -0.3, 0.07, TIN)
  // the shaft: sheets with upright folds
  const SHAFT: Paint = { mat: 'metal', tint: '#565c63' }
  f.block(m, 8.5, 0, L, 20.3, -0.2, 0.12, SHAFT)
  if (fine) for (let u = 8.55; u < L - 0.03; u += 0.11) f.block(m, u, 0.1, u + 0.05, 20.28, 0.12, 0.15, SHAFT)
  // the box: five cheeks that lean against each other
  f.block(m, 0, 6.35, 8.5, 6.55, -0.05, 0.55, BAND)
  f.panel(m, 0, 3.5, 8.5, 6.4, 0.02, SOOT)
  for (let i = 0; i < 5; i++) {
    const a = i * 1.7
    m.paint({ mat: 'paint', tint: '#2b2d30' })
    m.face([f.at(a, 3.5, 0.5), f.at(a + 1.2, 3.5, 0.05), f.at(a + 1.2, 6.36, 0.05), f.at(a, 6.36, 0.5)])
    m.face([f.at(a + 1.2, 3.5, 0.05), f.at(a + 1.7, 3.5, 0.5), f.at(a + 1.7, 6.36, 0.5), f.at(a + 1.2, 6.36, 0.05)], {
      mat: 'paint',
      tint: '#46494d',
    })
  }
  m.face([f.at(0, 3.5, 0), f.at(8.5, 3.5, 0), f.at(8.5, 3.5, 0.5), f.at(0, 3.5, 0.5)], SOOT)
  const list2 = [
    shop(
      {
        u0: 0.4,
        u1: 4.1,
        h: 3.0,
        cols: [
          [0, 'glass'],
          [1.05, 'leaf'],
          [1.05, 'leaf'],
        ],
        room: 'office',
        over: 0.5,
      },
      fine,
    ),
    shop(
      {
        u0: 4.7,
        u1: 8.1,
        h: 3.0,
        cols: [
          [0, 'show'],
          [0, 'show'],
        ],
        goods: 'none',
        wall: '#6fae52',
        lamps: true,
      },
      fine,
    ),
  ]
  front(out, S, N, Z + 0.35, { top: 3.5, wall: { mat: 'paint', tint: '#4a4d50' }, list: list2 }, fine)
  letters(out, f, 2.4, 3.27, 2.6, 0.24, 'Kundenzentrum', '#eef0ee', 0.06)
}

/** Pale concrete with long windows in black frames, and a heavy ribbed shaft in front of it. Two houses that were built as one. */
function concrete(out: Part, fine: boolean) {
  const A: V2 = [61.94, 39.35],
    B: V2 = [66.73, 47.48],
    C: V2 = [67.34, 47.19],
    D: V2 = [77.37, 64.48],
    m = out.m,
    PLATE: Paint = { mat: 'concrete', tint: '#85837d' },
    RAW: Paint = { mat: 'concrete', tint: '#77756f' },
    edit = { style: 'block-60s', wall: { mat: 'plaster', tint: '#c9c4b8' } as Paint, roof: ROOF, shop: [] }
  out.put(
    house(
      PLANS.hw1,
      edit,
      [
        [
          [59.6, 40.85],
          [65.53, 52.46],
        ],
      ],
      fine,
    ),
    [0, 0, 0],
  )
  out.put(
    house(
      PLANS.bp11,
      edit,
      [
        [
          [65.23, 52.64],
          [73.32, 66.81],
        ],
      ],
      fine,
    ),
    [0, 0, 0],
  )
  // the survey has the thick front of these two houses as a building of its own
  out.put(
    house(
      PLANS.erker,
      { ...edit, style: 'garage' },
      [
        [A, B],
        [C, D],
        [
          [76.17, 65.18],
          [64.32, 45.69],
        ],
        [
          [64.32, 45.69],
          [60.7, 40.16],
        ],
      ],
      fine,
    ),
    [0, 0, 0],
  )
  const strip = (n: number, w: number, seed: number) =>
      gridAt(
        {
          w,
          h: 1.48,
          cols: Array.from({ length: n }, (): [number, [number, Field][]] => [0, [[0, 'glass']]]),
          frame: { mat: 'paint', tint: '#2c2e30' },
          e: 0.11,
          deep: 0.08,
          side: BAND,
          sill: BAND,
          ledge: [0.06, 0.05, 0.02],
          room: 'home',
          seed,
        },
        fine,
      ),
    long = strip(6, 9.3, 5),
    short = strip(1, 1.75, 6),
    mid = strip(3, 4.6, 7),
    R = 2.9,
    V = 5.65,
    five = [0, 1, 2, 3, 4]
  const c = front(
      out,
      C,
      D,
      Z + 0.45,
      { top: 20.9, wall: PLATE, v0: 3.9, list: five.flatMap(j => [long(2.9, V + j * R), short(13.7, V + j * R)]) },
      fine,
    ),
    a = front(out, A, B, Z + 0.6, { top: 19.6, wall: PLATE, v0: 3.9, list: five.flatMap(j => [mid(2.1, V + j * R)]) }, fine)
  if (fine)
    for (const [q, us] of [
      [c, [2.4, 12.9, 16.2]],
      [a, [1.5, 7.3]],
    ] as const) {
      for (const u of us) q.f.panel(m, u - 0.008, 3.9, u + 0.008, 19.5, 0.004, SOOT)
      for (const j of five) q.f.panel(m, 0, V - 0.72 + j * R, q.L, V - 0.706 + j * R, 0.004, { mat: 'plain', tint: '#8d897f' })
      for (const j of five)
        for (let u = 0.8; u < q.L; u += 2.3)
          q.f.block(m, u - 0.03, V - 1.1 + j * R, u + 0.03, V - 1.04 + j * R, 0, 0.02, { mat: 'plain', tint: '#7d796f' })
    }
  c.f.block(m, 0, 20.9, c.L, 21.05, -0.4, 0.06, TIN)
  a.f.block(m, 0, 19.6, a.L, 19.75, -0.4, 0.06, TIN)
  // the shaft between them: boards have left their pattern in the concrete
  c.f.block(m, -1.3, 4.1, 2.0, 21.9, -0.3, 0.85, RAW)
  if (fine) for (let u = -1.25; u < 1.97; u += 0.16) c.f.block(m, u, 4.15, u + 0.07, 21.85, 0.85, 0.89, RAW)
  c.f.block(m, -1.3, 17.6, 2.0, 21.9, 0.85, 1.25, { mat: 'concrete', tint: '#8a8780' })
  flag(out, c.f, 2.25, 7.2, 15.2, 1.05, { mat: 'paint', tint: '#dcd9cf' }, 'HOTEL', '#b69a4f', fine, 0.2)
  // shops
  const list = [
    shop(
      {
        u0: 0.4,
        u1: 3.4,
        h: 2.9,
        cols: [
          [0, 'leaf'],
          [0, 'leaf'],
        ],
        over: 0.5,
        room: 'hall',
      },
      fine,
    ),
    shop(
      {
        u0: 4.0,
        u1: 11.2,
        h: 2.9,
        cols: [
          [0, 'show'],
          [0, 'show'],
          [1.05, 'leaf'],
          [0, 'show'],
        ],
        goods: 'food',
        wall: '#8a3b2a',
        lamps: true,
      },
      fine,
    ),
    shop(
      {
        u0: 11.8,
        u1: c.L - 0.4,
        h: 2.9,
        cols: [
          [0, 'show'],
          [1.05, 'leaf'],
          [0, 'show'],
        ],
        goods: 'pots',
        wall: '#b5afa2',
        lamps: true,
      },
      fine,
    ),
  ]
  const raw: Paint = { mat: 'concrete', tint: '#85827a' }
  front(out, C, D, Z + 0.45, { top: 3.9, wall: raw, list }, fine)
  front(
    out,
    A,
    B,
    Z + 0.6,
    {
      top: 3.9,
      wall: raw,
      list: [
        shop(
          {
            u0: 0.4,
            u1: a.L - 0.5,
            h: 2.9,
            cols: [
              [0, 'show'],
              [0, 'show'],
              [1.05, 'leaf'],
              [0, 'show'],
            ],
            goods: 'plants',
            lamps: true,
            wall: '#56654e',
          },
          fine,
        ),
      ],
    },
    fine,
  )
  canopy(out, c.f, 0, c.L, 3.1, 0.2, 1.25, { mat: 'paint', tint: '#4b4d4e' }, { mat: 'paint', tint: '#7d7f7e' }, fine)
  canopy(out, a.f, 0, a.L, 3.1, 0.2, 1.25, { mat: 'paint', tint: '#4b4d4e' }, { mat: 'paint', tint: '#7d7f7e' }, fine)
  letters(out, c.f, 7.6, 4.3, 5.6, 0.95, 'KEBAPHAUS', '#a81f26', 0.12)
  letters(out, c.f, 15.6, 4.25, 4.4, 0.6, 'Spielecke', '#3d4f9e', 0.1)
  letters(out, a.f, 4.5, 4.25, 4.6, 0.62, 'Blumen Lore', '#4d7a3c', 0.1)
}

/** White bars across and upright, brick in the fields below the windows, dormers hung with red tiles. */
function bars(out: Part, fine: boolean) {
  const S: V2 = [53.47, 29.32],
    N: V2 = [60.7, 40.16],
    brick = clinker('#7c4a3a'),
    bar: Paint = { mat: 'plaster', tint: '#dcd8ce' }
  out.put(
    house(
      PLANS.hw3,
      { style: 'town-brick', wall: brick, roof: { mat: 'roof-tile', tint: '#7d4434' }, shop: [], dormers: 'flat' },
      [[S, N]],
      fine,
    ),
    [0, 0, 0],
  )
  const { f, L } = line(S, N, Z + 0.75),
    n = 5,
    w = (L - 0.3) / n,
    R = 2.92,
    win = windows(
      {
        w: w - 0.34,
        h: 1.62,
        sashes: [1, 1],
        frame: '#e9e9e5',
        side: bar,
        sill: TIN,
        deep: 0.1,
        e: 0.065,
        room: 'home',
        shutter: '#dad8d0',
      },
      fine,
    )
  skin(
    out,
    f,
    rect(0, 3.9, L, 18.6),
    brick,
    [0, 1, 2, 3, 4].flatMap(j => axes(0.15, L - 0.15, n).map((u, i) => win(u, 4.95 + j * R, (i * 3 + j * 5) % 11 === 0 ? 0.5 : 0))),
    fine,
  )
  for (let i = 0; i <= n; i++) f.block(out.m, 0.15 + i * w - 0.15, 3.9, 0.15 + i * w + 0.15, 18.25, 0, 0.07, bar)
  for (let j = 0; j <= 5; j++) f.block(out.m, 0, 4.95 + j * R - 1.06, L, 4.95 + j * R - 0.9, 0, 0.055, bar)
  for (let j = 0; j < 5; j++) f.block(out.m, 0, 4.95 + j * R + 1.63, L, 4.95 + j * R + 1.76, 0, 0.055, bar)
  f.block(out.m, 0, 18.55, L, 18.72, -0.2, 0.42, TIN)
  const list = [
    shop(
      {
        u0: 0.35,
        u1: 4.3,
        h: 2.85,
        cols: [
          [0, 'show'],
          [1, 'leaf'],
        ],
        goods: 'food',
        wall: '#6a5646',
        lamps: true,
      },
      fine,
    ),
    shop(
      {
        u0: 4.7,
        u1: 8.6,
        h: 2.85,
        cols: [
          [0, 'show'],
          [1, 'leaf'],
          [0, 'show'],
        ],
        goods: 'books',
        wall: '#a8a294',
        lamps: true,
      },
      fine,
    ),
    shop(
      {
        u0: 9.0,
        u1: L - 0.35,
        h: 2.85,
        cols: [
          [1, 'leaf'],
          [0, 'show'],
        ],
        goods: 'cloth',
        wall: '#6d7f71',
        lamps: true,
      },
      fine,
    ),
  ]
  front(out, S, N, Z + 0.75, { top: 3.9, wall: { mat: 'stone', tint: '#a79d8b' }, list }, fine)
  board(out, f, 0.3, 4.4, 2.98, 3.6, 0.15, { mat: 'paint', tint: '#6d5f8e' }, 'KIOSK', '#f0eef3', fine)
  board(out, f, 4.6, 8.7, 2.98, 3.6, 0.15, { mat: 'paint', tint: '#e5e2d6' }, 'Reinigung', '#4c8a3a', fine)
  board(out, f, 8.9, L - 0.2, 2.98, 3.6, 0.15, { mat: 'paint', tint: '#47804a' }, 'Naturkost', '#edf2dd', fine)
  if (fine) awning(out, f, 0.5, 4.2, 2.95, 0.55, 1.3, { mat: 'paint', tint: '#b8442f' }, fine)
}

/** The corner house: brick in large fields with white plaster strips between them, balconies over the street. */
function corner(out: Part, fine: boolean) {
  const W: V2 = [33.38, 26.17],
    S: V2 = [46.29, 18.87],
    E: V2 = [52.94, 28.55],
    m = out.m,
    brick = clinker('#7c4a3a'),
    white: Paint = { mat: 'plaster', tint: '#dfdbd1' },
    TOP = 19.1,
    z = Z + 0.8,
    R = 2.92,
    V = 4.75,
    five = [0, 1, 2, 3, 4]
  out.put(
    house(
      PLANS.hw9,
      { style: 'town-brick', wall: brick, roof: { mat: 'roof-tile', tint: '#83432f' }, shop: [], dormers: 'flat' },
      [
        [W, S],
        [S, E],
      ],
      fine,
    ),
    [0, 0, 0],
  )
  const win = (w: number, h: number, n: number, side: Paint) =>
      windows(
        {
          w,
          h,
          sashes: Array.from({ length: n }, () => 1),
          frame: '#efefeb',
          side,
          sill: TIN,
          deep: 0.1,
          e: 0.075,
          room: 'home',
          shutter: '#dedbd2',
        },
        fine,
      ),
    [single, stair, pair, door] = [win(1.28, 1.62, 1, brick), win(1.95, 2.15, 2, white), win(1.75, 1.9, 2, brick), win(1.9, 2.3, 2, white)],
    shut = (i: number, j: number) => ((i * 5 + j * 7) % 9 === 0 ? 0.55 : 0)
  // towards Herwarthstraße
  const a = line(W, S, z)
  skin(out, a.f, rect(0, 3.55, 0.4, TOP), brick, [], fine, 0.02)
  skin(
    out,
    a.f,
    rect(0.4, 3.55, 3.5, TOP),
    white,
    five.map(j => stair(1.95, V - 0.35 + j * R)),
    fine,
  )
  skin(
    out,
    a.f,
    rect(3.5, 3.55, 10.0, 18.3),
    brick,
    five.flatMap(j => [4.75, 6.75, 8.8].map((u, i) => single(u, V + j * R, shut(i, j)))),
    fine,
    0.02,
  )
  skin(out, a.f, rect(10.0, 3.55, 13.6, 18.3), brick, [], fine, 0.02)
  skin(out, a.f, rect(3.5, 18.3, 13.6, TOP), white, [], fine)
  skin(out, a.f, rect(13.6, 3.55, 14.2, TOP), white, [], fine)
  skin(out, a.f, rect(14.2, 3.55, a.L, TOP), brick, [], fine, 0.03)
  // towards the square
  const b = line(S, E, z)
  skin(out, b.f, rect(0, 3.55, 0.75, TOP), brick, [], fine, 0.03)
  skin(out, b.f, rect(0.75, 3.55, 1.55, TOP), white, [], fine)
  skin(
    out,
    b.f,
    rect(1.55, 3.55, 6.0, 18.3),
    brick,
    five.map(j => pair(3.75, V - 0.1 + j * R, shut(j, 2))),
    fine,
    0.02,
  )
  skin(out, b.f, rect(1.55, 18.3, 6.0, TOP), white, [], fine)
  skin(
    out,
    b.f,
    rect(6.0, 3.55, 10.4, TOP),
    white,
    five.map(j => door(8.1, V - 0.45 + j * R, shut(j, 5))),
    fine,
  )
  skin(out, b.f, rect(10.4, 3.55, b.L, TOP), brick, [], fine, 0.02)
  const white2: Paint = { mat: 'paint', tint: '#d9d8d2' }
  for (const j of five.slice(1)) {
    const v = V - 0.62 + j * R
    b.f.block(m, 6.05, v - 0.16, 10.35, v, 0, 1.3, { mat: 'concrete', tint: '#bdb8ad' })
    parapet(out, b.f, 6.1, 10.3, v + 0.06, 1.28, 0.95, white2, fine)
  }
  for (const q of [a, b]) {
    q.f.block(m, -0.1, TOP, q.L + 0.1, TOP + 0.2, -0.2, 0.5, { mat: 'paint', tint: '#d8d5cb' })
    out.hit.face([q.f.at(0, -0.3), q.f.at(q.L, -0.3), q.f.at(q.L, 4), q.f.at(0, 4)], 'plain')
  }
  pipe(out, a.f, 0.45, TOP, 0.1)
  // the pub in the ground floor: pale stone, small panes, a dark hood along both streets
  const stone: Paint = { mat: 'stone', tint: '#b9ab90' },
    pane = (u0: number, w: number, k: 'glass' | 'leaf', s: number) =>
      gridAt(
        {
          w,
          h: k === 'leaf' ? 2.5 : 1.75,
          cols:
            k === 'leaf'
              ? [[0, [[0, 'leaf']]]]
              : [
                  [
                    0,
                    [
                      [0, 'glass'],
                      [0.5, 'glass'],
                    ],
                  ],
                  [
                    0,
                    [
                      [0, 'glass'],
                      [0.5, 'glass'],
                    ],
                  ],
                ],
          frame: { mat: 'paint', tint: '#e5e0d2' },
          deep: 0.12,
          side: stone,
          sill: k === 'leaf' ? undefined : stone,
          room: 'shop',
          seed: s,
        },
        fine,
      )(u0, k === 'leaf' ? 0.1 : 0.85)
  front(
    out,
    W,
    S,
    z,
    {
      top: 3.55,
      wall: stone,
      list: [
        pane(1.0, 1.9, 'glass', 1),
        pane(3.9, 1.7, 'glass', 2),
        pane(6.6, 1.25, 'leaf', 3),
        pane(8.8, 1.8, 'glass', 4),
        pane(11.4, 1.8, 'glass', 5),
      ],
    },
    fine,
  )
  front(
    out,
    S,
    E,
    z,
    {
      top: 3.55,
      wall: stone,
      list: [pane(1.2, 1.6, 'glass', 6), pane(3.6, 1.8, 'glass', 7), pane(6.5, 1.1, 'leaf', 8), pane(8.3, 2.2, 'glass', 9)],
    },
    fine,
  )
  for (const [q, u0] of [
    [a, 3.0],
    [b, 0.9],
  ] as const) {
    canopy(
      out,
      q.f,
      u0,
      q.L - (q === a ? 0.9 : 0.1),
      2.95,
      0.22,
      1.0,
      { mat: 'paint', tint: '#33302d' },
      { mat: 'paint', tint: '#5a5048' },
      fine,
    )
    board(out, q.f, u0 + 2.1, u0 + 5.4, 3.2, 4.0, 0.14, { mat: 'paint', tint: '#1f1d1c' }, 'KNEIPE 9', '#e4ddcb', fine, 0.6)
  }
}

/** The lower house beside it in Herwarthstraße: concrete bars, dark green panels, a top floor that stands back behind a balcony. */
function low(out: Part, fine: boolean) {
  const W: V2 = [24.62, 31.13],
    E: V2 = [33.38, 26.17],
    bar: Paint = { mat: 'concrete', tint: '#9c9180' },
    z = Z + 0.9
  out.put(
    house(
      PLANS.hw7,
      { style: 'block-60s', wall: { mat: 'plaster', tint: '#b9b2a4' }, roof: { mat: 'roof-slate', tint: '#575a5e' }, shop: [] },
      [[W, E]],
      fine,
    ),
    [0, 0, 0],
  )
  const { f, L } = line(W, E, z),
    n = 6,
    w = (L - 0.5) / n,
    cell = gridAt(
      {
        w: w - 0.2,
        h: 2.5,
        cols: [
          [
            0,
            [
              [0.72, 'solid'],
              [0, 'glass'],
            ],
          ],
        ],
        frame: { mat: 'paint', tint: '#4a4a44' },
        e: 0.07,
        deep: 0.16,
        side: bar,
        fill: { mat: 'lacquer', tint: '#2f4f4a' },
        room: 'office',
      },
      fine,
    )
  skin(
    out,
    f,
    rect(0, 3.6, L, 14.2),
    bar,
    [0, 1, 2].flatMap(j => Array.from({ length: n }, (_, i) => cell(0.25 + i * w + 0.1, 4.0 + j * 2.95))),
    fine,
  )
  front(
    out,
    W,
    E,
    z,
    {
      top: 3.6,
      wall: bar,
      list: [
        shop(
          {
            u0: 0.4,
            u1: 5.2,
            h: 2.8,
            cols: [
              [0, 'show'],
              [1, 'leaf'],
              [0, 'show'],
            ],
            goods: 'books',
            wall: '#8f8878',
            lamps: true,
          },
          fine,
        ),
        shop(
          {
            u0: 5.7,
            u1: L - 0.4,
            h: 2.8,
            cols: [
              [0, 'show'],
              [1, 'leaf'],
            ],
            goods: 'pots',
            lamps: true,
          },
          fine,
        ),
      ],
    },
    fine,
  )
  board(out, f, 0.3, 5.3, 2.95, 3.5, 0.12, { mat: 'paint', tint: '#36523f' }, 'Buchbinderei', '#e9e4cf', fine)
  f.block(out.m, 0, 12.75, L, 12.95, 0, 0.75, bar)
  rails(out, f, 0.1, L - 0.1, 13.0, 0.66, 0.9, { mat: 'paint', tint: '#d2d3cf' }, fine)
}

export default landmark({
  title: 'Berliner Platz',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Herwarthstra%C3%9Fe_9,_1,_Bahnhof_(Stadtteil),_M%C3%BCnster.jpg',
    'https://www.mapillary.com/app/?pKey=1616115262607203',
    'https://www.mapillary.com/app/?pKey=1139652384490495',
    'https://www.mapillary.com/app/?pKey=955333830297918',
    'https://commons.wikimedia.org/wiki/File:Metropolis_Hochhaus.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster2018_(54).JPG',
    'https://www.mapillary.com/app/?pKey=1610743953466107',
    'Geobasis NRW: building models, aerial picture, height models (dl-de/zero-2-0)',
  ],
  at: [75, 75],
  bearing: 180, // the program works in the block's own axes
  z: Z,
  build({ fine }) {
    const out = new Part()
    offices(out, fine)
    grey(out, fine)
    concrete(out, fine)
    bars(out, fine)
    corner(out, fine)
    low(out, fine)
    out.put(turm(fine), [0, 0, 0])
    // the survey cuts the fronts of two houses into seven strips; the houses stand here in one piece, this is the roof over the strips
    out.m.face(
      (
        [
          [59.6, 40.85],
          [60.7, 40.16],
          [64.32, 45.69],
          [67.71, 51.12],
          [72.2, 58.43],
          [76.17, 65.18],
          [73.32, 66.81],
          [65.53, 52.46],
        ] as V2[]
      ).map(([x, y]): V3 => [x, y, 78.5]),
      'roof-flat',
    )
    return new Part().put(out, [-75, -75, -Z])
  },
})
