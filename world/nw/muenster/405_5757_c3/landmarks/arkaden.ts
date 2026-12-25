// Arkaden (Rothenburg, Königsstraße, Ludgeristraße): shopping arcade of 2004 to 2006, the largest building of the block.
// Pale stone, two rows of tall narrow windows in boxes of dark bronze, a third row standing back behind a terrace,
// long roofs of metal sheets. Along Rothenburg one walks behind square pillars from the great portal to the last house.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { BEND, K0, K1, k, N0, roofs, S0 } from './arkaden-dach.ts'
import { frontK, frontL1, frontL2, frontR, kitOf, range } from './arkaden-front.ts'
import { PLACE, SITE } from './arkaden-plan.ts'
import { corner, portal } from './arkaden-portal.ts'
import { site } from './markt-parts.ts'

/** Large slabs of grey granite under the arcades. */
const FLOOR: Paint = { mat: 'paving', tint: '#918f8b', uv: 0.45 }
const turn = (a: V2, b: V2) => Math.atan2(b[1] - a[1], b[0] - a[0])
/** Floor behind the line a → b, `D` deep, a finger above the pavement, whose slope it follows. */
function floor(out: Part, a: V2, b: V2, D: number) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [tx, ty] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    n = Math.ceil(L / 5),
    at = (i: number, d: number): V3 => {
      const [x, y] = [a[0] + (tx * L * i) / n - ty * d, a[1] + (ty * L * i) / n + tx * d]
      return [x, y, PLACE.ground(x, y) + 0.03]
    }
  for (const i of range(n)) {
    // two triangles, as the four corners need not lie in one plane
    out.m.face([at(i, 0), at(i + 1, 0), at(i + 1, D)], FLOOR)
    out.m.face([at(i, 0), at(i + 1, D), at(i, D)], FLOOR)
  }
}

export function build(fine: boolean): Part {
  const out = new Part(),
    win = kitOf(fine)
  out.put(frontR(win, fine), [0, 0, 0])
  out.put(frontK(win, fine), [K0[0], K0[1], 0], turn(K0, K1))
  out.put(frontL1(win, fine), [S0[0], S0[1], 0], turn(S0, BEND))
  out.put(frontL2(win, fine), [BEND[0], BEND[1], 0], turn(BEND, N0))
  portal(out, fine)
  corner(out, k, fine)
  roofs(out, win, fine)
  if (fine) {
    floor(out, [0.05, 0.02], [56.8, 0.02], 4.1)
    floor(out, [56.8, 0.02], [63.71, 0.02], 6.3)
    floor(out, [27, 85.3], BEND, 3.9)
    floor(out, BEND, N0, 3.9)
    floor(out, [33.26, 90.09], [26.9, 85.25], 3)
  }
  // the end of the passage at the neighbour's wall is closed and plain
  out.m.face([[0.68, 3.83, -0.35], [0.03, 0, -0.35], [0.03, 0, 4.17], [0.68, 3.83, 4.17]].map(q => q as unknown as V3).reverse(), { mat: 'plaster', tint: '#c9b896' }) // prettier-ignore
  return out
}

export default landmark({
  title: 'Arkaden',
  sources: ['Geobasis NRW: building models and terrain'],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
