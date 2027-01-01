// The west side of Bahnhofstraße opposite the station, from the hotel tower at the corner of Windthorststraße to the corner in the north:
// hotel, its lower wing, a house with a thin glass front, the variety theatre, a house of brick bands, and the last house before the building site.
//
// MEASURED: outlines and heights from the survey. Storeys, bays and colours counted and compared in street photos (Mapillary 2026, 2022; two
// Commons photos of the hotel). ASSUMED: the front of the northernmost house, of which nobody has a free photo; yards behind the houses.
// LEFT OUT: names of hotel, theatre and shops, which are brands. The names on the boards are invented.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, random, tube } from '../../../../../kit/shapes.ts'
import { awning, clinker, gridAt, house, letters, line, pipe, rect, skin, windows } from './fronts.ts'
import { axes, board, canopy, flag, front, lid, PLASTIC, shop, slabs, SOOT, TIN } from './haus.ts'
import { PLANS } from './plans.ts'

const Z = 58.95,
  STONE: Paint = { mat: 'stone', tint: '#c3ab85' },
  BRONZE: Paint = { mat: 'paint', tint: '#3d3833' },
  OCHRE = ['#c9ab7b', '#bd9a68', '#d2ba91', '#b58d5c', '#c6a878', '#a98a63', '#cdb389'],
  FLOOR = 3.05

/** A front of stone bars: `n` bays between u0 and u1, each with a wide dark window in three parts over a dark panel. */
function raster(
  out: Part,
  a: V2,
  b: V2,
  z: number,
  o: { u0: number; u1: number; n: number; v0: number; rows: number; top: number; from?: number },
  fine: boolean,
) {
  const { f, L } = line(a, b, z),
    w = (o.u1 - o.u0) / o.n,
    cell = gridAt(
      {
        w: w - 0.27,
        h: FLOOR - 0.42,
        cols: [
          [
            0.62,
            [
              [0.92, 'solid'],
              [0, 'glass'],
            ],
          ],
          [
            0,
            [
              [0.92, 'solid'],
              [0, 'glass'],
            ],
          ],
          [
            0.62,
            [
              [0.92, 'solid'],
              [0, 'glass'],
            ],
          ],
        ],
        frame: BRONZE,
        e: 0.075,
        deep: 0.11,
        side: STONE,
        fill: { mat: 'paint', tint: '#4a4540' },
        room: 'home',
        seed: o.n,
      },
      fine,
    ),
    list = []
  for (let j = 0; j < o.rows; j++) for (let i = 0; i < o.n; i++) list.push(cell(o.u0 + i * w + 0.135, o.v0 + j * FLOOR + 0.1))
  skin(out, f, rect(o.from ?? 0, o.v0 - 0.22, L, o.top), STONE, list, fine, 0, 0.25)
  if (fine) {
    // joints of the stone
    out.m.paint({ mat: 'plain', tint: '#8d7a5b' })
    for (let j = 0; j <= o.rows; j++)
      for (let i = 0; i < o.n; i++) {
        const u = o.u0 + (i + 0.5) * w
        f.panel(out.m, u - 0.004, o.v0 + j * FLOOR - 0.31, u + 0.004, o.v0 + j * FLOOR + 0.09, 0.004)
      }
  }
  return { f, L }
}

function hotel(out: Part, fine: boolean) {
  const m = out.m,
    SE: V2 = [128.83, 129.66],
    NE: V2 = [133.16, 141.39],
    SW: V2 = [100.92, 140.15],
    NW: V2 = [105.84, 151.66],
    BOT = 4.15,
    TOP = BOT + 8 * FLOOR
  // towards the station: four bays and a pier of stone at each corner
  raster(out, SE, NE, Z, { u0: 0.3, u1: 12.2, n: 4, v0: BOT, rows: 8, top: TOP }, fine)
  // towards Windthorststraße: eight bays, then a field of split sandstone
  const s = raster(out, SW, SE, Z, { u0: 0.15, u1: 24.1, n: 8, v0: BOT, rows: 8, top: TOP }, fine)
  slabs(out, s.f, 24.25, BOT - 0.2, s.L, TOP, 0.62, 0.46, OCHRE, fine, 0.02)
  raster(out, NE, NW, Z, { u0: 0.4, u1: 29.2, n: 9, v0: BOT + 5 * FLOOR, rows: 3, top: TOP, from: 0 }, fine)
  const n = line(NE, NW, Z)
  n.f.panel(m, 0, 0, n.L, BOT + 5 * FLOOR, 0, { mat: 'plaster', tint: '#b8ad98' })
  const w = line(NW, SW, Z)
  slabs(out, w.f, 0, 0, w.L, TOP, 1.2, 0.9, OCHRE, false)
  for (const q of [n, w]) out.hit.face([q.f.at(0, 0), q.f.at(q.L, 0), q.f.at(q.L, 4), q.f.at(0, 4)], 'plain')
  // letters on the stone, and a display beside them that tells the temperature
  letters(out, s.f, 27.1, TOP - 2.1, 3.3, 1.05, 'HOTEL', '#2f62b4', 0.2)
  // the same word once more, white panels one below the other at the corner towards the old town
  flag(out, s.f, 0.5, 7.6, 17.4, 0.95, { mat: 'paint', tint: '#dedede' }, 'HOTEL', '#3a3f8f', fine, 0.25)
  s.f.block(m, 25.3, 12.6, 28.1, 13.55, 0.05, 0.3, { mat: 'paint', tint: '#1d3a35' })
  letters(out, s.f, 26.7, 13.07, 1.9, 0.72, '21 °C', '#e8e6c8', 0.31)
  // the terrace round the top floor: a railing of pale sheets, thin posts, a thin roof over it
  const ring: V2[] = [SW, SE, NE, NW],
    rail: Paint = { mat: 'paint', tint: '#8fa3a6' },
    inner: V2[] = [
      [102.1, 140.9],
      [127.9, 131.2],
      [131.5, 140.8],
      [106.4, 150.2],
    ]
  m.face(
    ring.map(([x, y]): V3 => [x, y, Z + TOP]),
    { mat: 'roof-flat', tint: '#8a877f' },
  )
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 4],
      { f, L } = line(a, b, Z)
    f.block(m, 0, TOP - 0.1, L, TOP + 0.08, -0.3, 0.05, STONE)
    f.block(m, 0, TOP + 0.08, L, TOP + 0.95, -0.12, -0.08, rail)
    for (let u = 0.1; u <= L; u += fine ? 3.0 : 6) f.block(m, u - 0.03, TOP, u + 0.03, TOP + 2.72, -0.12, -0.06, TIN)
  })
  inner.forEach((a, i) => {
    const b = inner[(i + 1) % 4],
      l = line(a, b, Z + TOP),
      list = i < 3 ? axes(0.5, l.L - 0.5, Math.round(l.L / 2.6)).map(u => high(u, 1.1)) : []
    skin(out, l.f, rect(0, 0, l.L, 2.75), { mat: 'plaster', tint: '#a8a297' }, list, fine, 0, 0)
  })
  function high(u: number, v: number) {
    return windows({ w: 1.5, h: 1.25, sashes: [1, 1], frame: '#3d3833', side: BRONZE, sill: TIN, room: 'home' }, fine)(u, v)
  }
  prism(m, grow(ring, 0.25), Z + TOP + 2.72, Z + TOP + 2.88, { mat: 'metal', tint: '#a9a59b' }, { mat: 'roof-flat', tint: '#85827b' })
  m.face(
    grow(ring, 0.25)
      .map(([x, y]): V3 => [x, y, Z + TOP + 2.72])
      .reverse(),
    { mat: 'paint', tint: '#b7b6ae' },
  )
  box(m, [112, 142.5, Z + TOP + 2.88], 7, 4, 1.5, -0.36, { mat: 'metal', tint: '#aeb1ae' })
  box(m, [121, 138, Z + TOP + 2.88], 3, 2.4, 2.1, -0.36, { mat: 'metal', tint: '#9b9f9e' })
  if (fine)
    for (const [x, y, h] of [
      [106, 144, 3.1],
      [110, 148, 2.2],
      [118, 139.5, 2.6],
      [125, 136.5, 3.4],
      [129, 139, 2],
    ])
      tube(
        m,
        [
          [x, y, Z + TOP + 2.8],
          [x, y, Z + TOP + 2.8 + h],
        ],
        0.05,
        5,
        { mat: 'paint', tint: '#d0d2d1' },
        true,
      )
  // ground floor: dark glass between narrow stone piers, a strip of pale sheets above it
  const shops: [V2, V2, number, string[], string[]][] = [
    [SE, NE, 12.5, ['', 'HOTEL', ''], ['#2b4fae']],
    [SW, SE, 29.8, ['Eiscafé', 'Zeitungen', 'Reisebank', 'HOTEL'], ['#2b4fae']],
  ]
  for (const [a, b, L, names, [fg]] of shops) {
    const N = names.length,
      list = names.map((_, i) =>
        shop(
          {
            u0: 0.35 + (i * (L - 0.35)) / N,
            u1: ((i + 1) * (L - 0.35)) / N,
            h: 3.3,
            cols:
              i === 1 || N === 4
                ? [
                    [0, 'show'],
                    [1.05, 'leaf'],
                    [0, 'show'],
                  ]
                : [
                    [0, 'glass'],
                    [0, 'glass'],
                    [0, 'glass'],
                  ],
            over: 0.55,
            goods: i % 2 ? 'food' : 'books',
            wall: '#5a4a3c',
            lamps: true,
            seed: i + N,
          },
          fine,
        ),
      ),
      { f } = front(out, a, b, Z, { top: BOT - 0.2, wall: { mat: 'stone', tint: '#6b6259' }, list }, fine)
    names.forEach((t, i) => {
      if (!t) return
      const u = 0.35 + ((i + 0.5) * (L - 0.35)) / N
      board(out, f, u - 2.3, u + 2.3, 3.38, 3.98, 0.16, PLASTIC, t, fg, fine, 0.72)
    })
    if (N === 4 && fine) awning(out, f, 0.5, 7.2, 3.3, 0.7, 1.7, { mat: 'paint', tint: '#d9d5c8' }, fine)
  }
}
/** The ring, which runs against the clock, moved outwards by d. */
const grow = (ring: readonly V2[], d: number): V2[] =>
  ring.map((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length],
      b = ring[(i + 1) % ring.length],
      n = (s: V2, t: V2): V2 => {
        const l = Math.hypot(t[0] - s[0], t[1] - s[1])
        return [(t[1] - s[1]) / l, -(t[0] - s[0]) / l]
      },
      [u, v] = [n(a, p), n(p, b)],
      k = d / (1 + u[0] * v[0] + u[1] * v[1])
    return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k]
  })

/** The lower wing of the hotel, in the same bars of stone. It stands three metres in front of the tower. */
function wing(out: Part, fine: boolean) {
  const S: V2 = [136.17, 140.24],
    N: V2 = [141.19, 156.9],
    W: V2 = [121.87, 145.64],
    BACK: V2 = [127.09, 159.71],
    BOT = 4.05,
    TOP = BOT + 5 * FLOOR + 0.3,
    m = out.m
  const { f, L } = raster(out, S, N, Z, { u0: 0.3, u1: 17.1, n: 6, v0: BOT, rows: 5, top: TOP }, fine)
  const s = line(W, S, Z)
  slabs(out, s.f, 8, 0, s.L, TOP, 0.62, 0.46, OCHRE, fine)
  s.f.panel(m, 0, 0, 8, TOP, 0, { mat: 'plaster', tint: '#b8ad98' })
  out.hit.face([s.f.at(0, 0), s.f.at(s.L, 0), s.f.at(s.L, 4), s.f.at(0, 4)], 'plain')
  const b = line(BACK, W, Z)
  skin(
    out,
    b.f,
    rect(0, 0, b.L, TOP),
    { mat: 'plaster', tint: '#b3aa98' },
    fine ? [0, 1, 2, 3, 4].flatMap(j => axes(1, b.L - 1, 5).map(u => plain(u, 4.9 + j * FLOOR))) : [],
    fine,
  )
  function plain(u: number, v: number) {
    return windows(
      {
        w: 1.5,
        h: 1.5,
        sashes: [1, 1],
        frame: '#4a443e',
        side: { mat: 'plaster', tint: '#a69d8b' },
        sill: TIN,
        room: 'home',
        shutter: '#cfcbc0',
      },
      fine,
    )(u, v, (u * 7 + v) % 3 < 1 ? 0.4 : 0)
  }
  lid(out, [W, S, N, BACK], Z + TOP - 0.2, 0.3, TIN)
  box(m, [131, 150, Z + TOP - 0.2], 5, 3.4, 2.3, -0.3, { mat: 'metal', tint: '#a4a8a8' })
  // bistro: wide dark windows under two awnings, golden letters
  const list = [0, 1, 2].map(i =>
    shop(
      {
        u0: 0.5 + i * 5.65,
        u1: 5.6 + i * 5.65,
        h: 3.05,
        cols:
          i === 1
            ? [
                [0, 'show'],
                [1.1, 'leaf'],
                [0, 'show'],
              ]
            : [
                [0, 'show'],
                [0, 'show'],
                [0, 'show'],
              ],
        goods: 'food',
        wall: '#5b4431',
        lamps: true,
        seed: 40 + i,
      },
      fine,
    ),
  )
  front(out, S, N, Z, { top: BOT - 0.2, wall: { mat: 'stone', tint: '#8a7a64' }, list }, fine)
  board(out, f, 0.4, 11.2, 3.1, 3.72, 0.1, { mat: 'paint', tint: '#4b463f' }, 'Bistro am Platz', '#d9b52a', fine, 0.9, 7)
  if (fine) for (const u of [3.2, 11.4]) awning(out, f, u - 2.4, u + 2.4, 3.1, 0.75, 1.9, { mat: 'paint', tint: '#dcd8ca' }, fine)
  board(out, f, 12.3, 16.8, 3.1, 3.72, 0.1, PLASTIC, 'Zeitarbeit', '#5b8f2c', fine, 0.7)
  flag(out, f, L - 0.5, 4.6, 9.4, 0.95, PLASTIC, 'HOTEL', '#2b4fae', fine)
}

/** Thin white posts from the first floor to the eaves, windows and pale panels between them, the lowest panels green. */
function glassfront(out: Part, fine: boolean) {
  const S: V2 = [141.19, 156.9],
    N: V2 = [143.58, 168.57],
    BOT = 4.0,
    R = 2.86,
    n = 8,
    p = PLANS.b18,
    wall: Paint = { mat: 'stone', tint: '#a59a89' }
  out.put(
    house(
      p,
      { style: 'town-plaster', wall: { mat: 'plaster', tint: '#b9b3a6' }, roof: { mat: 'roof-slate', tint: '#54575b' }, shop: [] },
      [[S, N]],
      fine,
    ),
    [0, 0, 0],
  )
  const { f, L } = line(S, N, Z),
    w = (L - 1.1) / n,
    made = (rows: number, tint: string, seed: number) =>
      gridAt(
        {
          w: w * n,
          h: R * rows,
          cols: Array.from({ length: n }, (_, i): [number, [number, 'solid' | 'glass'][]] => [
            i < n - 1 ? w : 0,
            Array.from({ length: rows * 2 }, (_, k): [number, 'solid' | 'glass'] =>
              k % 2 ? [k < rows * 2 - 1 ? R - 0.98 : 0, 'glass'] : [0.98, 'solid'],
            ),
          ]),
          frame: PLASTIC,
          e: 0.085,
          deep: 0.04,
          side: PLASTIC,
          fill: { mat: 'lacquer', tint },
          room: 'office',
          seed,
        },
        fine,
      ),
    list = [made(1, '#86b81f', 1)(0.55, BOT + 0.1), made(4, '#a3aaab', 2)(0.55, BOT + 0.13 + R)]
  skin(out, f, rect(0, BOT - 0.15, L, 18.35), wall, list, fine, 0, 0.2)
  if (fine)
    for (let i = 0; i <= n; i += 2)
      f.block(out.m, 0.55 + i * w - 0.045, BOT + 0.1, 0.55 + i * w + 0.045, BOT + 5 * R + 0.14, 0, 0.1, PLASTIC)
  f.block(out.m, 0, 18.3, L, 18.6, -0.2, 0.28, TIN)
  front(
    out,
    S,
    N,
    Z,
    {
      top: BOT - 0.15,
      wall,
      list: [
        shop(
          {
            u0: 0.3,
            u1: 5.6,
            h: 2.95,
            cols: [
              [0, 'show'],
              [0, 'show'],
              [1.0, 'leaf'],
            ],
            goods: 'plants',
            lamps: true,
            wall: '#8c8577',
          },
          fine,
        ),
        shop(
          {
            u0: 6.0,
            u1: 9.6,
            h: 2.95,
            cols: [
              [0, 'show'],
              [1.0, 'leaf'],
            ],
            goods: 'food',
            wall: '#33302d',
            lamps: true,
          },
          fine,
        ),
        shop({ u0: 10.0, u1: 11.5, h: 2.95, cols: [[0, 'leaf']], over: 0.6, room: 'dark' }, fine),
      ],
    },
    fine,
  )
  f.block(out.m, 0.1, 2.98, 5.9, 3.7, 0, 0.75, { mat: 'paint', tint: '#cfd0cc' })
  board(out, f, 6.0, 9.6, 3.0, 3.68, 0.2, { mat: 'paint', tint: '#2c2a2b' }, 'Hähnchen Eck', '#d9481f', fine, 0.6)
  flag(out, f, 7.6, 3.95, 4.75, 0.9, { mat: 'paint', tint: '#2b2624' }, 'Grill', '#e0912b', fine)
  flag(out, f, 0.6, 4.3, 4.85, 1.3, PLASTIC, 'Praxis', '#5b8f2c', fine)
}

/** The variety theatre: grey slabs with light and dark bands that bend from storey to storey, pairs of narrow windows, a dark red ground
 *  floor under a canopy full of small lamps. */
function theatre(out: Part, fine: boolean) {
  const S: V2 = [143.58, 168.57],
    N: V2 = [149.42, 197.01],
    p = PLANS.theater,
    GREY: Paint = { mat: 'concrete', tint: '#85878a' },
    RED: Paint = { mat: 'paint', tint: '#5c1220' },
    m = out.m,
    r = random('theatre'),
    R = 2.95,
    BOT = 5.25,
    TOP = 14.3
  out.put(
    house(p, { style: 'block-60s', wall: { mat: 'plaster', tint: '#aaa79f' }, roof: 'roof-flat', shop: [], floors: 4 }, [[S, N]], fine),
    [0, 0, 0],
  )
  const { f, L } = line(S, N, Z),
    slim = windows(
      { w: 0.62, h: 1.78, frame: '#34383a', side: GREY, sill: TIN, ledge: [0.02, 0.03, 0], deep: 0.16, e: 0.06, room: 'office' },
      fine,
    ),
    wide = windows(
      { w: 2.2, h: 1.7, sashes: [1, 1], frame: '#34383a', side: GREY, sill: TIN, ledge: [0.02, 0.03, 0], deep: 0.16, room: 'office' },
      fine,
    ),
    groups = axes(0.3, 22.8, 7),
    list = [0, 1, 2].flatMap(j => [
      ...groups.flatMap(u => [-0.86, 0, 0.86].map(k => slim(u + k, BOT + 0.62 + j * R))),
      wide(26, BOT + 0.62 + j * R),
    ])
  skin(out, f, rect(0, 3.6, L, TOP), GREY, list, fine, 0, 0.2)
  // bands between the storeys: each jumps from light to dark at a slant
  const TONE: Paint[] = [
    { mat: 'paint', tint: '#a3a5a4' },
    { mat: 'paint', tint: '#56595c' },
    { mat: 'paint', tint: '#7f8283' },
  ]
  for (let j = 0; j < 4; j++) {
    const v0 = BOT + 0.56 + j * R - (j === 3 ? 0.1 : 0.98) + (j === 3 ? -0.35 : 0),
      a = j === 3 ? BOT + 0.62 + 2 * R + 1.84 : v0 + 0.05,
      b = j === 3 ? TOP - 0.02 : v0 + 0.92
    let u = 0
    for (let k = j; u < 23; k++) {
      const e = Math.min(23, u + [5.1, 3.4, 6.2, 4.4][(k + j) % 4]),
        s = e < 23 ? 0.6 : 0,
        s0 = u ? 0.6 : 0
      m.face([f.at(u, a, 0.02), f.at(e, a, 0.02), f.at(e + s, b, 0.02), f.at(u + s0, b, 0.02)], TONE[k % 3])
      u = e
    }
  }
  if (fine) {
    for (const u of [4.4, 9.2, 13.9, 18.6, 23.1, 24.6, 27.4]) f.panel(m, u - 0.006, 3.6, u + 0.006, TOP, 0.026, SOOT)
    for (const v of [5.1, 8.05, 11]) f.panel(m, 23.1, v - 0.006, L, v + 0.006, 0.01, SOOT)
  }
  f.block(m, 0, TOP, L, TOP + 0.22, -0.3, 0.75, { mat: 'paint', tint: '#b9bab7' })
  pipe(out, f, L - 0.25, TOP, 0.1)
  // ground floor
  const panel: Paint = { mat: 'paint', tint: '#868a8c' },
    doors = (u0: number, u1: number, n: number, seed: number) =>
      shop(
        {
          u0,
          u1,
          h: 2.75,
          cols: Array.from({ length: n }, (_, i): [number, 'leaf' | 'glass'] => [0, i % 3 === 2 ? 'glass' : 'leaf']),
          over: 0.4,
          room: 'shop',
          frame: { mat: 'metal', tint: '#8d9294' },
          seed,
        },
        fine,
      ),
    low = [
      doors(7.1, 9.6, 2, 3),
      shop(
        {
          u0: 10.2,
          u1: 13.4,
          h: 2.7,
          cols: [
            [0, 'show'],
            [0, 'show'],
          ],
          base: 0.55,
          fill: RED,
          goods: 'cloth',
          wall: '#47101c',
          lamps: true,
        },
        fine,
      ),
      doors(14.1, 20.2, 6, 5),
      shop(
        {
          u0: 23.4,
          u1: 25.3,
          h: 2.8,
          cols: [
            [0, 'leaf'],
            [0, 'leaf'],
          ],
          over: 0.5,
          room: 'dark',
        },
        fine,
      ),
    ]
  skin(out, f, rect(5.2, -0.35, 22.4, 3.6), RED, low.slice(0, 3), fine, 0.03, 0.2)
  const strip = gridAt(
    {
      w: 3.9,
      h: 0.95,
      cols: [
        [0, [[0, 'glass']]],
        [0, [[0, 'glass']]],
        [0, [[0, 'glass']]],
      ],
      frame: { mat: 'metal', tint: '#8d9294' },
      side: panel,
      room: 'office',
      sill: TIN,
    },
    fine,
  )
  skin(out, f, rect(0, -0.35, 5.2, 3.6), panel, [strip(0.7, 1.15)], fine, 0.02, 0.2)
  skin(out, f, rect(22.4, -0.35, L, 3.6), panel, [low[3]], fine, 0.02, 0.2)
  out.hit.face([f.at(0, -0.3), f.at(L, -0.3), f.at(L, 4), f.at(0, 4)], 'plain')
  f.block(m, 5.05, 0, 5.7, 3.6, 0, 0.12, { mat: 'paint', tint: '#7c1526' })
  // posters behind glass: pictures of nothing in particular
  for (const [u, w] of [
    [21, 1],
    [26.7, 1.35],
  ]) {
    f.block(m, u - 0.05, 0.75, u + w + 0.05, 2.5, 0.02, 0.11, { mat: 'metal', tint: '#9aa0a2' })
    if (fine)
      for (let k = 0; k < 6; k++) {
        const [a, b] = [r.range(0.05, 0.6) * w, r.range(0.1, 1.2)]
        f.panel(m, u + a, 0.8 + b, u + Math.min(w, a + r.range(0.2, 0.5)), 0.8 + b + r.range(0.1, 0.45), 0.114 + k * 0.001, {
          mat: 'paint',
          tint: r.pick(['#2c3a6b', '#c04a2b', '#e0c15a', '#1e1e22', '#d8d6d0', '#7a2f52']),
        })
      }
  }
  // the canopy: a black board with golden letters, underneath rows of warm lamps
  const reach = 2.3,
    [c0, c1, v] = [4.2, 22.3, 4.05]
  canopy(out, f, c0, c1, v, 0.72, reach, { mat: 'lacquer', tint: '#22242b' }, { mat: 'paint', tint: '#3a1218' }, fine, false)
  letters(out, f, 14.6, v + 1.1, 9.6, 0.95, 'Varieté-Theater', '#c9912f', reach + 0.02)
  if (fine) {
    m.paint({ mat: 'glow', tint: '#ffdf9a' })
    for (let u = c0 + 0.5; u < c1 - 0.3; u += 0.62)
      for (let d = 0.35; d < reach - 0.2; d += 0.31)
        m.face([
          f.at(u - 0.028, v - 0.02, d),
          f.at(u + 0.028, v - 0.02, d),
          f.at(u + 0.028, v - 0.02, d + 0.056),
          f.at(u - 0.028, v - 0.02, d + 0.056),
        ])
  }
  canopy(out, f, 22.9, 25.8, 3.65, 0.5, 1.7, { mat: 'paint', tint: '#1d1e20' }, { mat: 'paint', tint: '#2c2d2f' }, fine)
  f.block(m, 8.9, 3.0, 16.5, 3.56, 0.04, 0.09, { mat: 'paint', tint: '#77152a' })
  letters(out, f, 12.7, 3.28, 6.6, 0.34, 'HEUTE ABEND UM ACHT', '#e8c8c4', 0.1)
}

/** Bands of brown brick and bands of windows between slim concrete piers. Used for the two houses in the north. */
function bands(
  out: Part,
  a: V2,
  b: V2,
  o: { n: number; rows: number; top: number; pier: Paint; brick: Paint; shut: string },
  fine: boolean,
) {
  const BOT = 4.75,
    R = (o.top - 0.75 - BOT) / o.rows,
    r = random(`${a[0]} bands`),
    { f, L } = line(a, b, Z + 0.3),
    w = (L - 0.3) / o.n,
    win = windows(
      {
        w: w - 0.42,
        h: 1.42,
        sashes: [1, 1, 1],
        frame: '#e4e5e2',
        side: o.brick,
        sill: PLASTIC,
        ledge: [0.03, 0.05, 0.02],
        deep: 0.14,
        e: 0.06,
        room: 'office',
        shutter: o.shut,
      },
      fine,
    ),
    list = Array.from({ length: o.rows * o.n }, (_, i) =>
      win(0.15 + w * ((i % o.n) + 0.5), BOT + 1.05 + R * Math.floor(i / o.n), r() < 0.25 ? [0.35, 0.6, 1][Math.floor(r() * 3)] : 0),
    )
  skin(out, f, rect(0, BOT - 0.1, L, o.top), o.brick, list, fine, 0, 0.3)
  for (let i = 0; i <= o.n; i++) f.block(out.m, 0.15 + i * w - 0.14, BOT - 0.1, 0.15 + i * w + 0.14, o.top, 0, 0.1, o.pier)
  for (let j = 1; j <= o.rows; j++) f.block(out.m, 0.1, BOT + j * R - 0.12, L - 0.1, BOT + j * R + 0.1, 0, 0.06, o.pier)
  f.block(out.m, -0.02, o.top, L + 0.02, o.top + 0.16, -0.3, 0.2, TIN)
  return { f, L }
}
function brickhouse(out: Part, fine: boolean) {
  const S: V2 = [149.42, 197.01],
    N: V2 = [152.94, 214.13],
    pier: Paint = { mat: 'concrete', tint: '#b9b1a3' },
    brick = { ...clinker('#6d5b4b') }
  out.put(
    house(PLANS.b24, { style: 'block-60s', wall: { mat: 'plaster', tint: '#b6b1a6' }, roof: 'roof-flat', shop: [] }, [[S, N]], fine),
    [0, 0, 0],
  )
  const { f, L } = bands(out, S, N, { n: 5, rows: 5, top: 20.5, pier, brick, shut: '#8d8a84' }, fine)
  const list = [
    shop(
      {
        u0: 0.3,
        u1: 6.9,
        h: 3.25,
        cols: [
          [0, 'glass'],
          [0, 'glass'],
          [1.1, 'leaf'],
          [0, 'glass'],
        ],
        room: 'shop',
      },
      fine,
    ),
    shop(
      {
        u0: 7.2,
        u1: 12.2,
        h: 3.0,
        cols: [
          [0, 'show'],
          [1.1, 'leaf'],
          [0, 'show'],
        ],
        goods: 'books',
        wall: '#c8c4bb',
        lamps: true,
      },
      fine,
    ),
    shop(
      {
        u0: 12.5,
        u1: L - 0.3,
        h: 3.0,
        cols: [
          [0, 'show'],
          [0, 'show'],
          [1.0, 'leaf'],
        ],
        goods: 'cloth',
        wall: '#b9b0a2',
        lamps: true,
      },
      fine,
    ),
  ]
  front(out, S, N, Z + 0.3, { top: 4.7, wall: { mat: 'paint', tint: '#55585a' }, list }, fine)
  // a hood of corrugated sheets over the first shop
  f.block(out.m, 0.05, 3.5, 7.0, 4.62, 0, 0.55, { mat: 'paint', tint: '#a9adad' })
  if (fine) for (let u = 0.12; u < 6.95; u += 0.14) f.block(out.m, u, 3.52, u + 0.07, 4.6, 0.55, 0.58, { mat: 'paint', tint: '#bcc0bf' })
  flag(out, f, 5.6, 3.7, 4.35, 1.9, { mat: 'paint', tint: '#3a3430' }, 'Spielhalle', '#cfd3d2', fine, 0.6)
  board(out, f, 7.1, 12.3, 3.3, 4.1, 0.3, PLASTIC, 'Kiosk am Bahnhof', '#2b3f86', fine, 0.55)
  board(out, f, 12.4, L - 0.1, 3.3, 4.1, 0.3, { mat: 'paint', tint: '#2b2a2a' }, 'MODE ECK', '#d8b93c', fine, 0.6)
}
function last(out: Part, fine: boolean) {
  const S: V2 = [152.94, 214.13],
    N: V2 = [156.72, 232.56],
    W: V2 = [135.83, 236.88],
    wall: Paint = { mat: 'plaster', tint: '#cdc7ba' },
    p = PLANS.b28,
    BASE: Paint = { mat: 'stone', tint: '#857d72' }
  out.put(
    house(
      p,
      { style: 'town-plaster', wall, roof: { mat: 'roof-tile', tint: '#6d4438' }, shop: [] },
      [
        [S, N],
        [N, W],
      ],
      fine,
    ),
    [0, 0, 0],
  )
  const win = windows(
      { w: 1.35, h: 1.55, sashes: [1, 1], frame: '#e7e7e2', side: wall, sill: TIN, shutter: '#c9c6bd', e: 0.065, room: 'home' },
      fine,
    ),
    R = 3.02,
    shut = (i: number, j: number) => ((i * 7 + j * 5) % 9 === 0 ? 1 : (i * 3 + j) % 7 === 0 ? 0.45 : 0),
    e = line(S, N, Z + 0.5),
    TOP = 19.95
  skin(
    out,
    e.f,
    rect(0, 4.4, e.L, TOP),
    wall,
    [0, 1, 2, 3, 4].flatMap(j => axes(0.5, e.L - 0.5, 7).map((u, i) => win(u, 5.25 + j * R, shut(i, j)))),
    fine,
  )
  front(
    out,
    S,
    N,
    Z + 0.5,
    {
      top: 4.4,
      wall: BASE,
      list: [
        shop(
          {
            u0: 0.5,
            u1: 5.9,
            h: 2.95,
            cols: [
              [0, 'show'],
              [1.05, 'leaf'],
              [0, 'show'],
            ],
            goods: 'pots',
            lamps: true,
          },
          fine,
        ),
        shop(
          {
            u0: 6.5,
            u1: 12.0,
            h: 2.95,
            cols: [
              [0, 'show'],
              [0, 'show'],
              [1.05, 'leaf'],
            ],
            goods: 'food',
            lamps: true,
            wall: '#7a5b3f',
          },
          fine,
        ),
        shop(
          {
            u0: 12.6,
            u1: e.L - 0.5,
            h: 2.95,
            cols: [
              [0, 'show'],
              [0, 'show'],
              [0, 'show'],
            ],
            goods: 'books',
            lamps: true,
          },
          fine,
        ),
      ],
    },
    fine,
  )
  board(out, e.f, 0.4, 6.0, 3.15, 3.85, 0.18, PLASTIC, 'Schlüsseldienst', '#a3262a', fine)
  board(out, e.f, 6.4, 12.1, 3.15, 3.85, 0.18, { mat: 'paint', tint: '#2d4a37' }, 'Bäckerei Nord', '#ecdca9', fine)
  board(out, e.f, 12.5, e.L - 0.3, 3.15, 3.85, 0.18, { mat: 'paint', tint: '#303439' }, 'Antiquariat', '#d9dbd8', fine)
  e.f.block(out.m, 0, 4.4, e.L, 4.55, 0, 0.1, BASE)
  const n = line(N, W, Z + 0.5),
    // its gable to the side street
    half = n.L / 2
  skin(
    out,
    n.f,
    [
      [0, -0.35],
      [n.L, -0.35],
      [n.L, 18.3],
      [half, 21.5],
      [0, 19.95],
    ],
    wall,
    [1, 2, 3, 4, 5].flatMap(j => [3.2, 6.1, n.L - 6.1, n.L - 3.2].map((u, i) => win(u, 2.2 + j * R, shut(i + 3, j)))),
    fine,
  )
  out.hit.face([n.f.at(0, -0.3), n.f.at(n.L, -0.3), n.f.at(n.L, 4), n.f.at(0, 4)], 'plain')
  pipe(out, e.f, 0.2, TOP, 0.1)
}

/** Flat sheds in the yard behind the hotel. */
function sheds(out: Part, fine: boolean) {
  for (const p of [PLANS.flachA, PLANS.flachB])
    out.put(house(p, { style: 'garage', wall: { mat: 'plaster', tint: '#a9a497' }, roof: 'roof-flat', shop: [] }, [], fine), [0, 0, 0])
}
export default landmark({
  title: 'Bahnhofstraße, Westseite',
  sources: [
    'https://commons.wikimedia.org/wiki/File:(20250310)_M%C3%BCnster_04.jpg',
    'https://commons.wikimedia.org/wiki/File:Windthorststra%C3%9Fe,_1,_Mitte,_M%C3%BCnster.jpg',
    'https://www.mapillary.com/app/?pKey=2032823487271990',
    'https://www.mapillary.com/app/?pKey=1447484353740468',
    'https://www.mapillary.com/app/?pKey=1697516661406165',
    'Geobasis NRW: building models, aerial picture, height models (dl-de/zero-2-0)',
  ],
  at: [135, 180],
  bearing: 180, // the program works in the block's own axes
  z: Z,
  build({ fine }) {
    const out = new Part()
    hotel(out, fine)
    wing(out, fine)
    glassfront(out, fine)
    theatre(out, fine)
    brickhouse(out, fine)
    last(out, fine)
    sheds(out, fine)
    return new Part().put(out, [-135, -180, -Z])
  },
})
