// Am Stadtgraben 9, an institute of the 1950s: a long block of smooth dark red brick with bands of white windows in four storeys, thin piers
// of sandstone between them, a shallow roof that hangs over and a canopy of blue steel before the door.
//
// MEASURED: the south gable on a frame of March 2025, 3 pixels off; the west front on one of April 2026, 4 pixels off, behind trees from the
// seventh window on and continued in the same step. Outline and roof from the surface model and the aerial picture: the survey draws one flat
// block with the low link in it and a part in the north-east that is a bicycle yard. North and east side repeat what the other two show.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, tube } from '../../../../../kit/shapes.ts'
import { bump, BARE, clinker, foot, grid, house, letters, line, pipe, rect, skin, ZINC } from './fronts.ts'
import type { Opening } from '../../../../../kit/classical.ts'
import { LEAD, raise } from './graben.ts'

const BRICK = clinker('#7c4a43'),
  SAND: Paint = { mat: 'stone', tint: '#cbb48d' },
  WHITE: Paint = { mat: 'paint', tint: '#e6e9ea' },
  BLUE: Paint = { mat: 'paint', tint: '#1d3568' },
  FELT: Paint = { mat: 'roof-flat', tint: '#55595b' },
  LOW = 56.6,
  WALL = 71.78,
  NW: V2 = [43.52, 146.33],
  SW: V2 = [46.98, 104.05],
  SE: V2 = [60.55, 105.16],
  NE: V2 = [57.1, 147.3]

export function amStadtgraben9(fine: boolean) {
  const at = ([x, y]: V2, z: number): V3 => [x, y, z],
    r0: V2 = [50.95, 141.6],
    r1: V2 = [53.55, 109.9],
    out = house(
      raise(
        'i',
        LOW,
        [NW, SW, SE, NE],
        [
          [at(NW, WALL + 0.12), at(SW, WALL + 0.12), at(r1, 72.42), at(r0, 72.42)],
          [at(SW, WALL + 0.12), at(SE, WALL + 0.12), at(r1, 72.42)],
          [at(SE, WALL + 0.12), at(NE, WALL + 0.12), at(r0, 72.42), at(r1, 72.42)],
          [at(NE, WALL + 0.12), at(NW, WALL + 0.12), at(r0, 72.42)],
        ],
      ),
      { ...BARE, style: 'uni-60s', wall: BRICK, roof: FELT, eave: 0.45, verge: 0.45, floors: 4 },
      [
        [NW, SW],
        [SW, SE],
        [SE, NE],
        [NE, NW],
      ],
      fine,
    ),
    m = out.m,
    W = 2.95,
    look = {
      w: W,
      frame: WHITE,
      fill: WHITE,
      e: 0.085,
      deep: 0.07,
      side: BRICK,
      sill: WHITE,
      ledge: [0.03, 0.1, 0.02] as [number, number, number],
      room: 'office' as const,
    },
    pair = (h: number, light: number, seed: number) =>
      grid(
        {
          ...look,
          h,
          seed,
          cols: [1, 0, 1].map(k =>
            k
              ? ([
                  1.16,
                  light
                    ? [
                        [h - light, 'glass'],
                        [0, 'glass'],
                      ]
                    : [[0, 'glass']],
                ] as [number, [number, 'glass'][]])
              : ([0, [[0, 'solid']]] as [number, [number, 'solid'][]]),
          ),
        },
        fine,
      ),
    some = [1, 2, 3].map(s => pair(1.68, 0, s)),
    ground = [4, 5].map(s => pair(2.05, 0.5, s)),
    hang = (part: Part, u: number, v: number, w: number, h: number): Opening => ({
      u,
      v,
      part,
      ring: (f, a, b) => rect(a, b, a + w, b + h).map(q => f.at(q[0], q[1])),
    })
  /** One side: bands of windows from u0 in `n` units of `step`. `from`: the first unit that has a window on the ground floor. */
  const side = (f: Face, L: number, u0: number, n: number, step: number, rows: readonly number[], low: number, from: number, shut = 0) => {
    const list: Opening[] = []
    rows.forEach((v, r) => {
      for (let i = 0; i < n; i++) list.push(hang(some[(i * 2 + r) % 3], u0 + i * step, v, W, 1.68))
    })
    for (let i = from; i < n; i++) list.push(hang(ground[i % 2], u0 + i * step, low, W, 2.05))
    skin(out, f, rect(0, LOW, L, WALL), BRICK, shut ? [...list, DOOR] : list, fine, 0, 0.3)
    bump(out, f, 0, LOW, L, WALL)
    // thin piers of sandstone between the pairs, and the strip under the roof
    for (let i = 1; i < n; i++) {
      for (const v of rows) f.panel(m, u0 + i * step - (step - W), v, u0 + i * step, v + 1.68, 0.006, SAND)
      if (i > from) f.panel(m, u0 + i * step - (step - W), low, u0 + i * step, low + 2.05, 0.006, SAND)
    }
    f.block(m, 0, 71.43, L, WALL, 0, 0.02, SAND)
    f.block(m, 0, LOW, L, 58.35, 0, 0.03, { mat: 'concrete', tint: '#7c8286' })
    if (!fine) return
    // openings for air under every other window
    for (const v of [68.72, 65.5, 62.3])
      for (let i = 0; i < n; i += 2)
        f.panel(m, u0 + i * step + 1.85, v, u0 + i * step + 2.75, v + 0.1, 0.004, { mat: 'paint', tint: '#5a262c' })
    foot(out, f, L, 0.5)
  }
  const west = line(NW, SW, 0),
    south = line(SW, SE, 0),
    east = line(SE, NE, 0),
    north = line(NE, NW, 0),
    DOOR: Opening = hang(
      grid(
        {
          w: 2.85,
          h: 2.9,
          cols: [
            [
              0.8,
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
              1.0,
              [
                [2.15, 'leaf'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: BLUE,
          e: 0.08,
          deep: 0.22,
          side: BRICK,
          room: 'hall',
        },
        fine,
      ),
      4.15,
      57.52,
      2.85,
      2.9,
    )
  side(west.f, west.L, 3.97, 11, 3.18, [69.72, 66.42, 63.12], 59.15, 1, 1)
  side(south.f, south.L, 4.02, 3, 3.15, [69.72, 66.52, 63.32], 59.6, 0)
  side(east.f, east.L, 3.6, 11, 3.18, [69.72, 66.42, 63.12], 59.15, 0)
  side(north.f, north.L, 0.9, 3, 3.15, [69.72, 66.42, 63.12], 59.15, 3)
  // ---- the door: canopy of blue steel on two posts, a board with the names of the institutes
  {
    const { f } = west
    f.block(m, 3.9, 60.55, 12.1, 60.64, 0, 2.45, { mat: 'metal', tint: '#9aa3a8' })
    f.block(m, 3.85, 60.36, 12.15, 60.66, 2.4, 2.52, BLUE)
    for (const u of [3.85, 12.05]) f.block(m, u, 60.36, u + 0.1, 60.66, 0, 2.45, BLUE)
    for (const u of [8.3, 11.7]) {
      const [x, y] = f.at(u, 0, 2.3)
      box(m, [x, y, 57.3], 0.26, 0.26, 3.1, Math.atan2(f.t[1], f.t[0]), BLUE)
      box(out.hit, [x, y, 57.3], 0.26, 0.26, 3.1, Math.atan2(f.t[1], f.t[0]))
    }
    if (fine) {
      for (const u of [5.5, 7.1, 8.7, 10.3]) f.block(m, u, 60.4, u + 0.06, 60.55, 0, 2.4, BLUE)
      f.block(m, 2.6, 59.68, 3.42, 60.72, 0, 0.05, { mat: 'paint', tint: '#1f2a3a' })
      letters(out, f, 2.8, 60.52, 0.14, 0.24, '9', '#e6e9ea', 0.052)
      for (const [v, w] of [
        [60.22, 0.6],
        [60.1, 0.42],
        [59.98, 0.55],
        [59.86, 0.34],
      ])
        f.panel(m, 2.7, v, 2.7 + w, v + 0.035, 0.052, { mat: 'paint', tint: '#b9c0c7' })
      // steps of stone, a rail and a yellow post box without a name
      f.block(m, 4.1, 57.2, 7.5, 57.5, 0, 1.3, { mat: 'concrete', tint: '#a9a79f' })
      tube(m, [f.at(7.6, 57.4, 1.2), f.at(7.6, 58.4, 1.2), f.at(7.6, 58.4, 0.1)], 0.022, 6, BLUE)
      for (const u of [0.28, west.L - 0.3]) pipe(out, f, u, 71.7, 57.4, 0.4, { mat: 'paint', tint: '#5b3f3b' })
      for (const u of [14.5, 27.2]) {
        // floodlights on a bracket
        f.block(m, u, 61.95, u + 0.34, 62.2, 0.12, 0.34, LEAD)
        f.block(m, u + 0.12, 62.05, u + 0.22, 62.15, 0, 0.14, LEAD)
      }
    }
  }
  // ---- roof: lead edge, two rows of small domes, the house over the lift
  const turn = Math.atan2(r0[1] - r1[1], r0[0] - r1[0])
  if (fine) {
    for (const [a, b] of [
      [NW, SW],
      [SW, SE],
      [SE, NE],
      [NE, NW],
    ] as const) {
      const e = line(a, b, 0)
      e.f.block(m, -0.47, WALL + 0.06, e.L + 0.47, WALL + 0.26, 0.4, 0.49, { mat: 'metal', tint: '#3f4344' })
    }
    const dome = (x: number, y: number) => {
      box(m, [x, y, 71.95], 0.5, 0.5, 0.24, turn, { mat: 'concrete', tint: '#8d9192' })
      box(m, [x, y, 72.19], 0.42, 0.42, 0.1, turn, { mat: 'paint', tint: '#dfe4e6' }, true)
    }
    for (let i = 0; i < 7; i++) dome(45.65 + i * 0.14, 145 - i * 2)
    for (let i = 0; i < 20; i++) dome(55.65 + i * 0.149, 145.8 - i * 2.06)
  }
  box(m, [50.35, 138.5, 72], 4.3, 3.4, 1.35, turn + Math.PI / 2, { mat: 'metal', tint: '#aeb8b6' })
  box(m, [50.35, 138.5, 73.35], 4.5, 3.6, 0.1, turn + Math.PI / 2, { mat: 'roof-flat', tint: '#6c7573' }, true)
  box(m, [51.8, 118.6, 72.3], 0.5, 0.5, 0.8, turn, { mat: 'metal', tint: '#c6cacb' }, true)
  out.put(link(fine), [0, 0, 0])
  return out
}

/** The low link to the house next door: a hall with windows as high as a man under a broad cream fascia. */
function link(fine: boolean) {
  const out = new Part(),
    m = out.m,
    TOP = 62.42,
    { f, L } = line([48.3, 155.5], [48.3, 146.6], 0),
    back = line([57.9, 147], [57.9, 155.5], 0),
    big = (seed: number) =>
      grid(
        {
          w: 2.9,
          h: 2.75,
          seed,
          cols: [0, 1].map(
            () =>
              [
                0,
                [
                  [0.55, 'solid'],
                  [1.45, 'glass'],
                  [0, 'glass'],
                ],
              ] as [number, [number, 'solid' | 'glass'][]],
          ),
          frame: WHITE,
          fill: { mat: 'plaster', tint: '#dcd6c6' },
          e: 0.09,
          deep: 0.1,
          side: BRICK,
          room: 'office',
        },
        fine,
      ),
    ring = (g: Face, a: number, b: number) => rect(a, b, a + 2.9, b + 2.75).map(q => g.at(q[0], q[1]))
  for (const s of [{ f, L }, back]) {
    skin(
      out,
      s.f,
      rect(0, LOW, s.L, 61.55),
      BRICK,
      [2.0, 5.15].map((u, i) => ({ u, v: 58.7, part: big(i), ring })),
      fine,
      0,
      0,
    )
    bump(out, s.f, 0, LOW, s.L, TOP)
    s.f.block(m, 0, 61.55, s.L, TOP, 0, 0.16, { mat: 'plaster', tint: '#dccfae' })
    s.f.block(m, 0, TOP - 0.02, s.L, TOP + 0.06, -0.2, 0.2, { mat: 'metal', tint: '#6d7172' })
    if (fine) foot(out, s.f, s.L, 0.6)
  }
  m.face(
    [
      [48.2, 146.6, TOP],
      [58, 146.6, TOP],
      [58, 155.55, TOP],
      [48.2, 155.55, TOP],
    ],
    { mat: 'roof-flat', tint: '#77797a' },
  )
  if (fine) pipe(out, f, 0.3, 61.5, 57.5, 0.08, ZINC)
  return out
}
