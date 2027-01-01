// Scharnhorststraße 27, 29 and 31, the south side from the crossing to the first passage: a worn house of the 1950s with a shop window set at
// an angle, a white house with a tall gable, and a block of grey brick and board-marked concrete from the 1970s.
//
// MEASURED: outlines from the survey, eaves and ridges from the surface model, the fronts laid flat from three frames each of the drive of
// 21 May 2026 and one of a ride of 20 August 2023 that looks the other way. About 10 cm along the street, 20 cm in height. What lies behind
// or before a front (shop door, stair tower, bin yard) comes from both directions at once: 15 cm. Backs are guessed from the aerial picture.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { random, tube, type Face } from '../../../../../kit/shapes.ts'
import {
  BARE,
  body,
  bump,
  clinker,
  compass,
  coping,
  DARK,
  dormerBox,
  flank,
  flush,
  foot,
  gap,
  grid,
  gridAt,
  gutter,
  house,
  letters,
  line,
  overhang,
  pipe,
  recess,
  rect,
  roofWindow,
  skin,
  windows,
  wing,
  ZINC,
  type P3,
} from './fronts.ts'
import { border, DIM, GUTTER, local, plaster, RED, sash, STONE, TAR, vent, WHITE, type Row } from './haus.ts'
import { shift } from './plain.ts'
import { raised, seal, solid, stackOf } from './sued-mitte.ts'
import { ground } from './plans.ts'
import { facet } from './stuck.ts'

/** Number 27: grey-brown plaster that has not been painted for decades, wide dark eaves, a stair lit by a column of windows. */
export function no27(fine: boolean) {
  const wall = plaster('#948779'),
    side = plaster('#877b70'),
    base = plaster('#77716b'),
    white: Paint = { mat: 'paint', tint: '#dcdcd8' },
    rows: Row[] = [{ o: sash(1.38, 1.34, side, { sashes: [0.5, 0.5], deep: 0.24, sill: DIM, ledge: [0.04, 0.03, 0.03], seed: 41 }), at: [4.45, 6.98], v: [4.55, 7.22] }] // prettier-ignore
  return raised(
    {
      id: 'bato9',
      c: [
        [163.9, 72.3],
        [154.7, 69.7],
        [156.4, 59.3],
        [165.7, 61.8],
      ],
      z: 57.3,
      roof: { eave: 10.15, ridge: 15.2, at: 0.5 },
      reach: 0.8,
      wall,
      tile: { mat: 'roof-tile', tint: '#6b4e42' },
      soffit: { mat: 'wood', tint: '#4a3f37' },
      board: DIM,
      gutter: GUTTER,
      plinth: {
        h: 0.95,
        p: base,
        d: 0.02,
        gaps: [
          [1.72, 2.76],
          [3.85, 8.3],
        ],
      },
      rows,
      pipes: [0.28],
      streaks: 0.7,
      edit: {
        verge: 0.35,
        floors: 3,
        storey: 2.7,
        win: { frame: WHITE, w: 1.2, h: 1.35, sashes: 2, transom: 0, bars: [1, 1] },
        sides: { W: { rows: [] }, SW: { rows: [] } },
      },
      holes(out, f, fine) {
        const m = out.m,
          // the stair: three windows of three lights, white boards between them
          col = [[1.2, 'glass'], [1.13, 'solid'], [1.25, 'glass'], [0.52, 'solid'], [0, 'glass']] as const, // prettier-ignore
          stair = gridAt({ w: 1.46, h: 4.98, cols: [[0.34, col], [0.78, col], [0, col]], frame: white, fill: { mat: 'paint', tint: '#cfcecb' }, side, deep: 0.24, room: 'home', e: 0.075, sill: DIM, ledge: [0.04, 0.03, 0.03], seed: 43 }, fine), // prettier-ignore
          list = [stair(1.45, 3.48), gap(1.75, 0.35, 2.72, 2.33), gap(3.85, 0.45, 8.3, 3.1)]
        if (!fine) {
          f.panel(m, 1.75, 0.35, 2.72, 2.33, 0.03, white)
          f.panel(m, 3.85, 0.95, 8.3, 3.1, 0.03, { mat: 'paint', tint: '#6b7072' })
          return list
        }
        const door = recess(out, f, 1.75, 0.35, 2.72, 2.33, 0.42, side, { mat: 'stone', tint: '#77736c' })
        out.on(door, grid({ w: 0.97, h: 1.98, cols: [[0.36, [[0, 'wood']]], [0.17, [[0.55, 'solid'], [1.2, 'glass'], [0, 'solid']]], [0, [[0, 'solid']]]], frame: white, fill: white, door: white, side, deep: -0.02, e: 0.05, leaf: 'flat', hand: -1 }, true), 0, 0, 0) // prettier-ignore
        // behind everything a dark wall, so that no daylight comes through between the panes
        f.panel(m, 3.85, 0.45, 8.3, 3.1, -0.56, { mat: 'plain', tint: '#1d1b19' })
        // the shop: its door at the back of the opening, one pane askew, then the window itself a hand behind the wall
        const back = recess(out, f, 3.85, 0.45, 8.3, 3.1, 0.52, { mat: 'plaster', tint: '#cbcac5' }, { mat: 'stone', tint: '#77736c' }),
          pane = { frame: white, side: white, e: 0.075, deep: -0.02, room: 'home' as const, seed: 47 }
        out.on(back, grid({ ...pane, w: 0.95, h: 2.55, cols: [[0, [[2.0, 'leaf'], [0, 'glass']]]], hand: 1 }, true), 0, 0.06, 0) // prettier-ignore
        f.block(m, 4.82, -0.6, 8.3, 0.95, -0.52, 0.015, base)
        const skew = facet(f, [4.82, -0.5], [5.24, -0.17])
        out.on(
          skew.f,
          grid(
            {
              ...pane,
              w: skew.L,
              h: 2.12,
              cols: [
                [
                  0,
                  [
                    [0.95, 'glass'],
                    [0, 'glass'],
                  ],
                ],
              ],
            },
            true,
          ),
          0,
          0.97,
          0,
        )
        out.on(shift(f, -0.17), grid({ ...pane, w: 3.06, h: 2.12, cols: [0, 0, 0].map(w => [w, [[0.95, 'glass'], [0, 'glass']]] as const) }, true), 5.24, 0.97, 0) // prettier-ignore
        f.block(m, 5.2, 0.93, 8.3, 0.99, -0.3, 0.05, white)
        border(m, f, 3.85, 0.95, 8.3, 3.1, 0.05, white, 0.03, 0)
        // a letter box on the white wall beside the door
        const jamb = facet(f, [3.85, 0], [3.85, -0.5])
        jamb.f.block(m, 0.12, 1.65, 0.42, 1.95, 0, 0.1, { mat: 'paint', tint: '#d5d4cf' })
        return list
      },
      more(out, f, L, s) {
        const m = out.m,
          slate: Paint = { mat: 'roof-slate', tint: '#4a4c50' },
          pane = windows({ w: 0.95, h: 0.75, frame: WHITE, e: 0.05, deep: 0.05, side: slate, sill: null, sashes: [0.5, 0.5] }, fine)
        dormerBox(out, f, { u0: 2.9, u1: 6.95, v0: s.eave + 0.35, v1: 11.75, eave: s.eave, tan: s.tan, skin: slate, lid: TAR, over: 0.3, list: [3.65, 4.95, 6.25].map(u => pane(u, 10.8)) }, fine) // prettier-ignore
        // the eaves reach round the corner over the drive
        const [x, y] = f.at(L + 0.37, 0),
          low = s.eave - s.tan * 0.8
        overhang(out, [[154.7, 69.7], [x, y]], f.o[2] + s.eave, 0.8, s.tan, { mat: 'wood', tint: '#4a3f37' }, fine, DIM, GUTTER) // prettier-ignore
        m.face([f.at(L + 0.38, low - 0.08, 0.83), f.at(L + 0.38, low - 0.08, 0), f.at(L + 0.38, s.eave + 0.14, 0), f.at(L + 0.38, low + 0.14, 0.83)], DIM) // prettier-ignore
        m.face([f.at(L + 0.38, low - 0.08, 0), f.at(L, low - 0.08, 0), f.at(L, s.eave + 0.14, 0), f.at(L + 0.38, s.eave + 0.14, 0)], DIM) // prettier-ignore
        stackOf(m, f, 8.4, 9.1, -9.3, -8.5, 10.9, 15.3, clinker('#7d4a3b'))
        f.block(m, 1.7, 0.2, 2.8, 0.35, 0, 0.16, { mat: 'concrete', tint: '#77746e' })
        f.block(m, 3.8, 0.2, 4.95, 0.45, -0.02, 0.22, { mat: 'concrete', tint: '#77746e' })
        if (!fine) return
        letters(out, f, 3.25, 2.3, 0.26, 0.19, '27', '#35312d')
        for (const u of [5.6, 7.3]) vent(m, f, u, 0.33, 0.42, 0.17, GUTTER, 0.02)
        f.block(m, 2.0, 1.45, 2.14, 1.62, -0.02, 0.0, ZINC)
      },
    },
    fine,
  )
}

/** A dark sheet a good way behind a front on the shady side. Windows that sit deep in the wall come so close to the sheet `skin` puts there
 *  that the morning sun still finds the edges of their glazing bars. */
export const night = (m: Mesh, f: Face, ring: readonly V2[]) =>
  m.face(
    ring.map(q => f.at(q[0], q[1], -1.05)),
    { mat: 'plain', tint: '#1d1b19' },
  )
/** Number 29: white plaster, a gable of straight slopes up to a shaft with a moulded cap. Behind it a red saddle roof, its ridge away from the
 *  street. */
export function no29(fine: boolean) {
  const A: V2 = [152.5, 68.8],
    B: V2 = [143.5, 66],
    // the roof begins behind the gable, a hand's breadth inside its back
    T = 0.47,
    [A1, B1]: V2[] = [
      [A[0] + 0.1396, A[1] - 0.4484],
      [B[0] + 0.1396, B[1] - 0.4484],
    ],
    C: V2 = [145.53, 52.96],
    D: V2 = [154.63, 55.77],
    z = 57.15,
    { f, L } = line(A, B, z),
    wall = plaster('#e2e2e2'),
    pale = plaster('#efefec'),
    base = plaster('#85868a'),
    dark: Paint = { mat: 'paint', tint: '#58565a' },
    tin: Paint = { mat: 'metal', tint: '#a3a9ab' },
    axis = 4.66,
    [eave, ridge] = [10.0, 17.0],
    at = (p: V2, v: number): P3 => [...local(f, p), v],
    mid = (p: V2, q: V2, t: number): V2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t],
    P = mid(A1, B1, axis / L),
    Q = mid(D, C, axis / L),
    plan = body('batoa', f, [A1, B1, C, D].map(p => local(f, p)), [
      [at(A1, eave), at(P, ridge), at(Q, ridge), at(D, eave)],
      [at(B1, eave), at(C, eave), at(Q, ridge), at(P, ridge)],
    ]), // prettier-ignore
    out = house(
      plan,
      { ...BARE, style: 'house-plaster', wall, roof: RED, eave: 0.18, verge: 0, floors: 3, storey: 3.05, win: { frame: WHITE, w: 1.15, h: 1.6, sashes: 2, transom: 0, bars: [1, 2] }, sides: { E: { rows: [] }, W: { rows: [] }, NE: { rows: [] }, SW: { rows: [] } } }, // prettier-ignore
      [[A1, B1]],
      fine,
    ),
    m = out.m,
    look = (w: number, h: number, sashes: number[], seed: number) =>
      windows({ w, h, sashes, bars: [2, 2], frame: '#e2e3e0', e: 0.06, deep: 0.3, side: pale, sill: ZINC, ledge: [0.03, 0.03, 0.02], seed }, fine), // prettier-ignore
    wide = windows({ w: 2.32, h: 1.45, sashes: [1 / 3, 1 / 3, 1 / 3], bars: [2, 2], frame: '#e2e3e0', e: 0.06, deep: 0.3, side: pale, sill: pale, ledge: [0.06, 0.06, 0.04], seed: 3 }, fine), // prettier-ignore
    low = windows({ w: 1.12, h: 1.45, bars: [2, 2], frame: '#e2e3e0', e: 0.06, deep: 0.3, side: pale, sill: pale, ledge: [0.06, 0.06, 0.04], seed: 5 }, fine), // prettier-ignore
    tall = look(1.15, 1.72, [0.5, 0.5], 7),
    top = look(1.05, 1.62, [0.5, 0.5], 9),
    four = [1.24, 3.44, 5.65, 7.86],
    spots: [ReturnType<typeof tall>, number, number, number, number][] = [
      [wide(1.72, 2.0), 1.72, 2.0, 2.32, 1.45],
      [low(4.58, 2.0), 4.58, 2.0, 1.12, 1.45],
      [wide(7.4, 2.0), 7.4, 2.0, 2.32, 1.45],
      ...four.flatMap(u =>
        [5.0, 8.0].map(v => [tall(u, v), u, v, 1.15, 1.72] as [ReturnType<typeof tall>, number, number, number, number]),
      ),
      ...[3.5, 5.72].map(u => [top(u, 10.9), u, 10.9, 1.05, 1.62] as [ReturnType<typeof tall>, number, number, number, number]),
      [look(1.05, 1.3, [0.5, 0.5], 11)(4.62, 13.85), 4.62, 13.85, 1.05, 1.3],
    ],
    [foot0, tip, neck, head] = [4.48, 0.6, 16.75, 17.65],
    ring: V2[] = [
      [0, -0.6],
      [L, -0.6],
      [L, 10.5],
      [axis + foot0, 10.5],
      [axis + tip, neck],
      [axis + tip, head],
      [axis - tip, head],
      [axis - tip, neck],
      [axis - foot0, 10.5],
      [0, 10.5],
    ]
  skin(out, f, ring, wall, spots.map(s => s[0]), fine, 0, 0) // prettier-ignore
  bump(out, f, 0, -0.6, L, 10.5)
  if (fine)
    // it stays inside the roof
    night(out.m, f, [[0.2, -0.6], [L - 0.2, -0.6], [L - 0.2, 10], [axis, 16.4], [0.2, 10]]) // prettier-ignore
  for (const [, u, v, w, h] of spots) border(m, f, u - w / 2, v, u + w / 2, v + h, 0.11, pale, 0.008)
  // the back of the gable where it stands above the roof
  m.face(ring.slice(3, 9).reverse().map(q => f.at(q[0], q[1], -T)), wall) // prettier-ignore
  // and the end of the ridge, which one sees past the shaft
  m.face([f.at(axis - 1, 15.6, -T - 0.01), f.at(axis + 1, 15.6, -T - 0.01), f.at(axis, ridge + 0.12, -T - 0.01)], wall)
  for (const s of [-1, 1]) {
    const u = axis + s * tip
    m.face(s > 0 ? [f.at(u, neck, 0), f.at(u, neck, -T), f.at(u, head, -T), f.at(u, head, 0)] : [f.at(u, neck, -T), f.at(u, neck, 0), f.at(u, head, 0), f.at(u, head, -T)], wall) // prettier-ignore
  }
  coping(out, f, [[axis - foot0 - 0.05, 10.43], [axis - tip, neck]], -T - 0.05, 0.035, 0.07, tin) // prettier-ignore
  coping(out, f, [[axis + tip, neck], [axis + foot0 + 0.05, 10.43]], -T - 0.05, 0.035, 0.07, tin) // prettier-ignore
  for (const [e, a, b] of [
    [0.05, head - 0.02, head + 0.08],
    [0.14, head + 0.08, head + 0.19],
    [0.27, head + 0.19, head + 0.34],
    [0.33, head + 0.34, head + 0.43],
  ])
    solid(m, f, axis - tip - e, a, axis + tip + e, b, -T - e, e, b > head + 0.4 ? tin : pale)
  // consoles that carry the foot of the gable on both sides
  for (const s of [0, 1])
    for (const [a, b, e, d] of [
      [9.6, 9.95, 0.1, 0.03],
      [9.95, 10.25, 0.2, 0.05],
      [10.25, 10.42, 0.3, 0.09],
      [10.42, 10.5, 0.36, 0.13],
    ])
      solid(m, f, s ? L - 0.32 : -e, a, s ? L + e : 0.32, b, -T - d, d, b > 10.45 ? tin : pale)
  f.block(m, 0, 4.06, L, 4.17, 0, 0.05, dark)
  f.block(m, 0, -0.6, L, 0.85, 0, 0.015, base)
  for (const [p, q] of [
    [A1, A],
    [B, B1],
  ]) {
    const g = line(p, q, z)
    g.f.panel(m, 0, -0.6, g.L, 10.5, 0, wall)
  }
  // both flanks: the string course and the plinth run on, a small cornice under the gutter
  for (const [p, q] of [
    [D, A1],
    [A1, A],
    [B, B1],
    [B1, C],
  ]) {
    const g = line(p, q, z)
    g.f.block(m, 0, 4.06, g.L, 4.17, 0, 0.05, dark)
    g.f.block(m, 0, -0.6, g.L, 0.85, 0, 0.015, base)
    if (g.L < 1) continue
    g.f.block(m, 0, 9.42, g.L, 9.62, 0, 0.06, pale)
    overhang(out, [p, q], z + eave, 0.18, 1.55, pale, fine, pale, GUTTER)
  }
  // where 31 touches, the kit ends the tiles at the wall: they run on to the gutter here
  seal(out, plan, RED, 0)
  const over = line(B1, C, z).f
  m.face(
    [over.at(0, eave - 0.172, 0.195), over.at(2.1, eave - 0.172, 0.195), over.at(2.1, eave + 0.131, 0), over.at(0, eave + 0.131, 0)],
    RED,
  )
  // a cross gable on either side, and windows in the slope to the east
  const east = line(D, A1, z),
    west = line(B1, C, z),
    slope = { at: 0, eave, tan: 1.55 }
  for (const [g, c, half, top] of [
    [west, 8.45, 2.6, 14.0],
    [east, 5.5, 1.25, 11.95],
  ] as const) {
    skin(out, g.f, [[c - half, 9.5], [c + half, 9.5], [c + half, eave], [c, top], [c - half, eave]], wall, [], false, 0.03, 0) // prettier-ignore
    wing(
      out,
      g.f,
      slope,
      { u0: c - half, u1: c + half, d: 0.03, v: eave, top, over: 0.05, fore: 0.06, wall, tile: RED, soffit: pale },
      fine,
    )
  }
  if (fine) for (const u of [2.2, 9.6]) roofWindow(out, east.f, u, 1.4, eave, 1.55)
  stackOf(m, f, 7.1, 8.0, -9.2, -8.2, 13.2, 18.1, clinker('#8a5142'))
  // what reaches back behind the house: one storey with a terrace on it
  const yard: V2[] = [C, [145.7, 51.9], [146.3, 48.2], [155.6, 49.8], D]
  const low1 = body('batoa', f, yard.map(p => local(f, p)).reverse(), [yard.map(p => at(p, 3.6)).reverse()]) // prettier-ignore
  out.put(house(low1, { ...BARE, style: 'house-plaster', wall, roof: { mat: 'roof-flat', tint: '#8d8c86' }, floors: 1, storey: 3 }, [[D, C]], fine), [0, 0, 0]) // prettier-ignore
  if (!fine) return out
  foot(out, f, L, 0.35)
  letters(out, f, 0.34, 2.45, 0.24, 0.17, '29', '#4a4a4c')
  for (const u of [1.55, 7.35]) {
    f.block(m, u - 0.55, 0.28, u + 0.55, 0.72, 0.015, 0.02, { mat: 'plain', tint: '#1b1b1d' })
    for (let i = 0; i < 5; i++) f.block(m, u - 0.55, 0.32 + i * 0.085, u + 0.55, 0.35 + i * 0.085, 0.02, 0.03, GUTTER)
  }
  // it was painted not long ago: rain has hardly marked it
  for (const p of new Set([out, ...out.uses.map(u => u.part)])) for (const q of p.stains) q.strength *= 0.3
  // three small dark iron ends of tie beams between the upper windows
  for (const u of [2.35, 4.56, 6.75]) f.block(m, u - 0.05, 8.72, u + 0.05, 8.77, 0, 0.05, DARK)
  return out
}

/** Concrete cast against rough boards: narrow upright strips, each a little deeper and darker than the next. They
 *  have no flanks: the sun would slip in behind them from the back of the house. */
function boards(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, d: number, tint: string, fine: boolean) {
  const p = (k: number): Paint => ({ mat: 'concrete', tint, k })
  if (!fine) return f.block(m, u0, v0, u1, v1, 0, d, p(1))
  f.block(m, u0, v0, u1, v1, 0, d, p(0.68))
  const r = random(`${u0} ${v0} boards`)
  for (let u = u0 + 0.004; u < u1 - 0.02;) {
    const w = Math.min(r.range(0.045, 0.085), u1 - u),
      e = d + r.range(0.004, 0.018),
      b = u + w - r.range(0.003, 0.008)
    m.paint(p(r.range(0.93, 1.05)))
    m.face([f.at(u, v0, e), f.at(b, v0, e), f.at(b, v1, e), f.at(u, v1, e)])
    u += w
  }
}

/** Number 31: three storeys of grey-beige brick, broad green windows, concrete between them, a stair tower; the upper floors run on over the
 *  drive to the yard, which the survey leaves out. */
export function no31(fine: boolean) {
  const A: V2 = [143.8, 63.8],
    B: V2 = [125.55, 60.17],
    z = 57.38,
    { f, L } = line(A, B, z),
    BRICK = '#9d9a95',
    CON = '#a5a29c',
    GREEN = '#274038',
    wall = flush(BRICK),
    green: Paint = { mat: 'paint', tint: GREEN },
    cut = 15.35, // from here on the ground floor is open
    [eave, ridge, depth] = [10.25, 16.15, 12.7],
    tile: Paint = { mat: 'roof-tile', tint: '#6a5d54' },
    edit = { ...BARE, style: 'house-brick', wall, roof: tile, eave: 0, verge: 0, floors: 4, storey: 2.75, win: { frame: GREEN, w: 2.2, h: 1.35, sashes: 2, transom: 0, bars: [1, 1] as [number, number] } }, // prettier-ignore
    roofs = (a: number, b: number): P3[][] => [
      [
        [a, 0, eave],
        [b, 0, eave],
        [b, -6, ridge],
        [a, -6, ridge],
      ],
      [
        [b, -depth, 9.8],
        [a, -depth, 9.8],
        [a, -6, ridge],
        [b, -6, ridge],
      ],
    ],
    box = (a: number, b: number): V2[] => [
      [a, 0],
      [b, 0],
      [b, -depth],
      [a, -depth],
    ],
    at = (u: number): V2 => [f.at(u, 0)[0], f.at(u, 0)[1]],
    main31 = body('batnS', f, box(0, cut), roofs(0, cut)),
    over31 = body('batnS', f, box(cut, L), roofs(cut, L), 3.35),
    deep = (u: number): V2 => [f.at(u, 0, -depth)[0], f.at(u, 0, -depth)[1]],
    out = house(main31, edit, [[A, at(cut)], [at(cut), deep(cut)]], fine), // prettier-ignore
    m = out.m,
    rear = line(deep(L), deep(cut), z)
  // over the drive
  out.put(house(over31, edit, [[at(cut), B], [at(cut), deep(cut)], [deep(cut), deep(L)]], fine), [0, 0, 0]) // prettier-ignore
  for (const q of [main31, over31]) seal(out, q, tile, 0)
  m.face([f.at(cut, 3.35, -depth), f.at(L, 3.35, -depth), f.at(L, 3.35, 0), f.at(cut, 3.35, 0)], { mat: 'concrete', tint: '#b5b1a8' })
  // a slab well above that ceiling: a single sheet lets a line of sun through along its edge
  if (fine) solid(m, f, cut, 3.6, L, 3.75, -depth + 0.05, -0.45, DIM)
  // the brick side of the drive; above it the house goes on
  m.face([f.at(cut, -0.6, 0), f.at(cut, -0.6, -depth), f.at(cut, 3.36, -depth), f.at(cut, 3.36, 0)], wall)
  solid(m, f, L - 0.24, -0.6, L, 3.36, -depth, 0, { mat: 'plaster', tint: '#b9b5ac' })
  const o = {
      frame: GREEN,
      e: 0.1,
      deep: 0.17,
      side: wall,
      sill: DIM,
      ledge: [0.04, 0.03, 0.02] as [number, number, number],
    },
    big = windows({ ...o, w: 2.75, h: 1.36, sashes: [0.5, 0.5], seed: 51 }, fine),
    half = windows({ ...o, w: 2.75, h: 1.36, sashes: [0.5, 0.5], shutter: '#a9aaa6', seed: 51 }, fine),
    flat = windows({ ...o, w: 2.1, h: 1.0, seed: 53 }, fine),
    left = windows({ ...o, w: 2.6, h: 1.36, sashes: [0.5, 0.5], seed: 55 }, fine),
    small = windows({ ...o, w: 0.85, h: 1.3, shutter: '#a9aaa6', seed: 57 }, fine),
    F = [2.02, 4.82, 7.57],
    [c1, c2, c3] = [2.45, 10.97, 15.5],
    [t0, t1, out1] = [4.9, 7.84, 0.32]
  // the wall to the yard over the drive is drawn here: the kit would run it down to the ground
  skin(out, rear.f, rect(0, 3.35, rear.L, 9.82), wall, F.slice(1).map(v => small(rear.L / 2, v)), fine, 0, 0.1) // prettier-ignore
  const main = F.flatMap((v, k) => [left(c1, v), big(c2, v), ...(k ? [k === 1 ? half(c3, v, 0.42) : big(c3, v)] : [])]),
    right: V2[] = [
      [t1, -0.6],
      [cut, -0.6],
      [cut, 3.35],
      [L, 3.35],
      [L, 10.25],
      [t1, 10.25],
    ]
  skin(out, f, rect(0, -0.6, t0, 10.25), wall, main.filter(h => h.u < t0), fine, 0, 0.1) // prettier-ignore
  skin(out, f, right, wall, [...main.filter(h => h.u > t1), small(14.5, 2.42)], fine, 0, 0.1) // prettier-ignore
  bump(out, f, 0, -0.6, cut, 10.25)
  // board-marked concrete under every window and along the top, smooth strips of it in the piers
  const slab = (u0: number, v0: number, u1: number, v1: number, d = 0.02) => boards(m, f, u0, v0, u1, v1, d, CON, fine)
  for (const [c, w] of [
    [c1, 2.6],
    [c2, 2.75],
    [c3, 2.75],
  ]) {
    const [a, b] = [c - w / 2, c + w / 2]
    if (c !== c3) slab(a, 0.95, b, 1.98)
    slab(a, 3.4, b, 4.78)
    slab(a, 6.2, b, 7.53)
  }
  for (const [a, b] of [
    [0, 1.15],
    [3.75, t0],
    [t1, 9.595],
    [12.345, 14.125],
    [16.875, L],
  ])
    for (const [v0, v1] of a > 16 ? [[3.4, 3.92], [6.2, 6.72]] : [[0.95, 1.27], [3.4, 3.92], [6.2, 6.72]]) slab(a, v0, b, v1, 0.008) // prettier-ignore
  slab(0, 8.95, t0, 10.27, 0.05)
  slab(t1, 8.95, L, 10.27, 0.05)
  f.block(m, -0.02, 10.27, t0, 10.34, -0.3, 0.1, DARK)
  f.block(m, t1, 10.27, L + 0.02, 10.34, -0.3, 0.1, DARK)
  // the stair tower, a hand's breadth before the wall, with four windows lying on their sides
  const T = shift(f, out1),
    lay = [3.5, 6.13, 8.7, 11.23].map(v => flat(6.38, v)),
    back = -3.1
  skin(out, T, rect(t0, 2.3, t1, 11.75), wall, lay.slice(0, 3), fine, 0, 0.1)
  skin(out, T, rect(t0, 11.75, t1, 12.62), { mat: 'concrete', tint: CON }, [], fine, 0, 0)
  for (const [u, side] of [
    [t0, 'left'],
    [t1, 'right'],
  ] as const) {
    const g = flank(f, u, back, out1, side)
    g.f.panel(m, 0, 2.3, g.L, 11.75, 0, wall)
    g.f.panel(m, 0, 11.75, g.L, 12.62, 0, { mat: 'concrete', tint: CON })
  }
  m.face([f.at(t1, 9.5, back), f.at(t0, 9.5, back), f.at(t0, 12.62, back), f.at(t1, 12.62, back)], wall)
  solid(m, f, t0 - 0.03, 12.6, t1 + 0.03, 12.68, back - 0.03, out1 + 0.03, ZINC)
  // the way in: a slab of the same concrete on brick cheeks, the door deep in its shade
  const [e0, e1, mid1] = [t0 + 0.5, t1 - 0.42, 6.35],
    low1 = 0.12
  for (const [a, b] of [
    [t0, e0],
    [e1, t1],
  ]) {
    f.block(m, a, -0.6, b, 2.34, -0.05, out1, wall)
  }
  boards(m, T, t0 - 0.03, 2.34, t1 + 0.45, 3.42, 0.03, CON, fine)
  f.block(m, t0 - 0.03, 2.34, t1 + 0.45, 3.42, -0.02, out1 + 0.03, { mat: 'concrete', tint: CON })
  f.block(m, t0 - 0.06, 3.42, t1 + 0.48, 3.47, -0.02, out1 + 0.08, DIM)
  if (!fine) f.panel(m, e0, low1, e1, 2.34, 0.05, { mat: 'plain', tint: '#2c2e2c' })
  else {
    const r = recess(out, T, e0, low1, e1, 2.34, 1.15, wall, { mat: 'concrete', tint: '#85827b' }, { mat: 'concrete', tint: CON })
    r.block(m, 0, -0.1, mid1 - e0, 2.3, -0.1, 0.55, wall)
    out.on(r, grid({ w: e1 - mid1, h: 2.2, cols: [[0, [[0, 'wood']]]], frame: green, door: green, side: wall, deep: -0.02, e: 0.07, leaf: 'flat', hand: -1 }, true), mid1 - e0, 0.01, 0) // prettier-ignore
    out.signs.push({
      text: '31  33',
      at: r.at(0.52, 1.72, 0.57),
      bearing: compass(r),
      w: 0.36,
      h: 0.2,
      kind: 'plate',
      bg: '#e4e2da',
      fg: '#26241f',
    })
    for (const [u, w] of [
      [1.75, 1.05],
      [3.1, 1.05],
      [10.25, 1.05],
      [11.65, 1.05],
    ]) {
      f.block(m, u - w / 2, 0.16, u + w / 2, 0.84, 0, 0.012, { mat: 'plain', tint: '#202022' })
      for (let i = 0; i < 9; i++) f.block(m, u - w / 2, 0.19 + i * 0.073, u + w / 2, 0.235 + i * 0.073, 0.012, 0.035, ZINC)
    }
    foot(out, f, cut, 0.5)
    pipe(out, f, 0.12, 9.9, 0.05, 0.1)
    for (const u of [t0 - 0.1, t1 + 0.1]) out.stain('ledge', f, u - 0.3, 6.9, u + 0.3, 8.95, 0.5, 0.06)
  }
  // dark metal boxes on the roof, close behind the parapet
  const tan = (ridge - eave) / 6,
    brown: Paint = { mat: 'metal', tint: '#4b443e' }
  for (const [a, b] of [
    [1.15, 3.86],
    [9.55, 12.4],
    [14.05, 16.85],
  ]) {
    const w = windows({ w: b - a - 0.3, h: 0.98, sashes: [0.5, 0.5], frame: GREEN, e: 0.09, deep: 0.05, side: brown, sill: null, seed: 60 + a }, fine) // prettier-ignore
    dormerBox(out, f, { u0: a, u1: b, v0: eave + 0.3, v1: 11.68, eave, tan, skin: brown, lid: ZINC, over: 0.08, list: [w((a + b) / 2, 10.58)] }, fine) // prettier-ignore
  }
  for (const u of [1.16, 17.4]) {
    stackOf(m, f, u - 0.75, u + 0.75, -5.9, -5.0, 14, 16.9)
  }
  yard(out, f, fine)
  return out
}

/** Before number 31, in the corner where 29 stands further forward: bins behind dark upright boards, and the letter boxes of both houses in
 *  a steel case that stands square to the street. */
function yard(out: Part, f: Face, fine: boolean) {
  const m = out.m,
    wood: Paint = { mat: 'wood', tint: '#54463f', turn: true },
    steel: Paint = { mat: 'metal', tint: '#70767b' },
    z = (u: number, d: number) => ground(f.at(u, 0, d)[0], f.at(u, 0, d)[1]) - f.o[2],
    fence = (a: V2, b: V2, h: number) => {
      const s = facet(f, a, b),
        v = Math.min(z(...a), z(...b)),
        n = Math.max(1, Math.round(s.L / 0.125)),
        r = random(`${a} fence`)
      s.f.block(out.hit, 0, v - 0.2, s.L, v + h, -0.05, 0.05, 'plain')
      if (!fine) return s.f.block(m, 0, v - 0.1, s.L, v + h, -0.02, 0.02, wood)
      for (let i = 0; i < n; i++) {
        const [x0, x1] = [(s.L * i) / n + 0.006, (s.L * (i + 1)) / n - 0.006],
          k = r.range(0.82, 1.12),
          front = i % 2 ? 0.022 : 0
        solid(m, s.f, x0, v + 0.04, x1, v + h, front - 0.022, front, { ...wood, k })
      }
      for (const y of [0.3, h - 0.3]) s.f.block(m, 0, v + y, s.L, v + y + 0.07, -0.06, -0.022, { ...wood, k: 0.7 })
    }
  fence([0.05, 2.1], [1.05, 2.0], 1.85)
  fence([2.35, 1.86], [3.85, 1.7], 1.85)
  fence([3.85, 1.7], [3.85, 0.25], 1.85)
  // two bins show in the gap
  for (const [u, lid] of [
    [1.4, '#3b3d40'],
    [2.02, '#a8742a'],
  ] as const) {
    const v = z(u, 1.4)
    solid(m, f, u - 0.28, v + 0.06, u + 0.28, v + 1.0, 0.95, 1.6, { mat: 'paint', tint: '#2d2f32' })
    solid(m, f, u - 0.3, v + 1.0, u + 0.3, v + 1.07, 0.9, 1.66, { mat: 'paint', tint: lid })
  }
  const g = flank(f, 3.95, 0.2, 1.68, 'right'),
    v = z(4, 1)
  solid(m, g.f, 0, v + 0.92, g.L, v + 1.86, 0, 0.36, steel)
  g.f.block(out.hit, 0, v, g.L, v + 1.9, 0, 0.36, 'plain')
  for (const x of [0.02, g.L - 0.08]) g.f.block(m, x, v, x + 0.06, v + 0.95, 0.02, 0.34, ZINC)
  m.face([g.f.at(-0.04, v + 1.84, 0.43), g.f.at(g.L + 0.04, v + 1.84, 0.43), g.f.at(g.L + 0.04, v + 1.98, -0.03), g.f.at(-0.04, v + 1.98, -0.03)], { mat: 'metal', tint: '#8b9297' }) // prettier-ignore
  m.face([g.f.at(-0.04, v + 1.84, 0.43), g.f.at(-0.04, v + 1.98, -0.03), g.f.at(-0.04, v + 1.84, -0.03)], steel)
  m.face([g.f.at(g.L + 0.04, v + 1.84, 0.43), g.f.at(g.L + 0.04, v + 1.84, -0.03), g.f.at(g.L + 0.04, v + 1.98, -0.03)], steel)
  if (!fine) return
  const [n, k] = [4, 6]
  for (let i = 0; i < n; i++)
    for (let j = 0; j < k; j++) {
      const [x, y] = [0.05 + ((g.L - 0.1) * i) / n, v + 0.97 + j * 0.142],
        w = (g.L - 0.1) / n - 0.02
      g.f.block(m, x, y, x + w, y + 0.126, 0.36, 0.372, { mat: 'metal', tint: '#5d646b' })
      g.f.block(m, x + 0.05, y + 0.088, x + w - 0.05, y + 0.106, 0.372, 0.378, { mat: 'metal', tint: '#90979c' })
    }
}
