// Achtermannstraße, the narrow street behind the square: brick of the 1950s, plaster and sandstone of 1900, a culture house with a tiled ground
// floor, garages under a grid of concrete.
//
// MEASURED: outlines from the survey, heights of eaves and ridges from the survey and the official height model (1 m). Three houses are several
// metres too low in the survey (nos. 9a to 17 on the east side); they stand here as the height model has them. Order, materials, windows and
// doors from street photos of July 2015 (Mapillary, descilla). ASSUMED: widths of single windows (about 0.2 m), everything towards the yards.
// LEFT OUT: two large murals on gables, because they are works of art, and the names of shops and clubs. The names on the boards are invented.
import type { Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, prism, random } from '../../../../../kit/shapes.ts'
import type { BuildingEdit } from '../../../../../kit/types.ts'
import {
  clinker,
  creeper,
  gap,
  gridAt,
  house,
  letters,
  line,
  pipe,
  recess,
  rect,
  scrawl,
  skin,
  windows,
  ZINC,
  type Field,
  type Win,
} from './fronts.ts'
import { axes, board, canopy, DARK, flag, front, PLASTIC, shop, SOOT, TIN } from './haus.ts'
import { PLANS } from './plans.ts'

const Z = 59.6,
  FRAME = '#e6e7e4',
  SANDSTONE: Paint = { mat: 'stone', tint: '#b39a72' },
  TILE = 'roof-tile' as const,
  W = (w: number, h: number, side: Paint, o: Partial<Win> = {}): Win => ({
    w,
    h,
    side,
    frame: FRAME,
    sill: ZINC,
    deep: 0.13,
    e: 0.07,
    room: 'home',
    ...o,
  })

/** A house the survey has too low: front wall left open, gables, back wall and two slopes. Heights above sea level; `hip`: no gable at the
 *  right end, the roof falls there as well. */
function body(
  out: Part,
  a: V2,
  b: V2,
  o: {
    depth: number
    foot: number
    eave: number
    ridge: number
    at: number
    back: number
    wall: Paint
    left?: Paint
    roof: Paint
    hip?: number
  },
  fine: boolean,
) {
  const { f, L } = line(a, b, 0),
    m = out.m,
    { depth: D, foot: F, eave: E, ridge: R, at, back: B } = o,
    [s, over] = [(R - E) / at, 0.42],
    hip = o.hip ?? 0,
    top = L - hip,
    low = E - s * over,
    side = (u: number, flip: boolean, p: Paint) => {
      const r = [f.at(u, F, -D), f.at(u, F, 0), f.at(u, E, 0), ...(hip && flip ? [] : [f.at(u, R, -at)]), f.at(u, B, -D)]
      m.face(flip ? r.reverse() : r, p)
      out.hit.face(
        flip
          ? [f.at(u, F, 0), f.at(u, F, -D), f.at(u, E, -D), f.at(u, E, 0)]
          : [f.at(u, F, -D), f.at(u, F, 0), f.at(u, E, 0), f.at(u, E, -D)],
        'plain',
      )
    }
  side(0, false, o.left ?? o.wall)
  side(L, true, o.wall)
  m.face([f.at(L, F, -D), f.at(0, F, -D), f.at(0, B, -D), f.at(L, B, -D)], o.wall)
  m.face([f.at(-0.1, low, over), f.at(L + (hip ? over : 0.1), low, over), f.at(top + (hip ? 0 : 0.1), R, -at), f.at(-0.1, R, -at)], o.roof)
  m.face(
    [
      f.at(L + (hip ? over : 0.1), B - 0.2, -D - 0.3),
      f.at(-0.1, B - 0.2, -D - 0.3),
      f.at(-0.1, R, -at),
      f.at(top + (hip ? 0 : 0.1), R, -at),
    ],
    o.roof,
  )
  if (hip) m.face([f.at(L + over, low, over), f.at(L + over, B - 0.2, -D - 0.3), f.at(top, R, -at)], o.roof)
  // boards under the eaves and the gutter
  f.block(m, 0, low - 0.14, L, low - 0.06, 0, over - 0.02, PLASTIC)
  f.block(m, -0.1, low - 0.1, L + 0.1, low + 0.03, over, over + 0.13, ZINC)
  if (fine)
    for (let v = F + 1.2; v < B - 1.6; v += 2.85)
      for (const u of axes(0.4, L - 0.4, Math.round(L / 2.4)))
        out.panes.add(
          new Face(f.at(u + 0.6, v, -D - 0.02), [-f.n[0], -f.n[1], 0]),
          0,
          0,
          1.2,
          1.5,
          0.01,
          { w: 1.2, h: 1.5, sill: 0, sashes: 2, transom: 0, bars: [1, 1], frame: FRAME, fw: 0.08, deep: 0.05, arch: 0, room: 'home' },
          (u * 7 + v) % 1,
        )
}
/** Windows at all of `us` on every floor of `vs`, some with their shutters down. */
const rows = (win: ReturnType<typeof windows>, us: readonly number[], vs: readonly number[], shut = 0, seed = 1): Opening[] => {
  const q = random(`rows ${seed} ${us.length}`)
  return vs.flatMap(v => us.map(u => win(u, v, shut && q() < shut ? q.pick([0.35, 0.6, 1]) : 0)))
}
/** An opening with a round arch, or any height of arch, the pane set back in it. */
function arched(
  w: number,
  h: number,
  rise: number,
  side: Paint,
  fine: boolean,
  o: { deep?: number; sashes?: number; transom?: number; bars?: [number, number]; room?: 'home' | 'hall' | 'office'; frame?: string } = {},
) {
  const n = fine ? 12 : 6,
    deep = o.deep ?? 0.24,
    ring = (u: number, v: number): V2[] => {
      const r = (rise * rise + (w * w) / 4) / (2 * rise),
        a = Math.asin(Math.min(1, w / 2 / r)) * (rise > w / 2 - 0.001 ? 1 : 1),
        c = v + h - r
      return [
        [u - w / 2, v],
        [u + w / 2, v],
        ...Array.from({ length: n + 1 }, (_, i): V2 => [u + Math.sin(a - (2 * a * i) / n) * r, c + Math.cos(a - (2 * a * i) / n) * r]),
      ]
    },
    part = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0]),
    l = ring(0, 0)
  l.forEach((p, i) => {
    const q = l[(i + 1) % l.length]
    if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.001)
      part.m.face([f.at(p[0], p[1], 0), f.at(q[0], q[1], 0), f.at(q[0], q[1], -deep), f.at(p[0], p[1], -deep)], i ? side : ZINC)
  })
  part.panes.add(
    f,
    -w / 2,
    0,
    w / 2,
    h,
    -deep,
    {
      w,
      h,
      sill: 0,
      sashes: o.sashes ?? 2,
      transom: o.transom ?? 0.68,
      bars: o.bars ?? [1, 1],
      frame: o.frame ?? FRAME,
      fw: 0.08,
      deep: 0.05,
      arch: rise,
      room: o.room ?? 'home',
    },
    0.37,
  )
  return (u: number, v: number): Opening => ({ u, v, part, ring: (g, a, b) => ring(a, b).map(q => g.at(q[0], q[1])) })
}
/** A frame of stone round a door and what closes it. */
function door(out: Part, f: Face, u: number, v: number, w: number, h: number, stone: Paint, leaf: Paint, fine: boolean, glass = false) {
  const m = out.m,
    g = recess(out, f, u - w / 2, v, u + w / 2, v + h, 0.3, stone, stone)
  g.panel(m, 0, 0, w, h, 0.01, leaf)
  if (glass)
    out.panes.add(
      g,
      0.18,
      0.9,
      w - 0.18,
      h - 0.25,
      0.02,
      {
        w: w - 0.36,
        h: h - 1.15,
        sill: 0,
        sashes: 1,
        transom: 0,
        bars: [2, 3],
        frame: '#3a322a',
        fw: 0.05,
        deep: 0.02,
        arch: 0,
        room: 'hall',
      },
      0.4,
    )
  else if (fine)
    for (const [a, b] of [
      [0.12, h * 0.42],
      [h * 0.47, h - 0.15],
    ])
      g.block(m, 0.14, a, w - 0.14, b, 0.01, 0.03, leaf)
  for (const [a, b] of [
    [u - w / 2 - 0.22, u - w / 2],
    [u + w / 2, u + w / 2 + 0.22],
  ])
    f.block(m, a, v - 0.15, b, v + h, 0, 0.07, stone)
  f.block(m, u - w / 2 - 0.28, v + h, u + w / 2 + 0.28, v + h + 0.26, 0, 0.1, stone)
  for (let i = 0; i * 0.16 < v - 0.02; i++)
    f.block(m, u - w / 2 - 0.15, -0.3, u + w / 2 + 0.15, v - i * 0.16, 0, 0.3 + i * 0.28, { mat: 'concrete', tint: '#8c877c' })
}
/** Closes the ends and the top of a plinth that stands `d` out of the wall. */
const caps = (out: Part, f: Face, L: number, top: number, d: number, p: Paint) => {
  for (const u of [0, L - 0.02]) f.block(out.m, u, -0.35, u + 0.02, top, -0.02, d, p)
  f.block(out.m, 0, top - 0.03, L, top + 0.012, -0.02, d + 0.015, p)
}
/** Small windows of the cellar behind grates. */
const cellar = (out: Part, f: Face, us: readonly number[], v = 0.35, w = 0.8, h = 0.5) => {
  for (const u of us) {
    f.panel(out.m, u - w / 2, v, u + w / 2, v + h, 0.005, SOOT)
    f.block(out.m, u - w / 2 - 0.04, v - 0.05, u + w / 2 + 0.04, v, 0, 0.03, { mat: 'concrete', tint: '#8f8a80' })
    for (let i = 1; i < 6; i++) f.block(out.m, u - w / 2 + (i * w) / 6 - 0.01, v, u - w / 2 + (i * w) / 6 + 0.01, v + h, 0.005, 0.025, DARK)
  }
}

// ---- east side, from the drive at the yard to Windthorststraße
function east(out: Part, fine: boolean) {
  const m = out.m
  // dark red brick, white shutters, a door framed in sandstone
  {
    const [A, B]: V2[] = [
        [103.48, 220.49],
        [98.26, 208.74],
      ],
      brick = clinker('#a87464'),
      z = 59.66
    body(
      out,
      A,
      B,
      {
        depth: 11.9,
        foot: 59,
        eave: 72.1,
        ridge: 77.6,
        at: 6.8,
        back: 72.3,
        wall: brick,
        left: { mat: 'plaster', tint: '#d3cdbe' },
        roof: { mat: TILE, tint: '#6b4a3e' },
        hip: 5.6,
      },
      fine,
    )
    const { f, L } = line(A, B, z),
      wide = windows(W(1.85, 1.62, brick, { lintel: clinker('#a87464', true), shutter: '#e3e3de', sashes: [1, 1] }), fine),
      win = windows(W(1.2, 1.5, brick, { lintel: clinker('#a87464', true), shutter: '#e3e3de' }), fine),
      small = windows(W(0.85, 1.2, brick, { bars: [2, 3] }), fine),
      up = [4.75, 7.6, 10.2]
    skin(
      out,
      f,
      rect(0, -0.35, L, 12.5),
      brick,
      [
        small(1.5, 3.05),
        wide(5.0, 1.75, 1),
        win(8.2, 1.75, 1),
        win(11.2, 1.75, 0.6),
        gap(0.95, 0.35, 2.05, 2.45),
        ...rows(win, [1.5, 4.5, 7.9, 11.2], up, 0.25, 9),
      ],
      fine,
      0,
      0.3,
    )
    door(out, f, 1.5, 0.35, 1.1, 2.1, SANDSTONE, { mat: 'wood', tint: '#3b2a22' }, fine)
    if (fine) {
      cellar(out, f, [5, 8.2, 11.2], 0.3, 1, 0.6)
      pipe(out, f, 12.6, 12.2, 0)
    }
  }
  // garages under a grid of bare concrete, in it brick and pebble-dash by turns
  {
    const [A, B]: V2[] = [
        [94.92, 201.21],
        [90.29, 190.79],
      ],
      RAW: Paint = { mat: 'concrete', tint: '#9a9284' },
      DASH: Paint = { mat: 'plaster', tint: '#a49c8b' },
      brick = clinker('#ae7b64'),
      { f, L } = line(A, B, 59.5),
      n = 4,
      w = L / n,
      pitch = 2.72,
      V = 2.95,
      win = windows(W(1.55, 1.5, DASH, { sashes: [1, 1], shutter: '#dddbd2', deep: 0.06 }), fine),
      edit: BuildingEdit = { style: 'block-60s', wall: brick, roof: { mat: 'roof-slate', tint: '#55585b' }, shop: [] }
    out.put(
      house(
        PLANS.a2,
        edit,
        [
          [A, [91.06, 192.51]],
          [[91.06, 192.51], B],
        ],
        fine,
      ),
      [0, 0, 0],
    )
    const list: Opening[] = []
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < n; i++) {
        const left = (i + j) % 2 === 0,
          [a, b] = [i * w + 0.12, (i + 1) * w - 0.12],
          u = left ? b - 0.82 : a + 0.82
        list.push(win(u, V + 0.95 + j * pitch, (i * 5 + j * 3) % 7 === 0 ? 0.5 : 0))
        if (left) f.panel(m, a, V + 0.2 + j * pitch, b - 1.66, V + pitch + j * pitch, 0.012, brick)
        else f.panel(m, a + 1.66, V + 0.2 + j * pitch, b, V + pitch + j * pitch, 0.012, brick)
      }
    skin(out, f, rect(0, V, L, 13.7), DASH, list, fine, 0, 0.6)
    for (let i = 0; i <= n; i++) f.block(m, Math.max(0, i * w - 0.12), V, Math.min(L, i * w + 0.12), 13.7, 0, 0.09, RAW)
    for (let j = 0; j <= 4; j++) f.block(m, 0, V + j * pitch - 0.02, L, V + 0.2 + j * pitch, 0, j ? 0.1 : 0.22, RAW)
    f.block(m, -0.1, 13.72, L + 0.1, 13.9, -0.3, 0.45, TIN)
    // the ground floor stands back behind four posts
    const g = recess(out, f, 0, -0.35, L, V, 0.75, RAW, { mat: 'concrete', tint: '#77736b' })
    for (let i = 0; i < n; i++) {
      const a = i * w + 0.2
      g.block(m, a, 0.35, a + w - 0.4, 2.85, 0, 0.05, { mat: 'paint', tint: ['#6e7774', '#7d8480', '#6a706f', '#7b817c'][i] })
      if (!fine) continue
      for (let u = a + 0.3; u < a + w - 0.5; u += 0.3) g.panel(m, u, 0.4, u + 0.012, 2.8, 0.052, SOOT)
      scrawl(m, g, [a + 0.3, 1.1], 1.7, 1, 0.12 * (i % 2 ? 1 : -1), 0.07, 0.06, ['#a0507f', '#3d4f52', '#b56a9a', '#5b8a86'][i])
      scrawl(m, g, [a + 0.5, 0.8], 1.3, 0.6, 0, 0.03, 0.064, '#d8d4cc')
    }
    for (let i = 0; i <= n; i++) f.block(m, Math.max(0, i * w - 0.17), -0.35, Math.min(L, i * w + 0.17), V, -0.3, 0.04, RAW)
    f.block(out.hit, 0, -0.35, L, V, -0.75, -0.6, 'plain')
  }
  // one long roof over two houses: orange brick, then yellow brick over shops
  const [P, Q, R]: V2[] = [
      [90.29, 190.79],
      [84.19, 177.05],
      [78.5, 164.23],
    ],
    tile: Paint = { mat: TILE, tint: '#8a4c3c' }
  out.put(
    house(PLANS.flachC, { style: 'block-60s', wall: { mat: 'plaster', tint: '#a8a294' }, roof: 'roof-flat', shop: [] }, [[P, Q]], fine),
    [0, 0, 0],
  )
  {
    const brick = clinker('#bd8b70'),
      up = clinker('#bd8b70', true),
      { f, L } = line(P, Q, 59.5)
    body(out, P, Q, { depth: 11.6, foot: 59, eave: 73.3, ridge: 78.8, at: 6.2, back: 73.2, wall: brick, roof: tile }, fine)
    const tall = windows(W(0.98, 1.95, brick, { lintel: up, shutter: '#e4e3dc' }), fine),
      win = windows(W(0.98, 1.6, brick, { lintel: up, shutter: '#e4e3dc' }), fine),
      pair = windows(W(1.55, 1.6, brick, { lintel: up, sashes: [1, 1] }), fine),
      us = axes(0.3, 9.6, 6),
      vs = [4.95, 7.85, 10.75]
    skin(
      out,
      f,
      rect(0, -0.35, L, 13.85),
      brick,
      [
        ...rows(tall, us, [1.75], 0.6, 3),
        win(10.55, 3.3),
        gap(10.0, 0.15, 11.1, 2.3),
        ...rows(win, [...us, 10.55], vs, 0.15, 4),
        pair(13.15, 4.0),
        ...rows(pair, [13.15], [7.0, 9.95]),
        gap(11.9, 0, 14.5, 2.5),
      ],
      fine,
      0,
      0.4,
    )
    door(out, f, 10.55, 0.15, 1.1, 2.1, SANDSTONE, { mat: 'wood', tint: '#7a5a34' }, fine, true)
    // a little roof of copper over the door
    m.face([f.at(9.8, 2.6, 0.55), f.at(11.3, 2.6, 0.55), f.at(11.15, 2.85, 0), f.at(9.95, 2.85, 0)], { mat: 'copper', tint: '#7d8f78' })
    f.block(m, 9.8, 2.55, 11.3, 2.6, 0, 0.55, { mat: 'copper', tint: '#6d7c69' })
    const g = recess(out, f, 11.9, 0, 14.5, 2.5, 0.22, brick, { mat: 'concrete', tint: '#8c877c' })
    for (let i = 0; i < 4; i++) g.block(m, i * 0.65 + 0.01, 0.03, i * 0.65 + 0.64, 2.48, 0, 0.04, { mat: 'paint', tint: '#dfddd3' })
    if (fine) {
      letters(out, g, 1.3, 1.5, 1.9, 0.16, 'AUSFAHRT FREIHALTEN', '#55585a', 0.05)
      cellar(
        out,
        f,
        us.filter((_, i) => i % 2 === 0),
        0.3,
        0.85,
        0.7,
      )
      pipe(out, f, 14.85, 13.3, 0)
    }
    // a long dormer hung with tiles
    dormer(out, f, 1.5, 9.5, 73.3 - 59.5, (78.8 - 73.3) / 6.2, tile, fine, 5)
  }
  {
    const brick = clinker('#bba67e'),
      { f, L } = line(Q, R, 59.45)
    body(out, Q, R, { depth: 12, foot: 59, eave: 73.1, ridge: 78.8, at: 6.2, back: 73.2, wall: brick, roof: tile }, fine)
    const win = windows(W(1.55, 1.6, brick, { sashes: [1, 1], sill: { mat: 'stone', tint: '#a49c8a' } }), fine),
      one = windows(W(1.0, 1.6, brick, { sill: { mat: 'stone', tint: '#a49c8a' } }), fine),
      vs = [4.75, 7.6, 10.45]
    skin(
      out,
      f,
      rect(0, 3.95, L, 13.7),
      brick,
      [...rows(one, [1.2, 2.5], vs), ...rows(win, [4.6, 6.9, 9.2, 11.5], vs, 0), ...rows(one, [13.2], vs)],
      fine,
      0,
      0.35,
    )
    front(
      out,
      Q,
      R,
      59.45,
      {
        top: 3.95,
        wall: { mat: 'paint', tint: '#b7bab8' },
        list: [
          shop({ u0: 0.5, u1: 3.9, h: 2.8, cols: [[0, 'show']], goods: 'food', wall: '#a7843f', lamps: true }, fine),
          shop(
            {
              u0: 4.35,
              u1: 8.4,
              h: 2.8,
              cols: [
                [0, 'show'],
                [1, 'leaf'],
              ],
              goods: 'food',
              wall: '#a7843f',
              lamps: true,
            },
            fine,
          ),
          shop(
            {
              u0: 8.9,
              u1: 13.5,
              h: 2.8,
              cols: [
                [1, 'leaf'],
                [0, 'show'],
                [0, 'show'],
              ],
              goods: 'cloth',
              wall: '#8b8f93',
              lamps: true,
            },
            fine,
          ),
        ],
      },
      fine,
    )
    board(out, f, 0.4, 8.5, 2.95, 3.75, 0.14, PLASTIC, 'Falafel & Mehr', '#4c7a5a', fine)
    board(out, f, 8.8, 13.7, 2.95, 3.75, 0.14, { mat: 'paint', tint: '#3c3a55' }, 'Änderungsschneiderei', '#e8e6ef', fine, 0.42)
    flag(out, f, 0.15, 3.2, 4.1, 0.9, PLASTIC, 'IMBISS', '#4c7a5a', fine)
    if (fine) pipe(out, f, 13.95, 13.2, 0)
  }
}
/** A long low dormer with windows in a row. */
function dormer(
  out: Part,
  f: Face,
  u0: number,
  u1: number,
  eave: number,
  tan: number,
  p: Paint,
  fine: boolean,
  n: number,
  lid: Paint = { mat: TILE, tint: '#6b4438' },
) {
  const m = out.m,
    d0 = 0.9,
    v0 = eave + d0 * tan - 0.15,
    v1 = v0 + 1.55,
    d1 = Math.min((v1 - eave) / tan, 5.6),
    g = new Face(f.at(u0, 0, -d0), f.n, f.t)
  g.panel(m, 0, v0, u1 - u0, v1, 0, p)
  m.face([f.at(u0, v0, -d0), f.at(u0, v1, -d0), f.at(u0, v1, -d1)], p)
  m.face([f.at(u1, v0, -d0), f.at(u1, v1, -d1), f.at(u1, v1, -d0)], p)
  f.block(m, u0 - 0.15, v1, u1 + 0.15, v1 + 0.12, -d1 - 0.2, -d0 + 0.2, lid)
  for (const u of axes(0, u1 - u0, n))
    out.panes.add(
      g,
      u - 0.6,
      v0 + 0.2,
      u + 0.6,
      v1 - 0.12,
      0.02,
      { w: 1.2, h: 1.2, sill: 0, sashes: 2, transom: 0, bars: [1, 1], frame: FRAME, fw: 0.09, deep: 0.04, arch: 0, room: 'home' },
      u % 1,
    )
  if (fine) for (const u of axes(0, u1 - u0, n)) g.block(m, u - 0.66, v0 + 0.14, u + 0.66, v0 + 0.2, 0, 0.07, ZINC)
}

// ---- west side, north: the house for culture with its tiled ground floor, teal windows and ivy on trellises
function culture(out: Part, fine: boolean) {
  const S: V2 = [79.46, 190.97],
    M: V2 = [86.35, 206.49],
    N: V2 = [91.31, 217.65],
    pale: Paint = { mat: 'plaster', tint: '#cfcabc' }
  // The survey puts one large hip roof over house and yard. Aerial picture and height model show a ridge along the street, a ladder of dormers
  // on both sides, and flat roofs with a hall of glass in the yard.
  const TAN: Paint = { mat: TILE, tint: '#8d6d5b' },
    LID: Paint = { mat: 'metal', tint: '#cfd1cd' },
    [EAVE, RIDGE] = [70.95, 77.1]
  body(out, S, N, { depth: 12, foot: 59.2, eave: EAVE, ridge: RIDGE, at: 6.2, back: 73.4, wall: pale, roof: TAN }, fine)
  {
    const { f: g } = line(S, N, 0),
      w = new Face(g.at(0, 0, -12), [-g.n[0], -g.n[1], 0], [-g.t[0], -g.t[1], 0])
    for (const u of [6.3, 8.8, 11.35, 19.5, 21.95, 24.6]) dormer(out, g, u - 0.85, u + 0.85, EAVE, (RIDGE - EAVE) / 6.2, LID, fine, 1, LID)
    for (const u of [3.4, 6, 8.5, 22, 24.4, 26.8]) dormer(out, w, -u - 0.8, -u + 0.8, 73.4, (RIDGE - 73.4) / 5.8, LID, fine, 1, LID)
    // the fire wall between both halves and the box behind it
    out.m.face([g.at(13.5, EAVE, 0.3), g.at(13.5, RIDGE + 0.5, -6.2), g.at(13.5, EAVE, -6.2)], pale)
    out.m.face([g.at(13.3, EAVE, 0.3), g.at(13.3, EAVE, -6.2), g.at(13.3, RIDGE + 0.5, -6.2)], pale)
    out.m.face(
      [g.at(13.3, EAVE + 0.3, 0.3), g.at(13.5, EAVE + 0.3, 0.3), g.at(13.5, RIDGE + 0.5, -6.2), g.at(13.3, RIDGE + 0.5, -6.2)],
      LID,
    )
    g.block(out.m, 13.5, 70, 19, 76.9, -12.1, -6.9, pale)
    const yard: V2[] = [
      [60.18, 208.08],
      [71.6, 203.01],
      [80.4, 222.6],
      [71.33, 226.72],
      [68.97, 227.76],
    ]
    prism(out.m, yard, 59.2, 64.6, pale, { mat: 'roof-flat', tint: '#77746b' })
    prism(out.hit, yard, 59.2, 64.6, 'plain')
    prism(
      out.m,
      [
        [68.4, 210.4],
        [72.6, 208.5],
        [76.9, 217.8],
        [72.7, 219.7],
      ],
      64.6,
      67.5,
      { mat: 'metal', tint: '#8fa5ad' },
      { mat: 'lacquer', tint: '#8fb0bd' },
    )
  }
  const m = out.m,
    TILES: Paint = { mat: 'paving-small', tint: '#d6c299', uv: 0.8 },
    TEAL: Paint = { mat: 'paint', tint: '#2e7378' },
    WOOD: Paint = { mat: 'paint', tint: '#6b5138' },
    SLATE: Paint = { mat: 'roof-slate', tint: '#5d5a5c' },
    { f, L } = line(S, M, 59.62),
    show = (u0: number, u1: number, p: Paint, seed: number) =>
      gridAt(
        {
          w: u1 - u0,
          h: 2.75,
          cols: [0, 1, 2].map((): [number, [number, Field][]] => [
            0,
            [
              [0, 'glass'],
              [0.6, 'glass'],
            ],
          ]),
          frame: p,
          e: 0.07,
          deep: 0.22,
          side: TILES,
          sill: { mat: 'stone', tint: '#9a8c70' },
          room: 'hall',
          seed,
        },
        fine,
      )(u0, 1.35),
    bandOf = (w: number, n: number, seed: number) =>
      gridAt(
        {
          w,
          h: 1.85,
          cols: Array.from({ length: n }, (): [number, [number, Field][]] => [0, [[0, 'glass']]]),
          frame: TEAL,
          e: 0.08,
          deep: 0.12,
          side: TEAL,
          room: 'office',
          seed,
        },
        fine,
      )
  // ground floor
  front(
    out,
    S,
    M,
    59.62,
    {
      top: 4.85,
      wall: TILES,
      list: [
        gap(0.6, 0, 3.3, 3.5),
        shop(
          {
            u0: 4.0,
            u1: 6.3,
            h: 3.6,
            cols: [
              [0, 'leaf'],
              [0, 'glass'],
            ],
            over: 0.8,
            frame: TEAL,
            room: 'hall',
          },
          fine,
        ),
        show(7.1, 9.8, TEAL, 1),
        shop({ u0: 10.6, u1: 12.2, h: 3.7, cols: [[0, 'leaf']], over: 1.1, frame: WOOD, room: 'hall' }, fine),
        show(13.0, L - 0.7, WOOD, 2),
      ],
    },
    fine,
  )
  recess(out, f, 0.6, 0, 3.3, 3.5, 5, { mat: 'plaster', tint: '#45413d' }, { mat: 'paving', tint: '#7c766d' }).panel(
    m,
    0,
    0,
    2.7,
    3.5,
    0.01,
    { mat: 'paint', tint: '#232120' },
  )
  // upper floors: bands of teal windows over slate, a slab of concrete below them
  const long = bandOf(L - 1.0, 11, 3)
  skin(
    out,
    f,
    rect(0, 4.85, L, 13.2),
    SLATE,
    [5.95, 9.0].map(v => long(0.5, v)),
    fine,
    0,
    0.3,
  )
  skin(out, new Face(f.at(0, 0, 0), f.n, f.t), rect(0, 13.2, L, 13.25), SLATE, [], fine)
  f.block(m, 0.3, 4.72, L - 0.2, 4.92, 0, 1.05, { mat: 'concrete', tint: '#a39f93' })
  f.block(m, 0.3, 4.92, L - 0.2, 5.3, 0.98, 1.05, { mat: 'concrete', tint: '#98948a' })
  f.block(m, 0, 11.35, L, 11.55, 0, 0.1, { mat: 'concrete', tint: '#a39f93' })
  f.block(m, -0.1, 11.0, L + 0.1, 11.2, -0.2, 0.5, TIN)
  flag(out, f, 1.0, 6.0, 9.6, 0.75, TEAL, 'STUDIO', '#e9ece6', fine, 0.1)
  flag(out, f, 11.4, 6.2, 11, 0.9, { mat: 'paint', tint: '#a92c33' }, 'PIZZA', '#f1e4df', fine, 1.1)
  board(out, f, 9.9, 12.9, 4.0, 4.65, 0.5, { mat: 'paint', tint: '#a92c33' }, 'Trattoria', '#f1e4df', fine)
  // what follows: tiles below, above them strips of white and brick over two garages
  const g = line(M, N, 59.64),
    brick = clinker('#ac7661'),
    white: Paint = { mat: 'plaster', tint: '#dbd7cc' },
    win = windows(W(1.3, 1.55, white, { sashes: [1, 1] }), fine)
  front(
    out,
    M,
    N,
    59.64,
    { top: 4.85, wall: TILES, list: [show(0.8, 3.6, WOOD, 5), show(4.4, 6.4, WOOD, 6), gap(7.1, 0, 9.4, 2.6), gap(9.7, 0, 12.0, 2.6)] },
    fine,
  )
  skin(out, g.f, rect(0, 4.85, g.L, 12.1), brick, rows(win, axes(0.2, g.L - 0.2, 5), [5.6, 8.6], 0), fine)
  for (let i = 0; i <= 5; i++) g.f.block(m, 0.1 + (i * (g.L - 0.5)) / 5, 4.85, 0.4 + (i * (g.L - 0.5)) / 5, 12.0, 0, 0.06, white)
  for (const v of [4.8, 8.0, 11.0]) g.f.block(m, 0, v, g.L, v + 0.18, 0, 0.07, white)
  g.f.block(m, -0.05, 11.95, g.L + 0.05, 12.15, -0.2, 0.5, TIN)
  for (const u of [7.1, 9.7]) {
    const b = recess(out, g.f, u, 0, u + 2.3, 2.6, 0.25, TILES, { mat: 'concrete', tint: '#8c877c' })
    for (let i = 0; i < 5; i++) b.block(m, 0.01, 0.03 + i * 0.51, 2.29, 0.52 + i * 0.51, 0, 0.03, { mat: 'paint', tint: '#b9b6aa' })
  }
  if (fine) {
    for (const [h, u] of [
      [f, 6.7],
      [f, 10.2],
      [f, 12.6],
      [g.f, 0.4],
      [g.f, 4.0],
      [g.f, 6.75],
    ] as const) {
      // a trellis on a pier, ivy all over it
      creeper(
        out,
        h,
        [
          [u, 0.35, 0.22, 0.34],
          [u - 0.03, 0.95, 0.2, 0.33],
          [u + 0.04, 1.55, 0.2, 0.32],
          [u, 2.1, 0.17, 0.27],
        ],
        fine,
        ['#4f6e3a', '#5d7d45', '#436232', '#6b8a50'],
      )
    }
    cellar(out, f, [8.45, 14.5], 0.35, 1.3, 0.6)
    pipe(out, g.f, 0.12, 11.9, 0, 0.5)
  }
}

// ---- east side, south of the car park
function cream(out: Part, fine: boolean) {
  const [N, S, E]: V2[] = [
      [54.07, 111.82],
      [45.04, 95.7],
      [72.22, 101.65],
    ],
    wall: Paint = { mat: 'plaster', tint: '#ddd5c2' },
    base: Paint = { mat: 'plaster', tint: '#a68c6d' },
    edit: BuildingEdit = {
      style: 'town-plaster',
      wall,
      roof: { mat: TILE, tint: '#b0543c' },
      shop: [],
      floors: 4,
      win: { w: 1.05, h: 1.6, frame: FRAME },
    }
  out.put(
    house(
      PLANS.z60,
      edit,
      [
        [N, S],
        [E, N],
      ],
      fine,
    ),
    [0, 0, 0],
  )
  const { f, L } = line(N, S, 59.62),
    win = windows(W(1.08, 1.75, wall, { deep: 0.2, shutter: '#dcd8cb' }), fine),
    vs = [2.25, 5.35, 8.45, 11.1],
    us = axes(2.9, L, 7),
    stair = windows(W(0.8, 1.9, wall, { deep: 0.2, bars: [3, 5] }), fine)
  skin(
    out,
    f,
    rect(0, 1.45, L, 13.35),
    wall,
    [...rows(win, us, vs, 0.2, 6), stair(1.7, 3.5), stair(1.7, 6.9), stair(1.7, 10.1)].filter(o => o.v < 11.5),
    fine,
    0,
    0.4,
  )
  skin(out, f, rect(0, -0.35, L, 1.45), base, [gap(1.1, 0.3, 2.3, 1.45)], fine, 0.03, 0.2)
  for (const u of [0, L - 0.02]) f.block(out.m, u, -0.35, u + 0.02, 1.45, -0.02, 0.03, base)
  f.block(out.hit, 0, -0.35, L, 5, -0.3, 0, 'plain')
  door(out, f, 1.7, 0.3, 1.2, 1.12, SANDSTONE, { mat: 'wood', tint: '#5b3a26' }, fine)
  // the door is taller than the plinth: its upper half stands in the plaster
  f.block(out.m, 0.85, 1.4, 2.55, 2.75, 0, 0.07, SANDSTONE)
  f.panel(out.m, 1.1, 1.38, 2.3, 2.5, 0.075, { mat: 'wood', tint: '#5b3a26' })
  f.block(out.m, 0.8, 2.72, 2.6, 2.95, 0, 0.13, SANDSTONE)
  f.block(out.m, 0, 13.0, L, 13.3, 0, 0.28, wall)
  f.block(out.m, -0.1, 13.3, L + 0.1, 13.44, -0.2, 0.5, ZINC)
  const n = line(E, N, 59.45),
    two = windows(W(1.1, 1.5, wall, { deep: 0.18, sashes: [1, 1] }), fine)
  skin(out, n.f, rect(0, -0.35, n.L, 13.35), wall, rows(two, [1.8, 4.2, 7.0, 9.4, 12.2, 14.6], [1.6, 4.7, 7.8, 10.7]), fine, 0, 0.4)
  n.f.block(out.hit, 0, -0.35, n.L, 5, -0.3, 0, 'plain')
  n.f.block(out.m, -0.1, 13.3, n.L + 0.1, 13.44, -0.2, 0.4, ZINC)
  if (fine) {
    cellar(
      out,
      f,
      us.filter((_, i) => i % 2 === 0),
      0.3,
      1,
      0.75,
    )
    pipe(out, f, L - 0.2, 13.2, 0)
    scrawl(out.m, f, [3.3, 1.9], 0.9, 0.3, 0, 0.02, 0.006, '#62707a')
  }
}
/** Dark red brick over two houses, with a tall way into the yard behind a red gate. */
function brickRow(out: Part, fine: boolean) {
  const brick = clinker('#93705f'),
    up = clinker('#93705f', true),
    edit: BuildingEdit = { style: 'block-60s', wall: brick, roof: { mat: TILE, tint: '#a4503a' }, shop: [], balconies: 0 },
    dark: BuildingEdit = { ...edit, roof: { mat: TILE, tint: '#5f4a42' } },
    [A, B, C]: V2[] = [
      [42.6, 97.1],
      [35.49, 84.43],
      [28.54, 72.05],
    ],
    m = out.m
  out.put(house(PLANS.s46, edit, [[A, B]], fine), [0, 0, 0])
  for (const p of [PLANS.s38, PLANS.s34, PLANS.s33]) out.put(house(p, dark, [[B, C]], fine), [0, 0, 0])
  const win = windows(W(1.3, 1.45, brick, { lintel: up, sashes: [1, 1], frame: '#ecede9' }), fine),
    small = windows(W(0.85, 1.2, brick, { lintel: up, frame: '#ecede9' }), fine),
    gate = (f: Face, u: number, h: number) => {
      const g = recess(out, f, u - 1.3, 0, u + 1.3, h, 1.4, brick, { mat: 'concrete', tint: '#6d6961' })
      g.block(m, 0, 0, 2.6, 2.6, 0.55, 0.6, { mat: 'paint', tint: '#7c2a30' })
      if (fine)
        for (let i = 1; i < 13; i++) g.block(m, i * 0.2 - 0.012, 0.05, i * 0.2 + 0.012, 2.55, 0.6, 0.62, { mat: 'paint', tint: '#6b2228' })
      g.panel(m, 0, 2.6, 2.6, h, 0.02, SOOT)
    },
    entrance = (f: Face, u: number) => {
      const g = recess(out, f, u - 0.75, 0, u + 0.75, 2.6, 0.8, { mat: 'plaster', tint: '#55565a' }, { mat: 'concrete', tint: '#77736b' })
      g.block(m, 0.2, 0.05, 1.3, 2.3, 0, 0.06, { mat: 'paint', tint: '#4a4d50' })
      out.panes.add(
        g,
        0.4,
        0.9,
        1.1,
        2.1,
        0.08,
        { w: 0.7, h: 1.2, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#3c3e40', fw: 0.05, deep: 0.02, arch: 0, room: 'hall' },
        0.2,
      )
      f.block(m, u - 1, 2.6, u + 1, 2.72, 0, 0.5, { mat: 'concrete', tint: '#6f6c66' })
    }
  const a = line(A, B, 59.74),
    us = axes(0.2, a.L - 0.2, 6),
    V = [2.35, 5.1, 7.85, 10.6, 13.35]
  skin(
    out,
    a.f,
    rect(0, -0.35, a.L, 15.9),
    brick,
    [
      ...rows(
        win,
        us.filter((_, i) => i !== 2 && i !== 4),
        [V[0]],
      ),
      small(us[2], 3.3),
      ...rows(win, us, V.slice(1), 0.1, 8),
      gap(us[2] - 0.75, 0, us[2] + 0.75, 2.6),
      gap(us[4] - 1.3, 0, us[4] + 1.3, 4.55),
    ],
    fine,
    0,
    0.4,
  )
  entrance(a.f, us[2])
  gate(a.f, us[4], 4.55)
  a.f.block(out.hit, 0, -0.35, a.L, 5, -0.3, 0, 'plain')
  a.f.block(m, -0.05, 15.75, a.L, 15.95, -0.2, 0.55, TIN)
  const b = line(B, C, 59.82),
    vs = axes(0.2, b.L - 0.2, 6),
    U = [2.2, 4.9, 7.6, 10.3]
  skin(
    out,
    b.f,
    rect(0, -0.35, b.L, 14.7),
    brick,
    [
      ...rows(
        win,
        vs.filter((_, i) => i !== 1),
        [U[0]],
      ),
      small(vs[1], 3.15),
      ...rows(win, vs, U.slice(1), 0.1, 12),
      ...rows(small, vs, [13.0]),
      gap(vs[1] - 0.75, 0, vs[1] + 0.75, 2.6),
    ],
    fine,
    0,
    0.4,
  )
  entrance(b.f, vs[1])
  b.f.block(out.hit, 0, -0.35, b.L, 5, -0.3, 0, 'plain')
  b.f.block(m, 0, 14.55, b.L + 0.05, 14.75, -1.2, 0.55, TIN)
  if (fine) {
    cellar(out, a.f, [us[0], us[1], us[3], us[5]], 0.5, 0.85, 0.5)
    cellar(out, b.f, [vs[0], vs[2], vs[3], vs[5]], 0.5, 0.85, 0.5)
    pipe(out, b.f, 0.15, 14.5, 0, 0.5)
  }
}
/** White bars with dark shops below, grey plaster with a shop, and the brown house at the corner of Herwarthstraße. */
function southEast(out: Part, fine: boolean) {
  const [C, D, E, F, G, H]: V2[] = [
      [28.54, 72.05],
      [23.06, 62.29],
      [19.49, 55.93],
      [15.72, 49.22],
      [10.16, 39.31],
      [24.62, 31.13],
    ],
    m = out.m,
    white: Paint = { mat: 'plaster', tint: '#dad8d0' },
    brown = clinker('#92705f'),
    slate: Paint = { mat: 'roof-slate', tint: '#53565a' }
  {
    out.put(house(PLANS.s31, { style: 'block-60s', wall: white, roof: slate, shop: [] }, [[C, D]], fine), [0, 0, 0])
    const { f, L } = line(C, D, 59.9),
      n = 4,
      w = L / n,
      win = windows(W(w - 0.75, 1.6, white, { sashes: [1, 1], deep: 0.2 }), fine)
    skin(
      out,
      f,
      rect(0, 3.7, L, 14.75),
      brown,
      rows(win, axes(0, L, n), [4.75, 7.5, 10.2, 12.75].slice(0, 4), 0).map(o => o),
      fine,
    )
    for (let i = 0; i <= n; i++) f.block(m, Math.max(0, i * w - 0.28), 3.7, Math.min(L, i * w + 0.28), 14.7, 0, 0.16, white)
    for (const v of [3.7, 6.5, 9.25, 11.95, 14.5]) f.block(m, 0, v, L, v + 0.24, 0, 0.14, white)
    front(
      out,
      C,
      D,
      59.9,
      {
        top: 3.7,
        wall: { mat: 'paint', tint: '#2c2e30' },
        list: [
          shop(
            {
              u0: 0.4,
              u1: 5.2,
              h: 2.9,
              cols: [
                [0, 'show'],
                [1, 'leaf'],
                [0, 'show'],
              ],
              goods: 'books',
              wall: '#8f8878',
              lamps: true,
            },
            fine,
          ),
          shop(
            {
              u0: 5.8,
              u1: L - 0.4,
              h: 2.9,
              cols: [
                [0, 'show'],
                [0, 'show'],
                [1, 'leaf'],
              ],
              goods: 'cloth',
              wall: '#77736b',
              lamps: true,
            },
            fine,
          ),
        ],
      },
      fine,
    )
    board(out, f, 0.4, 5.2, 3.0, 3.55, 0.1, { mat: 'paint', tint: '#3a3d3f' }, 'Antiquariat', '#d9cfb6', fine)
    f.block(m, 0, 14.7, L, 14.86, -0.3, 0.5, TIN)
  }
  {
    const grey: Paint = { mat: 'plaster', tint: '#8f8d88' },
      edit: BuildingEdit = { style: 'block-60s', wall: grey, roof: slate, shop: [] }
    for (const p of [PLANS.s30, PLANS.s29, PLANS.s28]) out.put(house(p, edit, [[D, F]], fine), [0, 0, 0])
    const { f, L } = line(D, F, 59.98),
      win = windows(W(1.5, 1.5, grey, { sashes: [1, 1], deep: 0.16 }), fine)
    skin(out, f, rect(0, 3.9, L, 15.1), grey, rows(win, axes(0.3, L - 0.3, 6), [4.9, 7.65, 10.4, 13.0], 0.1, 5), fine, 0, 0.7)
    f.block(m, 0, 3.75, L, 3.98, 0, 0.55, { mat: 'concrete', tint: '#7f7c75' })
    f.block(m, 0, 15.0, L, 15.2, -3, 0.45, TIN)
    f.block(out.m, 0, 15.0, L, 15.06, -3.2, -2.9, TIN)
    front(
      out,
      D,
      F,
      59.98,
      {
        top: 3.9,
        wall: grey,
        list: [
          shop(
            {
              u0: 0.5,
              u1: 5.1,
              h: 2.85,
              cols: [
                [0, 'show'],
                [0, 'show'],
                [1, 'leaf'],
              ],
              goods: 'food',
              wall: '#6d8a55',
              lamps: true,
              frame: PLASTIC,
            },
            fine,
          ),
          gap(5.9, 0, 7.1, 2.6),
          shop(
            {
              u0: 7.9,
              u1: L - 0.5,
              h: 2.85,
              cols: [
                [0, 'show'],
                [1, 'leaf'],
                [0, 'show'],
                [0, 'show'],
              ],
              goods: 'pots',
              wall: '#8f8878',
              lamps: true,
            },
            fine,
          ),
        ],
      },
      fine,
    )
    recess(out, f, 5.9, 0, 7.1, 2.6, 0.9, grey, { mat: 'concrete', tint: '#77736b' }).panel(m, 0.1, 0.05, 1.1, 2.3, 0.02, {
      mat: 'paint',
      tint: '#4a4440',
    })
    board(out, f, 0.4, 5.2, 2.95, 3.6, 0.12, { mat: 'paint', tint: '#5b9a44' }, 'Spätkauf', '#f3f3ea', fine)
    board(out, f, 7.8, L - 0.4, 2.95, 3.6, 0.12, { mat: 'paint', tint: '#2d5f9a' }, 'Fahrradladen', '#eef1f4', fine)
  }
  {
    const mud: Paint = { mat: 'plaster', tint: '#94857a' }
    out.put(
      house(
        PLANS.hw5,
        { style: 'block-60s', wall: mud, roof: 'roof-flat', shop: [] },
        [
          [F, G],
          [G, H],
        ],
        fine,
      ),
      [0, 0, 0],
    )
    for (const [a, b, n, seed] of [
      [F, G, 5, 1],
      [G, H, 7, 2],
    ] as [V2, V2, number, number][]) {
      const { f, L } = line(a, b, 60.05),
        win = windows(W(1.45, 1.55, mud, { sashes: [1, 1], shutter: '#c9c4ba' }), fine),
        low = windows(W(1.05, 2.05, brown, { shutter: '#c9c4ba' }), fine),
        us = axes(0.3, L - 0.3, n)
      skin(out, f, rect(0, 3.55, L, 15.6), mud, rows(win, us, [4.45, 7.25, 10.05, 12.85], 0.15, seed), fine, 0, 0.6)
      front(
        out,
        a,
        b,
        60.05,
        {
          top: 3.55,
          wall: brown,
          list:
            seed === 1
              ? rows(low, axes(1, L - 1, 6), [1.05], 0.8, 7)
              : [
                  ...rows(low, axes(0.5, 6, 3), [1.05], 0.6, 8),
                  shop(
                    {
                      u0: 7,
                      u1: 15.8,
                      h: 2.85,
                      cols: [
                        [0, 'show'],
                        [0, 'show'],
                        [1, 'leaf'],
                        [0, 'show'],
                        [0, 'show'],
                      ],
                      goods: 'books',
                      wall: '#9a9488',
                      lamps: true,
                    },
                    fine,
                  ),
                ],
        },
        fine,
      )
      f.block(m, 0, 3.5, L, 3.62, 0, 0.05, { mat: 'concrete', tint: '#8a857b' })
      f.block(m, 0, 15.5, L, 15.72, -0.3, 0.1, TIN)
      if (seed === 2) board(out, f, 7, 15.8, 3.0, 3.5, 0.08, { mat: 'paint', tint: '#4b4f58' }, 'Lernstube', '#e6e6e0', fine)
      if (fine) pipe(out, f, 0.2, 15.4, 0, 0.12)
    }
  }
}

// ---- west side, south of Windthorststraße
/** Yellow and white plaster of 1900: strips of quoins, pairs of windows in carved frames, an oriel, a cornice on brackets. */
function yellow(out: Part, fine: boolean) {
  const [S, N]: V2[] = [
      [22.28, 81.32],
      [31.04, 96.89],
    ],
    m = out.m,
    wall: Paint = { mat: 'plaster', tint: '#e5d68f' },
    trim: Paint = { mat: 'plaster', tint: '#e6e3da' },
    edit: BuildingEdit = {
      style: 'altbau-plaster',
      wall: { mat: 'plaster', tint: '#cfc8b4' },
      roof: { mat: 'roof-slate', tint: '#55585b' },
      shop: [],
    }
  out.put(house(PLANS.w18, edit, [[S, N]], fine), [0, 0, 0])
  const { f, L } = line(S, N, 59.75),
    win = windows(W(0.98, 1.95, trim, { light: 0.55, deep: 0.16 }), fine),
    vs = [1.75, 5.6, 9.1, 12.4],
    pairs = [3.0, 6.4, 11.5],
    oriel = 15.3,
    singles = [1.1, 8.75],
    list = [
      ...pairs.flatMap(u => vs.map((v, j) => [win(u - 0.62, v), win(u + 0.62, v), j]).flatMap(q => q.slice(0, 2) as Opening[])),
      ...singles.flatMap(u => vs.slice(u === 8.75 ? 1 : 0).map(v => win(u, v))),
      gap(8.1, 0, 9.4, 3.1),
      win(oriel - 0.62, vs[0]),
      win(oriel + 0.62, vs[0]),
    ]
  skin(out, f, rect(0, -0.35, L, 15.35), wall, list, fine, 0, 0.35)
  f.block(out.hit, 0, -0.35, L, 5, -0.3, 0, 'plain')
  f.block(m, 0, -0.35, 8.1, 1.0, 0, 0.06, trim)
  f.block(m, 9.4, -0.35, L, 1.0, 0, 0.06, trim)
  const g = recess(out, f, 8.1, 0, 9.4, 3.1, 0.5, trim, { mat: 'stone', tint: '#8f8a80' })
  g.panel(m, 0, 0.3, 1.3, 2.5, 0.02, { mat: 'wood', tint: '#4b3626' })
  out.panes.add(
    g,
    0.05,
    2.5,
    1.25,
    3.05,
    0.02,
    { w: 1.2, h: 0.55, sill: 0, sashes: 2, transom: 0, bars: [1, 1], frame: '#4b3626', fw: 0.05, deep: 0.02, arch: 0, room: 'hall' },
    0.1,
  )
  // quoins at both ends and between the two halves, a band over every storey
  for (const [a, b] of [
    [0, 0.5],
    [7.55, 8.0],
    [9.5, 9.95],
    [L - 0.5, L],
  ])
    for (let v = 1.0, i = 0; v < 14.4; v += 0.44, i++) f.block(m, a, v + 0.015, b, v + 0.425, 0, 0.05, trim)
  for (const v of [4.35, 8.1, 11.6]) f.block(m, 0, v, L, v + 0.2, 0, 0.1, trim)
  // carved fields under the windows and little gables over them
  for (const u of pairs)
    vs.forEach((v, j) => {
      for (const s of [-1, 1]) f.block(m, u + s * 1.22 - 0.1, v - 0.1, u + s * 1.22 + 0.1, v + 2.15, 0, 0.07, trim)
      f.block(m, u - 0.1, v - 0.1, u + 0.1, v + 2.15, 0, 0.07, trim)
      f.block(m, u - 1.4, v + 2.12, u + 1.4, v + 2.34, 0, 0.14, trim)
      f.block(m, u - 1.35, v - 0.22, u + 1.35, v - 0.08, 0, 0.12, trim)
      if (!fine || !j) return
      for (const s of [-0.62, 0.62]) {
        f.block(m, u + s - 0.44, v - 0.92, u + s + 0.44, v - 0.3, 0, 0.045, trim)
        f.block(m, u + s - 0.22, v - 0.76, u + s + 0.22, v - 0.46, 0.045, 0.1, trim)
      }
      if (j === 1) {
        const p = (t: number, r: number): V2 => [u + Math.cos(t) * r * 1.3, v + 2.34 + Math.sin(t) * r * 0.5],
          bow = (r: number) => Array.from({ length: 11 }, (_, k) => p((k / 10) * Math.PI, r))
        prismOn(out, f, bow(1), 0, 0.14, trim)
        prismOn(out, f, bow(0.45), 0.14, 0.2, trim)
      }
    })
  // the oriel: three sides, from the first floor up to the cornice
  bay(out, f, oriel, 4.6, 15.0, 2.7, 0.75, wall, trim, [5.6, 9.1, 12.4], fine)
  f.block(m, -0.05, 14.5, L + 0.05, 14.72, 0, 0.12, trim)
  f.block(m, -0.1, 15.05, L + 0.1, 15.3, 0, 0.55, trim)
  f.block(m, -0.1, 15.3, L + 0.1, 15.42, -0.2, 0.68, ZINC)
  if (fine) {
    for (let u = 0.3; u < L; u += 0.62) f.block(m, u - 0.08, 14.74, u + 0.08, 15.05, 0, 0.42, trim)
    pipe(out, f, 0.1, 15.2, 0, 0.6)
    pipe(out, f, L - 0.1, 15.2, 0, 0.6)
  }
}
/** A flat shape on the wall, as thick as d1 − d0. The ring runs clockwise or not, both will do. */
function prismOn(out: Part, f: Face, ring: readonly V2[], d0: number, d1: number, p: Paint) {
  const a =
    ring.reduce((s, q, i) => s + q[0] * ring[(i + 1) % ring.length][1] - q[1] * ring[(i + 1) % ring.length][0], 0) > 0
      ? ring
      : [...ring].reverse()
  out.m.face(
    a.map(([u, v]) => f.at(u, v, d1)),
    p,
  )
  a.forEach((q, i) => {
    const r = a[(i + 1) % a.length]
    out.m.face([f.at(q[0], q[1], d0), f.at(r[0], r[1], d0), f.at(r[0], r[1], d1), f.at(q[0], q[1], d1)], p)
  })
}
/** An oriel with three sides, its middle at u, a cone of stone under it. */
function bay(
  out: Part,
  f: Face,
  u: number,
  v0: number,
  v1: number,
  w: number,
  reach: number,
  wall: Paint,
  trim: Paint,
  vs: readonly number[],
  fine: boolean,
) {
  const m = out.m,
    P: V2[] = [
      [u - w / 2, 0],
      [u - w / 2 + reach * 0.75, reach],
      [u + w / 2 - reach * 0.75, reach],
      [u + w / 2, 0],
    ],
    at = (q: V2, v: number, k = 1): V3 => f.at(u + (q[0] - u) * k, v, q[1] * k)
  for (let i = 0; i < 3; i++) {
    const [a, b] = [P[i], P[i + 1]],
      [x, y] = [f.at(a[0], 0, a[1]), f.at(b[0], 0, b[1])],
      { f: g, L } = line([x[0], x[1]], [y[0], y[1]], f.o[2]),
      win = windows(W(i === 1 ? 1.0 : 0.52, 1.95, trim, { light: 0.55, deep: 0.1 }), fine)
    skin(
      out,
      g,
      rect(0, v0, L, v1),
      wall,
      vs.map(v => win(L / 2, v)),
      fine,
      0,
      0.3,
    )
    for (const v of [v0, ...vs.slice(1).map(v => v - 1.0), v1 - 0.25]) g.block(m, 0, v, L, v + 0.22, 0, 0.08, trim)
    // the foot, drawn in
    m.face([at(a, v0 - 0.75, 0.35), at(b, v0 - 0.75, 0.35), at(b, v0, 1), at(a, v0, 1)], trim)
  }
  m.face(P.map(q => at(q, v0 - 0.75, 0.35)).reverse(), trim)
  m.face([at(P[0], v1, 1.06), at(P[1], v1, 1.06), at(P[2], v1, 1.06), at(P[3], v1, 1.06)], ZINC)
}
/** Sandstone below with five round arches, pale strips and an oriel above. */
function arches(out: Part, fine: boolean) {
  const [S, N]: V2[] = [
      [33.55, 101.36],
      [39.91, 112.67],
    ],
    m = out.m,
    stone: Paint = { mat: 'dressed', tint: '#b8a180' },
    pale: Paint = { mat: 'plaster', tint: '#d3d0c8' },
    sand: Paint = { mat: 'stone', tint: '#aa9a80' },
    edit: BuildingEdit = {
      style: 'altbau-plaster',
      wall: { mat: 'plaster', tint: '#c9c2b2' },
      roof: { mat: 'roof-flat', tint: '#8f938f' },
      shop: [],
    }
  out.put(house(PLANS.w29, edit, [[S, N]], fine), [0, 0, 0])
  const { f, L } = line(S, N, 59.58),
    arc = arched(1.25, 2.55, 0.625, sand, fine),
    way = arched(1.5, 3.3, 0.75, sand, fine, { deep: 0.9, room: 'hall', frame: '#4c3a2a', transom: 0.7 }),
    us = [1.3, 3.5, 5.7, 7.9],
    win = windows(W(0.92, 1.95, pale, { light: 0.55, deep: 0.16 }), fine),
    vs = [5.5, 8.85, 12.1, 15.2],
    up = [1.0, 2.25, 7.3, 8.55, 10.4, 11.65]
  skin(out, f, rect(0, -0.35, L, 4.75), stone, [...us.map(u => arc(u, 1.75)), way(11.2, 0.35)], fine, 0, 0.5)
  f.block(out.hit, 0, -0.35, L, 5, -0.3, 0, 'plain')
  skin(out, f, rect(0, 4.75, L, 19.1), pale, rows(win, up, vs), fine, 0, 0.45)
  f.block(m, 0, 4.55, L, 4.85, 0, 0.22, sand)
  f.block(m, 0, -0.35, 10.3, 1.2, 0, 0.08, stone)
  f.block(m, 0, 1.2, 10.3, 1.34, 0, 0.14, sand)
  if (fine) {
    for (const u of us) {
      f.block(m, u - 0.62, 0.35, u + 0.62, 1.05, 0.08, 0.11, sand)
      // stones round the arches, every second one a little longer
      for (let k = 0; k < 9; k++) {
        const a = Math.PI - (k / 9) * Math.PI - 0.01,
          b = Math.PI - ((k + 1) / 9) * Math.PI + 0.01,
          r = k % 2 ? 0.95 : 0.88,
          p = (t: number, e: number): V2 => [u + Math.cos(t) * e, 3.675 + Math.sin(t) * e]
        prismOn(out, f, [p(a, 0.64), p(b, 0.64), p(b, r), p(a, r)], 0, 0.05, sand)
      }
    }
    cellar(
      out,
      f,
      us.map(u => u),
      -0.02,
      0.9,
      0.32,
    )
  }
  // strips of stone between the windows from the cornice down
  for (const u of [0.25, 1.62, 2.95, 6.6, 7.92, 9.25, 9.75, 11.02, 12.35]) f.block(m, u - 0.13, 4.85, u + 0.13, 18.3, 0, 0.07, sand)
  for (const v of vs) for (const u of up) f.block(m, u - 0.48, v - 0.95, u + 0.48, v - 0.2, 0, 0.035, sand)
  bay(
    out,
    f,
    4.8,
    5.1,
    17.7,
    2.9,
    0.85,
    pale,
    sand,
    vs.slice(0, 4).map(v => v),
    fine,
  )
  f.block(m, -0.05, 18.35, L + 0.05, 18.6, 0, 0.25, sand)
  f.block(m, -0.1, 19.0, L + 0.1, 19.25, -0.3, 0.6, pale)
  f.block(m, -0.1, 19.25, L + 0.1, 19.45, -0.3, 0.72, ZINC)
  // steps and the lantern by the door
  f.block(m, 10.3, -0.35, 12.1, 0.17, 0, 0.65, sand)
  f.block(m, 10.3, 0.17, 12.1, 0.34, 0, 0.33, sand)
  if (fine) pipe(out, f, L - 0.12, 19.1, 0, 0.65)
}
/** Warm cream plaster, an oriel, and a large round window towards the lane beside it. */
function corner(out: Part, fine: boolean) {
  const [S, N, W2]: V2[] = [
      [39.91, 112.67],
      [46.4, 124.21],
      [35.34, 130.43],
    ],
    m = out.m,
    wall: Paint = { mat: 'plaster', tint: '#e5d1ab' },
    plinth: Paint = { mat: 'stone', tint: '#b9a57f' },
    edit: BuildingEdit = { style: 'town-plaster', wall, roof: { mat: 'roof-slate', tint: '#7c8280' }, shop: [] }
  out.put(
    house(
      PLANS.w37,
      edit,
      [
        [S, N],
        [N, W2],
      ],
      fine,
    ),
    [0, 0, 0],
  )
  out.put(house(PLANS.w37b, edit, [], fine), [0, 0, 0])
  const { f, L } = line(S, N, 59.48),
    win = windows(W(1.05, 1.7, wall, { deep: 0.2 }), fine),
    vs = [2.25, 5.7, 9.0, 12.15]
  skin(
    out,
    f,
    rect(0, 1.55, L, 15.0),
    wall,
    [...rows(win, [1.3, 3.7, 6.2, 8.9, 11.6], [vs[0]]), ...rows(win, [1.3, 3.7, 6.2], vs.slice(1))],
    fine,
    0,
    0.35,
  )
  skin(out, f, rect(0, -0.35, L, 1.55), plinth, [], fine, 0.06, 0.2)
  caps(out, f, L, 1.55, 0.06, plinth)
  f.block(out.hit, 0, -0.35, L, 5, -0.3, 0, 'plain')
  bay(out, f, 9.9, 4.95, 14.6, 3.5, 0.95, wall, wall, vs.slice(1), fine)
  f.block(m, -0.05, 14.75, L + 0.3, 15.05, 0, 0.4, wall)
  f.block(m, -0.1, 15.05, L + 0.3, 15.2, -0.2, 0.55, ZINC)
  const n = line(N, W2, 59.4),
    great = arched(2.5, 2.4, 1.2, wall, fine, { sashes: 4, bars: [1, 2], transom: 0.5, room: 'hall' }),
    way = arched(1.4, 2.9, 0.7, wall, fine, { deep: 0.5, room: 'hall', frame: '#6b5138', transom: 0.72 })
  skin(
    out,
    n.f,
    rect(0, -0.35, n.L, 15.0),
    wall,
    [way(1.9, 0.3), great(5.4, 1.5), ...rows(win, [9.3, 11.4], [vs[0]]), ...rows(win, [1.9, 6.4, 9.3, 11.4], vs.slice(1))],
    fine,
    0,
    0.35,
  )
  n.f.panel(m, 1.2, 0.3, 2.6, 3.2, -0.44, { mat: 'wood', tint: '#5d4531' })
  for (const [a, b] of [
    [1.32, 1.86],
    [1.94, 2.48],
  ])
    for (const [c, d] of [
      [0.45, 1.3],
      [1.45, 2.35],
    ])
      n.f.block(m, a, c, b, d, -0.44, -0.41, { mat: 'wood', tint: '#6b5039' })
  n.f.block(out.hit, 0, -0.35, n.L, 5, -0.3, 0, 'plain')
  n.f.block(m, -0.3, 14.75, n.L + 0.05, 15.05, 0, 0.4, wall)
  for (const [a, b] of [
    [-0.06, 1.18],
    [2.62, n.L],
  ])
    n.f.block(m, a, -0.35, b, 1.45, 0, 0.06, plinth)
  if (fine) {
    cellar(out, f, [1.3, 3.7, 6.2, 8.9, 11.6], 0.35, 0.8, 0.5)
    pipe(out, n.f, 0.25, 14.9, 0, 0.5)
  }
}
/** White plaster of the 1960s: large panes below, above them square windows that sit deep in the wall. */
function plain(out: Part, fine: boolean) {
  const [S, N]: V2[] = [
      [14.97, 68.1],
      [22.28, 81.32],
    ],
    m = out.m,
    wall: Paint = { mat: 'plaster', tint: '#dedfde' }
  out.put(
    house(PLANS.w14b, { style: 'block-60s', wall, roof: { mat: 'roof-slate', tint: '#4f5256' }, shop: [] }, [[S, N]], fine),
    [0, 0, 0],
  )
  const { f, L } = line(S, N, 59.85),
    win = windows(W(1.75, 1.55, wall, { sashes: [1, 1], deep: 0.34 }), fine)
  skin(out, f, rect(0, 3.75, L, 15.3), wall, rows(win, axes(0.3, L - 0.3, 5), [4.7, 7.5, 10.3, 13.05]), fine, 0, 0.45)
  front(
    out,
    S,
    N,
    59.85,
    {
      top: 3.75,
      wall,
      list: [
        shop(
          {
            u0: 0.7,
            u1: 5.1,
            h: 2.9,
            cols: [
              [0, 'show'],
              [0, 'show'],
            ],
            goods: 'plants',
            wall: '#b9b4a8',
            lamps: true,
            frame: PLASTIC,
            base: 0.45,
            fill: wall,
          },
          fine,
        ),
        gap(6.0, 0, 7.5, 2.75),
        shop(
          {
            u0: 8.4,
            u1: L - 0.6,
            h: 2.9,
            cols: [
              [0, 'show'],
              [1, 'leaf'],
              [0, 'show'],
            ],
            goods: 'cloth',
            wall: '#8f8878',
            lamps: true,
            frame: PLASTIC,
          },
          fine,
        ),
      ],
    },
    fine,
  )
  recess(out, f, 6.0, 0, 7.5, 2.75, 1.2, wall, { mat: 'stone', tint: '#5d5d5c' }).panel(m, 0.2, 0.25, 1.3, 2.4, 0.02, {
    mat: 'paint',
    tint: '#3d4144',
  })
  canopy(out, f, 0, L, 3.35, 0.16, 0.3, wall, wall, fine, false)
  flag(out, f, 1.0, 3.9, 4.55, 1.3, PLASTIC, 'kopierbar', '#b0252b', fine)
  flag(out, f, 9.4, 3.75, 4.4, 1.2, PLASTIC, 'Nähstube', '#b0252b', fine)
  flag(out, f, 13.9, 3.75, 4.15, 1.1, { mat: 'paint', tint: '#3f8db3' }, 'Reisebüro', '#f2f6f8', fine)
  f.block(m, -0.05, 15.2, L + 0.05, 15.42, -0.3, 0.5, TIN)
  if (fine) pipe(out, f, L - 0.12, 15.2, 0, 0.45)
}

const AT: [number, number] = [60, 130]
export default landmark({
  title: 'Achtermannstraße',
  sources: [
    'Street photos by descilla (July 2015), Mapillary, CC BY-SA 4.0',
    'Geobasis NRW: building models, aerial picture 2025, height models (dl-de/zero-2-0)',
  ],
  at: AT,
  bearing: 180, // the program works in the block's own axes
  z: Z,
  build({ fine }) {
    const out = new Part()
    east(out, fine)
    culture(out, fine)
    cream(out, fine)
    brickRow(out, fine)
    southEast(out, fine)
    yellow(out, fine)
    arches(out, fine)
    corner(out, fine)
    plain(out, fine)
    return new Part().put(out, [-AT[0], -AT[1], -Z])
  },
})
