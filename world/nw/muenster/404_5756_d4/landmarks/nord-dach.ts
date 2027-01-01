// The skyline of the north row, Scharnhorststraße 28 to 38: its chimneys and aerials. Those of the corner house 38a stand in nord-ecke.ts.
//
// MEASURED: places and lengths from the aerial picture (20 cm), tops from the surface model (a point every metre, 30 cm). Most stand on the
// walls between two houses or close behind the ridge, across it, as the pictures n26b/39, n26b/41 and s23/2 show them from the street.
// GUESSED: their brick, red-brown as far as the pictures tell, and which of them carry an aerial.
import type { Part } from '../../../../../kit/landmark.ts'
import { tube } from '../../../../../kit/shapes.ts'
import { chimney, clinker } from './fronts.ts'

const Z = 57.2,
  BRICK = clinker('#70473a')
/** Middle, top above the zero of the row, length across the ridge, width along it, bearing of the row in degrees from the x axis, pots, aerial. */
const STACKS: readonly (readonly [number, number, number, number, number, number, number, boolean])[] = [
  [61.9, 48.2, 16.35, 0.75, 0.65, 32.5, 1, false],
  [71.8, 55.1, 16.25, 1.95, 0.9, 32.5, 3, true],
  [81.95, 62.05, 17.0, 2.9, 0.85, 32.5, 4, true],
  [86.9, 65.7, 15.9, 0.95, 0.65, 32.5, 1, false],
  [93.3, 68.5, 16.2, 2.3, 0.95, 29, 3, true],
  [99.7, 71, 16.0, 0.6, 0.5, 26, 1, false],
  [105.4, 74.1, 16.25, 2.2, 0.7, 23, 3, false],
  [108.9, 76.85, 15.85, 1.35, 0.7, 20.5, 2, false],
  [116.6, 79.1, 16.2, 1.25, 0.7, 20.5, 2, true],
]
export function skyline(out: Part, fine: boolean) {
  for (const [x, y, top, long, wide, deg, pots, mast] of STACKS) {
    const turn = ((deg + 90) * Math.PI) / 180,
      [c, s] = [Math.cos(turn), Math.sin(turn)]
    chimney(out, x, y, Z + 12.2, Z + top, long, wide, turn, BRICK, fine ? pots : 0)
    if (!fine || !mast) continue
    // an old aerial clamped to the end of the chimney: a mast, a boom and its rods
    const [a, b] = [x + (c * long) / 2, y + (s * long) / 2],
      steel = { mat: 'metal', tint: '#6f7376' } as const,
      h = Z + top + 1.75
    tube(out.m, [[a, b, Z + top - 0.8], [a, b, h]], 0.022, 5, steel) // prettier-ignore
    tube(out.m, [[a - 0.55, b - 0.2, h - 0.12], [a + 0.55, b + 0.2, h - 0.12]], 0.012, 4, steel) // prettier-ignore
    for (const k of [-0.5, -0.25, 0, 0.25, 0.5])
      tube(out.m, [[a + k * 1.1 - 0.12, b + k * 0.4 + 0.33, h - 0.12], [a + k * 1.1 + 0.12, b + k * 0.4 - 0.33, h - 0.12]], 0.009, 4, steel) // prettier-ignore
  }
}
