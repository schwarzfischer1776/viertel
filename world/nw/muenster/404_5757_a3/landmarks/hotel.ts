// The street front of the red brick house between Möserweg and the balcony house: three floors, pale stone round the openings at the pavement only,
// two pairs of balconies with milky green glass. The survey cuts the house into three, and its windows do not keep to the cuts. So this front
// is a sheet of its own, a hand's breadth before the surveyed walls, which have no windows here. Sides, back and roof are the kit's.
//
// MEASURED: on two street photos of January 2022, laid flat (about 20 cm). GUESSED: what stands behind the hedge at the corner.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint } from '../../../../../kit/mesh.ts'
import { bond, bump, clinker, foot, gridAt, line, odd, pipe, rect, skin, tubeAt, windows, type Win } from './fronts.ts'
import { surround } from './plain.ts'
import { on } from './street.ts'
import { facet } from './stuck.ts'

const Z = 60.21,
  FRAME = '#e3e4e0',
  BRICK = clinker('#5c3b32'),
  STONE: Paint = { mat: 'stone', tint: '#a69a82' },
  GLASS: Paint = { mat: 'metal', tint: '#a9b8b1' },
  SLAB: Paint = { mat: 'concrete', tint: '#8b8a84' },
  RAIL: Paint = { mat: 'paint', tint: '#3c3f41' },
  /** How far this front stands before the surveyed one. */
  OUT = 0.32

/** In the block's metres and heights above sea level. */
export function hotel(fine: boolean): Part {
  const out = new Part(),
    { f, L } = line(on(-118.68 - OUT, -94.95), on(-118.62 - OUT, -66.3), Z),
    m = out.m,
    E = 10.35,
    pane = (w: number, h: number, more: Partial<Win> = {}) =>
      windows({ w, h, frame: FRAME, e: 0.08, deep: 0.11, side: BRICK, sill: { mat: 'brick', tint: '#4b332c' }, ledge: [0.03, 0.06, 0.02], ...more }, fine),
    single = pane(0.9, 1.52),
    pair = pane(1.85, 1.52, { sashes: [0.34, 0.33, 0.33] }),
    wide = pane(2.45, 2.5, { sashes: [0.36, 0.3, 0.34], sill: null }),
    door = pane(0.85, 2.5, { sill: null }),
    stair = pane(0.72, 0.72, { bars: [2, 1] }),
    shop = pane(1.9, 1.78, { shutter: '#c5c3b8', side: STONE, sill: STONE, ledge: [0.06, 0.1, 0.05] }),
    lead = pane(1.75, 1.75, { sashes: [0.34, 0.32, 0.34], bars: [2, 4], side: STONE, sill: STONE, ledge: [0.06, 0.1, 0.05] }),
    floors = [5.06, 7.86],
    low = 1.55,
    grounds = [7.9, 10.3, 13.1, 17.5],
    list = [
      ...floors.flatMap(v => [
        ...[0.7, 2.2, 4.3, 5.8, 7.25, 9.3].map(u => single(u, v)),
        pair(17.45, v),
        pair(23.35, v),
        stair(20.35, v + 0.82),
        stair(20.35, v),
        door(10.95, v - 0.98),
        wide(13.75, v - 0.98),
        wide(26.8, v - 0.98),
      ]),
      lead(1.3, low),
      ...grounds.map((u, i) => shop(u, low, i === 1 ? 0.7 : 1)),
      lead(23.3, low),
      lead(26.6, low),
      gridAt(
        { w: 1.3, h: 2.55, cols: [[0, [[0, 'leaf']]]], frame: { mat: 'wood', tint: '#8a7340' }, door: { mat: 'wood', tint: '#a08a52' }, leaf: 'panels', deep: 0.14, side: STONE, sill: null },
        fine,
      )(3.75, 0.32),
      gridAt(
        { w: 0.95, h: 2.35, cols: [[0, [[0, 'leaf']]]], frame: { mat: 'paint', tint: FRAME }, door: { mat: 'paint', tint: '#dcdcd5' }, deep: 0.14, side: STONE, sill: null },
        fine,
      )(19.6, 0.32),
    ] // prettier-ignore
  skin(out, f, rect(0, -0.5, L, E), BRICK, list, fine, 0, 0.4)
  bump(out, f, 0, -0.5, L, E)
  for (const s of [facet(f, [0, -OUT], [0, 0]), facet(f, [L, 0], [L, -OUT])]) skin(out, s.f, rect(0, -0.5, s.L, E), BRICK, [], false)
  // the eaves: a white board, a gutter
  f.block(m, -0.1, E - 0.08, L + 0.1, E + 0.06, 0, 0.5, { mat: 'paint', tint: '#8f8578' })
  f.block(m, -0.14, E + 0.02, L + 0.14, E + 0.16, 0.42, 0.56, { mat: 'metal', tint: '#6d5a50' })
  // a course of standing bricks above the ground floor
  f.block(m, 0, 4, L, 4.14, 0, 0.035, clinker('#4a312a'))
  for (const [a, b] of [
    [12.35, 15.2],
    [25.45, 28.2],
  ] as const)
    // prettier-ignore
    for (const v of [4.02, 6.82]) {
      const d = 1.45
      f.block(m, a, v - 0.2, b, v, 0, d, SLAB)
      f.block(out.hit, a, v - 0.2, b, v + 1, 0, d, 'plain')
      for (let i = 0; i < 3; i++) f.block(m, a + ((b - a) * i) / 3 + 0.03, v - 0.12, a + ((b - a) * (i + 1)) / 3 - 0.03, v + 0.88, d, d + 0.03, GLASS)
      for (const u of [a, b - 0.03]) f.block(m, u, v - 0.12, u + 0.03, v + 0.88, 0.05, d, GLASS)
      if (!fine) continue
      for (let i = 0; i <= 3; i++) f.block(m, a + ((b - a) * i) / 3 - 0.02, v - 0.2, a + ((b - a) * i) / 3 + 0.02, v + 1, d - 0.01, d + 0.045, RAIL)
      tubeAt(out, f, [[a, v + 1.02, 0], [a, v + 1.02, d + 0.02], [b, v + 1.02, d + 0.02], [b, v + 1.02, 0]], 0.022, '#3c3f41', 6) // prettier-ignore
    }
  // above the eaves the survey's walls go on: a strip of tiles in the west, then the top floor of grey metal
  const [A, B, T] = [4.9, 14.45, 72.95 - Z],
    at = (u: number, d: number, v: number) => f.at(u, v, d)
  m.face([at(-0.1, 0.45, E + 0.1), at(A, 0.45, E + 0.1), at(A, -OUT + 0.03, 11.85), at(-0.1, -OUT + 0.03, 11.85)], { mat: 'roof-tile', tint: '#8e4f3c' }) // prettier-ignore
  m.face([at(A, 0.45, E + 0.1), at(B, 0.45, E + 0.1), at(B, -0.05, E + 0.3), at(A, -0.05, E + 0.3)], { mat: 'roof-tile', tint: '#8e4f3c' }) // prettier-ignore
  const ZINC: Paint = { mat: 'metal', tint: '#858b8c' },
    top = windows({ w: 1, h: 1.62, frame: '#dfe1de', e: 0.06, deep: 0.03, side: ZINC, sill: null }, fine)
  skin(
    out,
    f,
    rect(A, E, B, T),
    ZINC,
    [0, 1, 2, 3, 4].map(i => top(A + 0.95 + i * 1.35, 10.95)),
    fine,
    -0.05,
    0,
  )
  if (fine) for (let v = E + 0.45; v < T; v += 0.32) f.block(m, A, v, A + 0.4, v + 0.012, -0.06, -0.04, { mat: 'metal', tint: '#6f7576' })
  f.block(m, A - 0.12, T, B + 0.1, T + 0.12, -0.6, 0.06, { mat: 'metal', tint: '#6f7576' })
  if (!fine) return bond(out)
  for (const u of grounds) surround(m, f, u - 0.95, low, u + 0.95, low + 1.78, 0.14, 0.03, STONE, 0.1)
  for (const u of [1.3, 23.3, 26.6]) surround(m, f, u - 0.875, low, u + 0.875, low + 1.75, 0.14, 0.03, STONE, 0.1)
  // the door of the inn under a low arch of stone
  surround(m, f, 3.75, 0.1, 5.05, 2.87, 0.3, 0.05, STONE, 0)
  const arch = Array.from({ length: 9 }, (_, i): [number, number] => [3.4 + i * 0.25, 3.17 + Math.sin((i / 8) * Math.PI) * 0.28])
  m.face([[3.4, 3.1], [5.4, 3.1], ...[...arch].reverse()].map(([u, v]) => f.at(u, v, 0.06)), STONE) // prettier-ignore
  surround(m, f, 19.6, 0.1, 20.55, 2.67, 0.12, 0.03, STONE, 0)
  for (const [a, b] of [[3.3, 5.5], [19.4, 20.8]] as const) f.block(m, a, -0.3, b, 0.32, 0, 0.5, { mat: 'concrete', tint: '#85817a' }) // prettier-ignore
  f.block(m, 20.85, 1.1, 21.35, 1.75, 0, 0.14, { mat: 'paint', tint: '#232526' })
  odd(out, f, [0.05, 0.2, L - 0.05, E - 0.3], list, 0.1, ['#48302a', '#70493d', '#523630'])
  foot(out, f, L, 0.5)
  for (const u of [9.95, L - 0.2]) pipe(out, f, u, E, 0, 0.4, { mat: 'paint', tint: '#6d5a50' })
  // five letters over each other on a narrow board at the corner
  f.block(m, 0.1, 6.65, 0.24, 8.75, 0.25, 0.8, { mat: 'paint', tint: '#c9bd94' })
  for (const [x, side] of [
    [0.25, 1],
    [0.09, -1],
  ] as const)
    // prettier-ignore
    for (const [i, c] of [...'HOTEL'].entries()) {
      const [px, py, pz] = f.at(x, 8.48 - i * 0.39, 0.53)
      out.signs.push({ text: c, at: [px, py, pz], bearing: side > 0 ? 58 : 238, w: 0.26, h: 0.3, kind: 'letters', fg: '#2b2420' })
    }
  return bond(out)
}
