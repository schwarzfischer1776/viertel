// Applied Physics and its lecture hall, two frames of grey concrete from the 1960s north-west of the canteen, and the small service buildings behind
// the kitchen. Bays and storeys counted in the aerial photo of 2014, outlines and heights from the survey.
// Block coordinates, heights above sea level.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, random, sweep, tube, type Face, type Random } from '../../../../../kit/shapes.ts'
import { DARKSTEEL, far, grow, plate, quad, side, STEEL, steps, type Coat } from './teile.ts'

const POST: Coat = { mat: 'concrete', tint: '#948c80' },
  PEBBLE: Coat = { mat: 'concrete', tint: '#77746d' },
  PALE: Coat = { mat: 'concrete', tint: '#aaa69a' },
  CLINKER: Coat = { mat: 'brick', tint: '#56453e' },
  GRAVEL: Coat = { mat: 'gravel', tint: '#a2937c' },
  MOSSY: Coat = { mat: 'gravel', tint: '#7c7361' },
  TRIM: Coat = { mat: 'metal', tint: '#c9ccca' },
  SHEET: Coat = { mat: 'paint', tint: '#a9b0b8' },
  ROLL: Coat = { mat: 'paint', tint: '#c4c6c2' },
  REDFIELD: Coat = { mat: 'lacquer', tint: '#861d22' },
  GATE: Coat = { mat: 'paint', tint: '#6a2b29' }

type Wall = {
  a: V2
  b: V2
  bays: number
  z: number
  tops: number[]
  sill: number
  head: number
  base: Coat
  lights?: number
  skip?: (i: number, s: number) => 'wall' | 'red' | 'door' | undefined
  room?: 'office' | 'hall'
}
/** One front of the frame: posts that run through, a pebble-dashed parapet in every field and above it a pair of windows, half of them behind blinds. */
function frame(out: Part, w: Wall, r: Random, fine: boolean) {
  const m = out.m,
    f = side(w.a, w.b),
    l = far(w.a, w.b),
    us = steps(0, l, w.bays),
    top = w.tops[w.tops.length - 1]
  if (!fine) {
    m.face(quad(f, 0, w.z - 0.8, l, top), POST)
    let v = w.z
    for (const t of w.tops) {
      m.face(quad(f, 0.4, v + w.sill, l - 0.4, t - w.head, 0.16), { mat: 'paint', tint: '#6d7375' })
      v = t
    }
    return
  }
  let v = w.z
  w.tops.forEach((t, s) => {
    const [lo, hi] = [v + w.sill, t - w.head]
    // edge of the floor slab, running through
    f.block(m, 0, t - 0.3, l, t, -0.3, 0.02, POST)
    for (let i = 0; i < w.bays; i++) {
      const [u0, u1] = [us[i] + 0.14, us[i + 1] - 0.14],
        kind = w.skip?.(i, s)
      if (kind === 'red') {
        m.face(quad(f, u0 - 0.14, v, u1 + 0.14, t - 0.3, -0.03), { ...REDFIELD, k: r.range(0.94, 1.05) })
        continue
      }
      if (kind === 'wall') {
        m.face(quad(f, u0, v - (s ? 0 : 0.8), u1, t - 0.3, -0.06), { ...w.base, k: r.range(0.94, 1.05) })
        continue
      }
      const door = kind === 'door'
      if (!door) m.face(quad(f, u0, v - (s ? 0 : 0.8), u1, lo, -0.08), { ...(s ? PEBBLE : w.base), k: r.range(0.92, 1.06) })
      if (hi < t - 0.31) m.face(quad(f, u0, hi, u1, t - 0.3, -0.08), { ...PEBBLE, k: r.range(0.92, 1.06) })
      if (!door) f.block(m, u0, lo - 0.05, u1, lo, -0.1, 0.03, TRIM)
      const n = w.lights ?? 2,
        e = (u1 - u0) / n
      for (let k = 0; k < n; k++) {
        const [a, b] = [u0 + e * k, u0 + e * (k + 1)],
          down = !door && r() < 0.45 ? r.range(0.75, 1) : 0,
          at = lo + (hi - lo) * (1 - down)
        // a roller blind of pale slats hangs in front of the glass
        if (down) {
          m.face(quad(f, a + 0.06, at, b - 0.06, hi, -0.1), { ...ROLL, k: r.range(0.86, 1.04) })
          for (let y = at + 0.18; y < hi; y += 0.18) m.face(quad(f, a + 0.06, y, b - 0.06, y + 0.012, -0.096), { ...ROLL, k: 0.72 })
        }
        if (down < 0.98)
          out.panes.add(
            f,
            a,
            door ? v + 0.05 : lo,
            b,
            hi,
            -0.2,
            {
              w: b - a,
              h: hi - lo,
              sill: 0,
              sashes: door ? 2 : 1,
              transom: door ? 0.25 : 0,
              bars: [1, 1],
              frame: '#8d8f8c',
              fw: 0.06,
              deep: 0.1,
              arch: 0,
              room: w.room ?? 'office',
            },
            r(),
          )
        if (k) f.block(m, a - 0.04, lo, a + 0.04, hi, -0.2, -0.04, TRIM)
      }
      if (r() < 0.4) out.stain('sill', f, u0 + 0.1, v + 0.1, u1 - 0.1, lo - 0.05, 0.7)
    }
    v = t
  })
  for (const u of us) f.block(m, Math.max(0, u - 0.14), w.z - 0.8, Math.min(l, u + 0.14), top, -0.25, 0.07, POST)
  out.stain('ledge', f, 0.1, top - 1.4, l - 0.1, top - 0.05, 0.9)
  out.stain('damp', f, 0.1, w.z - 0.2, l - 0.1, w.z + 0.6, 0.8)
}
/** A flat roof with gravel, a low rim and a strip of sheet metal on it. */
function flat(m: Mesh, ring: readonly V2[], z: number, top: Coat, rim = 0.35) {
  m.face(
    grow(ring, -0.3).map(q => [q[0], q[1], z] as V3),
    top,
  )
  sweep(
    m,
    ring,
    [
      [-0.32, -0.6],
      [0.06, -0.6],
      [0.06, rim],
      [-0.32, rim],
      [-0.32, -0.1],
    ],
    z,
    TRIM,
    true,
  )
}
/** A garage or shed of fair-faced concrete. */
function shed(
  out: Part,
  ring: readonly V2[],
  z: number,
  h: number,
  gates: readonly (readonly [number, number, number, number])[],
  r: Random,
  fine: boolean,
  coat = PALE,
) {
  const m = out.m
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      f = side(a, b),
      l = far(a, b)
    m.face(quad(f, 0, z - 1, l, z + h), { ...coat, k: r.range(0.95, 1.04) })
    if (!fine) return
    out.stain('ledge', f, 0.05, z + h - 1, l - 0.05, z + h - 0.05)
    for (const g of gates.filter(g => g[0] === i)) {
      const [u0, u1] = [g[1], g[1] + g[2]]
      f.block(m, u0 - 0.08, z, u1 + 0.08, z + g[3] + 0.08, 0, 0.04, DARKSTEEL)
      m.face(quad(f, u0, z, u1, z + g[3], 0.045), GATE)
      for (let v = z + 0.3; v < z + g[3]; v += 0.3) m.face(quad(f, u0, v, u1, v + 0.014, 0.05), { ...GATE, k: 0.6 })
      box(m, f.at((u0 + u1) / 2, z + 0.95, 0.06), 0.14, 0.05, 0.04, Math.atan2(f.t[1], f.t[0]), STEEL)
    }
  })
  flat(m, ring, z + h - 0.1, MOSSY, 0.16)
  prism(out.hit, ring, z - 1, z + h)
}

export default landmark({
  title: 'Applied Physics, lecture hall and service buildings',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Mensa_II_und_Mathematisches_Institut_--_2014_--_8257.jpg',
    'https://www.opengeodata.nrw.de/produkte/geobasis/lusat/akt/dop/dop_jp2_f10/',
    'https://www.opengeodata.nrw.de/produkte/geobasis/3dg/lod2_gml/',
  ],
  at: [0, 0],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      r = random('physik')
    m.wear = 1.3

    // ---- the long institute, three storeys
    const A: V2[] = [
        [8.57, 113.36],
        [29.58, 112.55],
        [31.83, 171.16],
        [10.82, 171.96],
      ],
      G = 61.55,
      tops = [G + 3.55, G + 7.1, G + 10.95]
    const long = { z: G, tops, sill: 1.05, head: 0.42, base: PEBBLE }
    frame(out, { ...long, a: A[3], b: A[0], bays: 17 }, r, fine) // west
    frame(out, { ...long, a: A[1], b: A[2], bays: 17, skip: (i, s) => (!s && i === 11 ? 'door' : undefined) }, r, fine) // east, towards the canteen
    // the gables: closed fields left and right; those of the south gable are red
    frame(
      out,
      { ...long, a: A[0], b: A[1], bays: 6, skip: (i, s) => (i < 2 || i > 4 ? 'red' : !s && i === 3 ? 'door' : undefined) },
      r,
      fine,
    )
    frame(
      out,
      { ...long, a: A[2], b: A[3], bays: 6, skip: (i, s) => (i !== 2 && i !== 3 ? 'wall' : !s && i === 2 ? 'door' : undefined) },
      r,
      fine,
    )
    flat(m, A, tops[2] + 0.05, GRAVEL)
    const roof = tops[2] + 0.05
    // the long box of plant on the roof
    const P: V2[] = [
      [17, 129.3],
      [23.2, 129.1],
      [24.4, 168.1],
      [18.3, 168.4],
    ]
    prism(m, P, roof - 0.1, 75.5, SHEET)
    plate(m, grow(P, 0.06), 75.45, 75.6, GRAVEL, TRIM)
    if (fine) {
      P.forEach((a, i) => {
        const f = side(a, P[(i + 1) % 4]),
          l = far(a, P[(i + 1) % 4])
        for (let u = 0.25; u < l; u += 0.25) f.block(m, u - 0.03, roof, u + 0.03, 75.42, 0, 0.022, { ...SHEET, k: 0.95 })
      })
      for (const [x, y] of [
        [18.9, 160.3],
        [23.6, 159.8],
        [20.9, 148.9],
        [20.6, 142],
        [20.4, 138],
      ]) {
        box(m, [x, y, 75.6], 1, 1, 0.3, 0, TRIM)
        box(m, [x, y, 75.9], 0.86, 0.86, 0.14, 0, { mat: 'lacquer', tint: '#cfd3d2' }, true)
      }
      // white ducts on the plant box
      const duct: Coat = { mat: 'metal', tint: '#d5d8d6' }
      box(m, [21.2, 154.4, 75.6], 2.1, 1.7, 1.1, 0, duct)
      tube(
        m,
        [
          [21.2, 155, 76.3],
          [21.2, 157.6, 76.3],
          [22.6, 157.6, 76.3],
          [22.6, 156.4, 76.3],
        ],
        0.28,
        9,
        duct,
      )
      tube(
        m,
        [
          [21.2, 153.6, 76.3],
          [21.2, 152.2, 76.3],
          [22.8, 152.2, 76.3],
          [22.8, 155.3, 76.3],
          [22.8, 155.3, 75.6],
        ],
        0.25,
        9,
        duct,
      )
    }
    // the chiller south of it
    box(m, [19.7, 124.1, roof + 0.25], 2.1, 10.4, 2.1, 0.02, { mat: 'metal', tint: '#c3c8ca' })
    box(m, [23.3, 117.5, roof + 0.3], 6.6, 1.9, 1.5, 0, { mat: 'metal', tint: '#aab1b6' })
    if (fine)
      for (let k = 0; k < 14; k++)
        for (const s of [-1, 1])
          box(m, [19.7 + s * 1.06, 119.5 + k * 0.7, roof + 0.5], 0.03, 0.5, 1.5, 0.035, { mat: 'metal', tint: '#7c838a' })
    prism(out.hit, A, G - 1, roof + 0.3)

    // ---- lecture hall: dark clinker below, big windows between posts above, seven ridges of skylights
    const H: V2[] = [
        [12.94, 181.27],
        [47.61, 179.99],
        [48.54, 204.49],
        [13.85, 205.78],
      ],
      Z = 61.45,
      t2 = [Z + 3.55, 69.15]
    const hall = { z: Z, tops: t2, sill: 1.15, head: 0.55, base: CLINKER, room: 'hall' as const }
    frame(
      out,
      { ...hall, a: H[0], b: H[1], bays: 11, skip: (i, s) => (s ? undefined : i === 4 ? 'door' : i < 3 ? undefined : 'wall') },
      r,
      fine,
    )
    frame(out, { ...hall, a: H[1], b: H[2], bays: 8, skip: (i, s) => (s ? undefined : i === 3 || i === 4 ? 'door' : 'wall') }, r, fine)
    frame(out, { ...hall, a: H[2], b: H[3], bays: 11, skip: (i, s) => (s ? undefined : 'wall') }, r, fine)
    frame(out, { ...hall, a: H[3], b: H[0], bays: 8, skip: (i, s) => (s && i > 2 ? undefined : 'wall') }, r, fine)
    flat(m, H, 69.2, MOSSY)
    for (let k = 0; k < 7; k++) {
      const x = 20.2 + k * 3.42
      box(m, [x, 193, 69.2], 0.72, 15.4, 0.95, 0.036, { mat: 'metal', tint: '#b4b8b6' })
      if (!fine) continue
      for (let j = 0; j < 10; j++)
        box(m, [x - 0.28 + j * 0.0624, 186.1 + j * 1.53, 70.15], 0.6, 1.4, 0.1, 0.036, { mat: 'lacquer', tint: '#aab4b6' })
      box(m, [x + 0.9, 184.3, 69.2], 0.3, 0.3, 0.28, 0, TRIM)
    }
    prism(out.hit, H, Z - 1, 69.5)
    // a canopy over its eastern doors
    plate(
      m,
      [
        [48.1, 190.2],
        [51, 190.1],
        [51.15, 195.2],
        [48.3, 195.3],
      ],
      64.3,
      64.5,
      GRAVEL,
      TRIM,
      SHEET,
    )
    if (fine)
      for (const y of [190.5, 194.9])
        tube(
          m,
          [
            [50.7, y, 62],
            [50.7, y, 64.3],
          ],
          0.06,
          8,
          DARKSTEEL,
        )

    // ---- the links: a glazed passage between the two, and low flat roofs
    const pass: V2[] = [
      [20.0, 171.3],
      [22.75, 171.2],
      [23.1, 181.2],
      [20.2, 181.3],
    ]
    for (const [i, j] of [
      [1, 2],
      [3, 0],
    ])
      frame(out, { z: 61.4, tops: [64.8, 68.1], a: pass[i], b: pass[j], bays: 3, sill: 0.5, head: 0.45, base: PEBBLE, lights: 2 }, r, fine)
    flat(m, pass, 68.1, GRAVEL, 0.2)
    prism(out.hit, pass, 60.5, 68.2)
    const bridge: V2[] = [
      [31.04, 150.62],
      [37.29, 150.38],
      [37.38, 153.37],
      [31.16, 153.61],
    ]
    shed(out, bridge, 62.35, 3.1, [], r, fine, PEBBLE)
    for (const q of [
      [
        [1.83, 204.9],
        [13.8, 204.5],
        [13.9, 207.9],
        [1.97, 208.57],
      ],
      [
        [13.9, 205.9],
        [24.58, 205.5],
        [24.66, 207.72],
        [13.95, 208.1],
      ],
    ] as V2[][])
      shed(out, q, 61.4, 3.4, [], r, fine)

    // ---- behind the kitchen: a store, and a row of four garages
    shed(
      out,
      [
        [72.94, 169.66],
        [88.23, 169.09],
        [88.6, 179.04],
        [73.32, 179.61],
      ],
      61.05,
      3.75,
      [
        [2, 1.2, 1.1, 2.1],
        [2, 4, 3, 2.5],
        [2, 9.5, 3, 2.5],
      ],
      r,
      fine,
    )
    if (fine)
      for (const [x, y] of [
        [77, 172.5],
        [81, 172.3],
        [85, 172.2],
        [77.2, 176.6],
        [81.2, 176.4],
      ])
        box(m, [x, y, 64.7], 0.95, 0.95, 0.3, 0, TRIM)
    shed(
      out,
      [
        [95.67, 175.24],
        [107.56, 174.76],
        [107.8, 180.55],
        [95.91, 181.04],
      ],
      59.85,
      2.65,
      [0, 1, 2, 3].map(k => [0, 0.35 + k * 2.87, 2.5, 2.1] as const),
      r,
      fine,
    )
    return out
  },
})
