// The two northern wings of the market, its stair towers and the glass roofs in the court.
// Every wing follows one section: columns in front of recessed shops, two or three ribbons of
// windows between tiled bands, and a closed attic with terraces cut into it. The outlines and
// heights are surveyed, the levels in between were read from the panorama across Johannisstraße.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

const DATUM = 56.17,
  up = (z: number) => z - DATUM
const tile: Paint = { mat: 'paving-small', tint: '#805848' },
  tileDark: Paint = { mat: 'paving-small', tint: '#6d4b3e' },
  roofing: Paint = { mat: 'roof-flat', tint: '#a3a698' },
  gravel: Paint = { mat: 'roof-flat', tint: '#7e7d78' },
  soffit: Paint = { mat: 'metal', tint: '#5a3a31' },
  frame: Paint = { mat: 'metal', tint: '#2c2725' },
  yellow: Paint = { mat: 'paint', tint: '#d39a18' },
  steel: Paint = { mat: 'metal', tint: '#59605f' },
  glass: Paint = { mat: 'plain', tint: '#b9c6c4' }
// Upper edges and undersides of the bands, metres above sea level.
const FLOOR = 55.6,
  BANDS: V2[] = [
    [62.3, 63.42],
    [65.72, 66.78],
  ],
  ATTIC = 68.85,
  TOP = 73.05,
  MID: V2 = [59.0, 59.95]

const look = (w: number, h: number, room: WindowLook['room'], sashes: number, transom = 0): WindowLook => ({
  w,
  h,
  sill: 0,
  sashes,
  transom,
  bars: [1, 1],
  frame: '#2c2725',
  fw: 0.055,
  deep: 0,
  arch: 0,
  room,
})
type Cut = { u: number; w: number; z0: number; z1: number; pit?: number }
type Side = { ground?: number; mid?: boolean; cuts?: Cut[]; blind?: boolean }

/** Moves every side of a closed outline inwards by its own distance. */
function inset(ring: V2[], by: (i: number) => number): V2[] {
  const line = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      t: V2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      d = by(i)
    return { p: [a[0] - t[1] * d, a[1] + t[0] * d] as V2, t }
  })
  return line.map(({ p, t }, i) => {
    const o = line[(i + line.length - 1) % line.length],
      c = o.t[0] * t[1] - o.t[1] * t[0]
    if (Math.abs(c) < 0.05) return p
    const k = ((p[0] - o.p[0]) * t[1] - (p[1] - o.p[1]) * t[0]) / c
    return [o.p[0] + o.t[0] * k, o.p[1] + o.t[1] * k]
  })
}
const sideOf = (ring: V2[], i: number) => {
  const a = ring[i],
    b = ring[(i + 1) % ring.length],
    l = Math.hypot(b[0] - a[0], b[1] - a[1])
  return { f: new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, (a[0] - b[0]) / l, 0]), l, t: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as V2 }
}

export default landmark({
  title: 'Aegidiimarkt',
  sources: [
    'Geobasis NRW LoD2, DENW49AL0000gdHz and DOP NRW',
    'https://commons.wikimedia.org/wiki/File:Aegiidimark_aus_Sicht_Johannisstraße.jpg',
    'https://commons.wikimedia.org/wiki/File:Bushaltestelle_Aegidiimarkt-LWL-Museum,_3,_Mitte,_Münster.jpg',
    'https://commons.wikimedia.org/wiki/File:Bushaltestelle_Aegidiimarkt-LWL-Museum,_4,_Mitte,_Münster.jpg',
  ],
  at: [0, 0],
  bearing: 180,
  z: DATUM,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      rnd = random('aegidiimarkt')
    const column = new Part()
    lathe(
      column.m,
      [0, 0, up(FLOOR)],
      [
        [0.41, 0],
        [0.41, ATTIC - FLOOR + 0.1],
      ],
      fine ? 18 : 6,
      tile,
    )
    box(column.hit, [0, 0, up(FLOOR)], 0.62, 0.62, 6.7)
    const stub = new Part()
    lathe(
      stub.m,
      [0, 0, 0],
      [
        [0.36, 0],
        [0.36, 1],
      ],
      14,
      tile,
    )

    /** One wing, from the shops to the coping. */
    function wing(ring: V2[], top: number, sides: Side[], cover: Paint) {
      const S = (i: number) => sides[i] ?? {},
        back = inset(ring, i => S(i).ground ?? 2.3),
        ribbon = inset(ring, () => 0.75)
      for (const [z0, z1] of BANDS)
        sweep(
          m,
          ring,
          [
            [-0.85, 0],
            [0, 0],
            [0, z1 - z0],
            [-0.85, z1 - z0],
          ],
          up(z0),
          tile,
          true,
        )
      m.face(ring.map(q => [q[0], q[1], up(BANDS[0][0]) + 0.02] as V3).reverse(), soffit)
      prism(
        out.hit,
        inset(ring, i => (S(i).ground ?? 2.3) - 0.05),
        up(FLOOR),
        up(BANDS[0][0]),
      )
      prism(out.hit, ring, up(BANDS[0][0]), up(top))
      const holes: V3[][] = []
      ring.forEach((_, i) => {
        const { f, l, t } = sideOf(ring, i),
          s = S(i),
          along = (r: V2[]) => {
            const e = sideOf(r, i)
            return e.t[0] * t[0] + e.t[1] * t[1] > 0.5 ? e : null
          }
        // The shops stand well back, behind a dark frame with a light above each door.
        const g = along(back)
        if (g && g.l > 0.4 && !s.blind) {
          const n = Math.max(1, Math.round(g.l / 3.1)),
            z0 = up(FLOOR),
            z1 = up(BANDS[0][0])
          for (let k = 0; k < n; k++)
            out.panes.add(g.f, (k * g.l) / n, z0, ((k + 1) * g.l) / n, z1, 0, look(g.l / n, z1 - z0, 'shop', 2, 0.66), rnd())
          if (fine) g.f.block(m, 0, up(BANDS[0][0]) - 2.15, g.l, up(BANDS[0][0]) - 1.9, -0.05, 0.07, frame)
        } else if (s.blind) f.block(m, 0, up(FLOOR), l, up(BANDS[0][0]), -0.4, -0.02, tile)
        if (s.mid) {
          f.block(m, 0, up(MID[0]), l, up(MID[1]), -2.4, 0, tile)
          const w = along(ribbon)
          if (w) panels(w.f, w.l, up(MID[1]), up(BANDS[0][0]))
        }
        const w = along(ribbon)
        if (w && w.l > 0.3)
          for (const [z0, z1] of [
            [BANDS[0][1], BANDS[1][0]],
            [BANDS[1][1], ATTIC],
          ])
            panels(w.f, w.l, up(z0), up(z1))
        // Columns at the corners and in the length of a side.
        if (!s.blind) {
          const n = Math.max(1, Math.round(l / 6.4))
          for (let k = 0; k < n; k++) out.on(f, column, k ? (k * l) / n : Math.min(0.55, l / 2), 0, -0.44)
          if (l > 3) out.on(f, column, l - 0.55, 0, -0.44)
        }
        const cuts = fine ? (s.cuts ?? []).filter(c => c.u - c.w / 2 > 0.3 && c.u + c.w / 2 < l - 0.3) : []
        const at = (u: number, z: number, d = 0) => f.at(u, up(z), d)
        m.face(
          [at(0, ATTIC), at(l, ATTIC), at(l, top), at(0, top)],
          tile,
          cuts.map(c => [at(c.u - c.w / 2, c.z0), at(c.u + c.w / 2, c.z0), at(c.u + c.w / 2, c.z1), at(c.u - c.w / 2, c.z1)]),
        )
        f.block(m, 0, up(ATTIC), l, up(ATTIC) + 0.02, -0.85, -0.01, soffit)
        for (const c of cuts) {
          const a = c.u - c.w / 2,
            b = c.u + c.w / 2,
            d = c.pit ? 0.42 : 1
          m.paint(tile)
          m.face([at(a, c.z0), at(a, c.z1), at(a, c.z1, -d), at(a, c.z0, -d)].reverse())
          m.face([at(b, c.z0, -d), at(b, c.z1, -d), at(b, c.z1), at(b, c.z0)].reverse())
          m.face([at(a, c.z0), at(b, c.z0), at(b, c.z0, -d), at(a, c.z0, -d)])
          m.face([at(a, c.z1, -d), at(b, c.z1, -d), at(b, c.z1), at(a, c.z1)])
          if (!c.pit) {
            // A column stands free in the slot, the glass is a narrow strip beside it.
            m.face([at(a, c.z0, -d), at(b, c.z0, -d), at(b, c.z1, -d), at(a, c.z1, -d)], tileDark)
            out.panes.add(
              f,
              b - 0.72,
              up(c.z0) + 0.05,
              b - 0.04,
              up(c.z1) - 0.05,
              -d + 0.03,
              look(0.68, c.z1 - c.z0 - 0.1, 'office', 1, 0.48),
              rnd(),
            )
            for (let z = c.z0; z < c.z1 - 0.01; z += Math.min(1, c.z1 - z)) if (c.z1 - z >= 0.99) out.on(f, stub, a + 0.42, up(z), -0.44)
            lathe(
              m,
              at(a + 0.42, c.z1 - 1, -0.44),
              [
                [0.36, 0],
                [0.36, 1],
              ],
              14,
              tile,
            )
            continue
          }
          // A terrace: open to the sky, with its own walls and a pane as balustrade.
          const floor = c.z0 - 0.02,
            A = a - 0.35,
            B = b + 0.35,
            D = -c.pit - 0.42,
            rim = top - 0.28
          m.face([at(A, floor, -0.42), at(B, floor, -0.42), at(B, floor, D), at(A, floor, D)], gravel)
          m.face([at(A, floor, D), at(B, floor, D), at(B, rim, D), at(A, rim, D)], tile)
          m.face([at(A, floor, -0.42), at(A, floor, D), at(A, rim, D), at(A, rim, -0.42)], tile)
          m.face([at(B, floor, D), at(B, floor, -0.42), at(B, rim, -0.42), at(B, rim, D)], tile)
          m.face([at(b, floor, -0.42), at(a, floor, -0.42), at(a, c.z0, -0.42), at(b, c.z0, -0.42)], tile)
          m.face([at(B, c.z1, -0.42), at(A, c.z1, -0.42), at(A, rim, -0.42), at(B, rim, -0.42)], tile)
          out.panes.add(f, A + 0.3, up(floor) + 0.05, B - 0.3, up(floor) + 2.3, D + 0.03, look(B - A - 0.6, 2.25, 'home', 3), rnd())
          out.clear.face([at(a, c.z0 + 0.04, -0.2), at(b, c.z0 + 0.04, -0.2), at(b, c.z0 + 0.86, -0.2), at(a, c.z0 + 0.86, -0.2)], glass)
          tube(m, [at(a, c.z0 + 0.9, -0.2), at(b, c.z0 + 0.9, -0.2)], 0.028, 6, steel)
          holes.push([at(A, rim, -0.43), at(B, rim, -0.43), at(B, rim, D), at(A, rim, D)])
          for (const [p, q] of [
            [A - 0.32, A],
            [B, B + 0.32],
          ])
            f.block(m, p, up(rim), q, up(top) + 0.08, D - 0.32, -0.42, tile)
          f.block(m, A - 0.32, up(rim), B + 0.32, up(top) + 0.08, D - 0.32, D, tile)
        }
      })
      // Coping, the inner side of the parapet and the roof behind it.
      sweep(
        m,
        ring,
        [
          [0, 0],
          [0.05, 0],
          [0.05, 0.1],
          [-0.44, 0.1],
          [-0.44, -0.3],
        ],
        up(top),
        tile,
        true,
      )
      m.face(
        inset(ring, () => 0.42).map(q => [q[0], q[1], up(top) - 0.28] as V3),
        cover,
        holes,
      )
    }
    /** A strip of windows with the yellow boards that divide it. */
    function panels(f: Face, l: number, z0: number, z1: number) {
      const n = Math.max(1, Math.round(l / 2.45)),
        p = l / n
      if (!fine) return void out.panes.add(f, 0, z0, l, z1, 0, look(l, z1 - z0, 'office', n * 2), rnd())
      for (let k = 0; k < n; k++) {
        const board = l > 3 ? 0.4 : 0
        if (board) f.block(m, k * p, z0, k * p + board, z1, -0.05, 0.05, yellow)
        out.panes.add(f, k * p + board, z0, (k + 1) * p, z1, 0, look(p - board, z1 - z0, 'office', 2), rnd())
        for (const u of [k * p + board, (k + 1) * p - 0.07]) f.block(m, u, z0, u + 0.07, z1, -0.04, 0.03, frame)
      }
    }
    const slot = (u: number, z = 70.05, h = 2.35): Cut => ({ u, w: 1.55, z0: z, z1: z + h }),
      terrace = (u: number, w = 3.4, pit = 2.9): Cut => ({ u, w, z0: 70.05, z1: 72.42, pit })

    // East wing, from Rothenburg round to the passage and back along the court.
    wing(
      [
        [186.8, 58],
        [171.8, 66.9],
        [158.1, 75.1],
        [146.8, 72.2],
        [139.6, 76.5],
        [134.3, 67.7],
        [130.7, 61.6],
        [145.6, 52.8],
        [149.8, 59.8],
        [156.8, 55.6],
        [159.4, 60],
        [165.6, 56.6],
        [163.1, 51.9],
        [170.7, 47.4],
        [181.3, 50.1],
      ],
      TOP,
      [
        { cuts: [slot(3.4), terrace(10.4, 3)] },
        { cuts: [slot(1.4), slot(8.7), slot(14.6)] },
        { cuts: [slot(1.6), terrace(8.6, 3)] },
        { cuts: [terrace(3.4, 3.9), slot(7.1)] },
        { ground: 0.3, cuts: [slot(4.6)] },
        { ground: 0.3 },
        { cuts: [terrace(4.4), slot(9.3), terrace(14.4)] },
        { cuts: [slot(4)] },
        { cuts: [slot(3)] },
        { ground: 0.4 },
        { ground: 0.4 },
        { ground: 0.4 },
        { cuts: [slot(4.4)] },
        { cuts: [slot(2.6), terrace(7.2, 3)] },
        { cuts: [terrace(4.8, 3)] },
      ],
      roofing,
    )
    // West wing. Its shops are only half as high, so a third ribbon fits under the lowest band.
    wing(
      [
        [133.3, 80.2],
        [125.6, 84.7],
        [114.4, 81.9],
        [107.2, 86.2],
        [90.1, 57.4],
        [93.1, 45.8],
        [101.6, 40.7],
        [107.8, 37.1],
        [112.3, 44.7],
        [109.4, 56],
        [113.7, 63.2],
        [109, 66.1],
        [112.6, 72.2],
        [124.5, 65.2],
      ],
      TOP,
      [
        { mid: true, cuts: [slot(1.3), terrace(5.6, 3)] },
        { mid: true, cuts: [slot(1.6), slot(6.2), terrace(9.4, 2.6)] },
        { mid: true, cuts: [slot(1.6), terrace(5.4, 3)] },
        { mid: true, cuts: [slot(2), terrace(8.2), slot(14), slot(21), terrace(27.5)] },
        { mid: true, cuts: [slot(3), slot(9)] },
        { ground: 0.4, cuts: [slot(4.5)] },
        { ground: 0.4 },
        { cuts: [terrace(4.6)] },
        { cuts: [slot(3), slot(8.6)] },
        { cuts: [terrace(4.4)] },
        { ground: 0.4 },
        { ground: 0.4 },
        { cuts: [slot(3), terrace(8.4)] },
        { ground: 0.3, cuts: [slot(6)] },
      ],
      roofing,
    )
    // The storey over the passage leaves the way between street and court open.
    const link: V2[] = [
      [134.3, 67.7],
      [136.7, 71.7],
      [134.2, 73.2],
      [131.8, 69.2],
      [128, 71],
      [124.5, 65.2],
      [130.7, 61.6],
    ]
    prism(m, link, up(62.3), up(72.9), tile, gravel)
    m.face(link.map(q => [q[0], q[1], up(62.3)] as V3).reverse(), soffit)
    prism(out.hit, link, up(62.3), up(72.9))
    for (const [a, b] of [
      [link[1], link[2]],
      [link[5], link[6]],
    ]) {
      const { f, l } = sideOf([a, b, [0, 0]], 0)
      for (const z of [63.4, 66.75, 70.1]) {
        f.block(m, 0.35, up(z) - 0.05, l - 0.35, up(z) + 2.35, -0.05, 0.03, frame)
        out.panes.add(f, 0.42, up(z), l - 0.42, up(z) + 2.28, 0.04, look(l - 0.84, 2.28, 'office', l > 4 ? 6 : 2), rnd())
      }
    }
    // The taller part over the bend of the street, and the lower corner in front of it.
    const high: V2[] = [
        [175.3, 64.82],
        [160.9, 73.42],
        [155.4, 63.4],
        [170, 54.8],
      ],
      TALL = 76.35
    high.forEach((_, i) => {
      const { f, l } = sideOf(high, i),
        list = !fine ? [] : i === 0 ? [4.6, 12.2] : [4]
      const q = (u: number, z: number, d = 0) => f.at(u, up(z), d + 0.004)
      m.face(
        [q(0, TOP - 0.3), q(l, TOP - 0.3), q(l, TALL), q(0, TALL)],
        tile,
        list.map(u => [q(u - 0.77, 73.5), q(u + 0.77, 73.5), q(u + 0.77, 75.75), q(u - 0.77, 75.75)]),
      )
      for (const u of list) {
        const [a, b] = [u - 0.77, u + 0.77]
        m.paint(tile)
        m.face([q(a, 73.5, -1), q(a, 73.5), q(a, 75.75), q(a, 75.75, -1)].reverse())
        m.face([q(b, 73.5), q(b, 73.5, -1), q(b, 75.75, -1), q(b, 75.75)].reverse())
        m.face([q(a, 73.5), q(b, 73.5), q(b, 73.5, -1), q(a, 73.5, -1)])
        m.face([q(a, 75.75, -1), q(b, 75.75, -1), q(b, 75.75), q(a, 75.75)])
        m.face([q(a, 73.5, -1), q(b, 73.5, -1), q(b, 75.75, -1), q(a, 75.75, -1)], tileDark)
        out.panes.add(f, b - 0.72, up(73.55), b - 0.04, up(75.7), -0.96, look(0.68, 2.15, 'office', 1, 0.48), rnd())
        lathe(
          m,
          q(a + 0.42, 73.5, -0.44),
          [
            [0.36, 0],
            [0.36, 2.25],
          ],
          14,
          tile,
        )
      }
    })
    sweep(
      m,
      high,
      [
        [0, 0],
        [0.05, 0],
        [0.05, 0.1],
        [-0.44, 0.1],
        [-0.44, -0.3],
      ],
      up(TALL),
      tile,
      true,
    )
    m.face(
      inset(high, () => 0.42).map(q => [q[0], q[1], up(TALL) - 0.28] as V3),
      gravel,
    )
    const corner: V3[] = [
      [160.6, 73.6, 0],
      [158.1, 75.1, 0],
      [154.4, 74.15, 0],
    ]
    sweep(
      m,
      corner,
      [
        [-0.4, 0],
        [0.006, 0],
        [0.006, 1.35],
        [-0.4, 1.35],
        [-0.4, 0],
      ],
      up(TOP),
      tile,
    )
    if (fine)
      for (let i = 0; i < 2; i++) {
        const [a, b] = [corner[i], corner[i + 1]],
          z = up(TOP) + 1.35
        out.clear.face(
          [
            [a[0], a[1] - 0.2, z],
            [b[0], b[1] - 0.2, z],
            [b[0], b[1] - 0.2, z + 0.85],
            [a[0], a[1] - 0.2, z + 0.85],
          ],
          glass,
        )
        tube(
          m,
          [
            [a[0], a[1] - 0.2, z + 0.87],
            [b[0], b[1] - 0.2, z + 0.87],
          ],
          0.03,
          6,
          steel,
        )
      }

    // Closed stair towers with cut-off corners.
    const towers: [V2[], number][] = [
      [
        [
          [134.2, 73.2],
          [136.2, 76.5],
          [135.9, 77.3],
          [134, 78.4],
          [133.2, 78.2],
          [128.1, 71.4],
          [131.8, 69.2],
        ],
        76.05,
      ],
      [
        [
          [114.6, 66.8],
          [115.7, 68.7],
          [115.5, 69.5],
          [108.6, 74.7],
          [106.4, 70.9],
          [113.8, 66.6],
        ],
        76.07,
      ],
      [
        [
          [161.3, 54.8],
          [165.7, 62.1],
          [162.8, 63.9],
          [158.4, 56.5],
          [158.7, 55.7],
          [160.6, 54.6],
        ],
        79.41,
      ],
    ]
    for (const [ring, top] of towers) {
      prism(m, ring, up(FLOOR), up(top) - 0.25, tile, gravel)
      prism(out.hit, ring, up(FLOOR), up(top))
      sweep(
        m,
        ring,
        [
          [0, -0.25],
          [0.05, -0.05],
          [0.05, 0.05],
          [-0.4, 0.05],
          [-0.4, -0.26],
        ],
        up(top),
        tile,
        true,
      )
    }

    // The hall on the south side of the court. Seen from above it has a flat roof.
    wing(
      [
        [157.8, 27],
        [150.8, 31.1],
        [146.6, 24.1],
        [149.4, 12.9],
        [158, 7.4],
        [161.7, 5.3],
        [173.3, 8.3],
        [177.8, 15.8],
        [169.8, 20.5],
      ],
      75.14,
      [
        { cuts: [slot(4)] },
        { cuts: [slot(4)] },
        { cuts: [slot(3.4), slot(8.4)] },
        ...Array.from({ length: 5 }, () => ({ ground: 0.4 })),
        { cuts: [slot(4), slot(9.6)] },
      ],
      gravel,
    )
    // Lift heads and vents break the flat roofs.
    for (const [x, y, w, h] of [
      [128, 72.3, 1.5, 1.3],
      [142.2, 63.8, 1.5, 1.4],
      [168.8, 60, 1.5, 4.4],
      [104.8, 67.9, 1.5, 1.4],
      [160.4, 62.8, 1.3, 4.3],
      [163, 14.6, 1.6, 3.6],
    ] as const)
      box(m, [x, y, up(72.7)], w, w * 0.8, h, 0.53, { mat: 'paving-small', tint: '#a47a65' })

    // Folded glass roofs: each bay rises to a point and drains to its corners.
    const canopies: V2[][] = [
      [
        [112.3, 45.2],
        [119.3, 40.6],
        [123.8, 47.3],
        [117.2, 51.2],
      ],
      [
        [112.3, 45.2],
        [117.2, 51.2],
        [109.8, 56],
      ],
      [
        [109.8, 56],
        [117.2, 51.2],
        [114, 62.8],
      ],
      [
        [131.3, 60.8],
        [133.9, 50.4],
        [138.2, 56.2],
      ],
      [
        [133.9, 50.4],
        [141.1, 46.1],
        [145, 52.8],
        [138.2, 56.2],
      ],
      [
        [146, 53],
        [157, 55.2],
        [150.2, 59.2],
      ],
    ]
    for (const ring of canopies) {
      const c: V2 = [ring.reduce((s, q) => s + q[0], 0) / ring.length, ring.reduce((s, q) => s + q[1], 0) / ring.length],
        z = up(62.75),
        tip: V3 = [c[0], c[1], z + 1.35]
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length],
          e: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z + 0.5]
        for (const [p, q] of [
          [[a[0], a[1], z] as V3, e],
          [e, [b[0], b[1], z] as V3],
        ]) {
          out.clear.face([p, q, tip], glass)
          out.clear.face([tip, q, p], glass)
          if (!fine) continue
          tube(m, [p, q], 0.05, 5, steel)
          tube(m, [q, tip], 0.035, 5, steel)
          for (const k of [0.35, 0.68])
            tube(
              m,
              [p.map((v, j) => v + (tip[j] - v) * k) as unknown as V3, q.map((v, j) => v + (tip[j] - v) * k) as unknown as V3],
              0.02,
              4,
              steel,
            )
        }
        tube(
          m,
          [
            [a[0], a[1], up(57.6)],
            [a[0], a[1], z],
          ],
          0.075,
          fine ? 8 : 4,
          steel,
        )
      })
    }
    // Two tiled drums by the bus stop carry the posters.
    for (const [x, y, h] of [
      [150.9, 77.9, 3.75],
      [149.3, 77, 4.25],
    ] as const) {
      lathe(
        m,
        [x, y, up(56.6)],
        [
          [1.35, 0],
          [1.35, 0.72],
          [0.95, 0.72],
          [0.95, h],
          [1.03, h],
          [1.03, h + 0.14],
          [0, h + 0.14],
        ],
        fine ? 28 : 8,
        tile,
      )
      if (fine)
        lathe(
          m,
          [x, y, up(58.1)],
          [
            [0.965, 0],
            [0.965, 1.5],
          ],
          28,
          { mat: 'paint', tint: '#cfcbc0' },
        )
      box(out.hit, [x, y, up(56.6)], 1.8, 1.8, h)
    }
    return out
  },
})
