// Hittorfstraße 47: new flats in white plaster with bands of sandstone, balconies of glass, a bay of glass and stone, a flat roof that
// floats over a terrace.
//
// MEASURED: outline and heights from the survey and the surface model; the fronts on two frames each of the drive of 2026: about 20 cm.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { bar, BARE, body, bump, house, line, number, pipe, rect, skin, windows, ZINC } from './fronts.ts'
import { shift } from './plain.ts'
import { facet } from './stuck.ts'

const Z = 62.2,
  { f } = line([72.4, 161.8], [65.3, 173.3], Z),
  loc = ([x, y]: V2): V2 => [(x - 72.4) * f.t[0] + (y - 161.8) * f.t[1], (x - 72.4) * f.n[0] + (y - 161.8) * f.n[1]],
  WHITE: Paint = { mat: 'plaster', tint: '#deded9' },
  SAND: Paint = { mat: 'stone', tint: '#c2a985' },
  DARK: Paint = { mat: 'metal', tint: '#33383b' },
  LID: Paint = { mat: 'metal', tint: '#4b5154' },
  GLASS: Paint = { mat: 'paint', tint: '#a9bab8' },
  STEEL: Paint = { mat: 'metal', tint: '#8f9698' },
  FRAME = '#2e3336',
  BANDS = [
    [4.05, 4.62],
    [7.5, 8.05],
    [10.75, 11.4],
  ],
  E = 11.4,
  P: V2[] = [
    [61.85, 155.25],
    [72.4, 161.8],
    [69.2, 167.1],
    [70.3, 167.8],
    [68.5, 170.8],
    [67.2, 170.1],
    [65.3, 173.3],
    [52, 172.7],
    [52.3, 163.9],
    [51.9, 159.4],
    [57.8, 158.9],
    [60.6, 154.35],
  ]

export function no47(fine: boolean) {
  const q = P.map(loc),
    flat = (ring: V2[], v: number): [number, number, number][] => ring.map(([u, d]) => [u, d, v]),
    out = house(
      body('h47', f, q, [flat(q, E)]),
      {
        ...BARE,
        style: 'block-60s',
        wall: WHITE,
        roof: { mat: 'roof-flat', tint: '#8d8a84' },
        eave: 0,
        verge: 0,
        floors: 3,
        lift: 1,
        ground: 3.3,
        storey: 3.3,
        win: { frame: FRAME, w: 1.6, h: 2.1, sashes: 2, transom: 0, bars: [1, 1] },
      },
      P.slice(0, 6).map((a, i) => [a, P[i + 1]] as const),
      fine,
    ),
    m = out.m,
    W = { frame: FRAME, e: 0.06, deep: 0.14, side: WHITE, sill: DARK, ledge: [0.03, 0.04, 0.02] as [number, number, number] },
    slim = windows({ ...W, w: 0.62, h: 2.5, sashes: [1], shutter: '#2b2f31' }, fine)
  for (let i = 0; i < 6; i++) {
    const s = facet(f, q[i], q[i + 1]),
      bay = i === 2 || i === 3 || i === 4,
      w = { ...W, side: SAND, deep: 0.1 },
      list = [
        [windows({ ...W, w: 3, h: 2.36, sashes: [0.34, 0.33, 0.33], deep: 0.2, sill: null }, fine), 9.2, [4.72, 8.14]],
        [slim, 5.3, [4.68, 8.1]],
        [windows({ ...w, w: 0.95, h: 2.5, sashes: [1], shutter: '#2b2f31' }, fine), s.L / 2, [4.62, 7.95]],
        [windows({ ...w, w: 2.5, h: 2.5, sashes: [0.5, 0.5], shutter: '#2b2f31' }, fine), s.L / 2 + 0.1, [4.62, 7.95]],
        null,
        [slim, 1.5, [4.68, 8.1]],
      ][i] as [ReturnType<typeof windows>, number, number[]] | null,
      holes = list ? list[2].map(v => list[0](list[1], v)) : []
    if (!i) {
      holes.push(slim(5, 4.68), slim(5, 8.1), windows({ ...W, w: 1.5, h: 1.35, sashes: [0.5, 0.5] }, fine)(10.2, 2.2))
    }
    if (i === 1) holes.push(windows({ ...W, w: 0.62, h: 1.5, sashes: [1], shutter: '#2b2f31' }, fine)(5.3, 2.4, 1))
    if (i === 3) holes.push(windows({ ...w, w: 2.5, h: 2.6, sashes: [0.5, 0.5], shutter: '#2b2f31' }, fine)(s.L / 2 + 0.1, 1.25, 0.75))
    if (i === 2) holes.push(windows({ ...w, w: 0.95, h: 2.6, sashes: [1], shutter: '#2b2f31' }, fine)(s.L / 2, 1.25, 0.75))
    skin(out, s.f, rect(0, -0.5, s.L, bay ? 10.95 : E), bay ? SAND : WHITE, holes, fine, 0, 0.15)
    bump(out, s.f, 0, -0.5, s.L, E)
    if (!bay && fine)
      for (const [a, b] of BANDS) {
        s.f.block(m, 0, a, s.L, b, 0, 0.03, SAND)
      }
    if (!bay && !fine) for (const [a, b] of BANDS) s.f.panel(m, 0, a, s.L, b, 0.03, SAND)
    if (fine && !bay) s.f.block(m, 0, -0.5, s.L, 0.5, 0, 0.03, { mat: 'stone', tint: '#8f8a80' })
  }
  // the lid of the bay
  {
    const r = [q[2], q[3], q[4], q[5]],
      big = r.map(([u, d], i): V2 => [u + (i < 2 ? -0.12 : 0.12), d + (i === 1 || i === 2 ? 0.15 : 0)])
    for (let i = 0; i < 3; i++) {
      const s = facet(f, big[i], big[i + 1])
      s.f.block(m, 0, 10.9, s.L, 11.55, -0.1, 0, DARK)
      if (fine) for (const v of [11.08, 11.24, 11.4]) s.f.block(m, 0, v, s.L, v + 0.025, 0, 0.02, STEEL)
    }
    m.face(
      big.map(([u, d]) => f.at(u, 11.55, d)),
      LID,
    )
  }
  // the door to the cellar under its slab
  const e1 = facet(f, q[1], q[2]).f
  e1.block(m, 0.15, 0, 2.15, 3.95, 0, 0.03, { mat: 'metal', tint: '#2b2f31' })
  e1.block(m, 0.1, 4.28, 2.9, 4.52, 0, 1.0, DARK)
  if (fine) {
    for (let v = 0.12; v < 3.9; v += 0.12) e1.block(m, 0.2, v, 2.1, v + 0.014, 0.03, 0.036, LID)
    e1.block(m, 2.5, 3.3, 2.62, 3.6, 0, 0.1, DARK)
    number(out, e1, 2.56, 2.6, '47')
    const e3 = facet(f, q[5], q[6])
    pipe(out, e3.f, e3.L - 0.3, 11.2, 0, 0.1, ZINC)
  }

  // balconies of glass, a pergola over the upper one
  const se = facet(f, q[0], q[1]).f
  for (const v of [4.42, 7.72]) {
    se.block(m, 7.2, v, 12, v + 0.22, 0, 1.4, { mat: 'concrete', tint: '#a6a5a0' })
    for (const [a, b, d0, d1] of [
      [7.24, 11.96, 1.34, 1.36],
      [7.22, 7.24, 0.05, 1.36],
      [11.96, 11.98, 0.05, 1.36],
    ]) {
      se.block(m, a, v + 0.3, b, v + 1.12, d0, d1, GLASS)
      se.block(m, a, v + 1.14, b + 0.02, v + 1.18, d0 - 0.01, d1 + 0.02, STEEL)
    }
    if (fine) for (const u of [7.22, 8.8, 10.4, 11.94]) se.block(m, u, v + 0.1, u + 0.04, v + 1.16, 1.36, 1.4, STEEL)
    if (fine) for (const u of [7.45, 11.1]) se.block(m, u, v + 1.95, u + 0.1, v + 2.3, 0, 0.1, DARK)
  }
  se.block(m, 7.1, 11.0, 12.2, 11.12, 1.3, 1.42, DARK)
  for (let u = 7.1; u < 12.3; u += fine ? 0.36 : 1.2) bar(m, shift(se, 0), [u, 11.35], [u + 0.07, 11.35], 0.08, 0, 0.02, DARK)
  for (let u = 7.1; u < 12.2; u += fine ? 0.36 : 1.3)
    m.face([se.at(u, 11.4, 0), se.at(u, 11.12, 1.42), se.at(u + 0.08, 11.12, 1.42), se.at(u + 0.08, 11.4, 0)], DARK)

  // the roof floor: set back, white and glass, under a slab that reaches back out to the walls
  const c: V2 = loc([61, 164]),
    inner = (k: number) => q.map(([u, d]): V2 => [c[0] + (u - c[0]) * k, c[1] + (d - c[1]) * k]),
    core = inner(0.82),
    plateRing = [q[0], q[1], q[6], q[7], q[8], q[9], q[10], q[11]].map(([u, d]): V2 => [
      c[0] + (u - c[0]) * 0.985,
      c[1] + (d - c[1]) * 0.985,
    ])
  const walls = [core[0], core[1], core[6], core[7], core[8], core[9], core[11]]
  walls.forEach((a, i) => {
    const s = facet(f, a, walls[(i + 1) % walls.length]),
      n = Math.max(1, Math.floor(s.L / 3.2)),
      w = windows({ ...W, w: 2.2, h: 1.75, sashes: [0.5, 0.5], sill: null }, fine)
    skin(
      out,
      s.f,
      rect(0, E - 0.1, s.L, 13.1),
      WHITE,
      s.L > 2.6 ? Array.from({ length: n }, (_, k) => w(((k + 0.5) * s.L) / n, E)) : [],
      fine,
      0,
      0,
    )
  })
  const edge: Paint = { mat: 'stone', tint: '#c9b797' }
  plateRing.forEach((a, i) => {
    const s = facet(f, a, plateRing[(i + 1) % plateRing.length])
    m.face([s.f.at(0, 13.0, 0), s.f.at(s.L, 13.0, 0), s.f.at(s.L, 13.4, 0), s.f.at(0, 13.4, 0)], edge)
  })
  m.face(
    plateRing.map(([u, d]) => f.at(u, 13.4, d)),
    { mat: 'roof-flat', tint: '#8d8a84' },
  )
  m.face(plateRing.map(([u, d]) => f.at(u, 13.0, d)).reverse(), { mat: 'plaster', tint: '#cfcec8' })
  // the glazed corner at the left, and the rail of the terrace
  for (const [a, b] of [
    [q[0], q[1]],
    [q[1], q[2]],
    [q[5], q[6]],
  ]) {
    const s = facet(f, a, b)
    s.f.block(m, 0.05, E + 0.08, s.L - 0.05, E + 0.95, -0.14, -0.12, GLASS)
    s.f.block(m, 0, E + 0.97, s.L, E + 1.01, -0.16, -0.1, STEEL)
    s.f.block(m, 0, E, s.L, E + 0.06, -0.3, 0.05, LID)
  }
  for (let u = 4.9; u < 9; u += 1.0) se.block(m, u, E, u + 0.07, 13.0, -0.35, -0.28, DARK)
  se.block(m, 4.9, E + 0.1, 8.97, 12.95, -0.33, -0.31, GLASS)
  return out
}
