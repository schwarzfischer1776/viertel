// Galenscher Hof, Schlossplatz 49: a long plastered court of the 17th century, straw yellow, with sandstone frames that lie almost flush in
// the wall, windows of small panes and a high hipped roof. Its narrow end stands on the big street.
//
// MEASURED: the narrow end on a frame of March 2025, 3 pixels off at the corners; the first window of the long side on the same frame, the
// rhythm behind it from the survey's length. Roof from the survey, which the surface model confirms.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { type Face } from '../../../../../kit/shapes.ts'
import { BARE, bump, cove, dormerLean, foot, house, line, pipe, rect, roofWindow, skin, windows, ZINC, type Win } from './fronts.ts'
import { LEAD } from './graben.ts'
import { PLANS } from './plans.ts'

const WALL: Paint = { mat: 'plaster', tint: '#e6dab4' },
  STONE: Paint = { mat: 'stone', tint: '#b9b09a' },
  LOW = 57,
  EAVE = 66.45,
  NW: V2 = [35.86, 257.87],
  SW: V2 = [34.33, 248.55],
  SE: V2 = [79.11, 237.82]

export function galenscherHof(fine: boolean) {
  const out = house(
      PLANS.g,
      {
        ...BARE,
        style: 'baroque',
        wall: WALL,
        roof: { mat: 'roof-tile', tint: '#7d463a' },
        base: { mat: 'stone', tint: '#9c9284' },
        baseH: 0.5,
        trim: STONE,
        surround: 'frame',
        floors: 2,
        ground: 4.4,
        lift: 0.25,
        bay: 2.65,
        eave: 0.5,
        dormers: 'none',
        chimneys: 0.3,
        skylights: 0.1,
        win: { w: 1.1, h: 2.4, bars: [2, 3], frame: '#f1f0eb', transom: 0.7 },
      },
      [
        [NW, SW],
        [SW, SE],
      ],
      fine,
    ),
    m = out.m,
    W: Win = {
      w: 1.12,
      h: 2.36,
      sashes: [0.5, 0.5],
      light: 0.78,
      bars: [2, 4],
      lights: [2, 2],
      frame: '#f0f0ea',
      e: 0.05,
      deep: 0.2,
      side: STONE,
      sill: STONE,
      ledge: [0.05, 0.06, 0.02],
      stone: { e: 0.17, foot: 0.17, d: 0.018, p: STONE },
      room: 'office',
    },
    high = windows(W, fine),
    low = windows({ ...W, h: 2.5, light: 0.85, shutter: '#e9ebe8', bars: [2, 4] }, fine),
    side = (f: Face, L: number, us: readonly number[], shut: (i: number) => number) => {
      const list = us.flatMap((u, i) => [high(u, 63.42), low(u, 59.35, shut(i))])
      skin(out, f, rect(0, LOW, L, EAVE), WALL, list, fine, 0, 0.45)
      bump(out, f, 0, LOW, L, EAVE)
      f.block(m, 0, LOW, L, 58.35, 0, 0.05, { mat: 'stone', tint: '#978d7e' })
      if (fine) foot(out, f, L, 0.8)
    },
    a = line(NW, SW, 0),
    b = line(SW, SE, 0),
    n = 16,
    pitch = (b.L - 2 * 2.28) / (n - 1)
  side(a.f, a.L, [1.18, 4.32, 7.58], () => 1)
  side(
    b.f,
    b.L,
    Array.from({ length: n }, (_, i) => 2.28 + i * pitch),
    i => [0, 0, 1, 0, 0.5, 0, 0][i % 7],
  )
  // plastered cove under the eaves, then a dark gutter all round
  cove(
    out,
    a.f,
    [
      [0, 0],
      [a.L, 0],
    ],
    65.98,
    66.42,
    0.5,
    WALL,
    fine,
    LEAD,
    0.12,
  )
  cove(
    out,
    b.f,
    [
      [0, 0],
      [b.L, 0],
    ],
    65.98,
    66.42,
    0.5,
    WALL,
    fine,
    LEAD,
    0.12,
  )
  const roof = { at: 0, eave: EAVE, tan: 1.06 }
  dormerLean(
    out,
    b.f,
    roof,
    {
      u0: 2.1,
      u1: 4.4,
      v0: 66.95,
      v1: 68.12,
      rise: 0.45,
      front: { mat: 'roof-slate', tint: '#4a4d50' },
      cheek: { mat: 'roof-slate', tint: '#4a4d50' },
      tile: { mat: 'roof-tile', tint: '#7d463a' },
      soffit: LEAD,
      over: 0.2,
      list: [
        windows(
          {
            ...W,
            w: 1.9,
            h: 0.86,
            light: 0,
            lights: undefined,
            sashes: [0.34, 0.33, 0.33],
            bars: [2, 2],
            stone: undefined,
            side: LEAD,
            sill: LEAD,
            deep: 0.04,
          },
          fine,
        )(3.25, 67.08),
      ],
    },
    fine,
  )
  roofWindow(out, b.f, 2.0, 3.2, EAVE, 1.06, 0.7, 1)
  if (fine) {
    pipe(out, b.f, 0.55, 66.4, 57.6, 0.5, ZINC)
    for (const u of [15.5, 30, b.L - 0.5]) pipe(out, b.f, u, 66.4, 57.3, 0.5, ZINC)
  }
  return out
}
