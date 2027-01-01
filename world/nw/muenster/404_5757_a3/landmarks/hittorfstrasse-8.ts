// Hittorfstraße 8 (about 1950): red brown brick with flat grey frames, a low bay with a slab on it, a wide slab for eaves and on top, set back,
// a third floor behind white rails. The door lies at the side, on a broad flight of steps under a canopy, with a tall window for the stair.
//
// MEASURED: on photo C of 2019, laid flat on the surveyed corners, about 5 cm; the south side on the drive of 2026, about 15 cm; entrance and
// north side on photos A and B, about 30 cm. DOUBT: the survey gives the stair 1.3 m, the photos show more; here it is 1.95 m. GUESSED: the back.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import { bar, BARE, body, box2, bump, clinker, chimney, foot, gridAt, house, line, number, odd, pipe, rect, skin, soldier, tubeAt, windows, type P3, type Win } from './fronts.ts' // prettier-ignore
import { shift, spot, surround } from './plain.ts'
import { facet, trim } from './stuck.ts'

const Z = 61.69,
  { f, L } = line([220.2, 212.66], [228.34, 199.63], Z),
  TINT = '#70443d',
  BRICK = clinker(TINT),
  ROW = '#5d3731',
  STONE: Paint = { mat: 'concrete', tint: '#98948a' },
  GREY: Paint = { mat: 'stone', tint: '#83817a' },
  SLAB: Paint = { mat: 'concrete', tint: '#8f8c84' },
  LEAD: Paint = { mat: 'metal', tint: '#4d5154' },
  WHITE: Paint = { mat: 'paint', tint: '#dcddd9' },
  FRAME = '#dcddd9',
  A = 1.32,
  D = -1.25,
  N = -7.94, // where the stair stands out
  ST = -0.62,
  BACK = -15.68,
  E = 7.72

export function no8(fine: boolean) {
  const q = (u: number, d: number, v: number): P3 => [u, d, v],
    W = L,
    top = (r: V2[], v: number) => r.map(([u, d]) => q(u, d, v)),
    plan: V2[] = [[A, D], [W, D], [W, BACK], [ST + 0.9, BACK], [ST, -14.7], [ST, N], [A, N]], // prettier-ignore
    attic = box2(1.55, -4.6, 10.45, BACK + 0.3),
    out = house(
      body('h8', f, plan, [top(plan, E + 0.3)]),
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: { mat: 'roof-flat', tint: '#77756f' },
        eave: 0,
        verge: 0,
        floors: 2,
        lift: 1.3,
        ground: 3.2,
        storey: 3.2,
        win: { frame: FRAME, w: 2.0, h: 1.5, sashes: 3, transom: 0, bars: [1, 1] },
      },
      [[spot(f, A, D), spot(f, W, D)], [spot(f, W, D), spot(f, W, BACK)], [spot(f, ST, N), spot(f, A, N)], [spot(f, A, N), spot(f, A, D)]], // prettier-ignore
      fine,
    ),
    upper = house(
      body('h8', f, attic, [top(attic, 10.72)], 7.6),
      { ...BARE, style: 'house-brick', wall: BRICK, roof: { mat: 'roof-flat', tint: '#8b8982' }, eave: 0, verge: 0, floors: 1, ground: 2.9, win: { frame: FRAME, w: 1.9, h: 1.5, sashes: 3, transom: 0, bars: [1, 1] } }, // prettier-ignore
      [open4(f)],
      fine,
    ),
    m = out.m,
    g = shift(f, D),
    w: Omit<Win, 'w' | 'h'> = { frame: FRAME, e: 0.075, deep: 0.2, side: STONE, sill: STONE, ledge: [0.03, 0.05, 0] },
    three = windows({ ...w, w: 1.94, h: 1.52, sashes: [0.33, 0.34, 0.33] }, fine),
    four = windows({ ...w, w: 2.9, h: 1.5, sashes: [0.25, 0.25, 0.25, 0.25] }, fine)
  out.put(upper, [0, 0, 0])

  // ---- the street front
  const list = [three(3.92, 5.37), three(8.3, 5.37), three(12.66, 5.37), four(6.05, 2.12)]
  skin(out, g, rect(A, -0.6, W, E), BRICK, list, fine, 0, 0.3)
  bump(out, g, A, -0.6, W, E)
  for (const h of list.slice(0, 3)) surround(m, g, h.u - 0.97, h.v, h.u + 0.97, h.v + 1.52, 0.09, 0.05, STONE)
  surround(m, g, 6.05 - 1.45, 2.12, 6.05 + 1.45, 3.62, 0.09, 0.05, STONE)
  // ---- the bay
  const [b0, b1] = [10.65, 14.68],
    bay: V2[] = [[b0, D], [b0, 0], [b1, 0], [b1, D]], // prettier-ignore
    shop = windows({ ...w, w: 2.58, h: 1.72, sashes: [0.24, 0.52, 0.24] }, fine),
    slit = windows({ ...w, side: BRICK, w: 0.42, h: 1.72, sashes: [1], deep: 0.08 }, fine)
  for (let i = 0; i < 3; i++) {
    const s = facet(f, bay[i], bay[i + 1])
    skin(out, s.f, rect(0, -0.6, s.L, 4.4), BRICK, i === 1 ? [shop(2.03, 1.94)] : i ? [slit(0.66, 1.94)] : [], fine, 0, 0.3)
    bump(out, s.f, 0, -0.6, s.L, 4.4)
    if (i === 1) surround(m, s.f, 2.03 - 1.29, 1.94, 2.03 + 1.29, 3.66, 0.1, 0.05, STONE)
  }
  f.block(m, b0 - 0.32, 4.4, b1 + 0.32, 4.55, D, 0.32, SLAB)
  f.block(m, b0 - 0.34, 4.55, b1 + 0.34, 4.59, D, 0.34, LEAD)

  // ---- south side
  const s = facet(f, [W, D], [W, BACK]),
    pair = windows({ ...w, w: 1.06, h: 1.42, sashes: [0.5, 0.5] }, fine),
    south = [3.25, 5.35, 7.45, 11.9].flatMap(u => [pair(u, 5.47), pair(u, 2.2)])
  skin(out, s.f, rect(0, -0.6, s.L, E), BRICK, south, fine, 0, 0.3)
  bump(out, s.f, 0, -0.6, s.L, E)
  for (const h of south) surround(m, s.f, h.u - 0.53, h.v, h.u + 0.53, h.v + 1.42, 0.08, 0.04, STONE)

  // ---- north side: three narrow windows behind a grille that swells out, one more above
  const n = facet(f, [A, N], [A, D]),
    narrow = windows({ ...w, side: BRICK, w: 0.55, h: 1.02, sashes: [1], deep: 0.14, sill: WHITE }, fine),
    small = windows({ ...w, side: BRICK, w: 1.0, h: 1.3, sashes: [0.5, 0.5], deep: 0.14, sill: WHITE }, fine),
    P = 0.62, // the landing before the door
    north = [narrow(n.L - 1.5, 2.15), narrow(n.L - 2.5, 2.15), narrow(n.L - 3.5, 2.15), small(1.1, 4.75)]
  skin(out, n.f, rect(0, -0.6, n.L, E), BRICK, north, fine, 0, 0.3)
  bump(out, n.f, 0, -0.6, n.L, E)

  // ---- the stair: a window over two floors, the door below in a wall of grey stone under a canopy
  const t = shift(f, N),
    hall = gridAt({ w: 1.12, h: 3.95, cols: [[0.66, [[0, 'glass']]], [0, [[0, 'glass']]]], frame: { mat: 'paint', tint: FRAME }, e: 0.05, deep: 0.1, side: STONE, room: 'hall' }, fine), // prettier-ignore
    tall = hall(ST + 0.3, 3.72)
  skin(out, t, rect(ST, -0.6, A, E + 0.1), BRICK, [tall], fine, 0, 0.3)
  bump(out, t, ST, -0.6, A, E)
  surround(m, t, ST + 0.3, 3.72, ST + 1.42, 7.67, 0.09, 0.05, STONE)
  const stone = [ST + 0.55, P, A, 3.45] as const
  t.block(m, ...stone, 0, 0.06, GREY)
  if (fine) {
    for (let y = 3.97; y < 7.6; y += 0.28) t.block(m, ST + 0.34, y, ST + 1.38, y + 0.022, -0.09, -0.06, WHITE)
    // joints of the slabs, the flutes at their end
    for (const y of [1.55, 2.5]) t.block(m, ST + 0.55, y, A, y + 0.012, 0.06, 0.062, { mat: 'plain', tint: '#55534e' })
    for (let i = 0; i < 4; i++) t.block(m, A - 0.3 + i * 0.075, P, A - 0.255 + i * 0.075, 3.45, 0.06, 0.12, GREY)
    t.block(m, ST + 0.66, P, ST + 1.52, 2.95, 0.06, 0.07, { mat: 'paint', tint: '#cfd0cb' })
    out.panes.add(t, ST + 0.78, P + 0.25, ST + 1.14, 2.8, 0.072, { w: 0.36, h: 2, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: FRAME, fw: 0.02, deep: 0, arch: 0, room: 'hall' }, 0.4) // prettier-ignore
  } else t.panel(m, ST + 0.66, P, ST + 1.52, 2.95, 0.07, { mat: 'plain', tint: '#6a6c6a' })
  // canopy on one slim column
  f.block(m, -2.9, 3.45, A, 3.62, N, N + 2.15, SLAB)
  f.block(m, -2.92, 3.62, A, 3.66, N, N + 2.17, LEAD)
  f.block(m, -2.45, P, -2.27, 3.45, N + 1.6, N + 1.78, { mat: 'brick-fine', tint: '#5b443f' })
  f.block(out.hit, -2.45, P, -2.27, 3.45, N + 1.6, N + 1.78, 'plain')
  const SLABS: Paint = { mat: 'concrete', tint: '#7b776f' }
  for (let i = 0; i < 4; i++) {
    const r = [-3.1 - i * 0.1, P - (i + 1) * 0.16, A + 0.02, P - i * 0.16, N, N + 2.3 + i * 0.33] as const
    f.block(m, r[0], i === 3 ? -0.5 : r[1], r[2], r[3], r[4], r[5], SLABS)
    f.block(out.hit, r[0], -0.5, r[2], r[3], r[4], r[5], 'plain')
  }

  // ---- the slab on the walls, the white rails on it
  const RE = 0.85,
    edge: V2[] = [[ST, -14.7], [ST, N], [A, N], [A, D], [W, D], [W, BACK]] // prettier-ignore
  trim(out, f, edge, E, [[0, 0], [RE, 0.02], [RE, 0.24]], SLAB, false) // prettier-ignore
  trim(out, f, edge, E + 0.24, [[RE, 0], [RE + 0.05, 0], [RE + 0.05, 0.09], [0, 0.12]], LEAD, false) // prettier-ignore
  const rail = (a: V2, b: V2) => {
    const r = facet(f, a, b),
      k = Math.max(1, Math.round(r.L / 1.85))
    out.hit.face([r.f.at(0, 7.9), r.f.at(r.L, 7.9), r.f.at(r.L, 9), r.f.at(0, 9)], 'plain')
    if (!fine) return
    for (let i = 0; i <= k; i++) r.f.block(m, (i * r.L) / k - 0.02, 7.95, (i * r.L) / k + 0.02, 8.95, -0.02, 0.02, WHITE)
    for (let i = 0; i < 6; i++) tubeAt(out, r.f, [[0, 8.12 + i * 0.165, 0], [r.L, 8.12 + i * 0.165, 0]], i > 4 ? 0.024 : 0.014, '#dcddd9', 5) // prettier-ignore
  }
  rail([1.6, -4.6], [1.6, D + 0.25])
  rail([1.6, D + 0.25], [W - 0.3, D + 0.25])
  rail([W - 0.3, D + 0.25], [W - 0.3, BACK + 0.3])
  // ---- the third floor: windows to the terrace, its own slab
  {
    const a = facet(f, [1.55, -4.6], [10.45, -4.6]),
      b = facet(f, [10.45, -4.6], [10.45, BACK + 0.3]),
      big = windows({ ...w, w: 2.0, h: 1.95, sashes: [0.33, 0.34, 0.33] }, fine),
      la = [big(2.1, 8.25), big(5.2, 8.25), pair(7.8, 8.6)],
      lb = [big(3, 8.25), pair(7, 8.6)]
    skin(out, a.f, rect(0, 7.9, a.L, 10.6), BRICK, la, fine, 0, 0.2)
    skin(out, b.f, rect(0, 7.9, b.L, 10.6), BRICK, lb, fine, 0.01, 0.2)
    trim(out, f, [[1.55, BACK + 0.3], [1.55, -4.6], [10.45, -4.6], [10.45, BACK + 0.3]], 10.55, [[0, 0], [0.6, 0.02], [0.6, 0.2], [0, 0.24]], SLAB, false) // prettier-ignore
    const turn = Math.atan2(f.t[1], f.t[0])
    for (const [u, d] of [
      [2.4, -12.1],
      [9, -9.7],
    ]) {
      // prettier-ignore
      const [x, y] = spot(f, u, d)
      chimney(out, x, y, Z + 10.5, Z + 11.9, 0.9, 0.6, turn, clinker('#7b4b40'))
    }
  }
  if (!fine) return out
  for (const [l, face, r] of [
    [list, g, [A + 0.05, 0, W - 0.05, E - 0.1]],
    [south, s.f, [0.05, 0, s.L - 0.05, E - 0.1]],
    [north, n.f, [0.05, 0, n.L - 0.05, E - 0.1]],
  ] as const)
    // prettier-ignore
    odd(out, face as Face, r as [number, number, number, number], l as typeof list, 0.13, ['#56322c', '#8a5a4f', '#643c35'])
  soldier(m, g, 6.05 - 1.55, 6.05 + 1.55, 3.72, 0.24, 0.006, ROW)
  soldier(m, f, 11.25, 14.1, 3.78, 0.24, 0.006, ROW)
  for (const h of list.slice(0, 3)) soldier(m, g, h.u - 1.06, h.u + 1.06, 6.99, 0.24, 0.006, ROW)
  foot(out, g, W, 0.5)
  foot(out, s.f, s.L, 0.5)
  pipe(out, n.f, n.L - 0.35, E, 0, 0.5, { mat: 'paint', tint: '#7d8384' })
  pipe(out, s.f, 0.9, E, 0, 0.5, { mat: 'paint', tint: '#6e4038' })
  number(out, n.f, n.L - 0.12, 2.25, '8')
  for (const [v, tint] of [[2.0, '#2f5f95'], [1.8, '#c89a2c']] as const) n.f.block(m, n.L - 0.2, v, n.L - 0.07, v + 0.16, 0, 0.01, { mat: 'paint', tint }) // prettier-ignore
  // the grilles: rods that swell out below, held by three uprights with a ball on top
  for (const [u0, u1, v0, v1] of [
    [n.L - 3.95, n.L - 1.05, 2.0, 3.3],
    [0.45, 1.75, 4.6, 6.2],
  ]) {
    // prettier-ignore
    const bulge = (v: number) => 0.1 + 0.1 * Math.max(0, 1 - (v - v0) / (v1 - v0)) ** 0.6
    for (let i = 0; i < 9; i++) {
      const v = v0 + ((i + 0.3) * (v1 - v0)) / 9,
        d = bulge(v)
      tubeAt(out, n.f, [[u0, v, 0.02], [u0 + 0.05, v, d], [u1 - 0.05, v, d], [u1, v, 0.02]], 0.009, '#dcddd9', 4) // prettier-ignore
    }
    for (const t2 of u1 - u0 > 2 ? [0.17, 0.5, 0.83] : [0.2, 0.8]) {
      const u = u0 + (u1 - u0) * t2
      tubeAt(out, n.f, [[u, v1 + 0.16, 0.11], [u, v0 + 0.5, 0.15], [u, v0 - 0.08, 0.22], [u, v0 - 0.18, 0.15], [u, v0 - 0.18, 0]], 0.014, '#dcddd9', 5) // prettier-ignore
      n.f.block(m, u - 0.035, v1 + 0.14, u + 0.035, v1 + 0.21, 0.075, 0.145, WHITE)
    }
  }
  // white handrails beside the steps
  for (const d of [N + 0.9, N + 2.6]) {
    const r = shift(f, d)
    for (const y of [0.55, 1.0]) bar(m, r, [-3.3, P + y], [-2.5, P + y], 0.04, -0.02, 0.02, WHITE)
    for (const u of [-3.3, -2.5]) r.block(m, u - 0.02, 0, u + 0.02, P + 1, -0.02, 0.02, WHITE)
  }
  return out
}
/** The part of the attic made by hand: front and south. */
const open4 = (f: Face): [V2, V2] => [spot(f, 1.55, -4.6), spot(f, 10.45, -4.6)]
