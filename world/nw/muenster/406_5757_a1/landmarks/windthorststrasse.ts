// Windthorststraße between Berliner Platz and the edge of the block: on the north side two offices behind slender posts, the white hotel at the
// corner of Achtermannstraße, white and brown narrow houses, a brick house; on the south side the red house with the arcade and a brick house
// with stone trim.
//
// MEASURED: outlines and heights from the survey; storeys, axes and order of the fronts from a ride through the street (Mapillary, 27 September
// 2024) and a Commons photo of the hotel. ASSUMED: widths of windows (about 0.2 m), all walls towards the yards.
// LEFT OUT: names of shops, banks and hotels, and the sign of the pharmacies. The names on the boards are invented.
import { holeOf, stoneWindow, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { awning, clinker, gridAt, house, letters, line, pipe, rect, skin, windows } from './fronts.ts'
import { gasse } from './gasse.ts'
import { axes, board, canopy, DARK, flag, front, PLASTIC, rails, shop, SOOT, TIN } from './haus.ts'
import { PLANS } from './plans.ts'

const Z = 59.2,
  ZINC: Paint = { mat: 'paint', tint: '#7e878c' },
  WHITE: Paint = { mat: 'plaster', tint: '#d8d6d2' },
  CREAM: Paint = { mat: 'plaster', tint: '#cfc3a8' }

/** A ring moved inwards, each side by its own distance. Side i runs from corner i to the next, against the clock. */
function inset(ring: readonly V2[], by: readonly number[]): V2[] {
  const sides = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n: V2 = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]
    return { n, c: n[0] * a[0] + n[1] * a[1] - by[i] }
  })
  return ring.map((_, i) => {
    const p = sides[(i + ring.length - 1) % ring.length],
      q = sides[i],
      det = p.n[0] * q.n[1] - p.n[1] * q.n[0]
    return [(p.c * q.n[1] - p.n[1] * q.c) / det, (p.n[0] * q.c - p.c * q.n[0]) / det]
  })
}

/** Office behind pale posts, with white panels under tall windows; its bevel stands over the mouth of Achtermannstraße. */
function posts(out: Part, fine: boolean) {
  const W: V2 = [75.32, 151.14],
    E: V2 = [87.81, 145.78],
    N: V2 = [74.05, 154.21],
    m = out.m,
    POST: Paint = { mat: 'paint', tint: '#a3a59f' },
    GREY: Paint = { mat: 'paint', tint: '#858a8c' },
    LIGHT: Paint = { mat: 'paint', tint: '#d5d6d2' },
    z = 59.05,
    R = 3.27,
    V = 3.75
  out.put(
    house(
      PLANS.w7,
      { style: 'block-60s', wall: { mat: 'plaster', tint: '#bdbab2' }, roof: { mat: 'roof-slate', tint: '#54575a' }, shop: [] },
      [
        [W, E],
        [N, W],
      ],
      fine,
    ),
    [0, 0, 0],
  )
  const n = 10,
    { f, L } = line(W, E, z),
    s = (L - 0.5) / n,
    win = windows(
      { w: s - 0.17, h: 2.34, light: 0, frame: '#e2e3df', side: GREY, sill: TIN, deep: 0.1, e: 0.06, room: 'office', shutter: '#b9ae93' },
      fine,
    ),
    list = [0, 1, 2, 3].flatMap(j => axes(0.1, L - 0.4, n).map((u, i) => win(u, V + 0.78 + j * R, (i * 7 + j * 3) % 8 === 0 ? 0.55 : 0)))
  skin(out, f, rect(0, V, L, 16.95), GREY, list, fine, 0, 0)
  for (let i = 0; i <= n; i++) f.block(m, 0.1 + i * s - 0.07, V - 0.05, 0.1 + i * s + 0.07, 16.9, 0, 0.3, POST)
  f.block(m, L - 0.36, V - 0.3, L, 16.9, 0, 0.16, clinker('#6e4437'))
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < n; i++) {
      const u = 0.1 + i * s + 0.08
      f.block(m, u, V + 0.1 + j * R, u + s - 0.16, V + 0.68 + j * R, 0, 0.05, LIGHT)
      if (!j) rails(out, f, u, u + s - 0.16, V + 0.8, 0.09, 0.5, POST, fine)
    }
  f.block(m, 0, 16.9, L, 17.15, -0.3, 0.4, GREY)
  // the bevel: one wide window on every floor, closed by blinds here and there
  const b = line(N, W, z),
    wide = windows(
      {
        w: 2.35,
        h: 2.3,
        sashes: [1, 1],
        frame: '#e2e3df',
        side: GREY,
        sill: LIGHT,
        deep: 0.1,
        e: 0.09,
        room: 'office',
        shutter: '#b9ae93',
      },
      fine,
    )
  skin(
    out,
    b.f,
    rect(0, V, b.L, 16.95),
    GREY,
    [0, 1, 2, 3].map(j => wide(b.L / 2 - 0.05, V + 0.72 + j * R, [0, 0.62, 0, 0.3][j])),
    fine,
    0,
    0,
  )
  for (const u of [0, b.L - 0.34]) b.f.block(m, u, V - 0.05, u + 0.34, 16.9, 0, 0.12, { mat: 'paint', tint: '#969b9c' })
  for (let j = 0; j < 4; j++) b.f.block(m, 0.34, V + 3.05 + j * R, b.L - 0.34, V + 3.25 + j * R, 0, 0.07, LIGHT)
  rails(out, b.f, b.L / 2 - 1.2, b.L / 2 + 1.1, V + 0.74, 0.09, 0.95, POST, fine)
  b.f.block(m, 0, 16.9, b.L, 17.15, -0.3, 0.4, GREY)
  // a café and a bar behind dark frames, a thin lid over the pavement
  const black: Paint = { mat: 'paint', tint: '#26292b' }
  front(
    out,
    W,
    E,
    z,
    {
      top: V,
      wall: black,
      list: [
        shop(
          {
            u0: 0.3,
            u1: 4.5,
            h: 3.0,
            cols: [
              [0, 'show'],
              [1, 'leaf'],
              [0, 'show'],
            ],
            goods: 'food',
            wall: '#5c4636',
            lamps: true,
          },
          fine,
        ),
        shop(
          {
            u0: 4.9,
            u1: 8.7,
            h: 3.0,
            cols: [
              [0, 'show'],
              [0, 'show'],
              [1, 'leaf'],
            ],
            goods: 'plants',
            wall: '#433d37',
            lamps: true,
          },
          fine,
        ),
        shop(
          {
            u0: 9.1,
            u1: 12.9,
            h: 3.0,
            cols: [
              [1, 'leaf'],
              [0, 'show'],
              [0, 'show'],
            ],
            goods: 'pots',
            wall: '#6d5a45',
            lamps: true,
          },
          fine,
        ),
      ],
    },
    fine,
  )
  front(
    out,
    N,
    W,
    z,
    {
      top: V,
      wall: black,
      list: [
        shop(
          {
            u0: 0.4,
            u1: b.L - 0.4,
            h: 3.0,
            cols: [
              [0, 'show'],
              [1, 'leaf'],
            ],
            goods: 'food',
            wall: '#5c4636',
            lamps: true,
          },
          fine,
        ),
      ],
    },
    fine,
  )
  canopy(out, f, 0, L, 3.2, 0.14, 0.9, GREY, { mat: 'paint', tint: '#70757a' }, fine)
  letters(out, f, 2.4, 3.52, 2.6, 0.32, 'Café Anker', '#d9dbd8', 0.05)
  letters(out, f, 10.9, 3.52, 1.9, 0.32, 'Bar Mole', '#d9dbd8', 0.05)
  flag(out, f, 8.9, 3.9, 5.0, 0.9, { mat: 'paint', tint: '#d9b72c' }, 'EIS', '#b3352b', fine, 0.32)
}

/** Its neighbour in blue-grey sheet metal with French windows; brick shows at its edges. */
function sheets(out: Part, fine: boolean) {
  const W: V2 = [87.81, 145.78],
    E: V2 = [100.92, 140.15],
    m = out.m,
    z = 58.95,
    R = 3.3,
    V = 4.2,
    SEAM: Paint = { mat: 'paint', tint: '#8f989c' }
  const edit = { style: 'block-60s', wall: { mat: 'plaster', tint: '#c2beb4' } as Paint, roof: 'roof-flat' as const, shop: [] }
  out.put(house(PLANS.w5, edit, [[W, E]], fine), [0, 0, 0])
  out.put(house(PLANS.w5h, edit, [], fine), [0, 0, 0])
  const { f, L } = line(W, E, z),
    K = L - 0.95,
    n = 5,
    s = K / n,
    win = windows(
      { w: 0.98, h: 2.42, sashes: [1], frame: '#dfe0dc', side: ZINC, sill: TIN, deep: 0.12, e: 0.075, room: 'home', shutter: '#cfd1cf' },
      fine,
    ),
    list = [0, 1, 2, 3].flatMap(j =>
      axes(0, K, n).flatMap((u, i) => [-0.56, 0.56].map(d => win(u + d, V + 0.66 + j * R, (i + j * 2) % 5 === 0 ? 0.4 : 0))),
    )
  skin(out, f, rect(0, V - 0.1, K, 17.75), ZINC, list, fine, 0, 0.1)
  skin(out, f, rect(K, 0, L, 17.75), clinker('#6b4d41'), [], fine, 0.12)
  for (let i = 0; i <= n; i++) f.block(m, Math.max(0, i * s - 0.17), V - 0.1, Math.min(K, i * s + 0.17), 17.7, 0, 0.16, SEAM)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < n; i++) {
      const u = i * s + 0.17
      f.block(m, u, V - 0.08 + j * R, u + s - 0.34, V + 0.52 + j * R, 0, 0.09, SEAM)
      if (fine)
        for (let x = u + 0.2; x < u + s - 0.4; x += 0.28) f.block(m, x, V - 0.06 + j * R, x + 0.025, V + 0.5 + j * R, 0.09, 0.12, SEAM)
      rails(out, f, u + 0.02, u + s - 0.36, V + 0.66 + j * R, 0.12, 0.92, { mat: 'paint', tint: '#6e7679' }, fine)
    }
  f.block(m, 0, 17.7, L, 17.9, -0.3, 0.3, TIN)
  f.block(m, 0, 3.72, K, 4.12, 0, 0.1, clinker('#6b4d41'))
  front(
    out,
    W,
    [W[0] + ((E[0] - W[0]) * K) / L, W[1] + ((E[1] - W[1]) * K) / L],
    z,
    {
      top: 4.15,
      wall: { mat: 'stone', tint: '#5f5e5b' },
      list: [
        shop(
          {
            u0: 0.4,
            u1: 7.0,
            h: 3.1,
            cols: [
              [0, 'show'],
              [1.05, 'leaf'],
              [1.05, 'leaf'],
              [0, 'show'],
            ],
            goods: 'food',
            wall: '#3f332a',
            lamps: true,
            deep: 0.5,
          },
          fine,
        ),
        shop(
          {
            u0: 7.6,
            u1: K - 0.25,
            h: 2.75,
            cols: [
              [0, 'show'],
              [0, 'show'],
              [1, 'leaf'],
            ],
            goods: 'books',
            wall: '#37406f',
            lamps: true,
          },
          fine,
        ),
      ],
    },
    fine,
  )
  f.block(m, 0, 3.2, 7.2, 3.42, 0, 0.55, { mat: 'concrete', tint: '#9b978e' })
  letters(out, f, 3.6, 3.57, 4.3, 0.32, 'Obst & Blumen', '#c33a2c', 0.1)
  board(out, f, 7.5, K - 0.1, 2.85, 3.62, 0.32, { mat: 'paint', tint: '#2a5db0' }, 'KIOSK 24', '#eef1f4', fine)
  flag(out, f, K + 0.1, 3.3, 3.75, 1.05, PLASTIC, 'KIOSK', '#2a4f9e', fine, 0.14)
}

/** White hotel over a pharmacy: three storeys, above them an attic behind a terrace, and a low roof. */
function hotel(out: Part, fine: boolean) {
  const W: V2 = [45.93, 163.78],
    S: V2 = [62.29, 156.74],
    T: V2 = [64.65, 157.66],
    N: V2 = [69.76, 169.16],
    ring: V2[] = [W, S, T, N, [60.15, 173.4], [59.27, 171.4], [55.57, 173.04], [56.19, 174.43], [51.49, 176.71]],
    m = out.m,
    z = 59.35,
    V = 4.5,
    R = 3.9,
    TOP = 16.35,
    wall: Paint = { mat: 'plaster', tint: '#d5d2d6' },
    edge: Paint = { mat: 'paint', tint: '#e7e6e2' },
    made = (w: number, h: number, sashes: number[]) =>
      windows(
        {
          w,
          h,
          sashes,
          frame: '#ebeae6',
          side: edge,
          sill: edge,
          deep: 0.08,
          e: 0.07,
          room: 'home',
          shutter: '#b9b7b1',
          stone: { e: 0.09, foot: 0.1, d: 0.025, p: edge },
        },
        fine,
      ),
    [tall, mid, low, wide] = [made(1.3, 2.35, [1]), made(1.3, 2.05, [1]), made(1.3, 1.7, [1]), made(2.5, 1.7, [1, 2, 1])],
    rows = [tall, mid, low],
    sills = [0.75, 1.0, 1.15],
    shut = (i: number, j: number) => [0.45, 0, 1, 0.3, 0, 0.7, 0][(i * 3 + j * 2) % 7],
    main = [4.9, 7.6, 10.2, 12.9, 15.7]
  const a = front(
      out,
      W,
      S,
      z,
      {
        v0: V,
        top: TOP,
        wall,
        list: [0, 1, 2].flatMap(j => [wide(1.9, V + 1.15 + j * R, 0), ...main.map((u, i) => rows[j](u, V + sills[j] + j * R, shut(i, j)))]),
      },
      fine,
    ),
    b = front(
      out,
      S,
      T,
      z,
      { v0: V, top: TOP, wall, list: [0, 1, 2].map(j => rows[j](1.27, V + sills[j] + j * R, [0.6, 0.5, 0][j])) },
      fine,
    ),
    c = front(
      out,
      T,
      N,
      z,
      {
        v0: V,
        top: TOP,
        wall,
        list: [0, 1, 2].flatMap(j => [1.5, 4.5, 7.5, 10.4].map((u, i) => rows[j](u, V + sills[j] + j * R, shut(i + 2, j)))),
      },
      fine,
    )
  // the yard side
  for (let i = 3; i < ring.length - 1; i++) {
    const L = Math.hypot(ring[i + 1][0] - ring[i][0], ring[i + 1][1] - ring[i][1])
    if (i === 3) {
      // the gable over the car park: bare, its foot painted dark, a board for the guests of the hotel
      const slit = made(0.75, 1.5, [1]),
        { f } = front(
          out,
          ring[i],
          ring[i + 1],
          z,
          { top: TOP, wall, list: L > 9 ? [0, 1, 2].map(j => slit(L - 1.6, 5.4 + j * 3.95, 0)) : [] },
          fine,
        )
      m.face(
        [
          [0, -0.3],
          [L, -0.3],
          [L, 3.1],
          [0, 3.1],
        ].map(([u, v]) => f.at(u, v, 0.012)),
        { mat: 'plaster', tint: '#4e4f57' },
      )
      if (L < 9) continue
      f.block(m, 1.9, 2.3, 7.5, 5.6, 0.02, 0.16, SOOT)
      f.panel(m, 2.0, 2.4, 7.4, 5.5, 0.17, { mat: 'paint', tint: '#dfe0dc' })
      f.panel(m, 2.15, 4.45, 3.05, 5.35, 0.178, { mat: 'paint', tint: '#2f62a8' })
      letters(out, f, 2.6, 4.9, 0.6, 0.72, 'P', '#eef0ee', 0.19)
      letters(out, f, 5.2, 5.05, 3.9, 0.26, 'Parkplatz für Hotelgäste', '#2b3c66', 0.19)
      letters(out, f, 4.9, 4.0, 4.3, 0.6, 'GARNI-HOTEL', '#26345c', 0.19)
      letters(out, f, 4.6, 3.25, 2.6, 0.27, '50 m zum Hotel', '#a5322c', 0.19)
      continue
    }
    front(
      out,
      ring[i],
      ring[i + 1],
      z,
      {
        top: TOP,
        wall: { mat: 'plaster', tint: '#c9c5bd' },
        list: L < 3.5 ? [] : [0, 1, 2, 3].flatMap(j => axes(0, L, Math.round(L / 3.2)).map((u, k) => low(u, 1.2 + j * 3.95, shut(k, j)))),
      },
      fine,
    )
  }
  // eaves, terrace with a white rail, attic, roof
  for (const q of [a, b, c]) {
    q.f.block(m, -0.12, TOP, q.L + 0.12, TOP + 0.14, -0.3, 0.42, { mat: 'metal', tint: '#5f5a55' })
    rails(out, q.f, 0, q.L, TOP + 0.16, 0.22, 0.85, { mat: 'paint', tint: '#e4e4e0' }, fine)
  }
  const d = [1.15, 1.15, 1.15, 0, 0, 0, 0, 0, 0],
    up = inset(ring, d),
    out2 = inset(
      ring,
      d.map(v => v - 0.5),
    ),
    peak = inset(ring, [5, 4.5, 5, 2.4, 2.4, 2.4, 2.4, 2.4, 1]),
    top = z + 19.15,
    small = made(1.2, 1.75, [1])
  m.face(
    ring.map(([x, y]): V3 => [x, y, z + TOP + 0.1]),
    { mat: 'roof-flat', tint: '#77736c' },
  )
  up.forEach((p, i) => {
    const q = up[(i + 1) % up.length],
      L = Math.hypot(q[0] - p[0], q[1] - p[1])
    if (L < 0.3) return
    front(
      out,
      p,
      q,
      z,
      {
        v0: TOP + 0.1,
        top: 19.2,
        wall,
        list: i < 3 ? axes(0, L, i === 0 ? 6 : i === 1 ? 1 : 4).map((u, k) => small(u, TOP + 0.5, shut(k, 1))) : [],
        streaks: 0,
      },
      fine,
    )
  })
  const at = (r: readonly V2[], i: number, h: number): V3 => [r[i % r.length][0], r[i % r.length][1], h]
  ring.forEach((_, i) => {
    m.face([at(out2, i, top), at(out2, i + 1, top), at(peak, i + 1, top + 1.5), at(peak, i, top + 1.5)], {
      mat: 'roof-slate',
      tint: '#57534f',
    })
    m.face([at(out2, i + 1, top - 0.1), at(out2, i, top - 0.1), at(up, i, top - 0.1), at(up, i + 1, top - 0.1)], edge)
    m.face([at(out2, i, top - 0.1), at(out2, i + 1, top - 0.1), at(out2, i + 1, top + 0.02), at(out2, i, top + 0.02)], {
      mat: 'metal',
      tint: '#5f5a55',
    })
  })
  m.face(
    peak.map(([x, y]): V3 => [x, y, top + 1.5]),
    { mat: 'roof-flat', tint: '#6a665f' },
  )
  // box over the door and the two signs; the letters stand one above the other in white boxes
  b.f.block(m, 0.1, 5.0, 2.4, 8.6, 0, 0.45, wall)
  const box = windows(
    { w: 1.25, h: 2.3, sashes: [1], frame: '#ebeae6', side: edge, sill: edge, deep: 0.04, e: 0.07, room: 'home', shutter: '#b9b7b1' },
    fine,
  )
  out.on(b.f, box(0, 0, 0.55).part, 1.25, 5.65, 0.49)
  board(out, b.f, -0.1, 2.6, 8.55, 9.45, 0.55, PLASTIC, 'GARNI-HOTEL', '#1f2022', fine, 0.42)
  board(out, b.f, -0.1, 2.6, 4.55, 5.05, 0.6, { mat: 'paint', tint: '#4b7287' }, 'Hotel garni', '#e9edef', fine, 0.6)
  flag(out, a.f, 14.15, 5.3, 12.3, 1.0, PLASTIC, 'HOTEL', '#1d1e20', fine, 0.2)
  if (fine) for (let i = 0; i <= 5; i++) a.f.block(m, 14.03, 5.3 + i * 1.4 - 0.025, 14.27, 5.3 + i * 1.4 + 0.025, 0.1, 1.24, SOOT)
  flag(out, c.f, 12.2, 5.2, 8.2, 0.55, PLASTIC, 'HOTEL', '#1d1e20', fine, 0.15)
  pipe(out, a.f, 0.25, TOP, 0.1)
  pipe(out, c.f, c.L - 0.25, TOP, 0.1)
  // ground floor in pale stone with white frames
  const stone: Paint = { mat: 'stone', tint: '#b8aa92' },
    frame: Paint = { mat: 'paint', tint: '#dddcd6' },
    lit = (u0: number, u1: number, door = false) =>
      shop(
        {
          u0,
          u1,
          h: 3.1,
          cols: door
            ? [
                [0, 'glass'],
                [1.1, 'leaf'],
                [1.1, 'leaf'],
                [0, 'glass'],
              ]
            : [[0, 'show']],
          frame,
          over: 0.75,
          base: door ? 0 : 0.35,
          fill: stone,
          goods: 'pots',
          wall: '#c9cfc6',
          lamps: true,
        },
        fine,
      )
  front(
    out,
    W,
    S,
    z,
    {
      top: V,
      wall: stone,
      list: [
        shop(
          {
            u0: 0.6,
            u1: 2.9,
            h: 2.7,
            cols: [
              [0, 'show'],
              [0.95, 'leaf'],
              [0, 'show'],
            ],
            frame: { mat: 'paint', tint: '#8d7a50' },
            goods: 'none',
            wall: '#39332c',
            lamps: true,
          },
          fine,
        ),
        lit(4.5, 7.1),
        lit(8.6, 12.2, true),
        lit(13.6, 16.3),
      ],
    },
    fine,
  )
  front(
    out,
    S,
    T,
    z,
    { top: V, wall: stone, list: [shop({ u0: 0.5, u1: 2.05, h: 2.9, cols: [[0, 'leaf']], over: 0.6, room: 'hall' }, fine)] },
    fine,
  )
  front(
    out,
    T,
    N,
    z,
    {
      top: V,
      wall: stone,
      list: [lit(1.0, 2.9), lit(4.0, 5.1), lit(5.9, 7.0), shop({ u0: 9.6, u1: 10.8, h: 2.4, cols: [[0, 'wood']] }, fine)],
    },
    fine,
  )
  a.f.block(m, 3.6, 3.62, a.L + 0.35, 4.42, 0, 0.62, PLASTIC)
  b.f.block(m, 0, 3.62, b.L, 4.42, 0, 0.62, PLASTIC)
  c.f.block(m, -0.35, 3.62, 6.2, 4.42, 0, 0.62, PLASTIC)
  for (const q of [a, b, c]) q.f.block(m, -0.1, 4.42, q.L + 0.1, 4.52, 0, 0.75, { mat: 'metal', tint: '#736b62' })
  letters(out, a.f, 13.4, 4.02, 4.2, 0.46, 'APOTHEKE', '#c0262c', 0.64)
  letters(out, a.f, 6.6, 4.02, 4.6, 0.46, 'AM STADTTOR', '#c0262c', 0.64)
  letters(out, c.f, 2.9, 4.02, 3.6, 0.44, 'APOTHEKE', '#c0262c', 0.64)
  board(out, a.f, 0.7, 2.8, 2.85, 3.25, 0.14, { mat: 'paint', tint: '#1e1f20' }, 'HAARSALON', '#e6e3da', fine)
  board(out, a.f, 1.5, 3.3, 4.75, 5.25, 0.3, { mat: 'paint', tint: '#2f3f6e' }, 'zimmer frei', '#dfe3ea', fine)
}

/** Three narrow houses: white with an oriel, white with a glass roof over the door, brown brick with a stone portal. */
function narrow(out: Part, fine: boolean) {
  const m = out.m,
    z = 59.6,
    TOP = 16.45,
    A: V2 = [18.69, 175.5],
    C: V2 = [29.34, 170.92],
    D: V2 = [32.42, 169.59],
    E: V2 = [36.18, 167.97],
    G: V2 = [42.24, 165.37],
    H: V2 = [45.93, 163.78],
    // between the two white houses the wall swings back in an arc, with the stairs behind glass
    bow: V2[] = [
      E,
      [36.68, 168.2],
      [37.18, 168.36],
      [37.73, 168.45],
      [38.4, 168.46],
      [39.07, 168.35],
      [39.26, 168.3],
      [40.26, 167.87],
      [40.75, 167.51],
      [41.13, 167.15],
      [41.53, 166.64],
      [41.81, 166.17],
      [42.01, 165.66],
    ],
    white: Paint = { mat: 'plaster', tint: '#dbd9d4' },
    brown = clinker('#75604f'),
    slate: Paint = { mat: 'roof-slate', tint: '#5d6165' }
  out.put(
    house(
      PLANS.w13,
      { style: 'town-plaster', wall: white, roof: slate, shop: [] },
      [[D, E], [G, H], ...bow.map((a, i): [V2, V2] => [a, bow[i + 1] ?? G]), [bow[0], G]],
      fine,
    ),
    [0, 0, 0],
  )
  out.put(house(PLANS.w15, { style: 'town-brick', wall: brown, roof: slate, shop: [] }, [[A, C]], fine), [0, 0, 0])
  out.put(house(PLANS.w15b, { style: 'town-plaster', wall: white, roof: slate, shop: [] }, [[C, D]], fine), [0, 0, 0])
  const win = windows({ w: 1.05, h: 1.9, sashes: [1], frame: '#e9e9e6', side: white, sill: TIN, deep: 0.14, e: 0.07, room: 'home' }, fine),
    two = windows(
      { w: 1.55, h: 1.95, sashes: [1, 1], light: 0.55, frame: '#ecece8', side: white, sill: TIN, deep: 0.05, e: 0.065, room: 'home' },
      fine,
    ),
    four = [0, 1, 2, 3],
    R = 3.05,
    V = 4.55
  const d = front(
      out,
      D,
      E,
      z,
      {
        top: TOP,
        wall: white,
        list: [
          ...four.map(j => win(2.0, V + j * R)),
          shop(
            {
              u0: 0.6,
              u1: 3.4,
              h: 2.9,
              cols: [
                [0, 'glass'],
                [1, 'leaf'],
                [0, 'glass'],
              ],
              frame: PLASTIC,
              over: 0.6,
              room: 'hall',
            },
            fine,
          ),
        ],
      },
      fine,
    ),
    c = front(
      out,
      C,
      D,
      z,
      {
        top: 15.75,
        wall: white,
        list: [
          ...four.map(j => win(1.65, V + j * R)),
          shop(
            {
              u0: 0.7,
              u1: 2.7,
              h: 2.9,
              cols: [
                [0, 'glass'],
                [1, 'leaf'],
              ],
              frame: PLASTIC,
              over: 0.6,
              room: 'hall',
            },
            fine,
          ),
        ],
      },
      fine,
    ),
    g = front(
      out,
      G,
      H,
      z,
      {
        top: TOP,
        wall: white,
        list: [
          shop(
            {
              u0: 0.4,
              u1: 3.6,
              h: 2.9,
              cols: [
                [0, 'show'],
                [1, 'leaf'],
              ],
              goods: 'cloth',
              wall: '#d2cdc2',
              lamps: true,
            },
            fine,
          ),
        ],
      },
      fine,
    )
  bow.forEach((a, i) => {
    const b = bow[i + 1] ?? G,
      { f, L } = line(a, b, z)
    f.panel(m, 0, -0.35, L, TOP, 0, white)
    out.hit.face([f.at(0, 0), f.at(L, 0), f.at(L, 4), f.at(0, 4)], 'plain')
    if (i < 3 || i > 9) return
    // slim panes between round posts, a white band on every floor
    for (const j of four) {
      out.panes.add(
        f,
        0.03,
        4.1 + j * R,
        L - 0.03,
        6.6 + j * R,
        0.04,
        { w: L, h: 2.5, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#e4e4e0', fw: 0.05, deep: 0.04, arch: 0, room: 'hall' },
        0.3,
      )
      if (fine) f.block(m, -0.03, 4.05 + j * R, 0.03, 6.65 + j * R, 0, 0.09, PLASTIC)
    }
    out.panes.add(
      f,
      0.03,
      0.15,
      L - 0.03,
      2.9,
      0.04,
      { w: L, h: 2.7, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#3b3f42', fw: 0.05, deep: 0.04, arch: 0, room: 'shop' },
      0.6,
    )
  })
  // oriel over four storeys
  g.f.block(m, 0.35, 4.0, 3.45, 15.9, 0, 0.75, { mat: 'plaster', tint: '#cfcdc8' })
  g.f.block(m, 0.25, 15.9, 3.55, 16.05, 0, 0.9, TIN)
  for (const j of four) {
    out.on(g.f, two(0, 0).part, 1.9, V + 0.05 + j * R, 0.84)
    g.f.block(m, 0.3, V - 0.5 + j * R, 3.5, V - 0.36 + j * R, 0.75, 0.82, white)
  }
  // glass roofs on two rods over the doors
  for (const [q, u0, u1] of [
    [d, 0.2, 3.9],
    [c, 0.2, 3.1],
  ] as const) {
    const lip = [q.f.at(u0, 3.45, 0.02), q.f.at(u1, 3.45, 0.02), q.f.at(u1, 3.2, 1.35), q.f.at(u0, 3.2, 1.35)]
    out.clear.face(lip, 'plain')
    out.clear.face([...lip].reverse(), 'plain')
    if (fine)
      for (const u of [u0 + 0.25, (u0 + u1) / 2, u1 - 0.25]) {
        m.face([q.f.at(u - 0.02, 4.1, 0.03), q.f.at(u + 0.02, 4.1, 0.03), q.f.at(u + 0.02, 3.25, 1.2), q.f.at(u - 0.02, 3.25, 1.2)], TIN)
        q.f.block(m, u - 0.025, 3.14, u + 0.025, 3.2, 0, 1.33, TIN)
      }
    q.f.block(m, 0, -0.3, q.L, 0.55, 0, 0.03, { mat: 'stone', tint: '#57585a' })
    pipe(out, q.f, 0.12, 15.6, 0.3)
  }
  // the brown house: its left half white like the neighbour, the right half brick over a portal with rounded corners
  const q = line(A, C, z),
    K = 4.5,
    small = windows(
      { w: 1.15, h: 1.75, sashes: [1], frame: '#e5e4df', side: brown, sill: TIN, deep: 0.12, e: 0.075, room: 'home', shutter: '#cfccc4' },
      fine,
    ),
    loggia = gridAt(
      {
        w: 2.5,
        h: 2.35,
        cols: [
          [0, [[0, 'glass']]],
          [0, [[0, 'glass']]],
        ],
        frame: { mat: 'paint', tint: '#56514b' },
        e: 0.08,
        deep: 0.9,
        side: brown,
        room: 'home',
      },
      fine,
    )
  skin(
    out,
    q.f,
    rect(0, 3.3, K, 15.8),
    white,
    four.flatMap(j => [win(1.3, V + j * 2.9), win(3.2, V + j * 2.9)]),
    fine,
  )
  skin(
    out,
    q.f,
    rect(K, 3.9, q.L, 15.8),
    brown,
    four.flatMap(j => [small(K + 1.35, V + 0.15 + j * 2.9, j === 2 ? 0.5 : 0), loggia(K + 3.5, V - 0.1 + j * 2.9)]),
    fine,
    0.06,
  )
  for (const j of four) rails(out, q.f, K + 3.5, K + 6.0, V - 0.05 + j * 2.9, 0.05, 0.95, { mat: 'paint', tint: '#45403b' }, fine, 'zigzag')
  out.hit.face([q.f.at(0, 0), q.f.at(q.L, 0), q.f.at(q.L, 4), q.f.at(0, 4)], 'plain')
  const AC = (u: number): V2 => [A[0] + ((C[0] - A[0]) * u) / q.L, A[1] + ((C[1] - A[1]) * u) / q.L]
  front(
    out,
    A,
    AC(K),
    z,
    {
      top: 3.3,
      wall: white,
      list: [
        shop(
          {
            u0: 0.5,
            u1: 4.0,
            h: 2.8,
            cols: [
              [0, 'glass'],
              [1, 'leaf'],
              [0, 'glass'],
            ],
            frame: PLASTIC,
            room: 'office',
          },
          fine,
        ),
      ],
    },
    fine,
  )
  const stone: Paint = { mat: 'stone', tint: '#654438' },
    portal = gridAt(
      {
        w: 5.3,
        h: 3.05,
        cols: [
          [0, [[0, 'glass']]],
          [1, [[0, 'leaf']]],
          [1, [[0, 'leaf']]],
          [0, [[0, 'glass']]],
        ],
        frame: DARK,
        e: 0.07,
        deep: 0.9,
        side: stone,
        room: 'office',
      },
      fine,
    )
  front(out, AC(K), C, z, { top: 3.9, wall: stone, list: [portal(0.85, 0.02)], d: 0.08 }, fine)
  for (const [u, s] of [
    [K + 0.85, 1],
    [K + 6.15, -1],
  ] as const)
    m.face(
      [
        q.f.at(u, 3.07, 0.07),
        ...[0, 1, 2, 3, 4].map(i => {
          const a = (i * Math.PI) / 8
          return q.f.at(u + s * 0.7 * (1 - Math.sin(a)), 3.07 - 0.7 * (1 - Math.cos(a)), 0.07)
        }),
      ]
        .map((p): V3 => p)
        .sort(() => 0),
      stone,
    )
  letters(out, q.f, K + 5.0, 4.15, 2.5, 0.5, 'Vorsorge', '#2f6fb0', 0.18)
}

/** Brick house with white windows; a grey lid with glass on slanted rods over the shop, a dark passage at its right end. */
function brick(out: Part, fine: boolean) {
  const W: V2 = [4.86, 181.44],
    E: V2 = [18.69, 175.5],
    z = 59.75,
    wall = clinker('#7d6153'),
    { f, L } = line(W, E, z),
    win = windows(
      { w: 1.45, h: 1.65, sashes: [1, 2], frame: '#e9e9e5', side: wall, sill: TIN, deep: 0.1, e: 0.07, room: 'home', shutter: '#dad8d0' },
      fine,
    )
  out.put(house(PLANS.w17, { style: 'town-brick', wall, roof: { mat: 'roof-tile', tint: '#7a4334' }, shop: [] }, [[W, E]], fine), [0, 0, 0])
  skin(
    out,
    f,
    rect(0, 4.1, L, 15.3),
    wall,
    [0, 1, 2, 3].flatMap(j => [1.8, 4.9, 8.0, 10.9, 13.4].map((u, i) => win(u, 5.0 + j * 2.72, (i + j * 3) % 6 === 0 ? 0.5 : 0))),
    fine,
  )
  f.block(out.m, 0, 15.25, L, 15.45, -0.2, 0.45, TIN)
  const slate: Paint = { mat: 'stone', tint: '#6d6b67' }
  front(
    out,
    W,
    E,
    z,
    {
      top: 4.1,
      wall: slate,
      list: [
        shop(
          {
            u0: 0.5,
            u1: 5.4,
            h: 3.0,
            cols: [
              [0, 'show'],
              [0, 'show'],
            ],
            goods: 'pots',
            wall: '#c8d690',
            lamps: true,
          },
          fine,
        ),
        shop(
          {
            u0: 5.8,
            u1: 10.9,
            h: 3.0,
            cols: [
              [1.1, 'leaf'],
              [1.1, 'leaf'],
              [0, 'show'],
            ],
            goods: 'pots',
            wall: '#c8d690',
            lamps: true,
          },
          fine,
        ),
        shop({ u0: 11.6, u1: 14.5, h: 2.9, cols: [[0, 'bare']], deep: 1.4, frame: slate }, fine),
      ],
    },
    fine,
  )
  f.block(out.m, 0, 3.55, L, 4.15, 0, 0.5, { mat: 'metal', tint: '#85898b' })
  board(out, f, 3.0, 8.4, 2.95, 3.5, 0.6, { mat: 'paint', tint: '#7fae2e' }, 'Drogerie am Tor', '#f3f6ea', fine)
  const sheet = [f.at(0.2, 5.0, 0.05), f.at(11.2, 5.0, 0.05), f.at(11.2, 4.25, 1.25), f.at(0.2, 4.25, 1.25)]
  out.clear.face(sheet, 'plain')
  out.clear.face([...sheet].reverse(), 'plain')
  if (fine)
    for (let u = 0.25; u < 11.3; u += 0.99)
      out.m.face([f.at(u, 5.03, 0.06), f.at(u + 0.05, 5.03, 0.06), f.at(u + 0.05, 4.27, 1.27), f.at(u, 4.27, 1.27)], TIN)
}

/** Red plaster between cream strips, over an arcade of cream arches. */
function arcade(out: Part, fine: boolean) {
  const E: V2 = [55.18, 143.48],
    W: V2 = [37.01, 151.28],
    N: V2 = [55.97, 141.23],
    S: V2 = [50.47, 131.45],
    m = out.m,
    z = 59.15,
    red: Paint = { mat: 'plaster', tint: '#b2604e' },
    V = 5.0,
    R = 3.45
  out.put(
    house(
      PLANS.w10,
      { style: 'town-plaster', wall: { mat: 'plaster', tint: '#cbbfa6' }, roof: 'roof-flat', shop: [] },
      [
        [E, W],
        [N, E],
        [S, N],
      ],
      fine,
    ),
    [0, 0, 0],
  )
  const win = (w: number) =>
      windows(
        {
          w,
          h: 2.15,
          sashes: [1, 1],
          light: 0.62,
          frame: '#eeece4',
          side: CREAM,
          sill: CREAM,
          deep: 0.13,
          e: 0.065,
          room: 'home',
          stone: { e: 0.13, foot: 0.13, d: 0.04, p: CREAM },
        },
        fine,
      ),
    [narrowW, wideW] = [win(1.0), win(1.45)],
    arch = (w: number, h: number): ((u: number) => Opening) => {
      const part = stoneWindow(
        {
          w,
          h,
          arch: w / 2,
          deep: 0.3,
          surround: 0.14,
          proud: 0.04,
          trim: CREAM,
          sill: 0,
          sashes: w > 1.5 ? 2 : 1,
          transom: 0.66,
          bars: [1, 1],
          frame: '#33302c',
          fw: 0.05,
          room: 'shop',
        },
        fine,
      )
      return u => ({ u, v: 0.35, part, ring: holeOf(w, h, w / 2) })
    },
    [big, slim] = [arch(2.05, 3.6), arch(0.95, 3.1)],
    side = (a: V2, b: V2, low: readonly [number, boolean][], up: readonly [number, boolean][], strips: readonly number[]) => {
      const q = front(out, a, b, z, { top: 4.75, wall: CREAM, list: low.map(([u, w]) => (w ? big(u) : slim(u))) }, fine)
      skin(
        out,
        q.f,
        rect(0, 4.75, q.L, 15.3),
        red,
        [0, 1, 2].flatMap(j => up.map(([u, w]) => (w ? wideW : narrowW)(u, V + 0.55 + j * R))),
        fine,
        0.03,
      )
      for (const u of strips) q.f.block(m, u - 0.28, 5.0, u + 0.28, 15.25, 0.03, 0.09, CREAM)
      q.f.block(m, -0.05, 4.62, q.L + 0.05, 4.98, 0, 0.16, CREAM)
      q.f.block(m, -0.05, 4.9, q.L + 0.05, 5.02, 0, 0.26, CREAM)
      q.f.block(m, -0.2, 15.25, q.L + 0.2, 15.6, -0.2, 0.3, CREAM)
      q.f.block(m, -0.3, 15.55, q.L + 0.3, 15.75, -0.2, 0.48, CREAM)
      return q
    },
    f = side(
      E,
      W,
      [
        [1.9, true],
        [4.1, false],
        [6.3, true],
        [8.5, false],
        [10.7, true],
        [12.9, false],
        [15.1, true],
        [17.9, true],
      ],
      [
        [1.9, true],
        [4.1, false],
        [6.3, true],
        [8.5, false],
        [10.7, true],
        [12.9, false],
        [15.1, true],
        [17.9, true],
      ],
      [0.3, 3.15, 5.05, 7.5, 9.45, 11.95, 13.85, 16.5, 19.5],
    ).f
  side(N, E, [[1.2, false]], [[1.2, false]], [0.3, 2.1])
  side(
    S,
    N,
    [
      [2.0, true],
      [5.0, true],
      [8.6, true],
    ],
    [
      [2.0, true],
      [5.0, true],
      [8.6, true],
    ],
    [0.3, 3.5, 6.8, 10.9],
  )
  for (const [u, t] of [
    [10.7, 'CAFÉ'],
    [6.3, 'Bäckerei'],
    [15.1, 'Papier'],
    [17.9, 'Mode'],
  ] as const)
    letters(out, f, u, 3.3, 1.5, 0.34, t, '#26231f', -0.2)
  flag(out, f, 9.45, 5.6, 7.2, 1.15, PLASTIC, 'Tee', '#c23b32', fine, 0.2)
  out.m.face([f.at(0, 15.72, -0.2), f.at(19.77, 15.72, -0.2), f.at(19.77, 15.72, 0.4), f.at(0, 15.72, 0.4)], TIN)
}

/** Brick and pale stone: fluted strips at both ends, wide windows, a shop under a light lid; a balcony of stone over the door. */
function trim(out: Part, fine: boolean) {
  const E: V2 = [37.01, 151.28],
    W: V2 = [22.74, 157.41],
    m = out.m,
    z = 59.15,
    wall = clinker('#856052'),
    stone: Paint = { mat: 'stone', tint: '#c3b595' },
    { f, L } = line(E, W, z)
  out.put(house(PLANS.w12, { style: 'town-brick', wall, roof: { mat: 'roof-tile', tint: '#6d4034' }, shop: [] }, [[E, W]], fine), [0, 0, 0])
  const wide = windows(
      {
        w: 2.7,
        h: 2.0,
        sashes: [1, 1, 1, 1],
        light: 0.55,
        frame: '#ecebe5',
        side: stone,
        sill: stone,
        deep: 0.14,
        e: 0.06,
        room: 'home',
        stone: { e: 0.18, foot: 0.16, d: 0.05, p: stone },
      },
      fine,
    ),
    mid = windows(
      {
        w: 1.5,
        h: 2.1,
        sashes: [1, 1],
        light: 0.55,
        frame: '#ecebe5',
        side: stone,
        sill: stone,
        deep: 0.14,
        e: 0.06,
        room: 'home',
        stone: { e: 0.22, foot: 0.16, d: 0.07, p: stone },
      },
      fine,
    )
  skin(
    out,
    f,
    rect(0, 4.3, L, 13.1),
    wall,
    [0, 1].flatMap(j => [wide(3.2, 5.5 + j * 3.7), mid(7.75, 5.4 + j * 3.7), wide(12.3, 5.5 + j * 3.7)]),
    fine,
  )
  f.block(m, 0, 12.75, L, 13.15, -0.2, 0.3, stone)
  f.block(m, 0, 13.1, L, 13.3, -0.2, 0.5, stone)
  for (const u of [0.05, 5.6, 9.35, L - 0.65]) {
    f.block(m, u, 0, u + 0.6, 12.75, 0, 0.12, stone)
    if (fine) for (let i = 0; i < 4; i++) f.block(m, u + 0.07 + i * 0.13, 4.6, u + 0.13 + i * 0.13, 12.5, 0.12, 0.15, stone)
  }
  front(
    out,
    E,
    W,
    z,
    {
      top: 4.3,
      wall: stone,
      list: [
        shop(
          {
            u0: 0.9,
            u1: 5.4,
            h: 3.3,
            cols: [
              [0, 'show'],
              [1, 'leaf'],
              [0, 'show'],
            ],
            goods: 'cloth',
            wall: '#a4473f',
            lamps: true,
            over: 0.6,
          },
          fine,
        ),
        shop(
          {
            u0: 6.8,
            u1: 8.7,
            h: 3.0,
            cols: [
              [0, 'wood'],
              [0, 'wood'],
            ],
            over: 0.7,
            deep: 0.4,
          },
          fine,
        ),
        shop(
          {
            u0: 10.2,
            u1: 14.6,
            h: 3.3,
            cols: [
              [0, 'show'],
              [1, 'leaf'],
              [0, 'show'],
            ],
            goods: 'books',
            wall: '#cfc6b2',
            lamps: true,
            over: 0.6,
          },
          fine,
        ),
      ],
    },
    fine,
  )
  f.block(m, 6.1, 4.35, 9.4, 4.6, 0, 0.95, stone)
  f.block(m, 6.1, 4.6, 9.4, 5.35, 0.8, 0.95, stone)
  for (const u of [6.1, 9.25]) f.block(m, u, 4.6, u + 0.15, 5.35, 0, 0.95, stone)
  for (const u of [6.3, 8.9]) f.block(m, u, 3.7, u + 0.3, 4.35, 0, 0.6, stone)
  letters(out, f, 7.75, 4.98, 2.3, 0.3, 'Altes Kontor', '#5b503d', 0.97)
  board(out, f, 10.0, 14.8, 3.45, 4.1, 0.16, PLASTIC, 'Nagelatelier', '#4a8fb5', fine)
  if (fine) awning(out, f, 0.9, 5.4, 3.75, 0.4, 1.3, { mat: 'paint', tint: '#6f2f35' }, fine)
}

export default landmark({
  title: 'Windthorststraße',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Windthorststra%C3%9Fe_12,_1,_Bahnhof_(Stadtteil),_M%C3%BCnster.jpg',
    'https://www.mapillary.com/app/?pKey=1123423725966598',
    'https://www.mapillary.com/app/?pKey=543223058289747',
    'Geobasis NRW: building models, aerial picture, height models (dl-de/zero-2-0)',
  ],
  at: [52, 158],
  bearing: 180, // the program works in the block's own axes
  z: Z,
  build({ fine }) {
    const out = new Part()
    posts(out, fine)
    sheets(out, fine)
    hotel(out, fine)
    narrow(out, fine)
    brick(out, fine)
    arcade(out, fine)
    trim(out, fine)
    out.put(gasse(fine), [0, 0, 0])
    return new Part().put(out, [-52, -158, -Z])
  },
})
