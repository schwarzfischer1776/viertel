// The floor of Windthorststraße and what stands on it: a lane of small concrete blocks between two gutters of setts, a band of setts across it
// every five metres, two dashed lines, between them the trees with bicycles, tables, tubs and lamps.
//
// MEASURED: both dashed lines, their rhythm (1 m, then 1 m nothing), the tables and the pattern on the crossing in the aerial picture, its shade
// lifted; order, colours and sizes of the rest from a ride through the street (Mapillary, 27 September 2024). ASSUMED: where the tubs stand.
//
// Everything is drawn in the axes of the street, s along it to the east-south-east and q across it to the north, so that the courses of stone
// run across it as they do there. q = 0 is the northern dashed line.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, tube } from '../../../../../kit/shapes.ts'
import { walk } from './fahrbahn.ts'
import { easel } from './haus.ts'

const O: V2 = [21.53, 165.17],
  [DX, DY] = [0.9192, -0.3938],
  TURN = Math.atan2(DY, DX),
  xy = (s: number, q: number): V2 => [O[0] + DX * s - DY * q, O[1] + DY * s + DX * q],
  /** Trees of the survey stand in one row, every 8.65 m. */
  TREES = [-21.3, -13, -4.3, 4.2, 12.8, 21.5, 30.2, 38.9, 56.4, 65, 73.6, 82.4, 91],
  [SOUTH, LANE, NORTH, WIDE] = [-4.3, 4.15, 4.6, 6.2],
  END = 114.1,
  /** The strip with the trees ends here, and here begins the red field in front of the glass pavilion. */
  [STOP, FIELD] = [99.2, 101.8],
  PAVILION = -3.05,
  /** Here Achtermannstraße crosses and the blocks reach further north. */
  [C0, C1] = [41.8, 54.8],
  /** The lane is a little higher in its middle. */
  crown = (q: number) => (q < 0 || q > LANE ? 0 : 0.028 * (1 - ((q * 2) / LANE - 1) ** 2)),
  /** How much of its height the floor has: none at its edges, where it has to meet the ground of the kit. */
  full = (s: number, q: number) =>
    Math.min(
      1,
      q > -0.49 ? 1 : s < 100.5 ? Math.min((q - SOUTH) / 0.3, (STOP - s) / 0.5) : Math.min((q - PAVILION) / 0.3, (s - FIELD) / 0.5 + 0.45),
      Math.max((NORTH - q) / 0.3, Math.min((WIDE - q) / 0.3, (s - C0) / 0.3, (C1 - s) / 0.3)),
      (END - s) / 0.5,
    ),
  top = (s: number, q: number) => walk(...xy(s, q)) + 0.003 + Math.max(0, full(s, q)) * (q < 0.1 ? 0.036 : 0.03) + crown(q)

const BLOCKS: Paint = { mat: 'paving-small', tint: '#817c77', turn: true },
  STRIP: Paint = { mat: 'paving-small', tint: '#736e69', turn: true },
  SETT: Paint = { mat: 'sett-small', tint: '#877f76' },
  PALE: Paint = { mat: 'sett-small', tint: '#a39b92' },
  CLAY: Paint = { mat: 'paving-small', tint: '#735a55', turn: true },
  WHITE: Paint = { mat: 'plain', tint: '#dad9d3' },
  BOARD: Paint = { mat: 'wood', tint: '#46352f' },
  IRON: Paint = { mat: 'paint', tint: '#3a3835' },
  GREY: Paint = { mat: 'metal', tint: '#8d9193' }

/** From one corner to the other, the underside left open. */
const cuboid = (m: Mesh, a: V3, b: V3, p: Paint) =>
  box(m, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]], b[0] - a[0], b[1] - a[1], b[2] - a[2], 0, p)

/** A piece of floor from s0 to s1 and q0 to q1. The western edge of the block cuts it off at a slant. */
function slab(m: Mesh, s0: number, s1: number, q0: number, q1: number, p: Paint, up = 0, shade?: (q: V3) => number) {
  const west = (q: number) => -23.42 - 0.4284 * q,
    at = (s: number, q: number): V3 => ((s = Math.max(s, west(q))), [s, q, top(s, q) + up])
  if (s1 <= Math.min(west(q0), west(q1))) return
  m.face([at(s0, q0), at(s1, q0), at(s1, q1), at(s0, q1)], p, [], shade, [0, 0, 1])
}
/** Darker along the gutters and where nobody treads. */
const worn = ([s, q]: V3) =>
  0.95 +
  0.07 * Math.sin(s * 0.37 + q) * Math.sin(s * 0.11 - q * 0.8) -
  0.1 * Math.exp(-((q - 4.1) ** 2) * 2) -
  0.06 * Math.exp(-((q + 0.2) ** 2) * 3)

function floor(m: Mesh, fine: boolean) {
  const q = fine ? [0, 0.7, 1.4, 2.1, 2.8, 3.45, LANE] : [0, 2.1, LANE],
    step = 5.2,
    cells = fine ? 4 : 1
  for (let k = -6; k * step < END; k++) {
    const a = k * step + 0.4,
      b = Math.min(END, a + step)
    if (a >= END) break
    const c = Math.min(END, a + 0.48)
    for (let i = 0; i + 1 < q.length; i++) {
      slab(m, a, c, q[i], q[i + 1], PALE, 0, worn)
      for (let j = 0; j < cells; j++) slab(m, c + ((b - c) * j) / cells, c + ((b - c) * (j + 1)) / cells, q[i], q[i + 1], BLOCKS, 0, worn)
    }
    for (let j = 0; j < cells; j++) {
      const [e, f] = [a + ((b - a) * j) / cells, a + ((b - a) * (j + 1)) / cells]
      slab(m, e, f, LANE, LANE + 0.15, SETT, 0, worn)
      slab(m, e, f, LANE + 0.15, NORTH, SETT, 0, worn)
      slab(m, e, f, -0.5, 0, SETT, 0, worn)
      const field = e > STOP - 0.1
      if (field && f < FIELD + 0.1) continue
      for (const [u, v] of field
        ? [
            [-1.6, -0.5],
            [PAVILION + 0.3, -1.6],
            [PAVILION, PAVILION + 0.3],
          ]
        : fine
          ? [
              [-1.7, -0.5],
              [-2.9, -1.7],
              [-4, -2.9],
              [SOUTH, -4],
            ]
          : [
              [-4, -0.5],
              [SOUTH, -4],
            ])
        slab(m, e, f, u, v, field ? CLAY : STRIP, 0, worn)
    }
  }
}
/** A round cover in a collar of setts. */
function cover(m: Mesh, s: number, q: number) {
  const disc = (r: number, up: number, n = 22): V3[] =>
    Array.from({ length: n }, (_, k) => {
      const [x, y] = [s + Math.cos((k / n) * 6.2832) * r, q + Math.sin((k / n) * 6.2832) * r]
      return [x, y, top(x, y) + up]
    })
  const lay = (r: number, up: number, p: Paint) => m.face(disc(r, up), p, [], undefined, [0, 0, 1])
  lay(0.56, 0.009, SETT)
  lay(0.4, 0.018, { mat: 'asphalt', tint: '#45423f' })
  lay(0.29, 0.027, { mat: 'asphalt', tint: '#75726c' })
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * 6.2832,
      [x, y] = [s + Math.cos(a) * 0.335, q + Math.sin(a) * 0.335]
    m.face(
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([u, v]): V3 => [x + u * 0.017, y + v * 0.017, top(x, y) + 0.027]),
      { mat: 'plain', tint: '#1c1b1a' },
      [],
      undefined,
      [0, 0, 1],
    )
  }
}
/** The crossing of Achtermannstraße: more blocks on its north side and a square of setts. And one band more, where a photo shows it. */
function crossing(m: Mesh, fine: boolean) {
  const cells = fine ? [C0, C0 + 0.3, 44, 46, 48.3, 50.6, 52.7, C1 - 0.3, C1] : [C0, C0 + 0.3, C1 - 0.3, C1]
  for (let i = 0; i + 1 < cells.length; i++)
    for (const [a, b] of [
      [NORTH - 0.45, NORTH],
      [NORTH, WIDE - 0.3],
      [WIDE - 0.3, WIDE],
    ])
      slab(m, cells[i], cells[i + 1], a, b, BLOCKS, a < NORTH ? 0.009 : 0, worn)
  if (!fine) return
  const ray = (a: V2, b: V2, w = 0.3) => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.3),
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      [x, y] = [((a[1] - b[1]) / l) * (w / 2), ((b[0] - a[0]) / l) * (w / 2)],
      at = (k: number, d: number): V3 => {
        const [s, q] = [a[0] + ((b[0] - a[0]) * k) / n + x * d, a[1] + ((b[1] - a[1]) * k) / n + y * d]
        return [s, q, top(s, q) + 0.009]
      }
    for (let k = 0; k < n; k++) m.face([at(k, -1), at(k + 1, -1), at(k + 1, 1), at(k, 1)], PALE, [], undefined, [0, 0, 1])
  }
  const [s0, s1, q0, q1] = [46.3, 50.2, 1.4, 5.3]
  ray([s0, q0], [s1, q0])
  ray([s1, q0], [s1, q1])
  ray([s1, q1], [s0, q1])
  ray([s0, q1], [s0, q0])
  ray([18.55, 0.1], [18.55, LANE - 0.1], 0.46)
}

/** A pole with two glasses of eight sides, one higher than the other, and a sleeve in the colours of the rainbow. */
function lamp(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    n = fine ? 12 : 4
  lathe(
    m,
    [0, 0, 0],
    [
      [0.09, 0],
      [0.09, 1.2],
      [0.065, 1.26],
      [0.06, 4.5],
      [0, 4.5],
    ],
    n,
    GREY,
  )
  ;['#b8453c', '#c97a35', '#cdb23e', '#4c8a50', '#3d5f9c', '#6b4486'].forEach((tint, i) =>
    lathe(
      m,
      [0, 0, 3.72 - i * 0.24],
      [
        [0.07, 0],
        [0.07, 0.24],
      ],
      n,
      { mat: 'paint', tint },
    ),
  )
  tube(
    m,
    [
      [-0.3, 0, 4.22],
      [0.3, 0, 4.48],
    ],
    0.035,
    fine ? 6 : 3,
    GREY,
  )
  for (const [x, z] of [
    [-0.3, 4.2],
    [0.3, 4.46],
  ]) {
    lathe(
      m,
      [x, 0, z],
      [
        [0.05, 0],
        [0.06, 0.16],
        [0.165, 0.2],
        [0.165, 0.25],
      ],
      fine ? 8 : 4,
      GREY,
    )
    lathe(
      m,
      [x, 0, z + 0.25],
      [
        [0.15, 0],
        [0.16, 0.62],
      ],
      fine ? 8 : 4,
      { mat: 'lacquer', tint: '#c9cac4' },
    )
    lathe(
      m,
      [x, 0, z + 0.87],
      [
        [0.175, 0],
        [0.175, 0.07],
        [0, 0.1],
      ],
      fine ? 8 : 4,
      GREY,
    )
    if (fine)
      for (let i = 0; i < 8; i++)
        cuboid(
          m,
          [x + Math.cos((i + 0.5) * 0.7854) * 0.158 - 0.009, Math.sin((i + 0.5) * 0.7854) * 0.158 - 0.009, z + 0.25],
          [x + Math.cos((i + 0.5) * 0.7854) * 0.158 + 0.009, Math.sin((i + 0.5) * 0.7854) * 0.158 + 0.009, z + 0.87],
          GREY,
        )
  }
  cuboid(out.hit, [-0.1, -0.1, 0], [0.1, 0.1, 2.6], 'plain')
  return out
}
/** A table or bench of brown planks: a slab on two sides of the same planks. */
function plank(l: number, w: number, h: number, fine: boolean): Part {
  const out = new Part(),
    n = fine ? Math.round(w / 0.15) : 1,
    b = w / n
  for (let i = 0; i < n; i++) {
    const [y0, y1] = [-w / 2 + i * b + 0.004, -w / 2 + (i + 1) * b - 0.004]
    cuboid(out.m, [-l / 2, y0, h - 0.11], [l / 2, y1, h], BOARD)
    for (const x of [-l / 2, l / 2 - 0.11]) cuboid(out.m, [x, y0, 0], [x + 0.11, y1, h - 0.11], BOARD)
  }
  cuboid(out.hit, [-l / 2, -w / 2, 0], [l / 2, w / 2, h], 'plain')
  return out
}
/** A round tub of ribbed concrete. recipe.json plants it. */
function tub(fine: boolean): Part {
  const out = new Part(),
    n = fine ? 40 : 10,
    P: Paint = { mat: 'concrete', tint: '#8b8984' }
  for (let i = 0; i < n; i++) {
    const at = (k: number, r: number, z: number): V3 => [Math.cos((k / n) * 6.2832) * r, Math.sin((k / n) * 6.2832) * r, z],
      r = i % 2 && fine ? 0.76 : 0.8,
      s = fine && !(i % 2)
    out.m.face([at(i, r, -0.05), at(i + 1, r, -0.05), at(i + 1, r, 0.48), at(i, r, 0.48)], P, [], ([, , z]) => 0.72 + z * 0.6)
    if (s)
      for (const k of [i, i + 1])
        out.m.face(
          k === i
            ? [at(k, 0.76, -0.05), at(k, 0.8, -0.05), at(k, 0.8, 0.48), at(k, 0.76, 0.48)]
            : [at(k, 0.8, -0.05), at(k, 0.76, -0.05), at(k, 0.76, 0.48), at(k, 0.8, 0.48)],
          P,
          [],
          () => 0.75,
        )
    out.m.face([at(i, 0.68, 0.48), at(i, 0.8, 0.48), at(i + 1, 0.8, 0.48), at(i + 1, 0.68, 0.48)], P)
    out.m.face([at(i + 1, 0.68, 0.38), at(i, 0.68, 0.38), at(i, 0.68, 0.48), at(i + 1, 0.68, 0.48)], P, [], () => 0.6)
    out.m.face([[0, 0, 0.38], at(i, 0.68, 0.38), at(i + 1, 0.68, 0.38)], { mat: 'soil' })
  }
  cuboid(out.hit, [-0.7, -0.7, 0], [0.7, 0.7, 0.5], 'plain')
  return out
}
/** Where the tubs stand, for recipe.json to plant them. */
export const TUBS: readonly V2[] = (
  [
    [59.3, -1.1],
    [62.2, -1.2],
    [67.6, -1.1],
    [70.8, -1.2],
    [-1.6, -1.2],
  ] as V2[]
).map(([s, q]) => xy(s, q))
/** Places in the axes of the street, for recipe.json. */
export const inStreet = xy

/** In the block's own axes. */
export function gasse(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    q = random('windthorst')
  m.wear = 0.4
  floor(m, fine)
  m.wear = 1
  crossing(m, fine)
  for (const [l, from, to] of [
    [0.02, -22.25, 40],
    [0.02, 55.75, 92],
    [-4.17, -21.25, 39.4],
    [-4.17, 55.75, 88],
  ])
    for (let s = from; s < to; s += fine ? 2 : 4) slab(m, s, s + 1, l - 0.07, l + 0.07, WHITE, 0.009)
  const put = (p: Part, s: number, v: number, turn = 0) => out.put(p, [s, v, top(s, v)], turn)
  const lamps = lamp(fine),
    table = plank(1.65, 0.72, 0.76, fine),
    bench = plank(1.4, 0.38, 0.45, fine),
    pot = tub(fine)
  for (const s of [-8.7, 8.5, 24.4, 69.3, 86.7]) put(lamps, s, -1.5, 1.57)
  for (const [s, v] of [
    [22.65, -0.9],
    [26.05, -0.72],
  ])
    for (const [d, p] of [
      [0, bench],
      [-0.72, table],
      [-1.47, bench],
    ] as const)
      put(p, s + (d ? 0.12 : 0), v + d, (q() - 0.5) * 0.05)
  // boards in front of the shops
  ;(
    [
      [-12.4, 6.3, 0.2],
      [6.2, 6.5, -0.3],
      [27.6, 6.4, 1.4],
      [33.1, -5.6, 0.1],
      [64.3, 6.6, 1.7],
      [79.2, 6.3, 0.3],
      [93.6, 7.1, -0.2],
      [71.5, -5.5, 1.5],
    ] as V3[]
  ).forEach(([s, v, a], i) => easel(out, new Face([s, v, top(s, v) - 0.01], [Math.sin(a), Math.cos(a), 0]), 0, 0, i + 3, fine))
  for (const [x, y] of TUBS) {
    const [a, b] = [x - O[0], y - O[1]]
    put(pot, a * DX + b * DY, -a * DY + b * DX)
  }
  if (fine) {
    // gratings round the trunks
    for (const s of TREES) {
      slab(m, s - 0.9, s + 0.9, -2.75, -0.95, { mat: 'soil', tint: '#4b4238' }, 0.006)
      for (let i = 0; i < 15; i++) {
        const v = -2.75 + i * 0.12
        for (const [a, b] of Math.abs(v + 1.81) < 0.3
          ? [
              [-0.9, -0.3],
              [0.3, 0.9],
            ]
          : [[-0.9, 0.9]])
          slab(m, s + a, s + b, v, v + 0.085, IRON, 0.02)
      }
    }
    for (const [s, q] of [
      [97.1, 0.6],
      [61.5, 2.1],
      [34.2, 1.2],
      [4.6, 2.6],
    ])
      cover(m, s, q)
    // trodden chewing gum
    for (let i = 0; i < 190; i++) {
      const [s, v, r] = [-22 + q() * 119, q() * 4, 0.012 + q() * 0.018],
        ring = Array.from({ length: 5 }, (_, k): V3 => [s + Math.cos(k * 1.2566) * r, v + Math.sin(k * 1.2566) * r, top(s, v) + 0.009])
      if (s > -25 + v) m.face(ring, { mat: 'plain', tint: q() < 0.7 ? '#bdb8ae' : '#5d5852' }, [], undefined, [0, 0, 1])
    }
  }
  return new Part().put(out, [O[0], O[1], 0], TURN)
}
