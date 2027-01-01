// Hittorfstraße 3a (after 2000): a narrow house of long pale bricks in the gap between nos. 3 and 5. One broad dark window on each floor,
// flush behind the wall, and the way to the yard below.
//
// MEASURED: on the drive of 2026 and on the edge of a photo of 2019, about 8 cm. GUESSED: what stands in the passage, the back.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import { BARE, body, box2, bump, flush, foot, gap, gridAt, house, letters, line, odd, pipe, recess, rect, skin } from './fronts.ts'
import { shift, spot } from './plain.ts'

const Z = 61.19,
  { f, L } = line([224.4, 169.81], [221.85, 173.9], Z),
  BRICK = flush('#a79c8c', false, 2.3),
  DARK: Paint = { mat: 'paint', tint: '#2f3033' },
  SHEET: Paint = { mat: 'metal', tint: '#3f4143' },
  TOP = 13.08

export function no3a(fine: boolean) {
  const A = -0.02,
    B = L - 0.02,
    out = house(
      body('h3a', f, box2(A, 0, B, -16), [[[A, 0, TOP - 0.15], [B, 0, TOP - 0.15], [B, -16, TOP - 0.15], [A, -16, TOP - 0.15]]]), // prettier-ignore
      {
        ...BARE,
        style: 'block-60s',
        wall: { mat: 'plaster', tint: '#b3ab9b' },
        roof: { mat: 'roof-flat', tint: '#8b8982' },
        eave: 0,
        verge: 0,
        floors: 4,
        ground: 3.4,
        storey: 3.2,
        win: { frame: '#35383a', w: 2.3, h: 1.6, sashes: 2, transom: 0, bars: [1, 1] },
      },
      [[spot(f, A, 0), spot(f, B, 0)]],
      fine,
    ),
    m = out.m,
    pane = gridAt({ w: 2.72, h: 1.67, cols: [[0.56, [[0, 'glass']]], [1.1, [[0, 'glass']]], [0, [[0, 'glass']]]], frame: DARK, e: 0.1, deep: 0.16, side: DARK, sill: SHEET, ledge: [0.05, 0.04, 0.02], room: 'home' }, fine), // prettier-ignore
    PASS = [0.55, 0, 4.32, 2.5] as const,
    list = [pane(1.2, 3.86), pane(1.2, 7.05), pane(1.2, 10.26), gap(...PASS)]
  skin(out, f, rect(A, -0.5, B, TOP), BRICK, list, fine, 0, 0.25)
  for (const [a, b] of [[A, PASS[0]], [PASS[2], B]]) bump(out, f, a, -0.5, b, TOP) // prettier-ignore
  f.block(m, A - 0.02, TOP, B + 0.02, TOP + 0.05, -0.4, 0.04, SHEET)
  m.face([f.at(B, TOP - 0.2, -0.4), f.at(A, TOP - 0.2, -0.4), f.at(A, TOP, -0.4), f.at(B, TOP, -0.4)], SHEET)
  if (!fine) {
    f.panel(m, ...PASS, 0.01, { mat: 'plain', tint: '#2a2a2b' })
    return out
  }
  odd(out, f, [A + 0.05, 0.1, B - 0.05, TOP - 0.1], list, 0, ['#8f8169']) // the stones differ on their own
  const WHITE: Paint = { mat: 'plaster', tint: '#a9a79f' },
    back = recess(out, f, ...PASS, 2.4, WHITE, { mat: 'paving-small', tint: '#57524d' })
  // a roller door on the right, a dark glass door on the left
  const r = shift(back, 0)
  r.block(m, 1.75, 0, 3.77, 2.5, 0, 0.05, { mat: 'metal', tint: '#aeb0ae' })
  for (let v = 0.25; v < 2.4; v += 0.25) r.block(m, 1.8, v, 3.75, v + 0.02, 0.05, 0.06, { mat: 'metal', tint: '#85888a' })
  out.on(r, gridAt({ w: 1.5, h: 2.4, cols: [[1.0, [[0, 'leaf']]], [0, [[0, 'glass']]]], frame: DARK, side: DARK, deep: -0.02, room: 'hall', hand: 1 }, true)(0, 0).part, 0.12, 0, 0) // prettier-ignore
  const low: V2[] = [[PASS[0], -2.4], [PASS[2], -2.4]] // prettier-ignore
  out.hit.face([f.at(low[0][0], 0, -2.4), f.at(low[1][0], 0, -2.4), f.at(low[1][0], 2.5, -2.4), f.at(low[0][0], 2.5, -2.4)], 'plain')
  // two lamps that shine up and down the wall
  for (const u of [0.72, 4.5]) f.block(m, u - 0.06, 6.98, u + 0.06, 7.16, 0, 0.2, { mat: 'metal', tint: '#57595a' })
  letters(out, f, 0.3, 2.2, 0.34, 0.2, '3a', '#2b2c2e', 0.02)
  foot(out, f, 0.55, 0.3)
  pipe(out, f, B - 0.06, TOP - 0.2, 0, 0.12, { mat: 'paint', tint: '#6b6e6f' })
  return out
}
export type { Part }
