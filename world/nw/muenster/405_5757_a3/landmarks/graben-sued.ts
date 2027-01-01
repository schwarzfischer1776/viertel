// The southern end of the row: an institute of the 1960s set back behind a yard, white concrete filled with orange brick, and the garden walls
// that run along the pavement from here to Am Stadtgraben 13.
//
// MEASURED: the front on a frame of April 2026, 3 pixels off, for its two upper storeys; the lower ones on a spherical picture of April 2026
// from the pavement. Parapet and stair tower from the survey. The south side is an estimate. What is sprayed and pasted on the walls is not
// built; where paint has gone over it, the brick has another tone.
import type { Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { lathe, random, tube, type Face } from '../../../../../kit/shapes.ts'
import { BARE, bump, clinker, curb, fence, foot, gap, grid, house, line, pillar, recess, rect, skin, windows } from './fronts.ts'
import { deep, raise } from './graben.ts'
import { ground, PLANS } from './plans.ts'

const BRICK = clinker('#b0654c'),
  FRAME: Paint = { mat: 'plaster', tint: '#f1f1ec' },
  WHITE: Paint = { mat: 'paint', tint: '#e9ebea' },
  LOW = 55.4,
  TOP = 70.8,
  NW: V2 = [62.57, 25.48],
  SW: V2 = [73.66, 7.54]

export function grabenSued(fine: boolean) {
  const out = new Part(),
    m = out.m,
    edit = {
      ...BARE,
      style: 'uni-60s',
      wall: BRICK,
      roof: { mat: 'roof-flat', tint: '#7f857c' } as Paint,
      floors: 4,
      bay: 2.7,
      parapet: 0.12,
      win: { w: 1.1, h: 0.95, sashes: 1, transom: 0, frame: '#e9ebea' },
    },
    west = line(NW, SW, 0),
    north = line([76.28, 33.59], NW, 0),
    south = line(SW, [80.03, 11.3], 0),
    strip = (w: number, n: number, h: number, seed: number) =>
      grid(
        {
          w,
          h,
          seed,
          cols: Array.from({ length: n }, () => [0, [[0, 'glass']]] as [number, [number, 'glass'][]]),
          frame: WHITE,
          e: 0.16,
          deep: 0.05,
          side: FRAME,
          sill: WHITE,
          ledge: [0.06, 0.14, 0],
          room: 'office',
        },
        fine,
      ),
    hang = (part: Part, u: number, v: number, w: number, h: number): Opening => ({
      u,
      v,
      part,
      ring: (f, a, b) => rect(a, b, a + w, b + h).map(q => f.at(q[0], q[1])),
    }),
    posts = (f: Face, list: readonly (readonly [number, number])[]) => {
      for (const [a, b] of list) f.block(m, a, LOW, b, 69.5, 0, 0.16, FRAME)
      f.block(m, list[0][0], 69.45, list[list.length - 1][1], TOP, 0, 0.16, FRAME)
      if (fine)
        f.block(m, list[0][0] - 0.02, TOP, list[list.length - 1][1] + 0.02, TOP + 0.05, -0.3, 0.2, { mat: 'metal', tint: '#c9cccb' })
    }
  // the survey cuts the block in two behind its front, and the two halves are not quite in line
  const ring: V2[] = [NW, SW, [80.03, 11.3], [78.68, 13.6], [86.73, 18.32], [83.28, 21.76], [78.6, 29.67], [76.28, 33.59]]
  for (const plan of [raise('a1', LOW, ring, [ring.map(([x, y]): V3 => [x, y, 70.67])]), PLANS.a2])
    out.put(
      house(
        plan,
        edit,
        [
          [NW, SW],
          [[76.28, 33.59], NW],
          [SW, [80.03, 11.3]],
        ],
        fine,
      ),
      [0, 0, 0],
    )
  // ---- the front over the yard: three bays
  {
    const { f, L } = west,
      bays = [
        [0.35, 6.7],
        [7.25, 13.65],
        [14.15, 20.6],
      ] as const,
      list: Opening[] = []
    bays.forEach(([a, b], i) => {
      const w = b - a
      for (const [v, h] of [
        [68.55, 0.9],
        [65.32, 0.95],
        [62.08, 0.95],
        [58.82, 0.95],
      ])
        if (v > 60 || i < 2) list.push(hang(strip(w, 5, h, i + v), a, v, w, h))
    })
    const three = grid(
      {
        w: 3.2,
        h: 1.6,
        cols: [0, 1, 2].map(() => [0, [[0, 'glass']]] as [number, [number, 'glass'][]]),
        frame: WHITE,
        e: 0.11,
        deep: 0.08,
        side: BRICK,
        sill: WHITE,
        room: 'office',
      },
      fine,
    )
    list.push(hang(three, 14.25, 58.2, 3.2, 1.6), gap(17.75, 56.3, 20.6, 59.85))
    const base = windows({ w: 0.95, h: 0.42, sashes: [1], frame: '#dfe1df', side: BRICK, deep: 0.08, room: 'dark' }, fine)
    for (const u of [8.4, 10.4, 12.4]) list.push(base(u, 56.25))
    skin(out, f, rect(0, LOW, L, 69.6), BRICK, list, fine, 0, 0.3)
    bump(out, f, 0, LOW, L, TOP)
    posts(f, [
      [0, 0.35],
      [6.7, 7.25],
      [13.65, 14.15],
      [20.6, L],
    ])
    f.block(m, 14.15, 59.85, 20.6, 60.12, 0, 0.3, FRAME)
    f.block(m, 0, LOW, 17.75, 56.2, 0, 0.05, { mat: 'concrete', tint: '#b9b8b1' })
    if (fine) {
      const back = recess(out, f, 17.75, 56.3, 20.6, 59.85, 2.1, FRAME, { mat: 'concrete', tint: '#98968f' })
      const door = deep(
        {
          w: 2.85,
          h: 3.25,
          cols: [
            [
              0.85,
              [
                [2.15, 'glass'],
                [0, 'glass'],
              ],
            ],
            [
              0,
              [
                [2.15, 'leaf'],
                [0, 'glass'],
              ],
            ],
            [
              0.85,
              [
                [2.15, 'glass'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: { mat: 'paint', tint: '#56615f' },
          e: 0.07,
          deep: -0.07,
          side: FRAME,
          room: 'hall',
        },
        true,
      )(0, 0)
      out.on(back, door.part, 0, 0)
      // the landing with its steps
      f.block(m, 17.3, LOW, 20.9, 56.3, 0, 1.5, { mat: 'concrete', tint: '#a8a69e' })
      f.block(m, 17.3, LOW, 20.9, 56.12, 1.5, 1.85, { mat: 'concrete', tint: '#a8a69e' })
      tube(m, [f.at(17.35, 56.3, 1.45), f.at(17.35, 57.25, 1.45), f.at(17.35, 57.25, 0.05)], 0.022, 6, { mat: 'metal', tint: '#8d9497' })
      // bent lamps on the parapet
      for (const u of [4.3, 15.9])
        tube(m, [f.at(u, 69.6, 0.17), f.at(u + 0.25, 70.2, 0.4), f.at(u + 1.1, 70.38, 1)], 0.035, 6, { mat: 'metal', tint: '#8f9698' })
      foot(out, f, L, 0.6)
    } else f.panel(m, 17.75, 56.3, 20.6, 59.85, 0.02, { mat: 'plain', tint: '#4d4d49' })
  }
  // ---- the sides: one tall field of brick in its white frame
  for (const s of [north, south]) {
    skin(out, s.f, rect(0, LOW, s.L, 69.6), BRICK, [], fine, 0, 0.3)
    bump(out, s.f, 0, LOW, s.L, TOP)
    posts(s.f, [
      [0, 0.5],
      [s.L - 0.5, s.L],
    ])
    if (fine) foot(out, s.f, s.L, 0.6)
  }
  for (const [x, y] of [
    [76.5, 23.2],
    [78.05, 20.3],
  ])
    lathe(
      m,
      [x, y, 70.6],
      [
        [0.55, 0],
        [0.55, 0.55],
        [0.85, 0.6],
        [0.85, 0.8],
        [0.3, 1.05],
        [0, 1.08],
      ],
      fine ? 16 : 8,
      { mat: 'paint', tint: '#d9dcd9' },
    )
  out.put(walls(fine), [0, 0, 0])
  return out
}

/** Where the posts stand: between footway and trees, from the annexe of number 13 up to number 3. */
const POSTS: V2[] = [
  ...Array.from({ length: 6 }, (_, i): V2 => [41.9 - i * 0.19, 61 + i * 3.1]),
  ...Array.from({ length: 7 }, (_, i): V2 => [40.1 - i * 0.02, 84.5 + i * 3.2]),
  ...Array.from({ length: 17 }, (_, i): V2 => [40.2 - i * 0.21, 107 + i * 3.15]),
]
/** Along the pavement: first a wall of brick between white posts, as high as a man, then a low one with railings before the garden. */
function walls(fine: boolean) {
  const out = new Part(),
    m = out.m,
    HIGH: V2[] = [
      [57.4, 0.3],
      [54.9, 4.3],
      [52.5, 8.6],
      [50.5, 13.2],
      [48.9, 18.1],
      [47.6, 23.3],
    ],
    LONG: V2[] = [
      [47.45, 23.9],
      [45.6, 29.6],
      [44.4, 35.5],
      [43.5, 41.5],
      [42.8, 47.5],
      [42.45, 53.2],
      [42.35, 58.7],
    ],
    COPE: Paint = { mat: 'concrete', tint: '#c9c8c0' }
  curb(out, HIGH, 0.24, 1.72, clinker('#a5604a'), COPE, fine, 0.05)
  for (const [i, q] of HIGH.entries()) {
    const a = HIGH[Math.max(0, i - 1)],
      b = HIGH[Math.min(HIGH.length - 1, i + 1)]
    pillar(out, q, Math.atan2(b[1] - a[1], b[0] - a[0]), 0.34, 1.78, FRAME, COPE, fine, 0)
  }
  if (fine)
    // where sprayed letters were painted over
    for (let i = 0; i + 1 < HIGH.length; i++) {
      const { f, L } = line(HIGH[i + 1], HIGH[i], 0),
        [x, y] = f.at(L / 2, 0),
        z = ground(x, y)
      if (i % 2) f.panel(m, 0.5, z + 0.25, L * 0.62, z + 1.35, 0.125, { ...clinker('#8f5a4b'), k: 1.02 })
      else f.panel(m, L * 0.34, z + 0.18, L - 0.6, z + 1.5, 0.125, { ...clinker('#b9745d'), k: 1.02 })
    }
  curb(out, LONG, 0.36, 0.5, clinker('#97806a'), { mat: 'brick', tint: '#8c7a5f', uv: 1.085, turn: true }, fine, 0.02)
  fence(out, LONG, { h: 1.72, base: 0.54, kind: 'bars', p: { mat: 'paint', tint: '#4a4640' }, thick: 0.02, pitch: 0.14, post: 2.9 }, fine)
  // the brick wall that closes the garden towards the annexe
  const END: V2[] = [
    [42.35, 59.15],
    [47.7, 62.2],
  ]
  curb(out, END, 0.26, 1.85, clinker('#8a5b4d'), COPE, fine, 0.05)
  pillar(out, END[0], Math.atan2(3.05, 5.35), 0.5, 1.95, clinker('#8a5b4d'), COPE, fine, 0)
  // steel posts that keep cars off the footway, most of them knocked out of the upright
  if (fine) {
    const r = random('posts of Am Stadtgraben')
    POSTS.forEach(([x, y], i) => {
      const z = ground(x, y),
        [a, b] = [r.range(-0.13, 0.13), r.range(-0.1, 0.1)]
      tube(
        m,
        [
          [x, y, z - 0.1],
          [x + a * 0.5, y + b * 0.5, z + 0.5],
          [x + a, y + b, z + 1],
        ],
        0.042,
        8,
        { mat: 'paint', tint: '#a9aaa5' },
        true,
      )
      if (i % 4 === 2)
        tube(
          m,
          [
            [x + a * 0.8, y + b * 0.8, z + 0.8],
            [x + a * 0.94, y + b * 0.94, z + 0.94],
          ],
          0.045,
          8,
          { mat: 'paint', tint: '#b23a34' },
        )
    })
  }
  return out
}
