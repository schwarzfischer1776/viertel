// Hittorfstraße 49, 49a and 49b: flats of the early 1970s. Blocks of red-brown brick step forwards and back, white windows turn round the
// corners, grey balconies lie deep between them.
//
// MEASURED: outlines and heights from the survey and the surface model, every step of the front on the drive of 2026 laid flat to scale: 10 cm.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import type { Opening } from '../../../../../kit/classical.ts'
import { BARE, body, bump, clinker, foot, house, line, number, odd, rect, skin, windows } from './fronts.ts'
import { facet } from './stuck.ts'

const Z = 62.4,
  { f } = line([65.3, 173.3], [69.6, 219.4], Z),
  loc = ([x, y]: V2): V2 => [(x - 65.3) * f.t[0] + (y - 173.3) * f.t[1], (x - 65.3) * f.n[0] + (y - 173.3) * f.n[1]],
  BRICK = clinker('#6c423d'),
  WHITE = '#e6e6e2',
  PAINT: Paint = { mat: 'paint', tint: '#e0e0dc' },
  GREY: Paint = { mat: 'concrete', tint: '#a5a29a' },
  BAND: Paint = { mat: 'metal', tint: '#3d3634' },
  LID: Paint = { mat: 'metal', tint: '#b9b8b3' },
  GRAVEL: Paint = { mat: 'roof-flat', tint: '#837f76' }

type Hole = readonly [kind: 'win' | 'strip' | 'cell' | 'left' | 'right' | 'sl' | 'sr' | 'door', u: number, w: number, ...v: number[]]
type Wall = { a: V2; b: V2; top: number; holes?: readonly Hole[] }

const TOP0 = 10.15,
  TOP1 = 11.45,
  TOP2 = 9.95,
  WALLS: readonly Wall[] = [
    {
      a: [65.3, 173.3],
      b: [65.9, 176.3],
      top: TOP0,
      holes: [
        ['win', 1.01, 1.42, 7.97, 5, 1.97],
        ['strip', 2.42, 0.72, 8.93, 5.95, 2.9],
      ],
    },
    { a: [65.9, 176.3], b: [67.4, 176], top: TOP0, holes: [['sr', 1.2, 0.66, 8.93, 5.95, 2.9]] },
    {
      a: [67.4, 176],
      b: [68.4, 181.2],
      top: TOP0,
      holes: [
        ['sl', 0.86, 1.72, 8.93, 5.95, 2.9],
        ['win', 3.52, 1.38, 7.97, 5, 1.97],
        ['door', 1.05, 1.3, -0.25],
      ],
    },
    { a: [68.4, 181.2], b: [65.2, 182], top: TOP0 },
    { a: [66.2, 186.2], b: [69.1, 185.6], top: TOP1, holes: [['right', 2.55, 0.82, 8.83, 5.93, 3, 0.1]] },
    {
      a: [69.1, 185.6],
      b: [70.1, 190.8],
      top: TOP1,
      holes: [
        ['left', 0.85, 1.7, 8.83, 5.93, 3, 0.1],
        ['strip', 4.55, 1.36, 9.78, 6.86, 3.95],
      ],
    },
    { a: [70.1, 190.8], b: [68.7, 191.1], top: TOP1 },
    {
      a: [68.7, 191.1],
      b: [69.5, 195.3],
      top: TOP1,
      holes: [
        ['strip', 0.72, 1.36, 9.78, 6.86, 3.95],
        ['win', 3, 1.4, 8.68, 5.85, 2.95],
        ['cell', 3, 1.5, 0.55],
      ],
    },
    { a: [69.5, 195.3], b: [68.2, 195.6], top: TOP1 },
    { a: [68.2, 195.6], b: [69.1, 200.5], top: TOP1, holes: [['win', 2.6, 1.36, 8.68, 5.85, 2.95]] },
    { a: [69.1, 200.5], b: [67.3, 200.9], top: TOP1 },
    {
      a: [66.6, 205.7],
      b: [70, 205.1],
      top: TOP2,
      holes: [
        ['right', 3.02, 0.86, 7.68, 4.78, 1.92],
        ['cell', 2.85, 1.1, 0],
      ],
    },
    {
      a: [70, 205.1],
      b: [71, 210.3],
      top: TOP2,
      holes: [
        ['left', 0.83, 1.66, 7.68, 4.78, 1.92],
        ['strip', 4.32, 1.6, 8.5, 5.6, 2.75],
        ['cell', 0.98, 1.36, 0],
        ['door', 4.15, 1.28, -0.3],
      ],
    },
    { a: [71, 210.3], b: [69.6, 210.5], top: TOP2 },
    {
      a: [69.6, 210.5],
      b: [70.3, 214.3],
      top: TOP2,
      holes: [
        ['win', 2.9, 1.62, 7.58, 4.72, 1.9],
        ['cell', 2.9, 1.62, -0.1],
      ],
    },
    { a: [70.3, 214.3], b: [68.7, 214.6], top: TOP2 },
    { a: [68.7, 214.6], b: [69.6, 219.4], top: TOP2, holes: [['win', 2.65, 1.3, 7.48, 4.68, 1.92]] },
  ],
  BACK: readonly { ring: V2[]; v: number }[] = [
    {
      v: TOP0,
      ring: [
        [65.3, 173.3],
        [65.9, 176.3],
        [67.4, 176],
        [68.4, 181.2],
        [66.7, 181.6],
        [65.2, 182],
        [54.9, 184],
        [55.5, 183.3],
        [53.5, 172.8],
      ],
    },
    {
      v: TOP1,
      ring: [
        [65.2, 182],
        [66.2, 186.2],
        [69.1, 185.6],
        [70.1, 190.8],
        [68.7, 191.1],
        [69.5, 195.3],
        [68.2, 195.6],
        [69.1, 200.5],
        [67.3, 200.9],
        [56.4, 202.9],
        [55.5, 198.6],
        [57.6, 197.7],
        [56.7, 192.8],
        [55.8, 188.2],
        [54.9, 184],
      ],
    },
    {
      v: TOP2,
      ring: [
        [67.3, 200.9],
        [66.6, 205.7],
        [70, 205.1],
        [71, 210.3],
        [69.6, 210.5],
        [70.3, 214.3],
        [68.7, 214.6],
        [69.6, 219.4],
        [60.9, 221.9],
        [58, 222.8],
        [57, 217.3],
        [57.5, 217.2],
        [56.7, 212.4],
        [57.7, 212.2],
        [56.9, 207.7],
        [55.9, 207.8],
        [56.4, 202.9],
      ],
    },
  ]

export function no49(fine: boolean) {
  const edit = {
      ...BARE,
      style: 'block-60s' as const,
      wall: BRICK,
      roof: GRAVEL,
      eave: 0,
      verge: 0,
      floors: 3,
      lift: 1.2,
      ground: 2.9,
      storey: 2.9,
      win: { frame: WHITE, w: 1.5, h: 1.4, sashes: 2, transom: 0, bars: [1, 1] as [number, number] },
    },
    fronts = [
      ...WALLS.map(w => [w.a, w.b] as const),
      [
        [65.2, 182],
        [66.2, 186.2],
      ] as const,
      [
        [67.3, 200.9],
        [66.6, 205.7],
      ] as const,
      [
        [68.4, 181.2],
        [65.2, 182],
      ] as const,
      [
        [66.7, 181.6],
        [65.2, 182],
      ] as const,
    ],
    parts = BACK.map(({ ring, v }, i) =>
      house(body(`h49${i}`, f, ring.map(loc), [ring.map(loc).map(([u, d]): [number, number, number] => [u, d, v])]), edit, fronts, fine),
    ),
    out = parts[0]
  for (const p of parts.slice(1)) out.put(p, [0, 0, 0])
  const m = out.m,
    W = { frame: WHITE, e: 0.08, deep: 0.05, side: PAINT, sill: PAINT, ledge: [0.06, 0.05, 0.05] as [number, number, number] }
  for (const { a, b, top, holes = [] } of WALLS) {
    const s = facet(f, loc(a), loc(b)),
      list: Opening[] = []
    for (const [kind, u, w, ...vs] of holes)
      for (const v of vs) {
        if (kind === 'win')
          list.push(windows({ ...W, w, h: 1.4, sashes: [1] }, fine)(u, v, v < 7 && v > 4.5 && u > 2.7 && top === TOP2 ? 0.9 : 0))
        else if (kind === 'strip' || kind === 'sl' || kind === 'sr')
          list.push(windows({ ...W, w, h: 0.44, sashes: kind === 'strip' ? [0.68, 0.32] : [1], room: 'hall' }, fine)(u, v))
        else if (kind === 'cell') list.push(windows({ ...W, w, h: 0.46, sashes: [1], room: 'dark' }, fine)(u, v))
        else if (kind === 'door')
          list.push(windows({ ...W, w, h: 2.15, sashes: [0.72, 0.28], light: 0.5, room: 'hall', sill: null }, fine)(u, v))
        else list.push(windows({ ...W, w, h: 1.36, sashes: kind === 'left' ? [0.24, 0.76] : [0.5, 0.5] }, fine)(u, v))
      }
    skin(out, s.f, rect(0, -0.5, s.L, top), BRICK, list, fine, 0, 0.2)
    bump(out, s.f, 0, -0.5, s.L, top)
    s.f.block(m, -0.03, top - 0.38, s.L + 0.03, top, 0, 0.04, BAND)
    s.f.block(m, -0.05, top, s.L + 0.05, top + 0.06, -0.3, 0.06, LID)
    if (fine && s.L > 2.5) {
      odd(out, s.f, [0, 0.1, s.L, top - 0.5], list, 0.1, ['#5e3833', '#7a4d47'])
      foot(out, s.f, s.L, 0.3)
    }
  }
  // slabs over the doors
  for (const [i, u0, u1, v] of [
    [2, -0.75, 1.8, 1.92],
    [12, 3.45, 7.8, 1.86],
  ] as const) {
    const s = facet(f, loc(WALLS[i].a), loc(WALLS[i].b)).f
    s.block(m, u0, v, u1, v + 0.7, 0, 1.15, GREY)
    s.block(m, u0 + 0.5, -0.5, u1 - 0.2, -0.3, 0, 1.5, GREY)
  }
  const w12 = facet(f, loc(WALLS[12].a), loc(WALLS[12].b)).f,
    w2 = facet(f, loc(WALLS[2].a), loc(WALLS[2].b)).f
  if (fine) {
    number(out, w2, 2.1, 1.5, '49')
    number(out, w12, 3.3, 1.4, '49b')
  }
  // the deep balconies: a wall with doors at the back, grey fronts before it
  const deep = (a: V2, b: V2, c: V2, d: V2, top: number, floors: readonly number[]) => {
    const back = facet(f, loc(a), loc(b)),
      fr = facet(f, loc(c), loc(d))
    skin(
      out,
      back.f,
      rect(0, -0.5, back.L, top),
      { mat: 'plaster', tint: '#8f8c86' },
      floors.map(v => windows({ ...W, w: back.L - 0.9, h: 2.15, sashes: [0.3, 0.4, 0.3], sill: null }, fine)(back.L / 2, v + 0.12)),
      fine,
      0,
      0,
    )
    bump(out, back.f, 0, -0.5, back.L, top)
    for (const v of floors) {
      m.face([back.f.at(0, v, 0), fr.f.at(0, v, 0), fr.f.at(fr.L, v, 0), back.f.at(back.L, v, 0)], GREY)
      m.face([back.f.at(0, v - 0.2, 0), fr.f.at(0, v - 0.2, 0), fr.f.at(fr.L, v - 0.2, 0), back.f.at(back.L, v - 0.2, 0)].reverse(), GREY)
      fr.f.block(m, 0, v - 0.22, fr.L, v + 1.08, -0.1, 0, GREY)
      if (fine && v > 4)
        for (const u of [0.9, 2.3]) fr.f.block(m, u, v + 1.0, u + 0.85, v + 1.2, 0.02, 0.2, { mat: 'paint', tint: '#6c4a3c' })
    }
    const t = top - 0.5
    m.face([back.f.at(0, t, 0), fr.f.at(0, t, 0), fr.f.at(fr.L, t, 0), back.f.at(back.L, t, 0)].reverse(), GREY)
    fr.f.block(m, -0.1, t, fr.L + 0.1, t + 0.45, -0.1, 0, BAND)
    m.face([back.f.at(0, t + 0.45, 0), fr.f.at(0, t + 0.45, 0), fr.f.at(fr.L, t + 0.45, 0), back.f.at(back.L, t + 0.45, 0)], GRAVEL)
  }
  deep([65.2, 181.9], [66.2, 186.2], [67.25, 181.45], [68.15, 185.8], 11.45, [8.15, 5.2, 2.3, -0.3])
  deep([66, 201.1], [66.6, 205.7], [67.9, 200.8], [68.7, 205.35], 9.95, [6.85, 3.8, 1.1])
  // the lift's house on the roof, chimneys
  for (const [x, y, w, d, v0, v1] of [
    [63.9, 191.5, 4, 3, 11.4, 14.4],
    [58.8, 184.6, 0.8, 0.8, 11.4, 12.9],
    [63.5, 211.5, 1, 1, 9.9, 11.6],
    [65.2, 210, 0.8, 0.8, 9.9, 11.2],
  ]) {
    const [u, e] = loc([x, y])
    f.block(m, u - d / 2, v0, u + d / 2, v1, e - w / 2, e + w / 2, w > 2 ? BRICK : GREY)
    f.block(m, u - d / 2 - 0.1, v1, u + d / 2 + 0.1, v1 + 0.12, e - w / 2 - 0.1, e + w / 2 + 0.1, LID)
  }
  return out
}
