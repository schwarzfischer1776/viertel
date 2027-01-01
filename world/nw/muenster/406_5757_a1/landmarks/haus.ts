// What the street fronts of this block have in common: a wall with its openings, shop windows in a row, grids of stone, flat canopies.
import type { Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, random } from '../../../../../kit/shapes.ts'
import {
  bump,
  compass,
  foot,
  gridAt,
  letters,
  line,
  railing,
  rect,
  skin,
  type Behind,
  type Field,
  type Goods,
  type Grid,
} from './fronts.ts'

export const DARK: Paint = { mat: 'paint', tint: '#25282a' },
  PLASTIC: Paint = { mat: 'paint', tint: '#e6e8e7' },
  SOOT: Paint = { mat: 'plain', tint: '#1b1c1d' },
  TIN: Paint = { mat: 'metal', tint: '#9a9fa1' }

/** n axes spread evenly between a and b, the first and last half a step from the ends. */
export const axes = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n)

/** The wall from a to b above v0, its zero z above sea level, with everything that is set into it. */
export function front(
  out: Part,
  a: V2,
  b: V2,
  z: number,
  o: {
    v0?: number
    top: number
    wall: Paint
    list?: readonly Opening[]
    streaks?: number
    d?: number
    ring?: readonly V2[]
    foot?: number
  },
  fine: boolean,
): { f: Face; L: number } {
  const { f, L } = line(a, b, z)
  skin(out, f, o.ring ?? rect(0, o.v0 ?? -0.35, L, o.top), o.wall, o.list ?? [], fine, o.d ?? 0, o.streaks ?? 0.35)
  bump(out, f, 0, -0.35, L, Math.min(o.top, 6))
  if (fine && !o.v0 && o.foot !== 0) foot(out, f, L, o.foot ?? 0.5)
  return { f, L }
}

export type Shop = {
  /** From the left edge to the right, and the height of the openings. */ u0: number
  u1: number
  h: number
  /** Widths and kinds from left to right; 0 takes what is left. 'show' one can look into, 'leaf' is a door. */ cols: readonly (readonly [
    number,
    Field,
  ])[]
  frame?: Paint
  /** Height of a light above everything. */ over?: number
  /** Height of a closed panel below the windows. */ base?: number
  fill?: Paint
  goods?: Goods
  wall?: string
  deep?: number
  room?: Grid['room']
  seed?: number
  lamps?: boolean
  foil?: readonly [string, number, number]
}
const FOILS = ['#9c2f2a', '#c9922e', '#2f5a4a', '#e7e2d6', '#b8537a', '#29405f'] as const
/** Shop windows with a door between them as one opening. */
export function shop(o: Shop, fine: boolean): Opening {
  const over = o.over ?? 0,
    base = o.base ?? 0,
    q = random(`${o.u0} ${o.u1} ${o.seed ?? 0} ${o.goods} ${o.wall}`),
    /** What people stick behind their glass: offers, opening hours, a list of prices. */
    behind = o.cols.map(([, k]): Behind | null =>
      k === 'leaf'
        ? { print: [0.16, q.range(0.52, 0.62), 0.6] }
        : k !== 'show'
          ? null
          : q.chance(0.4)
            ? {
                sheets: [
                  q.chance(0.5) ? 1 : 2,
                  q.chance(0.3) ? 2 : 1,
                  ...(q.chance(0.5) ? ([0.04, 0.34] as const) : ([0.62, 0.95] as const)),
                ],
              }
            : q.chance(0.35)
              ? { print: [q.range(0.08, 0.4), q.range(0.4, 0.7), 0.42] }
              : null,
    ),
    foil =
      o.foil ??
      (o.goods === 'food' || o.goods === 'cloth'
        ? q.chance(0.45)
          ? ([q.pick(FOILS), 0, q.range(0.1, 0.2)] as const)
          : undefined
        : undefined)
  return gridAt(
    {
      w: o.u1 - o.u0,
      h: o.h,
      cols: o.cols.map(([w, k]) => [
        w,
        [
          ...(base && k !== 'leaf' && k !== 'bare' ? [[base, 'solid'] as [number, Field]] : []),
          [0, k] as [number, Field],
          ...(over ? [[over, k === 'leaf' ? 'glass' : k] as [number, Field]] : []),
        ],
      ]),
      frame: o.frame ?? DARK,
      e: 0.06,
      deep: o.deep ?? 0.25,
      side: o.frame ?? DARK,
      fill: o.fill,
      room: o.room ?? 'shop',
      goods: o.goods ?? 'none',
      wall: o.wall,
      stage: 1.1,
      lamps: o.lamps,
      behind: o.goods ? behind : undefined,
      foil,
      seed: o.seed ?? Math.round(o.u0 * 10),
    },
    fine,
  )(o.u0, 0.02)
}

/** Board over a shop with a name that nobody has: a box from u0 to u1. */
export function board(
  out: Part,
  f: Face,
  u0: number,
  u1: number,
  v0: number,
  v1: number,
  d: number,
  p: Paint,
  text: string,
  fg: string,
  fine: boolean,
  size = 0.62,
  mid?: number,
) {
  f.block(out.m, u0, v0, u1, v1, -0.05, d, p)
  if (!text) return
  const h = (v1 - v0) * size
  letters(out, f, mid ?? (u0 + u1) / 2, (v0 + v1) / 2, Math.min(u1 - u0 - 0.2, text.length * h * 0.62), h, text, fg, d + 0.02)
  if (fine) f.block(out.m, u0, v1, u1, v1 + 0.03, -0.05, d + 0.03, TIN)
}
/** A sign that stands out from the wall, to be read from both sides. */
export function flag(
  out: Part,
  f: Face,
  u: number,
  v0: number,
  v1: number,
  reach: number,
  p: Paint,
  text: string,
  fg: string,
  fine: boolean,
  from = 0.15,
) {
  f.block(out.m, u - 0.09, v0, u + 0.09, v1, from, from + reach, p)
  if (!fine) return
  for (const s of [-1, 1]) {
    const side = new Face(f.at(u + s * 0.1, 0, from + reach / 2), [f.t[0] * s, f.t[1] * s, 0], [-f.n[0] * s, -f.n[1] * s, 0]),
      list = [...text],
      upright = v1 - v0 > reach * 1.4 && list.length > 1,
      h = upright ? (v1 - v0) / list.length : v1 - v0
    if (upright)
      list.forEach((c, i) =>
        out.signs.push({
          text: c,
          at: side.at(0, v1 - (i + 0.5) * h, 0.012),
          bearing: compass(side),
          w: reach * 0.8,
          h: Math.min(h * 0.95, reach),
          kind: 'letters',
          fg,
        }),
      )
    else
      out.signs.push({
        text,
        at: side.at(0, (v0 + v1) / 2, 0.012),
        bearing: compass(side),
        w: reach * 0.9,
        h: h * 0.7,
        kind: 'letters',
        fg,
      })
  }
  for (const v of [v0 + 0.1, v1 - 0.1]) f.block(out.m, u - 0.02, v - 0.02, u + 0.02, v + 0.02, 0, from, TIN)
}

/** A flat canopy over the pavement: a lid with a front board, lamps below. */
export function canopy(
  out: Part,
  f: Face,
  u0: number,
  u1: number,
  v: number,
  h: number,
  reach: number,
  p: Paint,
  soffit: Paint,
  fine: boolean,
  lamps = true,
) {
  const m = out.m
  f.block(m, u0, v, u1, v + h, 0, reach, p)
  m.face([f.at(u0, v - 0.004, 0), f.at(u1, v - 0.004, 0), f.at(u1, v - 0.004, reach - 0.05), f.at(u0, v - 0.004, reach - 0.05)], soffit)
  if (fine && lamps)
    for (let u = u0 + 0.9; u < u1 - 0.4; u += 1.6)
      m.face(
        Array.from({ length: 8 }, (_, i): V3 =>
          f.at(u + Math.cos((i * Math.PI) / 4) * 0.07, v - 0.014, reach * 0.55 + Math.sin((i * Math.PI) / 4) * 0.07),
        ),
        { mat: 'paint', tint: '#f6efdc' },
      )
}

/** Slabs of natural stone, each in a shade of its own, in courses from v0 to v1. */
export function slabs(
  out: Part,
  f: Face,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  w: number,
  h: number,
  tints: readonly string[],
  fine: boolean,
  d = 0,
) {
  const m = out.m
  if (!fine) return f.panel(m, u0, v0, u1, v1, d, { mat: 'stone', tint: tints[0] })
  const r = random(`${f.o[0]} ${u0} slabs`),
    rows = Math.round((v1 - v0) / h)
  f.panel(m, u0, v0, u1, v1, d, { mat: 'plain', tint: '#6f5f48' })
  for (let i = 0; i < rows; i++) {
    const a = v0 + ((v1 - v0) * i) / rows + 0.003,
      b = v0 + ((v1 - v0) * (i + 1)) / rows - 0.003
    let u = u0
    while (u < u1 - 0.01) {
      let e = Math.min(u1, u + w * r.range(0.65, 1.3))
      if (u1 - e < w * 0.35) e = u1
      f.panel(m, u + 0.003, a, e - 0.003, b, d + 0.012, { mat: 'stone', tint: r.pick(tints), k: r.range(0.9, 1.08) })
      u = e
    }
  }
}
/** A lid with an edge on a ring that runs against the clock, and what stands on flat roofs. */
export function lid(
  out: Part,
  ring: readonly V2[],
  z: number,
  edge: number,
  p: Paint,
  roof: Paint = { mat: 'roof-flat', tint: '#7b7872' },
) {
  const m = out.m
  m.face(
    ring.map(([x, y]): V3 => [x, y, z]),
    roof,
  )
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      { f, L } = line(a, b, z)
    f.block(m, 0, -0.02, L, edge, -0.25, 0.04, p)
  })
}

/** A railing from u0 to u1, its feet at v, `d` in front of the wall. */
export function rails(
  out: Part,
  f: Face,
  u0: number,
  u1: number,
  v: number,
  d: number,
  h: number,
  p: Paint,
  fine: boolean,
  kind: 'bars' | 'zigzag' = 'bars',
) {
  if (fine) out.on(f, railing(u1 - u0, h, kind, p, fine, 0, 0.3), (u0 + u1) / 2, v, d)
}
/** Railing round a balcony: front and both sides. */
export function parapet(out: Part, f: Face, u0: number, u1: number, v: number, reach: number, h: number, p: Paint, fine: boolean) {
  rails(out, f, u0, u1, v, reach - 0.04, h, p, fine)
  rails(out, new Face(f.at(u0, 0, 0), [-f.t[0], -f.t[1], 0], [f.n[0], f.n[1], 0]), 0, reach, v, 0, h, p, fine)
  rails(out, new Face(f.at(u1, 0, reach), [f.t[0], f.t[1], 0], [-f.n[0], -f.n[1], 0]), 0, reach, v, 0, h, p, fine)
}

/** A board with two legs that stands in front of a shop: slate with chalk on it, or a picture in a frame. */
export function easel(out: Part, f: Face, u: number, d: number, seed: number, fine: boolean) {
  const q = random(`easel ${seed}`),
    m = out.m,
    [w, h] = [0.3, q.range(0.95, 1.15)],
    wood = q.chance(0.5),
    frame: Paint = wood ? { mat: 'wood', tint: '#6d4a2f' } : { mat: 'metal', tint: '#a9adad' },
    sheet: Paint = { mat: 'plain', tint: wood ? '#2b2d2c' : q.pick(['#c9922e', '#9c2f2a', '#e7e2d6', '#3d6a58']) }
  for (const s of [1, -1]) {
    const at = (x: number, v: number, more = 0): V3 => f.at(u + x * s, v, d + s * (0.26 * (1 - v / h) + 0.02 + more)),
      quad = (x0: number, v0: number, x1: number, v1: number, more: number, p: Paint) =>
        m.face([at(x0, v0, more), at(x1, v0, more), at(x1, v1, more), at(x0, v1, more)], p)
    quad(-w, 0.02, w, h, 0, frame)
    m.face([at(-w, h, -0.03), at(w, h, -0.03), at(w, 0.02, -0.03), at(-w, 0.02, -0.03)], frame)
    quad(-w + 0.05, 0.14, w - 0.05, h - 0.05, 0.012, sheet)
    if (!fine) continue
    for (let i = 0; i < 7; i++) {
      const v = h - 0.2 - i * 0.1,
        a = -w + 0.1 + q.range(0, 0.06)
      quad(a, v, a + q.range(0.2, 0.38), v + (i ? 0.022 : 0.05), 0.02, { mat: 'plain', tint: wood || i ? '#dedacd' : '#2b2622' })
    }
  }
  f.block(out.hit, u - w, 0, u + w, h, d - 0.25, d + 0.25, 'plain')
}
