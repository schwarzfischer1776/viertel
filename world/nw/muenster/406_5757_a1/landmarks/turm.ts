// The red tower at the corner of Berliner Platz and Von-Steuben-Straße: two slabs of brick that stand side by side at a small angle, thirteen
// storeys with one wide window per room over a base of two storeys.
//
// MEASURED: outlines and heights from the survey; storeys, windows per side and their width against the wall from a Commons photo taken from
// above and from street photos of 2025 and 2026. The survey gives the glass entrance between the slabs the height of the tower; in the photos
// it has two storeys. ASSUMED: the two narrow ends in the south, the inner court.
// LEFT OUT: the sign on top of the tower, the name of the house and of the restaurants, which are brands.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, tube } from '../../../../../kit/shapes.ts'
import { clinker, gridAt, letters, line, rect, skin, type Field } from './fronts.ts'
import { board, DARK, front, PLASTIC, shop, TIN } from './haus.ts'

const Z = 59.12,
  BRICK = clinker('#9a3f2f'),
  FRAME: Paint = { mat: 'paint', tint: '#dedfdb' },
  BASE = 7.5,
  R = 2.83,
  TOP = 44.9

/** Built into berliner-platz.ts: a block may have only eight models. Stands in the block's own metres, heights above sea level. */
export function turm(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    room = (flip: boolean) =>
      gridAt(
        {
          w: 3.25,
          h: 1.72,
          cols: (flip
            ? [
                [1.15, [[0, 'glass']]],
                [0, [[0, 'glass']]],
              ]
            : [
                [0, [[0, 'glass']]],
                [1.15, [[0, 'glass']]],
              ]) as [number, [number, Field][]][],
          frame: FRAME,
          e: 0.11,
          deep: 0.07,
          side: FRAME,
          sill: FRAME,
          ledge: [0.03, 0.04, 0.02],
          room: 'home',
          seed: flip ? 1 : 2,
        },
        fine,
      ),
    [one, two] = [room(false), room(true)],
    tall = gridAt(
      {
        w: 3.3,
        h: 2.75,
        cols: [0, 1, 2].map((): [number, [number, Field][]] => [0, [[0, 'glass']]]),
        frame: FRAME,
        e: 0.1,
        deep: 0.14,
        side: BRICK,
        sill: FRAME,
        room: 'office',
        seed: 4,
      },
      fine,
    ),
    /** A side with its windows at `at`, left edges, one above the other on every storey. */
    side = (
      a: V2,
      b: V2,
      at: readonly number[],
      low: readonly number[],
      door = -1,
      names: readonly (readonly [number, string, string])[] = [],
    ) => {
      const { f, L } = line(a, b, Z),
        list = []
      for (let j = 0; j < 13; j++) at.forEach((u, i) => list.push(((i * 2 + j) % 3 ? one : two)(u, BASE + 0.62 + j * R)))
      for (const u of low) list.push(tall(u, 4.35))
      skin(out, f, rect(0, 3.9, L, TOP), BRICK, list, fine, 0, 0.15)
      front(
        out,
        a,
        b,
        Z,
        {
          top: 3.9,
          wall: BRICK,
          list: low.map((u, i) =>
            shop(
              {
                u0: u,
                u1: u + 3.3,
                h: 3.3,
                cols:
                  i === door
                    ? [
                        [0, 'glass'],
                        [1.1, 'leaf'],
                        [0, 'glass'],
                      ]
                    : [
                        [0, 'glass'],
                        [0, 'glass'],
                        [0, 'glass'],
                      ],
                frame: FRAME,
                room: 'shop',
                deep: 0.18,
                over: 0.7,
                seed: i,
              },
              fine,
            ),
          ),
        },
        fine,
      )
      f.block(m, 0, TOP, L, TOP + 0.1, -0.3, 0.05, TIN)
      for (const [u, t, c] of names) letters(out, f, u, 3.98, t.length * 0.42, 0.55, t, c, 0.09)
    }
  const six = (L: number) => Array.from({ length: 6 }, (_, i) => 0.55 + (i * (L - 1.1 - 3.25)) / 5)
  // the slab towards the square
  const A: V2[] = [
    [99.43, 29.93],
    [82.44, 10.28],
    [88.67, 4.89],
    [105.72, 24.64],
  ]
  side(A[0], A[1], six(26), six(26), 1, [
    [6.5, 'Grillhaus', '#b0252b'],
    [19, 'STEAK & BROT', '#e9e7e0'],
  ])
  side(A[1], A[2], [0.6], [0.6, 4.3])
  side(A[3], A[0], [4.45], [0.55, 4.45], 1, [[4.4, 'Grillhaus', '#c8282c']])
  // the slab behind it
  const B: V2[] = [
    [112.82, 18.76],
    [105.02, 21.52],
    [97.11, -1.23],
    [104.82, -4.02],
  ]
  side(B[0], B[1], [0.65], [0.6, 4.2], 0, [[2.6, 'Ocakbaşı', '#e9e7e0']])
  side(B[3], B[0], six(24.1), six(24.1), 3)
  side(B[2], B[3], [4.4], [0.6, 4.3])
  // walls between the slabs, seen from the south only
  const court: V2[] = [
    [89.58, 4.2],
    [94.79, -0.3],
    [97.27, -0.77],
  ]
  for (let i = 0; i < 2; i++) {
    const { f, L } = line(court[i], court[i + 1], Z)
    f.panel(m, 0, -0.3, L, TOP - 0.3, 0, { mat: 'plaster', tint: '#a9a69d' })
    out.hit.face([f.at(0, 0), f.at(L, 0), f.at(L, 4), f.at(0, 4)], 'plain')
    if (fine)
      for (let j = 1; j < 15; j++)
        out.panes.add(
          f,
          0.5,
          j * 2.95,
          L - 0.5,
          j * 2.95 + 1.7,
          0.03,
          {
            w: L - 1,
            h: 1.7,
            sill: 0,
            sashes: 2,
            transom: 0,
            bars: [1, 1],
            frame: '#dedfdb',
            fw: 0.07,
            deep: 0.05,
            arch: 0,
            room: 'office',
          },
          (j * 0.37) % 1,
        )
  }
  // the glass entrance between them with its pale board
  const e = front(
    out,
    [111.87, 19.1],
    [105.51, 24.39],
    Z,
    {
      top: 7.2,
      wall: { mat: 'paint', tint: '#3a3d3f' },
      v0: 0,
      list: [
        shop(
          {
            u0: 0.3,
            u1: 7.9,
            h: 3.3,
            cols: [
              [0, 'glass'],
              [1, 'leaf'],
              [1, 'leaf'],
              [0, 'glass'],
              [0, 'glass'],
            ],
            over: 0.6,
            room: 'hall',
            frame: FRAME,
          },
          fine,
        ),
        gridAt(
          {
            w: 7.6,
            h: 2.75,
            cols: [0, 1, 2, 3, 4].map((): [number, [number, Field][]] => [0, [[0, 'glass']]]),
            frame: FRAME,
            e: 0.1,
            deep: 0.1,
            side: DARK,
            room: 'office',
          },
          fine,
        )(0.3, 4.1),
      ],
    },
    fine,
  )
  board(out, e.f, -0.3, e.L + 0.2, 7.15, 8.5, 0.6, PLASTIC, '', '', fine)
  if (fine) letters(out, e.f, e.L / 2, 7.8, 5.6, 0.85, 'TURMHAUS', '#8b8f8f', 0.63)
  m.face(
    [
      [111.87, 19.1],
      [105.51, 24.39],
      [103.53, 22.08],
      [104.81, 20.93],
      [105.02, 21.52],
    ].map(([x, y]): V3 => [x, y, Z + 8.4]),
    { mat: 'roof-flat', tint: '#8b8981' },
  )
  // roofs: pale gravel behind a rail, on top the plant of the house
  const lidOf = (ring: readonly V2[], z: number, p: Paint) =>
      m.face(
        [...ring].map(([x, y]): V3 => [x, y, z]),
        p,
      ),
    GRAVEL: Paint = { mat: 'gravel', tint: '#b3aea2' }
  lidOf(A, Z + TOP - 0.05, GRAVEL)
  lidOf(B, Z + TOP - 0.05, GRAVEL)
  lidOf(
    [
      [103.52, 22.09],
      [88.98, 5.25],
      [89.58, 4.2],
      [94.79, -0.3],
      [97.27, -0.77],
      [104.82, 20.93],
    ],
    Z + TOP - 0.3,
    GRAVEL,
  )
  prism(
    m,
    [
      [91.5, 5.2],
      [95.4, 1.7],
      [103.2, 18.2],
      [100.4, 17],
    ],
    Z + TOP - 0.3,
    Z + 47.6,
    { mat: 'metal', tint: '#9fa4a5' },
    { mat: 'roof-flat', tint: '#8b8981' },
  )
  for (const [x, y, w, d, h] of [
    [92, 14, 3.4, 2, 1.7],
    [99, 22.5, 2.2, 2.6, 1.4],
    [103.5, 7, 2, 3.4, 1.6],
    [106.5, 15, 2.6, 2, 1.2],
  ])
    box(m, [x, y, Z + TOP - 0.05], w, d, h, 0.86, { mat: 'metal', tint: '#b3b7b7' })
  if (fine) {
    const rail: Paint = { mat: 'paint', tint: '#8d9193' }
    for (const ring of [A, B]) {
      const q = ring.map(([x, y]): V2 => {
        const [cx, cy] = [ring.reduce((s, p) => s + p[0], 0) / 4, ring.reduce((s, p) => s + p[1], 0) / 4]
        return [x + (cx - x) * 0.05, y + (cy - y) * 0.05]
      })
      for (const h of [0.55, 1.05])
        tube(
          m,
          [...q, q[0]].map(([x, y]): V3 => [x, y, Z + TOP + h]),
          0.025,
          4,
          rail,
        )
      q.forEach((a, i) => {
        const b = q[(i + 1) % 4],
          n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)
        for (let k = 0; k < n; k++)
          tube(
            m,
            [0, 1.05].map((h): V3 => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, Z + TOP + h]),
            0.022,
            4,
            rail,
          )
      })
    }
    tube(
      m,
      [
        [98, 10, Z + 47.5],
        [98, 10, Z + 50.5],
      ],
      0.05,
      5,
      rail,
      true,
    )
  }
  return out
}
