// The ramp down to the garages behind Scharnhorststraße: the wall that holds the parking places above it, its railing, and the paving that reaches it.
//
// MEASURED on the aerial picture and the surface model (a point every metre): the curve of the wall, its pale top, the drop behind it (1.4 to 2.1 m), the
// shadow of a thin railing. The land of the game has a slope there, two metres wide, so the wall stands up to a metre nearer to the garages than in
// reality and the paving is carried on to it. GUESSED: the concrete, the two rails.
import type { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { mitres, tube } from '../../../../../kit/shapes.ts'
import { ground } from './plans.ts'

/** The side towards the ramp, from the top of the ramp to the row houses. */
const WALL: readonly V2[] = [[85.3, 111], [86.1, 109.4], [87.2, 107.9], [88.7, 106], [89.9, 104], [90.9, 102.2], [91.35, 100.6], [91.35, 99.2], [91.15, 97.9], [92.1, 95.6], [92.55, 94.5]], // prettier-ignore
  /** Where the land above is still level. */
  LEVEL: readonly V2[] = [[84, 110.9], [84.6, 109], [85.9, 106.9], [86.3, 105.4], [87.9, 103.6], [88, 102], [88, 100.6], [88, 99.2], [88, 97.6], [89.9, 95.4], [90, 94.3]], // prettier-ignore
  TOP = 57.66

export function rampWall(out: Part, fine: boolean) {
  const m = out.m,
    off = mitres(WALL as V2[], false),
    /** `d` metres from the wall's face towards the parking places. */
    at = (i: number, d: number, z: number): V3 => [WALL[i][0] + off[i][0] * d, WALL[i][1] + off[i][1] * d, z],
    land = (d: number) => ground(WALL[4][0] + off[4][0] * d, WALL[4][1] + off[4][1] * d),
    side = land(1) > land(-1) ? 1 : -1,
    p = (i: number, d: number, z: number) => at(i, d * side, z),
    quad = (q: V3[]) => m.face(side > 0 ? q : q.reverse()),
    stone = (k: number): Paint => ({ mat: 'concrete', tint: '#a8a298', k }),
    paving: Paint = { mat: 'paving-red', tint: '#6d5c50' },
    up = (i: number): V3 => [...LEVEL[i], ground(...LEVEL[i]) + 0.03] as V3,
    cap = TOP + 0.1
  for (let i = 0; i + 1 < WALL.length; i++) {
    const j = i + 1,
      foot = Math.min(ground(...WALL[i]), ground(...WALL[j])) - 0.6
    m.paint(stone(0.86))
    quad([p(j, 0, foot), p(i, 0, foot), p(i, 0, cap - 0.06), p(j, 0, cap - 0.06)])
    m.paint(stone(1.1))
    quad([p(j, -0.03, cap - 0.06), p(i, -0.03, cap - 0.06), p(i, -0.03, cap), p(j, -0.03, cap)])
    quad([p(j, -0.03, cap), p(i, -0.03, cap), p(i, 0.24, cap), p(j, 0.24, cap)])
    quad([p(j, 0.24, cap), p(i, 0.24, cap), p(i, 0.24, TOP - 0.1), p(j, 0.24, TOP - 0.1)])
    m.paint(paving)
    quad([p(j, 0.24, TOP), p(i, 0.24, TOP), up(i), up(j)])
    out.hit.face([p(j, 0.24, TOP), p(i, 0.24, TOP), up(i), up(j)])
    out.hit.face([p(j, 0.1, foot), p(i, 0.1, foot), p(i, 0.1, cap + 1), p(j, 0.1, cap + 1)])
  }
  // the end at the top of the ramp
  m.paint(stone(0.9))
  quad([p(0, 0, 57), p(0, 0.24, 57), p(0, 0.24, cap), p(0, -0.03, cap)])
  if (!fine) return
  const steel: Paint = { mat: 'metal', tint: '#9a9d9d' }
  for (const h of [0.52, 1.0]) tube(m, WALL.map((_, i) => p(i, 0.1, cap + h)), h > 0.9 ? 0.024 : 0.015, 6, steel, true) // prettier-ignore
  WALL.forEach((_, i) => tube(m, [p(i, 0.1, cap - 0.02), p(i, 0.1, cap + 1)], 0.02, 6, steel))
}
