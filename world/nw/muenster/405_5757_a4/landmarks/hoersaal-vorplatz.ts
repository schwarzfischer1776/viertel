// What the lecture halls show to Schlossplatz: the long white wall with its patches of paint, the stairs with a sloping cheek, the landing with
// its railings above the sunken court, the blind south side of the low hall with a large graffito, and the screen of fine mesh on its roof.
// Measured in five street photos of December 2021 (KartaView 4007709, 181 to 186), whose cameras were solved together. In the hall's own axes:
// x to the east, y to the north, both from its south-west corner, z = 0 at 57.1 m.
//
// One thing is moved on purpose. The laser model of the ground smears the bank behind the white wall into the pavement, half a metre high, and
// the ground of the kit cannot be cut. The wall therefore stands 70 cm nearer to the street than in truth and hides it.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, random, tube } from '../../../../../kit/shapes.ts'
import { rect, scratches } from './fronts.ts'

/** Street face, back and north end of the white wall, its top, and the south-west corner of the hall. */
export const FACE = -3.97,
  BACK = FACE + 0.3,
  NORTH = 44.3
const TOP = 3.35,
  /** Top of the landing and of the path behind the wall, twelve steps higher. */
  LOW = 0.97,
  HIGH = 2.64,
  STEPS = 12,
  FOOT = -4.85,
  TREAD = 0.385

const white = (k: number, tint = '#ced3d6'): Paint => ({ mat: 'paint', tint, k }),
  rail: Paint = { mat: 'metal', tint: '#858b8a' },
  worn = { mat: 'concrete', tint: '#716b60' } as const,
  shade: Paint = { mat: 'concrete', tint: '#3b3732' },
  slabs: Paint = { mat: 'paving', tint: '#6f6e6b' },
  line: Paint = { mat: 'plain', tint: '#4d5254' }

/** From the block's metres to those of the hall. */
const local = (x: number, y: number): V2 => {
  const [a, b] = [x - 43.79, y - 36.81]
  return [a * 0.98576 - b * 0.16815, a * 0.16815 + b * 0.98576]
}

function whiteWall(out: Part, fine: boolean) {
  const m = out.m,
    // seen from the street: u runs south from the north end
    f = new Face([FACE, NORTH, 0], [-1, 0, 0]),
    END = NORTH + 4.92,
    BEND = NORTH + 0.1,
    ring: V2[] = [
      [0, -1],
      [END, -1],
      [END, 1.86],
      [END - 0.16, 1.9],
      [BEND, TOP],
      [0, TOP],
    ],
    top = (u: number) => (u <= BEND ? TOP : u < END - 0.16 ? TOP - ((u - BEND) / (END - 0.16 - BEND)) * (TOP - 1.9) : 1.88)
  // what one bumps into
  for (const [a, b, h] of [
    [0, BEND, TOP],
    [BEND, END, 2.4],
  ])
    box(out.hit, [(FACE + BACK) / 2, NORTH - (a + b) / 2, -1], BACK - FACE, b - a, h + 1)
  // every patch has been painted over with what was at hand
  const PATCHES: readonly (readonly [to: number, k: number, tint: string])[] = [
    [5.1, 0.97, '#dfe2e3'],
    [12.15, 1, '#e1e4e4'],
    [17.35, 0.95, '#d2dadf'],
    [19.5, 0.97, '#d6dce0'],
    [26.1, 1.01, '#e3e6e7'],
    [29.1, 1, '#dde2e5'],
    [31.6, 0.98, '#d6dde1'],
    [37.5, 0.94, '#ccd6dd'],
    [41.3, 1.02, '#e2e6e8'],
    [43.1, 0.96, '#cfd9df'],
    [45.3, 1, '#dde2e5'],
    [46.4, 0.97, '#d5dce1'],
    [END, 1.01, '#e4e7e8'],
  ]
  if (!fine) {
    m.face(
      ring.map(q => f.at(q[0], q[1])),
      white(1),
    )
  } else {
    let from = 0
    for (const [to, k, tint] of PATCHES) {
      // dirt splashes up from the pavement and rain washes a little down from the top
      const cols = [from, ...(from < BEND && to > BEND ? [BEND] : []), to]
      for (let i = 0; i + 1 < cols.length; i++) {
        const [a, b] = [cols[i], cols[i + 1]],
          rows = [0.8, 1.08, 1.42, 1.8]
        m.paint(white(k, tint))
        for (let j = 0; j < rows.length; j++) {
          const at = (u: number, v: number | undefined) => f.at(u, v ?? top(u))
          m.face([at(a, rows[j]), at(b, rows[j]), at(b, rows[j + 1]), at(a, rows[j + 1])], undefined, [], q =>
            q[2] < 1 ? 0.84 : q[2] < 1.2 ? 0.93 : q[2] < 1.5 ? 0.98 : 1,
          )
        }
      }
      from = to
    }
    m.face(
      rect(0, -1, END, 0.8).map(q => f.at(q[0], q[1])),
      white(0.7),
    )
  }
  // the top, a shade lighter, its cheek down the stairs, the two ends and the back
  const over = (a: number, b: number) =>
    m.face(
      [f.at(a, top(a)), f.at(b, top(b)), f.at(b, top(b), BACK - FACE > 0 ? FACE - BACK : 0), f.at(a, top(a), FACE - BACK)],
      white(1.08, '#d8dbdb'),
    )
  for (const [a, b] of [
    [0, BEND],
    [BEND, END - 0.16],
    [END - 0.16, END],
  ])
    over(a, b)
  m.face([f.at(END, -1), f.at(END, -1, FACE - BACK), f.at(END, 1.86, FACE - BACK), f.at(END, 1.86)], white(1.08, '#dcdfdf'))
  m.face([f.at(0, -1, FACE - BACK), f.at(0, -1), f.at(0, TOP), f.at(0, TOP, FACE - BACK)], white(0.95))
  const g = new Face([BACK, NORTH, 0], [1, 0, 0])
  m.face(ring.map(q => g.at(-q[0], q[1])).reverse(), white(0.9))
  if (!fine) return

  // a joint of the formwork runs along the southern half, interrupted where somebody filled it
  for (const [a, b] of [
    [17.75, 25.1],
    [25.5, 29.3],
    [29.9, 35.8],
    [36.1, 44.2],
  ])
    f.panel(m, a, 2.325, b, 2.34, 0.004, line)
  // upright joints, one of them run white with lime
  for (const [u, w, tint, v0] of [
    [17.42, 0.045, '#eef0ee', 1.02],
    [17.47, 0.012, '#8f979b', 1.02],
    [10.2, 0.01, '#a9b1b5', 1.02],
    [21.9, 0.02, '#e3e6e6', 1.5],
    [26.12, 0.012, '#9fa8ad', 1.02],
    [34.05, 0.014, '#dfe4e6', 1.9],
    [39.3, 0.01, '#a3adb3', 1.02],
  ] as const)
    f.panel(m, u - w / 2, v0, u + w / 2, TOP - 0.01, 0.004, { mat: 'plain', tint })
  const q = random('white wall')
  for (let u = 1.2; u < BEND - 1; u += q.range(1.6, 3.4))
    out.stain('ledge', f, u, TOP - q.range(0.5, 1.15), u + q.range(0.7, 1.9), TOP, q.range(0.05, 0.15))
  for (let u = 0.4; u < END - 2; u += 2.4) out.stain('damp', f, u, 0.95, u + 2.3, q.range(1.15, 1.3), q.range(0.05, 0.13))
  scratches(
    m,
    f,
    Array.from({ length: 34 }, () => [q.range(0.5, END - 2.5), q.range(1.2, 3), q.range(-0.4, 1.9), q.range(0.04, 0.4)] as const),
    '#aab2b6',
  )
  // old hooks over the sloping edge and the number of the house, twice
  for (const u of [BEND - 2, END - 2.5, END - 1.4])
    tube(
      m,
      [f.at(u, top(u) - 0.13, 0.008), f.at(u, top(u) + 0.02, 0.014), f.at(u + 0.02, top(u + 0.02) + 0.02, -0.2)],
      0.008,
      4,
      { mat: 'metal', tint: '#7d7a74' },
      true,
    )
  for (const u of [4.8, 42.8])
    out.signs.push({ text: '46', kind: 'letters', at: f.at(u, 2.84, 0.012), bearing: 270, w: 0.3, h: 0.25, fg: '#3a3f42' })
}

/** Twelve steps of old concrete, each a slab that stands out over the shadow below it, beside a railing of thin tube. */
function stairs(out: Part, fine: boolean) {
  const m = out.m,
    rise = (HIGH - LOW) / STEPS,
    q = random('stairs')
  for (let i = 0; i < STEPS; i++) {
    const y = FOOT + i * TREAD,
      z = LOW + (i + 1) * rise,
      end = i === STEPS - 1 ? 0.2 : TREAD + 0.03,
      mid: V3 = [(BACK - 0.03) / 2, y + end / 2, z - 0.085]
    box(out.hit, [mid[0], mid[1], -1], -BACK, end, z + 1)
    if (!fine) {
      box(m, [mid[0], mid[1], 0], -BACK, end, z, 0, worn)
      continue
    }
    box(m, mid, -BACK, end, 0.085, 0, { ...worn, k: q.range(0.86, 1.08) }, true)
    box(m, [mid[0] - 0.01, y + 0.05 + TREAD / 2, LOW - 0.3], -BACK - 0.08, TREAD, z - 0.085 - LOW + 0.3, 0, shade)
  }
  if (!fine) return
  const X = -0.11,
    h = (y: number) => LOW + Math.min(STEPS, (y - FOOT) / TREAD + 1) * rise
  for (const v of [0.48, 0.95])
    tube(
      m,
      [
        [X, FOOT - 0.2, LOW + v + 0.07],
        [X, FOOT + 0.06, LOW + v + 0.14],
        [X, FOOT + (STEPS - 1) * TREAD, HIGH + v],
        ...(v > 0.5 ? [[X, FOOT + (STEPS - 1) * TREAD + 0.01, HIGH + 0.02] as V3] : []),
      ],
      0.021,
      7,
      rail,
      true,
    )
  for (const y of [FOOT + 0.06, FOOT + 1.55, FOOT + 2.95])
    tube(
      m,
      [
        [X, y, h(y) - 0.08],
        [X, y, LOW + 1.09 + ((y - FOOT) / TREAD) * rise],
      ],
      0.019,
      6,
      rail,
    )
}

/** The path behind the wall, and beyond the hall the old garden a storey above the pavement. */
function behind(out: Part) {
  const m = out.m
  for (const [x0, y0, x1, y1, z, p] of [
    [BACK, FOOT + (STEPS - 1) * TREAD + 0.19, -0.02, 27.6, HIGH, { mat: 'concrete', tint: '#8b867b' }],
    [BACK, 27.6, -1.5, NORTH - 0.02, 2.3, { mat: 'soil', tint: '#5f5648' }],
  ] as [number, number, number, number, number, Paint][]) {
    box(m, [(x0 + x1) / 2, (y0 + y1) / 2, 0], x1 - x0, y1 - y0, z, 0, p)
    box(out.hit, [(x0 + x1) / 2, (y0 + y1) / 2, -1], x1 - x0, y1 - y0, z + 1)
  }
}

/** The landing before the stairs: level, while pavement and yew fall away beside it. White edge, railings on two sides. */
function landing(out: Part, fine: boolean) {
  const m = out.m,
    [A, C, E, B] = [local(40.35, 25.45), local(43.3, 24), local(43.45, 31.9), local(40.3, 32.55)],
    ring = [A, C, E, B]
  prism(m, ring, -1, LOW, white(0.9, '#cfd0cb'), slabs)
  prism(out.hit, ring, -1, LOW)
  if (!fine) return
  const posts = (a: V2, b: V2, n: number) => {
    const at = (t: number, h: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, LOW + h]
    for (let i = 0; i <= n; i++) tube(m, [at(i / n, -0.02), at(i / n, 0.95)], 0.021, 6, rail)
    for (const h of [0.48, 0.95]) tube(m, [at(-0.02, h), at(1.02, h)], 0.021, 7, rail, true)
  }
  posts([A[0] + 0.06, A[1] + 0.05], [C[0] - 0.07, C[1] + 0.07], 2)
  posts([C[0] - 0.07, C[1] + 0.07], [E[0] - 0.07, E[1] - 0.05], 4)
  // a handrail runs down with the ground outside
  const [p, r] = [[A[0] + 0.06, A[1] + 0.05], local(43.9, 23.3)]
  tube(
    m,
    [
      [p[0], p[1], LOW + 0.9],
      [r[0], r[1], LOW - 0.35],
    ],
    0.021,
    7,
    rail,
    true,
  )
  tube(
    m,
    [
      [r[0], r[1], LOW - 0.35],
      [r[0], r[1], -0.9],
    ],
    0.021,
    6,
    rail,
  )
}

/** The south side: exposed aggregate above a white base, without a single opening. */
function courtSide(out: Part, W: number, fine: boolean) {
  const m = out.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    BASE = 2.42
  f.block(m, 0, -1, W, BASE, -0.05, 0.03, white(0.95, '#c9d0d6'))
  if (!fine) return
  f.panel(m, 0, BASE, W, BASE + 0.025, 0.032, { mat: 'plain', tint: '#2c2d2d' })
  for (let u = 2.45; u < W; u += 2.45)
    f.panel(m, u - 0.012, BASE + 0.03, u + 0.012, 4.95, 0.006, { mat: 'concrete', tint: u % 2 > 1 ? '#b3ada0' : '#7d786e' })
  const q = random('court side')
  for (let u = 0.4; u < W - 1.5; u += q.range(1.3, 2.6))
    out.stain('ledge', f, u, q.range(3, 3.9), u + q.range(0.8, 1.6), 4.95, q.range(0.3, 0.75))
  f.panel(m, 15.9, 3.45, 15.98, 3.85, 0.008, { mat: 'plain', tint: '#7b5a35' })
  for (let u = 0.2; u < W - 2; u += 2.7) out.stain('damp', f, u, -0.5, u + 2.6, 0.25, 0.5, 0.034)
  // a rod of the lightning conductor
  tube(m, [f.at(2.5, 2.7, 0.06), f.at(2.5, 5.95, 0.06)], 0.013, 5, { mat: 'metal', tint: '#b9b8b2' }, true)
  // the graffito: grey bodies in black outlines. It says nothing that can be read
  const grey: Paint = { mat: 'plain', tint: '#7e8489' },
    black: Paint = { mat: 'plain', tint: '#16181a' },
    BODIES: readonly (readonly V2[])[] = [
      [
        [13.9, 1.35],
        [15.15, 1.2],
        [15.2, 2.3],
        [15, 2.72],
        [13.95, 2.72],
      ],
      [
        [13.75, -0.35],
        [15.1, -0.4],
        [15.12, 0.9],
        [14.7, 1.15],
        [13.95, 1.1],
      ],
      [
        [15.35, 0.95],
        [16.5, 0.9],
        [16.55, 2.4],
        [16.2, 2.78],
        [15.5, 2.75],
      ],
      [
        [15.3, -0.4],
        [17.4, -0.35],
        [17.5, 0.55],
        [16.9, 0.78],
        [15.35, 0.75],
      ],
      [
        [16.72, 0.95],
        [18.6, 1],
        [18.7, 2.35],
        [18.3, 2.75],
        [17, 2.75],
        [16.75, 2.5],
      ],
      [
        [17.6, -0.3],
        [18.75, -0.3],
        [18.8, 0.75],
        [17.7, 0.8],
      ],
    ]
  for (const b of BODIES)
    m.face(
      b.map(c => f.at(c[0], c[1], 0.04)),
      grey,
    )
  const stroke = (l: readonly V2[], w: number) => {
    for (let i = 0; i + 1 < l.length; i++) {
      const [a, b] = [l[i], l[i + 1]],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        [x, y] = [((a[1] - b[1]) / L) * (w / 2), ((b[0] - a[0]) / L) * (w / 2)],
        [e, g] = [((b[0] - a[0]) / L) * w * 0.4, ((b[1] - a[1]) / L) * w * 0.4]
      m.face(
        [
          f.at(a[0] - x - e, a[1] - y - g, 0.046),
          f.at(b[0] - x + e, b[1] - y + g, 0.046),
          f.at(b[0] + x + e, b[1] + y + g, 0.046),
          f.at(a[0] + x - e, a[1] + y - g, 0.046),
        ],
        black,
      )
    }
  }
  for (const b of BODIES) stroke([...b, b[0]].slice(0, b.length), 0.13)
  for (const l of [
    [
      [14.2, 2.3],
      [14.75, 2.28],
      [14.9, 1.75],
    ],
    [
      [14.1, 0.6],
      [14.6, 0.7],
      [14.85, 0.2],
    ],
    [
      [15.8, 1.4],
      [15.85, 2.2],
      [16.2, 2.3],
    ],
    [
      [17.1, 2.3],
      [17.25, 1.5],
      [18.2, 1.45],
    ],
    [
      [15.9, 0.25],
      [16.8, 0.3],
    ],
  ] as V2[][])
    stroke(l, 0.09)
}

/** A screen of fine wire mesh keeps people off the roof: along the north edge, and a bay round the corner over the street. */
function screen(out: Part, D: number, fine: boolean) {
  const [v0, v1] = [5.16, 6.72],
    mesh: Paint = { mat: 'plain', tint: '#8f8c85' },
    steel: Paint = { mat: 'metal', tint: '#a3a8a6' },
    f = new Face([20.6, D + 0.05, 0], [0, 1, 0]),
    g = new Face([-0.06, D + 0.05, 0], [-1, 0, 0]),
    sides: [Face, number, number][] = [
      [f, 20.66, 11],
      [g, 1.5, 1],
    ]
  for (const [s, L, n] of sides) {
    const ring = rect(0, v0, L, v1).map(q => s.at(q[0], q[1]))
    out.clear.face(ring, mesh)
    out.clear.face([...ring].reverse(), mesh)
    if (!fine) continue
    for (let i = 0; i <= n; i++) s.block(out.m, (i * L) / n - 0.035, s === g ? 3.95 : 4.4, (i * L) / n + 0.035, v1, -0.01, 0.06, steel)
    s.block(out.m, 0, v1 - 0.03, L, v1, -0.005, 0.03, steel)
    s.block(out.m, 0, v0, L, v0 + 0.03, -0.005, 0.03, steel)
  }
}

export function forecourt(out: Part, W: number, D: number, fine: boolean) {
  whiteWall(out, fine)
  stairs(out, fine)
  behind(out)
  landing(out, fine)
  courtSide(out, W, fine)
  screen(out, D, fine)
}
