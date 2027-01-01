// What the three brick houses on the crossing have in common. Nos. 10, 12 and 14 of Körnerstraße were built as one, about 1990: purple-brown
// brick, upright bricks over every opening, white bays of glass two storeys high over white entrances, dormers hung with red tiles.
//
// MEASURED: from fronts laid flat from the drives of 8 February 2017 (descilla) and 21 May 2026 (Morina, both Mapillary): about 10 cm along the street and
// 15 cm in height. Bays were laid flat in their own plane, 0.7 m before the wall.
import type { Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face, random } from '../../../../../kit/shapes.ts'
import type { BuildingEdit, SurveyBuilding } from '../../../../../kit/types.ts'
import { clinker, dormerBox, flank, gap, gridAt, house, line, overhang, plate, recess, rect, skin, windows, type Win } from './fronts.ts'
import { spot } from './plain.ts'
import { seal } from './sued-mitte.ts'

export const BRICK = clinker('#735a52'),
  UPRIGHT = clinker('#664641', true),
  LEDGE = clinker('#533833', true),
  INNER = clinker('#614743'),
  FRAME = '#dfe0dd',
  PAINT: Paint = { mat: 'paint', tint: '#dcddda' },
  PALE: Paint = { mat: 'plaster', tint: '#cfcfca' },
  ROOF: Paint = { mat: 'roof-tile', tint: '#54403a' },
  /** Small red tiles that hang on the dormers, in front and on their cheeks. */ HUNG: Paint = {
    mat: 'roof-tile',
    tint: '#7f4b3c',
    uv: 1.5,
  },
  OXBLOOD: Paint = { mat: 'paint', tint: '#5c2622' },
  LID: Paint = { mat: 'metal', tint: '#55504d' },
  SHADE: Paint = { mat: 'paint', tint: '#4a4543' },
  LEAD: Paint = { mat: 'metal', tint: '#5f6669' },
  PIPE: Paint = { mat: 'paint', tint: '#60686c' }
/** Pitch of all their roofs. */
export const TAN = 0.915

/** `house`, with the edges of its roof closed where a neighbour touches: the kit draws no board there, and the sky shows under the tiles
 *  wherever that neighbour is lower or ends sooner. Along `street` the lower tiles are laid by hand over the eaves of the kit; its pale
 *  board there gets the colour of the tiles, or it would show as a line across the roof. */
export function closed(
  plan: SurveyBuilding,
  edit: BuildingEdit,
  fronts: readonly (readonly [V2, V2])[],
  fine: boolean,
  street: readonly (readonly [V2, V2])[] = fronts,
): Part {
  const out = house(plan, edit, fronts, fine),
    tile = edit.roof ?? ROOF,
    m = out.m,
    tint = typeof tile === 'object' && typeof tile.tint === 'string' ? tile.tint : '#54403a',
    dark = [1, 3, 5].map(i => parseInt(tint.slice(i, i + 2), 16))
  for (let i = 0; i < m.verts; i++) {
    if (m.col[i * 4] !== 0xd8 || m.col[i * 4 + 1] !== 0xd3 || m.col[i * 4 + 2] !== 0xc6) continue
    const near = street.some(([a, b]) => {
      const { f, L } = line(a, b, 0),
        [x, y] = [m.pos[i * 3] - a[0], m.pos[i * 3 + 1] - a[1]],
        [u, d] = [x * f.t[0] + y * f.t[1], x * f.n[0] + y * f.n[1]]
      return d > -1.2 && d < 0.3 && u > -0.3 && u < L + 0.3
    })
    if (near) m.col.set(dark, i * 4)
  }
  // 3 cm more than the eaves, so that the strip overlaps the board at the corner
  seal(out, plan, tile, (edit.eave ?? 0) + 0.03)
  return out
}

/** `skin` for a front whose corners are not square. On the shady side `skin` puts a dark sheet 42 cm behind the wall, as wide as the wall,
 *  and its end would stick out of a neighbouring wall that runs back at a slant. So the last 8 cm at both ends are plain wall. */
export function slanted(
  out: Part,
  f: Face,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  p: Paint,
  list: readonly Opening[],
  fine: boolean,
  streaks = 0.5,
) {
  const e = fine ? 0.08 : 0
  if (fine)
    for (const u of [u0, u1 - e])
      out.m.face(
        rect(u, v0, u + e, v1).map(q => f.at(q[0], q[1])),
        p,
      )
  return skin(out, f, rect(u0 + e, v0, u1 - e, v1), p, list, fine, 0, streaks)
}
/** A window in the brick, from corner to corner: upright bricks above it, a ledge of bricks below. */
export function win(
  out: Part,
  f: Face,
  fine: boolean,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  o: Partial<Win> = {},
  shut = 0,
): Opening {
  const w = u1 - u0
  if (fine) f.block(out.m, u0 - 0.02, v1, u1 + 0.02, v1 + 0.3, 0, 0.008, UPRIGHT)
  return windows(
    { w, h: v1 - v0, frame: FRAME, e: 0.055, deep: 0.17, side: INNER, sill: LEDGE, ledge: [0.06, 0.09, 0.07], shutter: '#d5d6d2', ...o },
    fine,
  )((u0 + u1) / 2, v0, shut)
}
/** A tall narrow window down to the floor: a closed panel below, glass above. */
export function french(out: Part, f: Face, fine: boolean, u0: number, v0: number, u1: number, v1: number, shut = 0): Opening {
  if (fine) f.block(out.m, u0 - 0.02, v1, u1 + 0.02, v1 + 0.3, 0, 0.008, UPRIGHT)
  const [w, h] = [u1 - u0, v1 - v0],
    o = gridAt(
      { w, h, cols: [[0, [[0.62, 'solid'], [0, shut ? 'solid' : 'glass']]]], frame: PAINT, side: INNER, deep: 0.17, sill: LEDGE, ledge: [0.06, 0.09, 0.07], room: 'home', e: 0.085 }, // prettier-ignore
      fine,
    )(u0, v0)
  return o
}
/** The window in the shape of a T that gives these houses away: three lights across, the middle one a narrow door that reaches down between
 *  the two ledges. `cut`: where the middle light begins and ends; `shut`: how far the shutters of the three are down. */
export function tee(
  out: Part,
  f: Face,
  fine: boolean,
  [u0, a, b, u1]: readonly [number, number, number, number],
  low: number,
  v0: number,
  v1: number,
  shut: readonly [number, number, number] = [0, 0, 0],
): Opening {
  const p = new Part(),
    g = new Face([0, 0, 0], [0, -1, 0]),
    deep = 0.17,
    m = p.m,
    // the ring in the order the kit wants, from the foot of the door
    ring = (o: number, q: number): V2[] => [
      [a + o, low + q],
      [b + o, low + q],
      [b + o, v0 + q],
      [u1 + o, v0 + q],
      [u1 + o, v1 + q],
      [u0 + o, v1 + q],
      [u0 + o, v0 + q],
      [a + o, v0 + q],
    ],
    r = ring(-u0, -low),
    [H, S] = [v1 - low, v0 - low]
  if (fine) {
    m.paint(INNER)
    for (let i = 0; i < 8; i++) {
      const [q, s] = [r[i], r[(i + 1) % 8]]
      m.face([g.at(q[0], q[1], 0), g.at(s[0], s[1], 0), g.at(s[0], s[1], -deep), g.at(q[0], q[1], -deep)])
    }
    for (const [x, y, v] of [
      [-0.06, a - u0, S],
      [b - u0, u1 - u0 + 0.06, S],
      [a - u0 - 0.04, b - u0 + 0.04, 0],
    ])
      g.block(m, x, v - 0.09, y, v + 0.005, -0.05, 0.06, LEDGE)
    f.block(out.m, u0 - 0.02, v1, u1 + 0.02, v1 + 0.3, 0, 0.008, UPRIGHT)
  }
  const d = fine ? -deep : 0
  g.panel(m, a - u0, 0, b - u0, S + 0.02, d + 0.01, PAINT)
  if (fine) g.block(m, a - u0 + 0.09, 0.1, b - u0 - 0.09, S - 0.06, d, d + 0.022, { mat: 'paint', tint: '#cfd0cc' })
  ;[
    [u0, a],
    [a, b],
    [b, u1],
  ].forEach(([x, y], i) => {
    const w = windows(
      {
        w: y - x,
        h: v1 - v0,
        frame: FRAME,
        e: 0.05,
        deep: 0.01,
        side: PAINT,
        sill: null,
        bars: [i === 1 ? 2 : 1, 2],
        shutter: '#d5d6d2',
        seed: i + u0,
      },
      fine,
    )(0, 0, shut[i])
    p.on(g, w.part, (x + y) / 2 - u0, S, d)
  })
  void H
  return { u: u0, v: low, part: p, ring: (q, u, v) => ring(u - u0, v - low).map(c => q.at(c[0], c[1])) }
}
/** The bay of white wood and glass: two storeys, 0.7 m deep, its underside at `v`. */
export function oriel(out: Part, f: Face, u0: number, u1: number, v: number, fine: boolean, seed = 1) {
  const D = 0.7,
    m = out.m,
    W = u1 - u0,
    g = new Face(f.at(u0, v, D), f.n, f.t),
    top = 5.68,
    rows = [0.34, 3.05],
    post = 0.18,
    w = (W - 2 * post - 0.28) / 2,
    pane = { h: 2.25, frame: '#e2e3e0', e: 0.05, deep: 0.05, side: PAINT, sill: null, seed } as const,
    big = windows({ w, ...pane, bars: [2, 3] }, fine),
    thin = windows({ w: 0.5, ...pane, bars: [1, 3] }, fine)
  skin(out, g, rect(0, 0, W, top), PAINT, rows.flatMap(r => [big(post + w / 2, r), big(W - post - w / 2, r)]), fine, 0, 0.35) // prettier-ignore
  for (const side of ['left', 'right'] as const) {
    const s = flank(f, side === 'left' ? u0 : u1, 0, D, side),
      q = new Face(s.f.at(0, v), s.f.n, s.f.t),
      // the post at the front corner is plain: the dark sheet that `skin` sets behind its wall would come out through the front panes
      c = fine ? 0.14 : 0,
      [a, b] = side === 'left' ? [0, D - c] : [c, D]
    skin(out, q, rect(a, 0, b, top), PAINT, rows.map(r => thin(side === 'left' ? 0.29 : D - 0.29, r)), fine, 0, 0.2) // prettier-ignore
    if (fine) q.panel(m, side === 'left' ? b : 0, 0, side === 'left' ? D : c, top, 0, PAINT)
  }
  // underside and lid, then the three bands that run round it
  m.face([f.at(u0, v, 0), f.at(u1, v, 0), f.at(u1, v, D), f.at(u0, v, D)], PALE)
  m.face([f.at(u0, v + top, D), f.at(u1, v + top, D), f.at(u1, v + top, -0.1), f.at(u0, v + top, -0.1)], LID)
  for (const [a, b, e] of [
    [0, 0.2, 0.05],
    [2.7, 2.94, 0.05],
    [5.42, 5.72, 0.09],
  ])
    f.block(m, u0 - e, v + a, u1 + e, v + b, 0, D + e, PAINT)
  if (!fine) return
  f.block(m, u0 - 0.1, v + 5.72, u1 + 0.1, v + 5.75, -0.05, D + 0.11, LID)
  // a round lamp under it, over the door
  const c = (u0 + u1) / 2
  f.block(m, c - 0.11, v - 0.07, c + 0.11, v, D * 0.45, D * 0.45 + 0.22, { mat: 'paint', tint: '#c8c8c2' })
  out.hit.face([g.at(0, 0), g.at(W, 0), g.at(W, top), g.at(0, top)], 'plain')
}
/** The white wall with the entrance under a bay, from the pavement up to v1: the door stands in a recess, its panes two across. */
export function entry(
  out: Part,
  f: Face,
  o: {
    u0: number
    u1: number
    v1: number
    door: readonly [number, number, number, number]
    plinth: number
    plate?: readonly [number, number]
  },
  fine: boolean,
) {
  const [a, b, c, e] = o.door,
    m = out.m
  if (!fine) {
    skin(out, f, rect(o.u0, -0.6, o.u1, o.v1), PALE, [], fine, 0.01, 0)
    f.panel(m, a, b, c, e, 0.03, { mat: 'plain', tint: '#77797a' })
    return
  }
  skin(out, f, rect(o.u0, -0.6, o.u1, o.v1), PALE, [gap(a, b, c, e)], fine, 0, 0.1)
  const back = recess(out, f, a, b, c, e, 0.42, PALE, { mat: 'stone', tint: '#8d8a83' }),
    g = windows({ w: c - a, h: e - b, frame: FRAME, e: 0.1, deep: 0.0, side: PAINT, sill: null, bars: [2, 4], room: 'hall' }, fine)
  out.on(back, g((c - a) / 2, 0).part, (c - a) / 2, 0, 0.01)
  back.block(m, 0.1, 0.95, 0.13, 1.3, 0.05, 0.08, { mat: 'metal', tint: '#b9bcbd' })
  // the painted foot of the wall, and the board with bells and letter boxes
  const foot: Paint = { mat: 'plaster', tint: '#a3a4a1' }
  f.block(m, o.u0, -0.6, a, o.plinth, 0, 0.012, foot)
  f.block(m, c, -0.6, o.u1, o.plinth, 0, 0.012, foot)
  f.block(m, a - 0.04, b - 0.5, c + 0.04, b, -0.02, 0.2, { mat: 'concrete', tint: '#85837d' })
  if (o.plate) {
    const [u, v] = o.plate
    f.block(m, u - 0.3, v, u + 0.3, v + 0.68, 0, 0.03, { mat: 'metal', tint: '#b4b5b2' })
    for (let i = 0; i < 6; i++)
      f.block(m, u - 0.26, v + 0.06 + i * 0.1, u + 0.1, v + 0.12 + i * 0.1, 0.03, 0.036, { mat: 'paint', tint: '#dededa' })
    for (let i = 0; i < 6; i++)
      f.block(m, u + 0.15, v + 0.07 + i * 0.1, u + 0.2, v + 0.11 + i * 0.1, 0.03, 0.04, { mat: 'paint', tint: '#6b6d6c' })
  }
}
/** A dormer with red tiles in front and on its cheeks, windows in dark red reveals, upright bricks along its top. `back`: how far behind the
 *  wall it stands. */
export function hung(
  out: Part,
  f: Face,
  eave: number,
  o: {
    u0: number
    u1: number
    top: number
    back?: number
    wins: readonly (readonly [number, number])[]
    v: readonly [number, number]
    shut?: number
    bars?: [number, number]
    /** The side on which it ends in the wall of a tower, which brings its own face and lid. */ tower?: 'left' | 'right'
  },
  fine: boolean,
) {
  const back = o.back ?? 0,
    v0 = eave + back * TAN,
    list = o.wins.map(([a, b]) =>
      windows(
        {
          w: b - a,
          h: o.v[1] - o.v[0],
          frame: FRAME,
          e: 0.05,
          deep: 0.28,
          side: OXBLOOD,
          sill: LID,
          bars: o.bars ?? [2, 2],
          shutter: '#d5d6d2',
          seed: a,
        },
        fine,
      )(
        // prettier-ignore
        (a + b) / 2,
        o.v[0],
        o.shut ?? 0,
      ),
    )
  if (o.tower) {
    skin(out, f, rect(o.u0, v0, o.u1, o.top), HUNG, list, fine, 0, 0)
    const u = o.tower === 'left' ? o.u1 : o.u0,
      side = [f.at(u, v0, 0), f.at(u, o.top, -(o.top - eave) / TAN), f.at(u, o.top, 0)]
    out.m.face(o.tower === 'left' ? side : side.reverse(), HUNG)
  } else dormerBox(out, f, { u0: o.u0, u1: o.u1, v0, v1: o.top, eave, tan: TAN, skin: HUNG, lid: LID, list, over: 0.05 }, fine)
  if (fine) f.block(out.m, o.u0, o.top - 0.27, o.u1, o.top, -back, 0.012 - back, UPRIGHT)
}
/** Lower edge of the roof between two dormers: a strip of tiles that stands over, boards below, a dark gutter. It is given 5 cm short of
 *  what it ends at and runs on up to it: no sky between them. */
export function lip(out: Part, f: Face, from: number, to: number, eave: number, fine: boolean) {
  const r = 0.3,
    up = 0.1, // the kit lays its tiles this far above the eaves; any lower and its pale board shows as a line across the roof
    [u0, u1] = [from - 0.05, to + 0.05],
    v = (d: number) => eave + up - d * TAN
  plate(out.m, f, [[u0, r, v(r)], [u1, r, v(r)], [u1, -0.06, v(-0.06)], [u0, -0.06, v(-0.06)]], ROOF, SHADE, fine, 0.05) // prettier-ignore
  overhang(out, [spot(f, u0, 0), spot(f, u1, 0)], f.o[2] + eave, r, TAN, SHADE, fine, SHADE, LEAD)
  if (fine) eaveEnds(out, f, u0, u1, eave, r, TAN, up, SHADE)
}
/** Boards that close both ends of an `overhang` and of its gutter. It leaves them open, and where the next house has another height one
 *  sees the sky through the box. Takes the same `eave`, `reach` and `tan`; `up` is how far the tiles lie above
 *  that line. */
export function eaveEnds(out: Part, f: Face, u0: number, u1: number, eave: number, reach: number, tan: number, up: number, p: Paint) {
  const low = eave - tan * reach,
    r = reach + 0.015
  for (const ring of [
    [
      [0, low - 0.07],
      [r, low - 0.07],
      [r, low + up],
      [0, eave + up],
    ],
    [
      [r, low - 0.045],
      [r + 0.09, low - 0.045],
      [r + 0.125, low],
      [r + 0.125, low + 0.085],
      [r, low + 0.085],
    ],
  ]) {
    out.m.face(
      ring.map(([d, v]) => f.at(u0, v, d)),
      p,
    )
    out.m.face(ring.map(([d, v]) => f.at(u1, v, d)).reverse(), p)
  }
}
/** Lead along the left end of a roof where a higher house begins. Without it the sun gets in between the tiles and that wall. `line`: depth
 *  and height from the eaves over the ridge to the back. */
export function flashing(out: Part, f: Face, line: readonly V2[], fine: boolean) {
  const m = out.m
  for (let i = 0; i + 1 < line.length; i++) {
    const [[d, v], [e, w]] = [line[i], line[i + 1]],
      strip = (u0: number, h0: number, u1: number, h1: number) =>
        m.face([f.at(u0, v + h0, d), f.at(u1, v + h1, d), f.at(u1, w + h1, e), f.at(u0, w + h0, e)], LEAD)
    // on the wall, up to a hand's breadth above the tiles, and out over them
    strip(-0.06, 0.3, 0.07, 0.29)
    strip(0.07, 0.29, 0.075, 0.17)
    strip(0.075, 0.17, 0.19, 0.16)
    if (fine) strip(0.19, 0.16, 0.191, 0.11)
  }
  const end = ([d, v]: V2) =>
    [[-0.06, 0.05], [0.19, 0.05], [0.19, 0.16], [0.075, 0.17], [0.07, 0.29], [-0.06, 0.3]].map(([u, h]) => f.at(u, v + h, d)) // prettier-ignore
  m.face(end(line[0]), LEAD)
  m.face(end(line[line.length - 1]).reverse(), LEAD)
}
/** The low railing that holds the snow back. */
export function snow(out: Part, f: Face, u0: number, u1: number, eave: number, fine: boolean) {
  if (!fine) return
  const g = new Face(f.at(0, 0, -0.35), f.n, f.t),
    v = eave + 0.35 * TAN + 0.06
  for (const y of [0.05, 0.24]) g.block(out.m, u0, v + y, u1, v + y + 0.02, 0, 0.02, LEAD)
  for (let u = u0; u <= u1; u += 0.12) g.block(out.m, u - 0.005, v, u + 0.005, v + 0.25, 0.004, 0.016)
}
/** A passage through the house or under a corner: dark, its floor at the height of the pavement. */
export function passage(out: Part, f: Face, fine: boolean, u0: number, v0: number, u1: number, v1: number, depth: number): Opening {
  if (!fine) {
    f.panel(out.m, u0, v0, u1, v1, 0.02, { mat: 'plain', tint: '#1f1b1a' })
    return gap(u0, v0, u1, v1)
  }
  const back = recess(out, f, u0, v0, u1, v1, depth, INNER, { mat: 'paving-small', tint: '#77726b' }, { mat: 'plaster', tint: '#8f8d88' })
  back.panel(out.m, 0, 0, u1 - u0, v1 - v0, 0.01, { mat: 'plain', tint: '#1d1a19' })
  f.block(out.m, u0 - 0.02, v1, u1 + 0.02, v1 + 0.3, 0, 0.008, UPRIGHT)
  return gap(u0, v0, u1, v1)
}
const WOOD: Paint = { mat: 'wood', tint: '#4d3a2c' },
  WARM: Paint = { mat: 'plaster', tint: '#7a6a55' },
  PANE: Paint = { mat: 'plain', tint: '#dbe5e2' }
/** A glazed front with a room behind it that one can look into: posts at `posts` (shares of the width), a door in the field `door`, lights
 *  across the top. What stands inside is guessed: tables and lamps, or a counter. */
export function room(
  out: Part,
  f: Face,
  fine: boolean,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  o: { posts: readonly number[]; door: number; light: number; inside: 'bar' | 'counter'; depth?: number; kick?: number; seed: string },
): Opening {
  const m = out.m,
    W = u1 - u0,
    H = v1 - v0,
    { depth = 2.6, kick = 0.1 } = o,
    cut = [0, ...o.posts, 1].map(x => u0 + x * W),
    bar = v1 - o.light
  if (!fine) {
    f.panel(m, u0, v0, u1, v1, 0.02, PAINT)
    cut.slice(1).forEach((b, i) => f.panel(m, cut[i] + 0.07, v0 + 0.1, b - 0.07, bar - 0.04, 0.035, { mat: 'plain', tint: '#3a3d3e' }))
    f.panel(m, u0 + 0.07, bar + 0.04, u1 - 0.07, v1 - 0.07, 0.035, { mat: 'plain', tint: '#3a3d3e' })
    return gap(u0, v0, u1, v1)
  }
  const r = random(o.seed),
    back = recess(out, f, u0, v0, u1, v1, depth, WARM, { mat: 'wood', tint: '#5b4a3a' }, { mat: 'plaster', tint: '#8d8478' }),
    g = new Face(f.at(u0, v0, -0.17), f.n, f.t)
  back.panel(m, 0, 0, W, H, 0, WARM)
  // its outside keeps the sun of the yard out
  m.face([back.at(-0.2, -0.1, -0.1), back.at(-0.2, H + 0.3, -0.1), back.at(W + 0.2, H + 0.3, -0.1), back.at(W + 0.2, -0.1, -0.1)], SHADE)
  // the brick stands 17 cm before the frames
  for (const [a, b, c, d] of [
    [u0, v0, u0, v1],
    [u1, v1, u1, v0],
    [u0, v1, u1, v1],
    [u1, v0, u0, v0],
  ])
    m.face([f.at(a, b, 0.001), f.at(c, d, 0.001), f.at(c, d, -0.17), f.at(a, b, -0.17)].reverse(), INNER)
  // posts, rails, the door in a frame of its own
  for (const c of cut) g.block(m, Math.max(0, c - u0 - 0.04), 0, Math.min(W, c - u0 + 0.04), H, -0.06, 0, PAINT)
  for (const [a, b] of [
    [0, 0.08],
    [bar - v0 - 0.045, bar - v0 + 0.045],
    [H - 0.08, H],
  ])
    g.block(m, 0, a, W, b, -0.06, 0.004, PAINT)
  cut.slice(1).forEach((b, i) => {
    const [x, y] = [cut[i] - u0 + 0.04, b - u0 - 0.04],
      top = bar - v0 - 0.045
    if (i === o.door) {
      for (const [p, q, s, t] of [
        [x, 0.08, x + 0.085, top],
        [y - 0.085, 0.08, y, top],
        [x, 0.08, y, 0.26],
        [x, top - 0.085, y, top],
      ])
        g.block(m, p, q, s, t, -0.05, 0.012, PAINT)
      g.block(m, y - 0.06, 0.95, y - 0.035, 1.35, 0.03, 0.06, { mat: 'metal', tint: '#b9bcbd' })
    } else if (kick > 0.1) g.panel(m, x, 0.08, y, kick, -0.02, PAINT)
  })
  out.clear.face([g.at(0.04, 0.08, -0.03), g.at(W - 0.04, 0.08, -0.03), g.at(W - 0.04, H - 0.08, -0.03), g.at(0.04, H - 0.08, -0.03)], PANE)
  // inside
  if (o.inside === 'bar') {
    back.block(m, 0, 0, W, 1.05, 0, 0.05, WOOD)
    for (const v of [1.35, 1.75, 2.1]) {
      back.block(m, W * 0.12, v, W * 0.88, v + 0.03, 0, 0.2, WOOD)
      for (let u = W * 0.14; u < W * 0.85; u += r.range(0.09, 0.2))
        back.block(m, u, v + 0.03, u + 0.065, v + r.range(0.2, 0.3), 0.05, 0.12, {
          mat: 'paint',
          tint: r.pick(['#5d6a3a', '#7a4a2c', '#9a8a5e', '#4a5a5e', '#87382c']),
        })
    }
    for (let u = 0.75; u < W - 0.4; u += 1.25) {
      const d = r.range(0.75, 1.15)
      f.block(m, u0 + u - 0.3, v0 + 0.72, u0 + u + 0.3, v0 + 0.75, -d - 0.6, -d, WOOD)
      f.block(m, u0 + u - 0.03, v0, u0 + u + 0.03, v0 + 0.72, -d - 0.33, -d - 0.27, SHADE)
      for (const s of [-0.62, 0.44]) {
        f.block(m, u0 + u + s, v0 + 0.44, u0 + u + s + 0.2, v0 + 0.48, -d - 0.5, -d - 0.1, WOOD)
        f.block(m, u0 + u + s + (s < 0 ? 0 : 0.17), v0, u0 + u + s + (s < 0 ? 0.03 : 0.2), v0 + 0.9, -d - 0.5, -d - 0.1, WOOD)
      }
      f.block(m, u0 + u - 0.004, v0 + 1.95, u0 + u + 0.004, v1 - 0.01, -d - 0.304, -d - 0.296, SHADE)
      f.block(m, u0 + u - 0.09, v0 + 1.78, u0 + u + 0.09, v0 + 1.95, -d - 0.39, -d - 0.21, { mat: 'glow', tint: '#ffdf9e' })
    }
  } else {
    f.block(m, u0 + 0.05, v0, u1 - 0.05, v0 + 1.1, -depth + 0.5, -depth + 1.0, { mat: 'paint', tint: '#a5a29a' })
    f.block(m, u0 + 0.03, v0 + 1.1, u1 - 0.03, v0 + 1.14, -depth + 0.45, -depth + 1.05, { mat: 'stone', tint: '#55504a' })
    for (let u = 0.1; u < W - 0.4; u += 0.62)
      back.block(m, u, 1.85, u + 0.56, 2.3, 0, 0.04, { mat: 'glow', tint: r.pick(['#e9c58a', '#e8dcc0', '#d9a070']) })
  }
  return gap(u0, v0, u1, v1)
}
/** Long arms of ivy that climb along a line: single leaves on the bricks, nothing dark behind them. `w`: width of the arm. */
export function creeper(out: Part, f: Face, line: readonly V2[], w: number, dense: number, seed: string) {
  const r = random(`creeper ${seed}`)
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1])
    for (let k = 0; k < l * w * dense; k++) {
      const t = r(),
        // more leaves near the stem than at the edge
        o = (r() + r() - 1) * w * 0.8,
        [u, v] = [a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / l) * o, a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / l) * o],
        s = r.range(0.1, 0.19),
        q = r.range(-1, 1),
        [c, n] = [Math.cos(q), Math.sin(q)],
        d = r.range(0.03, 0.1),
        at = (x: number, y: number) => f.at(u + (x * c - y * n) * s, v + (x * n + y * c) * s, d - y * s * 0.45)
      out.m.face([at(0, 0.5), at(-0.46, 0.16), at(-0.26, -0.3), at(0, -0.56), at(0.26, -0.3), at(0.46, 0.16)], {
        mat: 'plain',
        tint: r.pick(['#3a5a26', '#45682c', '#547436', '#37522a', '#5d7d3a']),
        k: r.range(0.8, 1.15),
      })
    }
  }
}
