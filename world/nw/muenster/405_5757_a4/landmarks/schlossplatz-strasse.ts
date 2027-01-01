// The street before the palace, from kerb to house: four lanes of old grey asphalt with polished wheel tracks, patches and cracks, kerbs of dark
// granite, a narrow green median that ends at a great plane, a path of brown clinker and a pavement of small grey stones along the east side.
// Lines, kerbs and lids come from eleven street photos of December 2021 (KartaView 4007709, 181 to 205) whose cameras were solved against the
// survey, and from the aerial picture. Everything lies two or three centimetres over the kit's ground, like the skin of Frauenstraße
// (fahrbahn.ts); in recipe.json the carriageway reaches 35 cm under the pavements, so that the kit's own gutter of setts stays hidden.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random, tube } from '../../../../../kit/shapes.ts'
import { broken, crack, cut, lay, ribbon as near, rows } from './fahrbahn.ts'
import { scrawl } from './fronts.ts'
import { FACE } from './hoersaal-vorplatz.ts'
import { beside, kerb, KERBS, road, walk } from './kerbs.ts'
import { trunk } from './platane.ts'
import { led, leaves, looks, manhole, metal, noStop, post, stickers, tar } from './strasse.ts'

// ---- lines that run along the street: x for every y, all from south to north
type Line = readonly V2[]
const along = (l: Line, y: number) => {
  let i = 1
  while (i < l.length - 1 && l[i][1] < y) i++
  const [a, b] = [l[i - 1], l[i]]
  return a[0] + (b[0] - a[0]) * Math.max(0, Math.min(1, (y - a[1]) / (b[1] - a[1])))
}
const clamp = (v: number) => Math.max(0, Math.min(1, v))

/** East kerb up to the crossing for bicycles, the edge of that crossing, and the kerb beyond it with the bay for buses. At the edge of the
 *  block the bay closes sooner than in truth, because the next block has none. */
const EAST_S: Line = [
    [29.2, 0],
    [30.7, 8],
    [32.5, 17],
    [33.95, 28.4],
    [35.56, 38.2],
    [37.24, 48.1],
    [39.07, 57.9],
    [40.7, 67.8],
    [42.1, 77],
    [43.4, 85.5],
    [44.85, 95],
    [45.5, 100],
    [46.02, 105],
    [46.4, 109],
    [46.75, 114.6],
  ],
  CROSSING: Line = [
    [46.75, 114.6],
    [47, 119.4],
    [47.2, 123.5],
    [47.3, 129],
    [47.75, 132],
    [48.3, 134.3],
  ],
  EAST_N: Line = [
    ...KERBS[5],
    [47.9, 222],
    [48.32, 227.5],
    [48.3, 234],
    [47.95, 240],
    [47.8, 245.3],
    [47.1, 247.2],
    [45.5, 249.3],
    [45, 250],
  ],
  EAST: Line = [...EAST_S, ...CROSSING.slice(1, -1), ...EAST_N],
  WEST: Line = [
    [8.05, 0],
    [9.9, 10],
    [11.7, 20],
    [13.85, 30],
    [16.33, 40],
    [17.43, 44.25],
    [18.01, 45.71],
    [18.83, 46.89],
    [19.89, 47.86],
    [21.05, 48.57],
    [21.71, 49.34],
    [22.11, 50.26],
    [22.88, 53.42],
    [24.48, 60],
    [25.36, 63.93],
    [26.64, 69.85],
    [28.67, 79.76],
    [30.49, 89.15],
    [31.58, 96.17],
    [32.68, 103.66],
    [33.71, 111.83],
    [34.27, 117.98],
    [34.6, 122.5],
    [35.07, 131.08],
    [35.29, 138.17],
    [35.46, 146.27],
    [35.61, 153.36],
    [35.46, 159.95],
    [35.22, 170.08],
    [34.83, 183.82],
    [34.43, 195],
    [33.98, 205],
    [33.6, 212.19],
    [33.1, 221],
    [32.4, 230],
    [31.05, 240],
    [29.5, 250],
  ],
  /** The two sides of the median and the round of its nose between them. */
  MEDIAN_W: Line = [
    [21.1, 0],
    [22.85, 10],
    [24.4, 20],
    [26, 30],
    [27.6, 40],
    [29.3, 50],
    [30.85, 58.7],
  ],
  MEDIAN_E: Line = [
    [22.35, 0],
    [24.25, 10],
    [25.9, 20],
    [27.6, 30],
    [29.3, 40],
    [31, 50],
    [32.45, 58.5],
  ],
  NOSE: Line = [
    [31, 59.25],
    [31.4, 59.72],
    [31.9, 59.8],
    [32.3, 59.35],
  ],
  // the middle of the double line, and the lines between lanes
  CENTRE: Line = [
    [31.7, 59.8],
    [33.5, 65.5],
    [34.55, 71],
    [35.62, 76],
    [36.5, 82],
    [37.45, 90],
    [38, 93.3],
    [39, 100],
    [40.02, 110.4],
    [41.3, 125],
    [41.87, 137.6],
    [41.9, 148],
    [41.9, 160],
    [41.65, 175],
    [41.25, 195],
    [40.45, 205],
    [39.75, 215],
    [39.15, 228],
    [38.25, 237],
    [37.15, 246],
    [36.55, 250],
  ],
  LANE_E: Line = [
    [25.6, 0],
    [26.9, 6.9],
    [28.4, 15.9],
    [30, 24.9],
    [31.5, 33.7],
    [33.2, 42.3],
    [34.8, 51.2],
    [36.3, 60],
    [37.8, 68.8],
    [39.2, 77.8],
    [40.5, 86.5],
    [41.7, 95.5],
    [42.6, 104.5],
    [44.5, 120.3],
    [44.8, 136],
    [45, 142],
    [44.85, 172.3],
    [44.58, 184.3],
    [44.2, 196.3],
    [43.58, 208.3],
    [43, 220.4],
    [42.4, 232.4],
    [41.7, 244.5],
    [41.35, 250],
  ],
  LANE_W: Line = [
    [23.3, 42],
    [25.1, 49],
    [26.7, 54.8],
    [28.3, 60.7],
    [30.8, 72.5],
    [33.2, 84.6],
    [35.2, 96.7],
    [37, 108.8],
    [38.3, 124],
    [38.9, 140],
    [38.9, 160],
    [38.7, 172],
    [38, 200],
    [37.3, 212],
    [36.6, 222],
    [35.5, 232],
    [33.7, 244],
    [32.7, 250],
  ],
  // the four lanes before the next junction to the south
  TURN_1: Line = [
    [10.9, 0],
    [12.4, 7.6],
    [14.6, 19.6],
    [17, 31.5],
    [19.7, 43],
  ],
  TURN_2: Line = [
    [14.2, 0],
    [15.8, 7.3],
    [18, 19.3],
    [20.6, 31.2],
    [23.5, 43],
  ],
  TURN_3: Line = [
    [17.7, 0],
    [19.2, 6.4],
    [21.4, 18.3],
    [23.9, 30.1],
    [26.9, 43],
  ]

// ---- the asphalt
const GREY = '#77777a'
/** Towards both ends the asphalt turns into the darker one of the neighbours. */
const ends = (y: number) => 1 - 0.24 * (clamp((22 - y) / 22) + clamp((y - 229) / 21))
const grain = (x: number, y: number) =>
  1 +
  0.035 * Math.sin(x * 0.61 + y * 0.23) * Math.sin(y * 0.41 - x * 0.27 + 1) +
  0.02 * Math.sin(x * 1.7 - y * 0.9) * Math.sin(x * 0.4 + y * 1.3)

/** One stretch of road. Every lane gets its two polished tracks and the dark strip of oil between them, every kerb its dirt. */
function lanes(m: Mesh, y0: number, y1: number, borders: readonly Line[], kerbs: readonly [boolean, boolean]) {
  const n = Math.round((y1 - y0) / 2),
    row = (y: number): [number, number][] => {
      const b = borders.map(l => along(l, y)),
        out: [number, number][] = []
      for (let i = 0; i + 1 < b.length; i++) {
        const [a, e] = [b[i], b[i + 1]],
          w = Math.max(0.4, e - a),
          c = (a + e) / 2,
          t = Math.min(0.86, w * 0.3),
          s = Math.min(0.42, w * 0.13),
          [l, r] = [i === 0 && kerbs[0], i === b.length - 2 && kerbs[1]]
        out.push([a - (l ? 0.1 : 0), l ? 0.84 : 0.965])
        out.push(
          [c - t - s, l ? 0.95 : 0.985],
          [c - t, 1.045],
          [c - t + s, 1],
          [c, 0.935],
          [c + t - s, 1],
          [c + t, 1.045],
          [c + t + s, r ? 0.95 : 0.985],
        )
        if (i === b.length - 2) out.push([e + (r ? 0.1 : 0), r ? 0.84 : 0.965])
      }
      return out
    }
  m.wear = 0.35
  m.paint({ mat: 'asphalt', tint: GREY })
  let last: number[] = []
  for (let j = 0; j <= n; j++) {
    const y = y0 + ((y1 - y0) * j) / n,
      now = row(y).map(([x, k]) => m.vert(x, y, lay(x, y), 0, 0, 1, x, y, k * grain(x, y) * ends(y)))
    for (let i = 0; j && i + 1 < now.length; i++) {
      m.tri(last[i], last[i + 1], now[i + 1])
      m.tri(last[i], now[i + 1], now[i])
    }
    last = now
  }
  m.wear = 1
}

/** A piece of asphalt that was cut out and filled, darker and rougher, its rim closed with tar. */
function patch(m: Mesh, ring: readonly V2[], tint: string, rim = true) {
  m.wear = 0.3
  m.paint({ mat: 'asphalt', tint, uv: 0.85 })
  const [x0, x1, y0, y1] = [0, 1].flatMap(a => [Math.floor(Math.min(...ring.map(q => q[a]))), Math.max(...ring.map(q => q[a]))])
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const p = cut(cut(ring, 1, y, y + 1), 0, x, x + 1)
      if (p.length > 2 && Math.abs(size(p)) > 2e-3)
        m.face(
          p.map(([a, b]): V3 => [a, b, lay(a, b) + 0.014]),
          undefined,
          [],
          undefined,
          [0, 0, 1],
        )
    }
  if (rim) tar(m, [...ring, ring[0]], (x, y) => lay(x, y) + 0.006)
  m.wear = 1
}
const hall = (lx: number, ly: number): V2 => [43.79 + lx * 0.98576 + ly * 0.16815, 36.81 - lx * 0.16815 + ly * 0.98576]

function wounds(m: Mesh) {
  patch(m, [hall(-12.25, -9.5), hall(-9.95, -9.35), hall(-9.95, -6.05), hall(-12.25, -6.35)], '#3f4145', false)
  patch(
    m,
    [
      [25.45, 0.4],
      [28.1, 0.4],
      [28.9, 5.95],
      [26.35, 6.1],
    ],
    '#3f4145',
    false,
  )
  patch(
    m,
    [
      [26.5, 7.25],
      [29, 7.2],
      [29.25, 10.1],
      [27.1, 10.15],
    ],
    '#3f4145',
    false,
  )
  patch(
    m,
    [
      [42.9, 106],
      [43.4, 106],
      [43.55, 108.7],
      [43, 108.7],
    ],
    '#505255',
  )
  patch(
    m,
    [
      [47.05, 156.7],
      [47.62, 156.7],
      [47.6, 161.5],
      [47.03, 161.5],
    ],
    '#55575a',
  )
  patch(
    m,
    [
      [36.0, 75.2],
      [37.9, 75.3],
      [38.3, 77.5],
      [36.35, 77.6],
    ],
    '#636567',
    false,
  )
  m.wear = 0.5
  // the web of cracks in the right lane beside the cabinet: short fine ones that branch off each other, never a closed figure
  const q = random('web of Schlossplatz')
  let tips: [V2, number][] = [
    [hall(-10.9, 11.2), 1.3],
    [hall(-10.2, 12.6), 1.5],
    [hall(-9.3, 12.2), 1.9],
    [hall(-9.9, 14.2), 1.2],
    [hall(-10.5, 11.9), 1.8],
    [hall(-9.7, 11.5), 1],
    [hall(-10.3, 13.5), 2.2],
    [hall(-9.2, 13.4), 1.4],
    [hall(-10.8, 12.9), 0.9],
  ]
  for (let round = 0; round < 3; round++)
    tips = tips.flatMap(([p, a]): [V2, number][] => {
      const l: V2[] = [p]
      let w = a
      for (let i = 0; i < 4; i++) {
        w += q.range(-0.55, 0.55)
        const o = l[l.length - 1],
          d = q.range(0.07, 0.18)
        l.push([o[0] + Math.cos(w) * d, o[1] + Math.sin(w) * d])
      }
      crack(m, l, q.range(0.004, 0.009))
      return [[l[2], w + q.range(0.7, 1.5)], ...(q.chance(0.8) ? [[l[4], w + q.range(-0.5, 0.5)] as [V2, number]] : [])]
    })
  for (const l of [
    [hall(-11.7, 12.5), hall(-11.55, 13.1), hall(-11.62, 13.6)],
    // the long one in the right lane before the inn, and two short ones beside the double line
    [
      [38.6, 69.4],
      [38.66, 70.16],
      [38.8, 70.98],
      [38.92, 72.06],
      [38.98, 72.79],
      [39.2, 74.1],
      [39.33, 75.16],
      [39.7, 77.2],
    ],
    [
      [35.71, 74.77],
      [36.19, 75.56],
      [36.3, 76.3],
      [36.69, 76.96],
    ],
    [hall(-9, -3), hall(-9.3, 0), hall(-9.05, 3.5)],
    [
      [37.9, 81],
      [41.8, 81.9],
      [41.3, 84.5],
    ],
    [
      [39.4, 81.4],
      [39.1, 84.2],
    ],
    [
      [40.3, 198],
      [42.1, 198.4],
      [43.9, 198.1],
    ],
    [
      [45.8, 229.5],
      [47.3, 230.3],
      [47.9, 232],
    ],
  ] as V2[][])
    crack(m, l, 0.0075)
  m.wear = 1
  for (const [x, y, r] of [
    [...hall(-11.2, 6.1), 0],
    [...hall(-9.85, 6.7), 0],
    [...hall(-12.2, 24.8), 0],
    [42.3, 90.5, 1],
    [46.5, 170.6, 0],
    [45.2, 225.7, 0],
    [46.4, 229, 0],
    [46.5, 233, 0],
    [37.4, 167.5, 0],
    [36.9, 120.6, 1],
  ] as V3[])
    manhole(m, x, y, r, lay)
}

// ---- paint on the road
const PAINT = '#dddcd6'
function marks(m: Mesh, fine: boolean) {
  m.wear = 0.9
  // from afar one piece from point to point, a little higher above the road
  const ribbon = (m: Mesh, l: readonly V2[], w: number) => {
    if (fine) return near(m, l, w, { mat: 'plain', tint: PAINT })
    const [a, b] = [beside(l, w / 2), beside(l, -w / 2)]
    for (let i = 0; i + 1 < l.length; i++)
      m.face(
        [a[i], a[i + 1], b[i + 1], b[i]].map(([x, y]): V3 => [x, y, road(x, y) + 0.05]),
        { mat: 'plain', tint: PAINT },
        [],
        undefined,
        [0, 0, 1],
      )
  }
  const dash = (l: Line, top: number, long: number, w = 0.13) => {
    ribbon(
      m,
      [
        [along(l, top - long), top - long],
        [along(l, top), top],
      ],
      w,
    )
  }
  // towards the north: 9 m apart before the junction, 6 m after it
  dash(LANE_E, 7.1, 0.95)
  for (const y of [15.9, 24.9, 33.7, 42.3, 51.2, 60, 68.8, 77.8, 86.5, 95.5, 104.5]) dash(LANE_E, y, 3)
  for (let y = 124; y < 250; y += 6.03) dash(LANE_E, y, 2.95)
  // towards the south, and the four lanes at the end
  for (let y = 145.7; y < 250; y += 6.03) dash(LANE_W, y, 2.95)
  for (let y = 48.9; y < 110; y += 5.97) dash(LANE_W, y, 2.95)
  for (const [l, y0] of [
    [TURN_1, 1.6],
    [TURN_2, 1.3],
    [TURN_3, 0.4],
  ] as [Line, number][])
    for (let y = y0 + 3; y < 44; y += 5.97) dash(l, y, 2.95)
  // the double line, and the two that part where the median begins
  const double = (from: number, to: number, gap: (y: number) => number, side: -1 | 1) =>
    ribbon(
      m,
      Array.from({ length: Math.round((to - from) / (fine ? 3 : 14)) + 1 }, (_, i): V2 => {
        const y = from + ((to - from) * i) / Math.round((to - from) / (fine ? 3 : 14))
        return [along(CENTRE, y) + side * gap(y), y]
      }),
      0.13,
    )
  const parting = (y: number) => 0.17 + 0.62 * clamp((66 - y) / 7)
  double(60.1, 110.2, parting, -1)
  double(60.1, 110.2, parting, 1)
  for (const s of [-1, 1] as const) double(137.5, 249.9, y => 0.16 + 0.32 * clamp((y - 233) / 17), s)
  // three pairs of dashes lead through the junction
  for (const [x, y, x1, y1] of [
    [40.1, 121.95, 40.48, 124.93],
    [40.77, 127.9, 41.04, 130.7],
    [41.26, 133.9, 41.45, 136.3],
  ])
    for (const s of [-0.145, 0.145])
      ribbon(
        m,
        [
          [x + s, y],
          [x1 + s, y1],
        ],
        0.13,
      )
  // what is left of an older line between them
  if (fine)
    for (let y = 60.6; y < 73; y += 1.15)
      ribbon(
        m,
        [
          [along(CENTRE, y) + parting(y) - 0.22, y],
          [along(CENTRE, y + 0.35) + parting(y + 0.35) - 0.22, y + 0.35],
        ],
        0.07,
      )
  for (const [x, y, x1, y1] of [
    [39.35, 228.4, 39.25, 231.5],
    [39.05, 234, 38.95, 236.8],
    [38.85, 239.5, 38.7, 242.5],
    [38.2, 246.8, 38.05, 249.8],
  ])
    ribbon(
      m,
      [
        [x + 0.25, y],
        [x1 + 0.25, y1],
      ],
      0.25,
    )
  ribbon(
    m,
    [
      [46.55, 212.5],
      [46, 224],
      [45.6, 234.8],
      [45, 246],
      [44.5, 249.9],
    ],
    0.25,
  )
  // the junction: where to stop, where people and bicycles cross
  ribbon(
    m,
    [
      [40.25, 110.1],
      [46.1, 109.35],
    ],
    0.5,
  )
  ribbon(
    m,
    [
      [35.6, 137.35],
      [41.55, 137.3],
    ],
    0.5,
  )
  // laid exactly over the survey's crossing, which shines through here and there
  for (const [a, b] of [
    [
      [47.32, 113.22],
      [40.35, 113.85],
    ],
    [
      [33.99, 114.31],
      [40.98, 113.8],
    ],
  ] as [V2, V2][])
    for (const d of [-1.75, 1.75]) if (fine) broken(m, 0.13, 0.5, 0.2, ...(beside([a, b], d) as [V2, V2]))
  m.wear = 1
  if (!fine) return
  arrow(m, [43.7, 99.4], [44.25, 104.8])
  arrow(m, [40.6, 100], [41.2, 105.3])
  for (const [x, y] of [
    [37.6, 147.9],
    [40.3, 147.7],
  ])
    arrow(m, [x + 0.03, y], [x, y - 5])
  for (const d of [0, -19.6]) {
    const e = d * 0.18
    arrow(m, [14 + e, 25.2 + d], [13 + e, 20.5 + d], 1)
    arrow(m, [17.3 + e, 24.6 + d], [16.4 + e, 19.9 + d])
    arrow(m, [20.6 + e, 23.8 + d], [19.7 + e, 19.1 + d])
    arrow(m, [23.5 + e, 23.1 + d], [22.7 + e, 18.4 + d], -1)
  }
  m.wear = 1
}
/** An arrow five metres long. With `bend` its head points to the left (−1) or to the right (1) of whoever drives along it. */
function arrow(m: Mesh, [x, y]: V2, tip: V2, bend = 0) {
  const L = Math.hypot(tip[0] - x, tip[1] - y),
    [u, v] = [(tip[0] - x) / L, (tip[1] - y) / L],
    at = (along: number, right: number): V2 => [x + u * along + v * right, y + v * along - u * right],
    put = (l: V2[]) =>
      m.face(
        (size(l) > 0 ? l : l.reverse()).map(([a, b]): V3 => [a, b, lay(a, b) + 0.008]),
        { mat: 'plain', tint: PAINT },
        [],
        undefined,
        [0, 0, 1],
      )
  if (!bend) {
    near(m, [at(0, 0), at(L - 1.5, 0)], 0.15, { mat: 'plain', tint: PAINT })
    put([at(L - 1.45, -0.33), at(L - 1.45, 0.33), at(L, 0)])
    return
  }
  near(m, [at(0, 0), at(L - 1.9, 0), at(L - 1.45, 0.03 * bend), at(L - 1.05, 0.14 * bend), at(L - 0.72, 0.36 * bend)], 0.16, {
    mat: 'plain',
    tint: PAINT,
  })
  put([at(L - 1.3, 0.52 * bend), at(L, 0.12 * bend), at(L - 0.55, 1.12 * bend)])
}
const size = (l: readonly V2[]) => l.reduce((s, q, i) => s + q[0] * l[(i + 1) % l.length][1] - q[1] * l[(i + 1) % l.length][0], 0)

// ---- the pavement in the east
const SLAB = 0.034
/** Top of the pavement. Before the white wall the survey lets the ground climb half a metre. Here it rises only as much as a pavement may: a hand
 *  from the path to the wall. There recipe.json lays the ground one kerb lower. */
export function floor(x: number, y: number) {
  const z = walk(x, y) + SLAB
  // at the brick wall the kit's ground is not as even as the survey's
  if (y > 213.6) return z + 0.045 * clamp((x - (52.05 + (244.9 - y) * 0.08) + 1) / 0.6) * clamp(y - 213.6)
  if (y < 24 || y > 84) return z
  const [a, b] = [x - 43.79, y - 36.81],
    [lx, ly] = [a * 0.98576 - b * 0.16815, a * 0.16815 + b * 0.98576],
    fade = clamp((y - 24) / 5) * clamp((84 - y) / 3)
  if (lx < -6.6) return z
  // the kit's ground still bulges there, every few metres by another hand. So the stones climb evenly to the highest of these bulges
  const [x0, y0] = hall(-6.6, ly),
    climb = 0.14 + 0.25 * clamp((ly + 4) / 8),
    low = walk(x0, y0) + SLAB + Math.max(climb * clamp((lx + 6.6) / 2.6) ** 1.9, 0.085 * Math.min(1.5, lx + 6.6))
  return Math.max(z + (low - z) * fade, road(x, y) + 0.018)
}
/** Where it ends: the slope to the court, landing and stairs, the white wall, the mouth of the lane, no. 38, and north of Frauenstraße no. 42,
 *  the Vom-Stein-Haus and the brick wall. A little inside of each. */
const wallAt = (ly: number): V2 => {
  const [x, y] = hall(FACE, ly)
  return [x + 0.08, y]
}
const FRONT_S: Line = [
    [34.7, 0],
    [35.4, 5],
    [37.1, 13.6],
    [38.3, 17],
    [39.1, 22],
    [40.36, 25.4],
    [40.36, 32.5],
    wallAt(-4.84),
    wallAt(20),
    wallAt(44.3),
    [48.2, 81.6],
    [49.15, 83.5],
    [49.42, 88.9],
    [49.55, 90.4],
    [50.2, 96.07],
    [50.45, 98.1],
    [51.35, 106.9],
    [51, 107.1],
    [51.95, 114.6],
  ],
  FRONT_N: Line = [
    [54.9, 134.3],
    [54.25, 149.06],
    [53.4, 169],
    [54.7, 169.2],
    [54.7, 213.4],
    // as deep as the niches of the brick wall
    [52.05 + (244.9 - 214) * 0.08 + 0.33, 214],
    [52.05 - 5.1 * 0.08 + 0.33, 250],
  ],
  /** Both edges of the clinker path. */
  PATH_S: readonly [Line, Line] = [
    [...EAST_S.slice(0, 8).map(([x, y]): V2 => [x + 0.51, y]), [43.3, 82], [44.85, 92], [45.15, 96], [46.3, 106], [46.95, 114.6]],
    [...EAST_S.slice(0, 8).map(([x, y]): V2 => [x + 2.03, y]), [44.85, 82], [46.45, 92], [46.8, 96], [47.95, 106], [48.75, 114.6]],
  ],
  PATH_N: Line = [
    [48.72, 134.3],
    [48.35, 140],
    [48.25, 150],
    [48.05, 170],
    [47.75, 184],
    [47.3, 204],
    [47.15, 211],
    [48.45, 220],
    [49.1, 227],
    [49.15, 235],
    [48.75, 243],
    [47.6, 250],
  ]

/** For the check of heights against the kit's ground. */
export const LINES = { WEST, EAST, MEDIAN_W, MEDIAN_E, FRONT_S, FRONT_N }

/** A band between two lines that follows the street, laid in stones whose rows run across it. */
export function band(m: Mesh, a: Line, b: Line, y0: number, y1: number, w: number, p: Paint, seed: string, rim = 0, hit?: Mesh) {
  const q = random(seed),
    N = Math.round(y1 - y0)
  for (let j = 0; j < N; j++) {
    const [s, t] = [y0 + ((y1 - y0) * j) / N, y0 + ((y1 - y0) * (j + 1)) / N],
      [a0, a1, b0, b1] = [along(a, s), along(a, t), along(b, s), along(b, t)],
      n = Math.max(1, Math.round((b0 + b1 - a0 - a1) / 2 / w))
    for (let i = 0; i < n; i++) {
      const c: V2[] = [
          [a0 + ((b0 - a0) * i) / n, s],
          [a0 + ((b0 - a0) * (i + 1)) / n, s],
          [a1 + ((b1 - a1) * (i + 1)) / n, t],
          [a1 + ((b1 - a1) * i) / n, t],
        ],
        k = q.range(0.965, 1.035)
      m.paint(p)
      const v = c.map(([x, y]) => {
        const edge = along(b, y) - x,
          // dirt gathers at the foot of the walls, feet keep the middle clean
          d = rim ? 1 - rim * clamp(1 - edge / 0.5) : 1
        return m.vert(
          x,
          y,
          floor(x, y),
          0,
          0,
          1,
          x - along(a, y),
          y,
          k * d * (1 + 0.05 * Math.sin(x * 0.9 + y * 0.31) * Math.sin(y * 0.47)),
        )
      })
      m.tri(v[0], v[1], v[2])
      m.tri(v[0], v[2], v[3])
      if (hit && c[1][0] > c[0][0]) hit.face(c.map(([x, y]): V3 => [x, y, floor(x, y)]))
    }
  }
}
export const SMALL: Paint = { mat: 'paving-small', tint: '#7f7c77', uv: 1.75 }
const CLINKER: Paint = { mat: 'paving-small', tint: '#75605a', uv: 1.75 },
  EDGE: Paint = { mat: 'paving-small', tint: '#6b6965', uv: 1.6, turn: true }

function pavement(out: Part) {
  const m = out.m,
    inner = (l: Line, d = 0.16): Line => l.map(([x, y]) => [x + d, y])
  m.wear = 0.6
  band(m, inner(EAST_S), PATH_S[0], 0, 114.6, 0.5, EDGE, 'edge south')
  band(m, PATH_S[0], PATH_S[1], 0, 114.6, 0.55, CLINKER, 'path south')
  band(m, PATH_S[1], FRONT_S, 0, 24, 0.9, SMALL, 'stones at the court', 0.1)
  band(m, PATH_S[1], FRONT_S, 24, 33, 0.6, SMALL, 'stones at the stairs', 0.1, out.hit)
  band(m, PATH_S[1], FRONT_S, 33, 82, 0.6, SMALL, 'stones at the wall', 0.22, out.hit)
  band(m, PATH_S[1], FRONT_S, 82, 114.6, 0.9, SMALL, 'stones at the inn', 0.14)
  band(m, inner(EAST_N), PATH_N, 134.3, 250, 0.6, EDGE, 'edge north')
  band(m, PATH_N, inner(PATH_N, 1.85), 134.3, 250, 0.62, CLINKER, 'path north')
  band(m, inner(PATH_N, 1.85), FRONT_N, 134.3, 250, 0.9, SMALL, 'stones north', 0.14)
  m.wear = 1
  // in the west the ground behind the kerb hides the pale one of the kit: grass where there is grass, small stones elsewhere
  const behind = (y0: number, y1: number, p: Paint, seed: string) => {
    const l = WEST.map(([x, y]): V2 => [x - 0.72, y]),
      r = WEST.map(([x, y]): V2 => [x - 0.14, y]),
      q = random(seed),
      n = Math.round(y1 - y0)
    for (let i = 0; i < n; i++) {
      const [s, t] = [y0 + ((y1 - y0) * i) / n, y0 + ((y1 - y0) * (i + 1)) / n],
        k = q.range(0.94, 1.05),
        at = (e: Line, y: number, h: number): V3 => [along(e, y), y, walk(along(e, y), y) + h]
      m.face([at(l, s, 0.012), at(r, s, 0.045), at(r, t, 0.045), at(l, t, 0.012)], p, [], () => k)
    }
  }
  behind(0, 61, EDGE, 'west stones')
  behind(61, 93, { mat: 'grass', tint: '#62613f' }, 'west grass')
  behind(93, 131, EDGE, 'west corner')
  behind(131, 250, { mat: 'grass', tint: '#5d5f3a' }, 'west verge')
  m.wear = 0.7
  // the corners of Frauenstraße
  rows(
    m,
    [
      [48.75, 114.6],
      [51.95, 114.6],
      [52.2, 117.2],
      [56, 117.3],
      [56, 120.45],
      [53, 120.33],
      [51, 120.2],
      [49.5, 119.75],
      [49.25, 118.05],
      [48.95, 116.5],
    ],
    90,
    0.3,
    0.3,
    '#6d6c69',
  )
  rows(
    m,
    [
      [50.57, 134.3],
      [50.95, 132.6],
      [51.5, 131.05],
      [52.7, 129.75],
      [54.35, 129.12],
      [56, 129.05],
      [56, 131.9],
      [54.9, 131.6],
      [54.9, 134.3],
    ],
    90,
    0.3,
    0.3,
    '#6d6c69',
  )
  m.wear = 1
}

/** Kerbs of dark granite, dipping where people cross, and the slots through which the rain runs away. */
function kerbs(m: Mesh, fine: boolean) {
  const high = (x: number, y: number) => walk(x, y) + 0.013,
    q = random('kerbs of Schlossplatz'),
    nose: V2[] = [...MEDIAN_W, ...NOSE, ...[...MEDIAN_E].reverse()] as V2[]
  kerb(m, EAST_S, q, '#514f4c', high)
  kerb(m, EAST_N.slice(0, 15), q, '#514f4c', high)
  // the high kerb of the bus stop is pale concrete
  kerb(m, EAST_N.slice(14), q, '#a9a69c', high)
  const west = [...WEST].reverse()
  kerb(
    m,
    west.filter(p => p[1] > 131),
    q,
    '#66635e',
    high,
  )
  kerb(
    m,
    west.filter(p => p[1] < 122.6),
    q,
    '#66635e',
    high,
  )
  kerb(m, nose, q, '#4a4845', high)
  if (!fine) return
  for (const [l, at] of [
    [EAST, [34, 52, 67, 81, 96, 109, 138, 174, 209, 236]],
    [WEST, [18, 38, 70, 92, 112, 142, 168, 196, 224]],
  ] as [Line, number[]][])
    for (const y of at) {
      const s = l === EAST ? -1 : 1,
        p = (t: number, d: number, h: number): V3 => {
          const Y = y + t,
            x = along(l, Y)
          return [x + s * d, Y, road(x, Y) + h]
        },
        slot = [p(-0.25, 0.026, 0.03), p(0.25, 0.026, 0.03), p(0.25, 0.026, 0.098), p(-0.25, 0.026, 0.098)]
      m.face(s < 0 ? slot.reverse() : slot, { mat: 'plain', tint: '#0c0c0c' })
    }
}

// ---- the median
const middle = (x: number, y: number) => {
  const [a, b] = [along(MEDIAN_W, y), along(MEDIAN_E, y)],
    t = clamp((x - a) / (b - a))
  return walk(x, y) + 0.03 + 0.25 * t * (1 - t)
}
function median(m: Mesh, fine: boolean) {
  const ring = (y: number) => {
      const [a, b] = [along(MEDIAN_W, y) + 0.15, along(MEDIAN_E, y) - 0.15]
      return [0, 0.22, 0.5, 0.78, 1].map(t => a + (b - a) * t)
    },
    MOSS: Paint = { mat: 'sett-small', tint: '#4f4f3a', uv: 2.6 },
    GRASS: Paint = { mat: 'grass', tint: '#544f35' },
    q = random('median')
  m.wear = 1
  for (let y = 0; y < 58.5; y += 1.5) {
    const t = Math.min(58.5, y + 1.5),
      [a, b] = [ring(y), ring(t)]
    for (let i = 0; i < 4; i++) {
      // setts under moss as far as the plane, which stands in earth, grass and its own leaves
      m.paint(y > 48.4 || (y > 46.9 && i < 2) ? GRASS : MOSS)
      const k = q.range(0.88, 1.1)
      m.face(
        [
          [a[i], y, middle(a[i], y)],
          [a[i + 1], y, middle(a[i + 1], y)],
          [b[i + 1], t, middle(b[i + 1], t)],
          [b[i], t, middle(b[i], t)],
        ],
        undefined,
        [],
        () => k,
      )
    }
  }
  const tip: V2[] = [[along(MEDIAN_E, 58.5) - 0.15, 58.5], ...beside(NOSE, 0.15).reverse(), [along(MEDIAN_W, 58.5) + 0.15, 58.5]]
  m.face(
    tip.map(([x, y]): V3 => [x, y, walk(x, y) + 0.045]),
    GRASS,
    [],
    undefined,
    [0, 0, 1],
  )
  if (!fine) return
  tufts(m, 420, 0, 47, [0.012, 0.035], 'moss')
  tufts(m, 800, 47.5, 59, [0.03, 0.12], 'grass')
  litter(
    m,
    1100,
    () => {
      const y = 57.5 - 15 * q() ** 1.5
      return [along(MEDIAN_W, y) + 0.2 + q() * (along(MEDIAN_E, y) - along(MEDIAN_W, y) - 0.4), y]
    },
    middle,
    'plane leaves',
  )
  // dark earth round the foot of the plane
  const [px, py] = [30.62, 52.96]
  trunk(m, [px, py, walk(px, py)])
  m.face(
    Array.from({ length: 12 }, (_, i): V3 => {
      const r = q.range(0.85, 1.1),
        [x, y] = [px + Math.cos((i / 12) * 6.2832) * r, py + Math.sin((i / 12) * 6.2832) * r * 2.6]
      return [Math.max(along(MEDIAN_W, y) + 0.17, Math.min(along(MEDIAN_E, y) - 0.17, x)), y, middle(x, y) + 0.02]
    }),
    { mat: 'soil', tint: '#4c3f31' },
    [],
    undefined,
    [0, 0, 1],
  )
}
/** Blades of grass in small bunches, seen from both sides. */
function tufts(m: Mesh, n: number, y0: number, y1: number, h: readonly [number, number], seed: string) {
  const q = random(seed)
  for (let i = 0; i < n; i++) {
    const y = q.range(y0, y1),
      [a, b] = [along(MEDIAN_W, y) + 0.17, along(MEDIAN_E, y) - 0.17],
      x = q.range(a, b),
      z = middle(x, Math.min(58.5, y)) - 0.01,
      tint = q.pick(['#5b6633', '#68713d', '#545f2e', '#77794a', '#63693b'])
    for (let j = 0; j < 4; j++) {
      const w = q.range(0, 6.283),
        [u, v] = [Math.cos(w), Math.sin(w)],
        s = q.range(0.006, 0.013),
        o = q.range(0, 0.06),
        up = q.range(h[0], h[1]),
        p: V3[] = [
          [x + u * o - v * s, y + v * o + u * s, z],
          [x + u * o + v * s, y + v * o - u * s, z],
          [x + u * (o + up * 0.55), y + v * (o + up * 0.55), z + up],
        ]
      const k = q.range(0.75, 1.1),
        lit = (c: V3) => (c[2] > z + 0.001 ? k * 1.15 : k * 0.75)
      m.face(p, { mat: 'foliage', tint }, [], lit, [0, 0, 1])
      // the lower side faces outwards. It is lit nearly like the upper one, or the grass would be spotted black
      m.face([...p].reverse(), undefined, [], lit, [u * 0.447, v * 0.447, 0.894])
    }
  }
}
/** Dry leaves of the last autumn. */
function litter(m: Mesh, n: number, place: () => V2, height: (x: number, y: number) => number, seed: string, large = 1) {
  const q = random(seed)
  for (let i = 0; i < n; i++) {
    const [x, y] = place(),
      a = q.range(0, 6.283),
      s = q.range(0.018, 0.04) * large,
      z = height(x, y) + 0.012,
      at = (u: number, v: number, h: number): V3 => [
        x + (Math.cos(a) * u - Math.sin(a) * v) * s,
        y + (Math.sin(a) * u + Math.cos(a) * v) * s,
        z + h,
      ]
    m.face([at(-1.2, 0, 0), at(0, -0.9, 0.006), at(1.2, 0, q.range(0, 0.03)), at(0, 0.9, 0.006)], {
      mat: 'plain',
      tint: q.pick(['#7d5a34', '#6a4a2c', '#8f6c3c', '#5b3f28', '#94733f', '#75502f']),
      k: q.range(0.8, 1.1),
    })
  }
}

// ---- what stands along it
const STEEL: Paint = { mat: 'metal', tint: '#8f9594' },
  BACK: Paint = { mat: 'paint', tint: '#6f7371' }

/** The back of a traffic sign: grey sheet with two rails across it. */
function back(out: Part, x: number, y: number, z: number, bearing: number, w: number, h: number, p = BACK) {
  const f = looks(x, y, z, bearing),
    m = out.m
  f.block(m, -w / 2, -h / 2, w / 2, h / 2, 0.045, 0.06, p)
  m.face([f.at(w / 2, -h / 2, 0.045), f.at(-w / 2, -h / 2, 0.045), f.at(-w / 2, h / 2, 0.045), f.at(w / 2, h / 2, 0.045)], p)
  for (const v of h > 0.5 ? [-h * 0.36, h * 0.36] : [0]) f.block(m, -w * 0.46, v - 0.018, w * 0.46, v + 0.018, 0.02, 0.046, STEEL)
}
function things(out: Part, fine: boolean) {
  const m = out.m
  // tall lamps with flat heads, in the east, in the west and far down the square
  for (const [x, y, to] of [
    [40.42, 48.08, 280],
    [35.2, 20.3, 280],
    [19.7, 52.3, 100],
    [10.3, 28.4, 100],
    [33.06, 116.25, 95],
    [34.35, 158.4, 90],
    [33.95, 187.5, 90],
    [32.9, 217, 92],
  ])
    led(out, x, y, 9.8, to, fine)
  // the end of the median, seen from behind by those who come from the south
  const [nx, ny] = [31.62, 58.85],
    nz = walk(nx, ny) + 0.06
  post(out, nx, ny, nz, 0.032, 1.5, STEEL)
  const [px, py] = [31.2, 57.1],
    pz = walk(px, py) + 0.08
  post(out, px, py, pz, 0.038, 3.05, STEEL)
  back(out, px, py, pz + 2.68, 10, 0.64, 0.42)
  back(out, px, py, pz + 2.32, 10, 0.44, 0.24)
  {
    const f = looks(nx, ny, nz + 1.14, 10),
      disc = Array.from({ length: 20 }, (_, i): V2 => [Math.cos((i / 20) * 6.2832) * 0.21, Math.sin((i / 20) * 6.2832) * 0.21])
    m.face(
      disc.map(q => f.at(q[0], q[1], 0.05)),
      { mat: 'paint', tint: '#1f4f96' },
    )
    metal(m, f, disc, 0.05)
    // the arrow that says on which side to pass
    for (const l of [
      [
        [0.1, 0.11],
        [0.06, 0.14],
        [-0.08, -0.02],
        [-0.04, -0.06],
      ],
      [
        [0.02, -0.12],
        [-0.14, -0.12],
        [-0.14, 0.04],
      ],
    ] as V2[][])
      m.face(
        (size(l) > 0 ? l : [...l].reverse()).map(q => f.at(q[0], q[1], 0.056)),
        { mat: 'paint', tint: '#e6e5de' },
      )
    back(out, nx, ny, nz + 0.66, 10, 0.42, 0.44)
  }
  // no stopping on the lamp before the stairs
  if (fine) {
    const z = walk(35.2, 20.3)
    for (const b of [190, 10]) noStop(m, looks(35.2, 20.3, z, b), 0, 2.52, 0.1, 0.27)
    stickers(m, [35.2, 20.3, z], 0.084, 0.9, 2.1, 9, 'lamp at the stairs')
    stickers(m, [40.42, 48.08, walk(40.42, 48.08)], 0.084, 0.7, 2.3, 14, 'lamp at the wall')
  }

  // before the white wall: a white post and the scribbled box of the telephone company
  const [wx, wy] = hall(-4.32, 22.6)
  lathe(
    m,
    [wx, wy, floor(wx, wy) - 0.02],
    [
      [0.066, 0],
      [0.066, 1.42],
      [0.05, 1.45],
      [0, 1.45],
    ],
    fine ? 12 : 5,
    { mat: 'paint', tint: '#c8c7bf' },
  )
  out.hit.solid = true
  box(out.hit, [wx, wy, floor(wx, wy)], 0.14, 0.14, 1.45, 0, 'plain')
  cabinet(out, hall(-4.26, 12.1), fine)
  west(out, fine)
}
function cabinet(out: Part, [x, y]: V2, fine: boolean) {
  const m = out.m,
    z = floor(x, y) - 0.03,
    [w, d, h] = [1.02, 0.42, 1.2],
    BODY: Paint = { mat: 'paint', tint: '#b9b49f' },
    f = looks(x, y, z, 279.68)
  f.block(m, -w / 2, 0, w / 2, h, -d / 2, d / 2, BODY)
  out.hit.solid = true
  box(out.hit, [x, y, z], d, w, h, (-9.68 * Math.PI) / 180, 'plain')
  if (!fine) return
  f.block(m, -w / 2 - 0.025, h - 0.05, w / 2 + 0.025, h + 0.015, -d / 2 - 0.02, d / 2 + 0.03, { mat: 'paint', tint: '#a7a28d' })
  f.panel(m, -w / 2, 0, w / 2, 0.11, d / 2 + 0.006, { mat: 'concrete', tint: '#77756c' })
  f.panel(m, -0.008, 0.13, 0.008, h - 0.07, d / 2 + 0.005, { mat: 'plain', tint: '#55534a' })
  const q = random('scribbled box')
  for (const [g, r] of [
    [f, w / 2],
    [looks(x + Math.sin(3.31) * (w / 2), y + Math.cos(3.31) * (w / 2), z, 189.68), d / 2],
  ] as const)
    for (let i = 0; i < 7; i++)
      scrawl(
        m,
        g,
        [q.range(-r * 0.85, -r * 0.25), q.range(0.28, h - 0.22)],
        r * q.range(0.8, 1.35),
        q.range(0.07, 0.17),
        q.range(-0.15, 0.25),
        q.range(0.009, 0.02),
        g === f ? d / 2 + 0.008 : 0.006,
        q.pick(['#26262a', '#26262a', '#3d4046', '#6b2c34']),
      )
}
/** The strip between road and cycle path in the west: a low rail, containers for glass, a board with its back to the south, posts of wood. */
function west(out: Part, fine: boolean) {
  const m = out.m,
    z = (x: number, y: number) => walk(x, y)
  const rail = (y0: number, y1: number, d: number) => {
    const n = Math.round((y1 - y0) / 1.9),
      p = Array.from({ length: n + 1 }, (_, i): V2 => {
        const y = y0 + ((y1 - y0) * i) / n
        return [along(WEST, y) - d, y]
      })
    for (const [x, y] of p)
      tube(
        m,
        [
          [x, y, z(x, y) - 0.05],
          [x, y, z(x, y) + 0.74],
        ],
        0.03,
        fine ? 6 : 4,
        { mat: 'metal', tint: '#6f7270' },
        true,
      )
    for (const h of fine ? [0.38, 0.7] : [0.7])
      tube(
        m,
        p.map(([x, y]): V3 => [x, y, z(x, y) + h]),
        0.026,
        fine ? 6 : 4,
        { mat: 'metal', tint: '#6f7270' },
        true,
      )
    out.hit.solid = true
    for (let i = 0; i + 1 < p.length; i++) {
      const [a, b] = [p[i], p[i + 1]]
      box(
        out.hit,
        [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z(...a) - 0.1],
        Math.hypot(b[0] - a[0], b[1] - a[1]),
        0.08,
        0.85,
        Math.atan2(b[1] - a[1], b[0] - a[0]),
        'plain',
      )
    }
  }
  rail(69, 92.4, 0.75)
  // white posts with a red band keep cars off the grass
  if (fine)
    for (const y of [59.8, 61.2, 62.6, 64, 65.4, 66.8, 68.3]) {
      const x = along(WEST, y) - 0.55
      for (const [a, b, tint] of [
        [-0.05, 0.74, '#d3d2cb'],
        [0.74, 0.86, '#a93a32'],
        [0.86, 0.95, '#d3d2cb'],
      ] as const)
        lathe(m, [x, y, z(x, y)], [[0.036, a], [0.036, b], ...(b > 0.9 ? [[0, b + 0.01] as V2] : [])], 8, { mat: 'paint', tint })
    }
  for (const [x, y, tint] of [
    [27, 79.6, '#2b5a3a'],
    [27.3, 82, '#c9cbc8'],
    [27.65, 84.4, '#cfcdc4'],
  ] as const)
    glassBin(out, x, y, z(x, y), 189, tint, fine)
  // the switch box behind them
  box(m, [28.3, 87.6, z(28.3, 87.6) - 0.05], 1.1, 1.9, 2.1, -0.16, { mat: 'concrete', tint: '#bdb59c' })
  box(m, [28.3, 87.6, z(28.3, 87.6) + 2.05], 1.25, 2.05, 0.07, -0.16, { mat: 'concrete', tint: '#a8a18c' }, true)
  out.hit.solid = true
  box(out.hit, [28.3, 87.6, z(28.3, 87.6)], 1.1, 1.9, 2.1, -0.16, 'plain')
  // the great board that shows those from the north where to go
  {
    const [x, y, t] = [30.9, 100.4, 12],
      h = z(x, y)
    for (const u of [-0.55, 0.55]) {
      const f = looks(x, y, h, t),
        p = f.at(u, 0, 0)
      post(out, p[0], p[1], h, 0.055, 4.1, STEEL, fine ? 8 : 5)
    }
    back(out, x, y, h + 3.1, t, 2.5, 1.95, { mat: 'paint', tint: '#7c807e' })
    if (fine) {
      const g = looks(x, y, h, t + 180)
      for (const v of [2.45, 2.9, 3.35, 3.85]) g.block(m, -1.2, v, 1.2, v + 0.035, -0.045, -0.02, STEEL)
    }
  }
  for (const [x, y] of [
    [33.4, 146.2],
    [33.6, 154.1],
    [33.1, 166.4],
    [33.3, 178.1],
    [32.7, 199.3],
    [32.2, 208.8],
    [31.4, 227.5],
    [30.1, 238],
  ])
    lathe(
      m,
      [x, y, z(x, y) - 0.05],
      [
        [0.085, 0],
        [0.08, 0.62],
        [0.055, 0.67],
        [0, 0.67],
      ],
      fine ? 9 : 5,
      { mat: 'wood', tint: '#5b5347' },
    )
}
/** A container for old glass: sloping shoulders, round holes, scribbles. */
function glassBin(out: Part, x: number, y: number, z: number, bearing: number, tint: string, fine: boolean) {
  const m = out.m,
    f = looks(x, y, z, bearing),
    BODY: Paint = { mat: 'paint', tint },
    [w, d, low, high] = [0.78, 0.72, 1.15, 1.72],
    ring = (r: number, h: number): V3[] => [f.at(-w * r, h, d * r), f.at(w * r, h, d * r), f.at(w * r, h, -d * r), f.at(-w * r, h, -d * r)],
    [a, b, c] = [ring(1, 0.12), ring(1, low), ring(0.52, high)]
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    m.face([a[i], a[j], b[j], b[i]], BODY)
    m.face([b[i], b[j], c[j], c[i]], BODY)
  }
  m.face(c, BODY)
  box(m, [x, y, z - 0.02], 1.3, 1.2, 0.15, (-(bearing - 180) * Math.PI) / 180, { mat: 'metal', tint: '#4c4f4f' })
  out.hit.solid = true
  box(out.hit, [x, y, z], 1.5, 1.4, high, (-(bearing - 180) * Math.PI) / 180, 'plain')
  if (!fine) return
  for (const b of [bearing, bearing + 180]) {
    const g = looks(x, y, z, b)
    for (const u of [-0.36, 0.36]) {
      const c = (r: number, o: number, p: Paint) =>
        m.face(
          Array.from({ length: 16 }, (_, i) => g.at(u + Math.cos((i / 16) * 6.2832) * r, 0.96 + Math.sin((i / 16) * 6.2832) * r, d + o)),
          p,
        )
      c(0.14, 0.006, { mat: 'plain', tint: '#1c1d1d' })
      c(0.1, 0.009, { mat: 'plain', tint: '#050505' })
    }
    g.panel(m, -0.16, 0.62, 0.16, 0.84, d + 0.006, { mat: 'paint', tint: '#dad9d0' })
    g.panel(m, -0.13, 0.76, 0.13, 0.81, d + 0.008, { mat: 'plain', tint: '#5d6160' })
    g.panel(m, -0.13, 0.66, 0.04, 0.72, d + 0.008, { mat: 'plain', tint: '#9a9d98' })
  }
  tube(
    m,
    [
      [x - 0.16, y, z + high],
      [x, y, z + high + 0.13],
      [x + 0.16, y, z + high],
    ],
    0.014,
    6,
    { mat: 'metal', tint: '#70757a' },
  )
  const q = random(`glass ${y}`)
  for (const g of [f, looks(x, y, z, bearing + 90), looks(x, y, z, bearing - 90)]) {
    const o = g === f ? d : w
    for (let i = 0; i < 4; i++)
      scrawl(
        m,
        g,
        [q.range(-0.6, -0.2), q.range(0.35, 0.95)],
        q.range(0.5, 0.9),
        q.range(0.12, 0.26),
        q.range(-0.1, 0.2),
        q.range(0.015, 0.03),
        o + 0.008,
        i % 2 ? '#2d2f34' : q.pick(['#7a2f4d', '#35507c', '#d9d7cf']),
      )
  }
}

function build({ fine }: { fine: boolean }): Part {
  const out = new Part(),
    m = out.m
  things(out, fine)
  if (!fine) {
    // from afar the recipe's ground is enough, with the lines and the grass of the median
    median(m, false)
    marks(m, false)
    return out
  }
  lanes(m, 0, 42, [WEST, TURN_1, TURN_2, TURN_3, MEDIAN_W], [true, true])
  lanes(m, 42, 60, [WEST, LANE_W, [...MEDIAN_W, [31.7, 60]]], [true, true])
  lanes(m, 0, 60, [[...MEDIAN_E, [31.7, 60]], LANE_E, EAST], [true, true])
  lanes(m, 60, 250, [WEST, LANE_W, CENTRE, LANE_E, EAST], [true, true])
  wounds(m)
  marks(m, true)
  kerbs(m, true)
  median(m, true)
  pavement(out)
  // leaves in the gutters, most of them under the limes in the west
  const down = [...WEST].reverse()
  leaves(m, down.filter(p => p[1] > 131) as V2[], 420, 'gutter west', 0.03)
  leaves(m, EAST_S.slice(2, 12) as V2[], 90, 'gutter east', 0.03)
  leaves(m, [...MEDIAN_E].reverse().slice(0, 4) as V2[], 120, 'gutter median', 0.03)
  const q = random('verge')
  litter(
    m,
    1100,
    () => {
      const y = q.range(133, 249)
      return [along(WEST, y) - 0.35 - q() ** 1.4 * 2.6, y]
    },
    (x, y) => walk(x, y) + 0.01,
    'lime leaves',
    1.1,
  )
  return out
}

export default landmark({
  title: 'Schlossplatz, carriageways and pavements',
  sources: [
    ...[181, 182, 183, 185, 186, 188, 190, 201, 202, 203, 204, 205].map(n => `https://kartaview.org/details/4007709/${n}`),
    'Geobasis NRW DOP, Schlossplatz between Hüfferstraße and Am Kreuztor (kerbs, lane marks, median)',
  ],
  at: [0, 0],
  bearing: 180,
  z: 0,
  build,
})
