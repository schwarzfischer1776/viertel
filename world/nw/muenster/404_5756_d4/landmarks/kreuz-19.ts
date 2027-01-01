// Scharnhorststraße 19, half of it over the edge to the next block: pale glazed bricks, a flat bay over two storeys with three columns of
// windows, a terrace on the bay before an attic of red brick, and the passage to the yard on the right.
//
// MEASURED: outline, eaves and ridge from the survey; the front laid flat from s17b/3, its heights fitted to the surveyed eaves and the
// storeys of no. 21: 25 cm. Bay 50 cm deep, from the shift of its corner against the wall. GUESSED: the third column of windows at the left
// end, which the photos cut off, and the back.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'
import { BARE, body, box2, bump, clinker, coping, flank, flush, foot, gap, gridAt, line, number, overhang, pipe, railing, rect, recess, skin, windows, type P3 } from './fronts.ts' // prettier-ignore
import { GUTTER, sash, WHITE } from './haus.ts'
import { closed } from './kreuz-ziegel.ts'

const Z = 57.5,
  /** Eaves, ridge, half the depth of the house. */
  E = 10.32,
  R = 16.9,
  H = 5.4,
  TAN = (R - E) / H,
  /** The bay, and how far the attic stands back from the front. */
  BAY = 8.1,
  D = 0.5,
  LOW = 3.6,
  TOP = E + 0.06,
  BACK = 1.2,
  LID = 12.9,
  A: V2 = [252.83, 112.31],
  B: V2 = [241.28, 105.96]

export function no19(fine: boolean) {
  const { f, L } = line(A, B, Z),
    wall = flush('#c4bcae'),
    side = flush('#aea698'),
    brick = clinker('#7d5141'),
    tile: Paint = { mat: 'roof-tile', tint: '#7f4f3e' },
    white: Paint = { mat: 'paint', tint: WHITE },
    rail: Paint = { mat: 'paint', tint: '#b4b6b4' },
    dark: Paint = { mat: 'paint', tint: '#4a3530' },
    s = (LID - E) / TAN,
    roofs: P3[][] = [
      // the slope beside the attic, the terrace, the lid of the attic, the slope above it, the back
      [[BAY, 0, E], [L, 0, E], [L, -H, R], [BAY, -H, R]],
      [[0, 0, TOP], [BAY, 0, TOP], [BAY, -BACK, TOP], [0, -BACK, TOP]],
      [[0, -BACK, LID], [BAY, -BACK, LID], [BAY, -s, LID], [0, -s, LID]],
      [[0, -s, LID], [BAY, -s, LID], [BAY, -H, R], [0, -H, R]],
      [[L, -2 * H, E], [0, -2 * H, E], [0, -H, R], [L, -H, R]],
    ], // prettier-ignore
    out = closed(
      body('bf2ec', f, box2(0, -2 * H, L, 0), roofs),
      { ...BARE, style: 'house-plaster', wall, roof: tile, eave: 0.01, floors: 3, storey: 2.95, win: { frame: WHITE, w: 1.25, h: 1.35, sashes: 2, transom: 0, bars: [1, 1] } }, // prettier-ignore
      [[A, B]],
      fine,
    ),
    m = out.m,
    ledge = { sill: side, ledge: [0.04, 0.05, 0.04] as [number, number, number] },
    small = windows(sash(1.25, 1.3, side, { ...ledge, sashes: [0.5, 0.5], deep: 0.14, seed: 191 }), fine),
    low = windows(sash(1.05, 1.5, side, { ...ledge, sashes: [0.5, 0.5], deep: 0.16, seed: 192 }), fine),
    slit = windows(sash(0.48, 1.5, side, { ...ledge, sashes: [1], deep: 0.16, seed: 193 }), fine),
    // the tall ones of the bay: a white panel below, a sash above
    tall = (w: number) => gridAt({ w, h: 2.12, cols: [[0, [[0.82, 'solid'], [0, 'glass']]]], frame: white, fill: white, side, deep: 0.12, e: 0.07, room: 'home' }, fine), // prettier-ignore
    door = gridAt({ w: 1.5, h: 2.1, cols: [[0.75, [[0, 'glass']]], [0, [[0, 'glass']]]], frame: white, side: brick, deep: 0.1, e: 0.08, room: 'home' }, fine), // prettier-ignore
    [wide, slim] = [tall(1.1), tall(0.48)]

  // the wall itself, with the passage
  const [g0, g1, gt] = [8.95, 12.75, 2.75]
  skin(
    out,
    f,
    rect(0, -0.6, L, E),
    wall,
    [low(1.1, 1.8), slit(4.05, 1.8), low(7.0, 1.8), ...[5.35, 8.15].map(v => small(10.75, v)), gap(g0, -0.45, g1, gt)],
    fine,
    0,
    0.35,
  )
  recess(out, f, g0, -0.45, g1, gt, 1.5, side, { mat: 'concrete', tint: '#77736b' })
  // its gate: dark slats
  f.block(m, g0 - 0.1, -0.45, g1 + 0.1, gt + 0.1, -1.5, -1.44, { mat: 'paint', tint: '#3a3633' })
  if (fine)
    for (let v = 0; v < gt; v += 0.13) f.block(m, g0 - 0.08, v, g1 + 0.08, v + 0.09, -1.45, -1.42, { mat: 'paint', tint: '#5d554e' })
  f.block(m, g0 - 0.15, gt, g1 + 0.15, gt + 0.22, 0, 0.1, { mat: 'concrete', tint: '#9d988c' })

  // the bay
  skin(out, f, rect(0, LOW, BAY, TOP), wall, [4.3, 7.25].flatMap(v => [wide(1.1, v), slim(4.05, v), wide(7.0, v)]), fine, D, 0.4) // prettier-ignore
  // plain faces: the dark sheet that `skin` hangs behind a wall would stand in the windows here
  for (const k of ['left', 'right'] as const) {
    const w = flank(f, k === 'left' ? 0 : BAY, 0, D, k)
    m.face(
      rect(0, LOW, w.L, TOP).map(q => w.f.at(q[0], q[1])),
      wall,
    )
  }
  m.face([f.at(0, LOW, 0), f.at(BAY, LOW, 0), f.at(BAY, LOW, D), f.at(0, LOW, D)], { mat: 'plaster', tint: '#8f8a80' })
  m.face([f.at(0, TOP, D), f.at(BAY, TOP, D), f.at(BAY, TOP, 0), f.at(0, TOP, 0)], { mat: 'paving', tint: '#8b857a' })
  // a dark strip of sheet metal round its top, the railing of the terrace on it
  f.block(m, -0.03, TOP - 0.1, BAY + 0.03, TOP + 0.04, D - 0.25, D + 0.05, dark)
  const bars = railing(BAY - 0.1, 0.95, 'bars', rail, fine)
  out.put(bars, f.at(BAY / 2, TOP + 0.04, D - 0.14), Math.atan2(f.t[1], f.t[0]))

  // the attic of red brick behind the terrace
  skin(
    out,
    f,
    rect(0, TOP, BAY, LID),
    brick,
    [1.35, 4.05, 6.75].map(u => door(u, TOP + 0.05)),
    fine,
    -BACK,
    0.2,
  )
  m.face([f.at(BAY, TOP, -BACK), f.at(BAY, LID, -s), f.at(BAY, LID, -BACK)], tile)
  f.block(m, -0.05, LID, BAY + 0.15, LID + 0.16, -s - 0.15, -BACK + 0.3, dark)

  // solid round the passage, and inside it up to the gate
  bump(out, f, 0, -0.6, g0, E)
  bump(out, f, g1, -0.6, L, E)
  bump(out, f, g0, gt, g1, E)
  bump(out, new Face(f.at(0, 0, -1.42), f.n, f.t), g0, -0.6, g1, gt)
  for (const w of [flank(f, g0, -1.5, 0, 'right'), flank(f, g1, -1.5, 0, 'left')]) bump(out, w.f, 0, -0.6, w.L, gt)
  overhang(
    out,
    [f.at(BAY, 0, 0), f.at(L, 0, 0)].map(([x, y]): V2 => [x, y]),
    Z + E + 0.05,
    0.28,
    0.9,
    dark,
    fine,
    dark,
    dark,
  )
  if (!fine) return out
  coping(out, f, [[g0, -0.05], [g1, -0.05]], -1.4, 0.05, 0.06, { mat: 'concrete', tint: '#8c8a84' }) // prettier-ignore
  pipe(out, f, BAY + 0.16, E - 0.3, 0.1, 0.3, { mat: 'paint', tint: '#5a4038' })
  number(out, f, 8.5, 1.9, '19')
  foot(out, f, L, 0.5)
  return out
}
