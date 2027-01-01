// Street fronts from measurements, for the houses on Hittorfstraße (the same tools as in 404_5757_a4). The kit raises each house as usual, roof, sides and back; its wall on
// the street is taken out and put back by hand: openings with a depth, frames with a profile, sills, shutters, bays, cross gables.
// The first half are the tools of Frauenstraße (404_5757 east of here); what brick houses of the 1920s need comes after them.
//
// A front is a sheet of paper: u runs along the wall from its left end, seen from the street, v up from the pavement, d towards the street.
// A front is a sheet of paper: u runs along the wall from its left end, seen from the street, and v up from the survey's foot of the house.
import { hole, type Opening } from '../../../../../kit/classical.ts'
import { building, outOf } from '../../../../../kit/building.ts'
import { landmark, Part, type Landmark } from '../../../../../kit/landmark.ts'
import { LAYER } from '../../../../../kit/materials.ts'
import { type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { under } from '../../../../../kit/stains.ts'
import type { BuildingEdit, SurveyBuilding, WindowLook } from '../../../../../kit/types.ts'
import { ground, NEXT, PLANS } from './plans.ts'

type Room = WindowLook['room']
export const ZINC: Paint = { mat: 'metal', tint: '#8d9295' },
  IRON: Paint = { mat: 'metal', tint: '#45484a' },
  DARK: Paint = { mat: 'paint', tint: '#2b2d2f' },
  WHITE: Paint = { mat: 'paint', tint: '#e4e3dd' }
/** Plastered white inside an opening, as most of the sunny side has it. */
export const REVEAL: Paint = { mat: 'plaster', tint: '#dedbd0' }
/** Frames on the shady side: next to them the blue of the sky must not turn a warm white into yellow. */
export const COOL = '#e6e9eb'
const PALE = '#e6e5df'
/** Red brick in pale mortar, as most houses here have it. On four fronts, laid flat from street photos, one course is 7.4 to 7.8 cm high:
 *  the old imperial format, 26 by 7.7 cm with its joint. The kit's `brick` comes to that at this scale once `bond` has drawn it out. */
export const clinker = (tint: string, turn = false) => ({ mat: 'brick' as const, tint, uv: 1.085, turn })
/** Smooth clinker with narrow joints darker than the stone, 7.1 cm a course (measured 6.9 to 7.5): nos. 11, 14 to 17 and 21. The kit's
 *  `paving-red` would have the right outline, but there every stone gets a shade of its own, and a wall of it looks like patchwork. */
export const flush = (tint: string, turn = false, uv = 1.95) => ({ mat: 'paving-small' as const, tint, uv, turn })
/** The kit's bricks are 24 cm long at a height of 8.4, and its small paving stones are nearly square. So the last thing a house gets is its
 *  bricks drawn out lengthwise. Once for every part, however often it is used. */
export function bond(out: Part, seen = new Map<Part, true>()): Part {
  if (seen.has(out)) return out
  seen.set(out, true)
  const { col, uv, verts } = out.m
  for (let i = 0; i < verts; i++) {
    const layer = col[i * 4 + 3]
    if (layer === LAYER.brick) uv[i * 2] /= 1.176
    else if (layer === LAYER['paving-small']) uv[i * 2] /= 2.8
  }
  for (const u of out.uses) bond(u.part, seen)
  return out
}

// ---- the house behind the front
const inside = (x: number, y: number, r: number[]) => {
  let c = false
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
    if (r[i + 1] > y !== r[j + 1] > y && x < ((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) c = !c
  return c
}
const LOW = 0.25, // a neighbour that is only this much higher does not count, as in the kit
  taken = (x: number, y: number, z: number, self?: string) =>
    Object.values(PLANS).some(p => p.id !== self && z < (p.z + p.h) / 100 - LOW && inside(x * 100, y * 100, p.foot[0])) ||
    NEXT.some(([top, r]) => z < top / 100 - LOW && inside(x * 100, y * 100, r))

/** The surveyed house without its walls on the given lines. It stands in the block's own metres, heights above sea level. */
export function house(plan: SurveyBuilding, edit: BuildingEdit, fronts: readonly (readonly [V2, V2])[], fine: boolean): Part {
  const out = new Part(),
    open = (w: number[]) =>
      fronts.some(([a, b]) => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          [s, t] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
        for (let i = 0; i < w.length; i += 3) {
          const [x, y] = [w[i] / 100 - a[0], w[i + 1] / 100 - a[1]],
            u = x * s + y * t
          if (Math.abs(x * t - y * s) > 0.12 || u < -0.15 || u > l + 0.15) return false
        }
        return true
      })
  // no street: the kit would hang the front door and the house number on a wall in the yard
  building({ ...plan, walls: plan.walls.filter(w => !open(w)) }, edit, { ground, taken, street: () => null, dense: true }, outOf(out, fine))
  out.m.solid = false
  out.hit.solid = true
  return out
}

/** The wall from a to b as a sheet, seen from the street with a on the left. `z` is its zero above sea level. */
export function line(a: V2, b: V2, z: number) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1])
  return { L, f: new Face([a[0], a[1], z], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]) }
}
/** Something to bump into where the wall is, holes or not. */
export const bump = (out: Part, f: Face, u0: number, v0: number, u1: number, v1: number) =>
  out.hit.face([f.at(u0, v0), f.at(u1, v0), f.at(u1, v1), f.at(u0, v1)], 'plain')

/** Dirt that rain has thrown up at the foot of a wall. */
export function foot(out: Part, f: Face, L: number, strength = 0.6) {
  const r = random(`${f.o[0]} ${f.o[1]} foot`)
  for (let u = r.range(-0.3, 0.8); u < L - 0.4; u += r.range(1.6, 3.6)) {
    const w = r.range(1.2, 3),
      [x, y] = f.at(u + w / 2, 0),
      z = ground(x, y) - f.o[2]
    out.stain('damp', f, Math.max(0, u), z - 0.08, Math.min(L, u + w), z + r.range(0.35, 0.85), strength * r.range(0.5, 1), 0.035)
  }
}
export type Ring = readonly V2[]
/** `open`: one can look into it, as into a shop window with a room of its own or a recess. */
type Inset = Part & { open?: boolean }
/** Away from the morning sun (bearing 122)? Shadows are cast by the backs of things: a thin wall on the far side of a house would let
 *  light through at every edge of a window. */
const shady = (f: Face) => f.n[0] * 0.848 - f.n[1] * 0.53 < 0.12
/** Corners of a rectangle, for walls and holes. */
export const rect = (u0: number, v0: number, u1: number, v1: number): V2[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
]
/** A piece of the front in one material, `d` in front of its zero, with everything that is set into it. Rain streaks run down from its
 *  upper edge unless `streaks` is 0. */
export function skin(out: Part, f: Face, ring: Ring, p: Paint, list: readonly Opening[], fine: boolean, d = 0, streaks = 0.5) {
  const g = d ? new Face(f.at(0, 0, d), f.n, f.t) : f,
    rings = fine ? list.map(h => h.ring(g, h.u, h.v)) : []
  out.m.face(
    ring.map(q => g.at(q[0], q[1])),
    p,
    rings,
  )
  for (const h of list) out.on(g, h.part, h.u, h.v)
  // so a second sheet stands behind it in the dark, open only where one can look in
  if (fine && shady(f)) {
    const b = new Face(g.at(0, 0, -0.42), f.n, f.t)
    out.m.face(
      ring.map(q => b.at(q[0], q[1])),
      { mat: 'plain', tint: '#1d1b19' },
      list.filter(h => (h.part as Inset).open).map(h => h.ring(b, h.u, h.v)),
    )
  }
  if (!fine || !streaks) return g
  const [us, vs] = [ring.map(q => q[0]), ring.map(q => q[1])],
    [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)],
    holes = rings.map(r => {
      const q = r.map(p => g.uv(p)),
        [a, b] = [q.map(p => p[0]), q.map(p => p[1])]
      return { u0: Math.min(...a) - u0, u1: Math.max(...a) - u0, v0: Math.min(...b), v1: Math.max(...b) }
    })
  if (ring.length === 4)
    under(u1 - u0, v1, Math.min(1.1, (v1 - v0) * 0.4), holes, (a, b, c, e) => out.stain('ledge', g, a + u0, b, c + u0, e, streaks))
  return g
}
/** Edge of a wall that stands `d` in front of the one next to it: closes the gap at the top, the sides or below. */
export const step = (out: Part, f: Face, a: V2, b: V2, d0: number, d1: number, p?: Paint) =>
  out.m.face([f.at(a[0], a[1], d0), f.at(b[0], b[1], d0), f.at(b[0], b[1], d1), f.at(a[0], a[1], d1)], p)

// ---- joinery
/** A flat frame with its inner flanks: `e` wide, its front at depth d, the flanks running back to `back`. */
function rim(
  m: Mesh,
  f: Face,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  e: number | [number, number, number, number],
  d: number,
  back: number,
) {
  const [l, b, r, t] = typeof e === 'number' ? [e, e, e, e] : e,
    o = rect(u0, v0, u1, v1),
    i = rect(u0 + l, v0 + b, u1 - r, v1 - t)
  for (let k = 0; k < 4; k++) {
    const j = (k + 1) % 4
    if ([b, r, t, l][k] <= 0) continue
    m.face([f.at(...o[k], d), f.at(...o[j], d), f.at(...i[j], d), f.at(...i[k], d)])
    m.face([f.at(...i[k], d), f.at(...i[j], d), f.at(...i[j], back), f.at(...i[k], back)])
  }
}
/** A slab that leans a little outwards: window sills of stone or sheet metal. */
function sill(m: Mesh, f: Face, u0: number, u1: number, back: number, out: number, th: number, p: Paint) {
  const a = (u: number, v: number, d: number) => f.at(u, v, d),
    [hi, lo] = [-0.012, -0.012 - th]
  m.paint(p)
  m.face([a(u0, hi, out), a(u1, hi, out), a(u1, 0.018, back), a(u0, 0.018, back)])
  m.face([a(u0, lo, out), a(u1, lo, out), a(u1, hi, out), a(u0, hi, out)])
  m.face([a(u0, lo, 0), a(u1, lo, 0), a(u1, lo, out), a(u0, lo, out)])
  m.face([a(u0, lo, 0), a(u0, lo, out), a(u0, hi, out), a(u0, 0.004, 0)])
  m.face([a(u1, lo, out), a(u1, lo, 0), a(u1, 0.004, 0), a(u1, hi, out)])
}
/** Roller shutter: narrow slats with a groove between them and a bar at the lower end. */
function slats(m: Mesh, f: Face, u0: number, u1: number, v0: number, v1: number, d: number, p: Paint) {
  const n = Math.max(1, Math.round((v1 - v0) / 0.056)),
    s = (v1 - v0) / n,
    row = (a: number, da: number, b: number, db: number) => m.face([f.at(u0, a, da), f.at(u1, a, da), f.at(u1, b, db), f.at(u0, b, db)])
  m.paint(p)
  for (let i = 0; i < n; i++) {
    const a = v0 + i * s
    row(a, d + 0.01, a + s - 0.009, d + 0.004)
    row(a + s - 0.009, d + 0.004, a + s, d - 0.004)
  }
  f.block(m, u0, v0 - 0.035, u1, v0, d - 0.008, d + 0.012)
  f.panel(m, u0, v0, u1, v1, d - 0.0045, typeof p === 'object' ? { ...p, k: 0.45 } : p)
}
export type Win = {
  w: number
  h: number
  /** Sashes from left to right as shares of the width. */ sashes?: readonly number[]
  /** Height of a light across the top. */ light?: number
  /** Glazing bars inside each sash: columns and rows. */ bars?: [number, number]
  /** The same for the lights across the top. */ lights?: [number, number]
  /** One undivided light over all sashes, and a moulded rail below it. */ whole?: boolean
  /** Lead or iron in diamonds before the whole window: their width and height. */ lattice?: [number, number]
  frame?: string
  /** Visible width of a sash. */ e?: number
  /** How far the frame stands back in the wall and what the sides of the opening are made of. */ deep?: number
  side: Paint
  sill?: Paint | null
  /** How far the sill stands out, how thick it is, and how much wider than the opening on each side. */ ledge?: [number, number, number]
  /** Bricks standing upright over the opening, 0.24 m high. */ lintel?: Paint
  /** Blocks of stone round the opening: width at the sides and on top, height of the sill block, how far they stand out. */ stone?: {
    e: number
    foot: number
    d: number
    p: Paint
  }
  /** Colour of the roller shutter. Its rails and its case are always there, how far it is down is said for each window. */ shutter?: string
  room?: Room
  seed?: number
}
const LINTEL = 0.24
/** One window, its origin in the middle of the opening's lower edge. `shut`: how far the roller shutter is down, 0 to 1. */
function casement(o: Win, shut: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    { w, h, light = 0, bars = [1, 1], deep = 0.13, e = 0.07 } = o,
    split = o.sashes ?? [1],
    even = split.every(s => Math.abs(s - split[0]) < 0.01),
    look: WindowLook = {
      w,
      h,
      sill: 0,
      // the picture on the glass has bars of its own: none where a light above runs across
      sashes: even && !(fine && o.whole) ? split.length : 1,
      transom: light ? (h - light) / h : 0,
      bars: fine ? [1, 1] : bars,
      frame: o.frame ?? PALE,
      fw: fine ? e + 0.03 : e + 0.05,
      deep,
      arch: 0,
      room: o.room ?? 'home',
    },
    f = new Face([-w / 2, 0, 0], [0, -1, 0]),
    paint: Paint = { mat: 'paint', tint: o.frame ?? PALE },
    cover: Paint = { mat: 'paint', tint: o.shutter ?? PALE },
    seed = random(`${w} ${h} ${o.seed ?? 1} ${shut}`)()
  m.solid = false
  const q = o.stone
  if (!fine) {
    if (q) f.panel(m, -q.e, -q.foot, w + q.e, h + q.e, 0.015, q.p)
    p.panes.add(f, 0, 0, w, h, 0.03, look, seed)
    if (shut > 0.04) f.panel(m, 0, h * (1 - shut), w, h, 0.05, cover)
    return p
  }
  if (q) {
    // sill block and lintel run through, the jambs stand between them in two pieces each
    f.block(m, -q.e, -q.foot, w + q.e, 0, 0, q.d, q.p)
    f.block(m, -q.e, h, w + q.e, h + q.e, 0, q.d, q.p)
    for (const [a, b] of [
      [-q.e, 0],
      [w, w + q.e],
    ])
      for (const [c, d, k] of [
        [0, h * 0.46 - 0.004, 0.96],
        [h * 0.46 + 0.004, h, 1.03],
      ])
        f.block(m, a, c, b, d, 0, q.d, typeof q.p === 'object' ? { ...q.p, k } : q.p)
  }
  // the opening: two sides and the top; the bottom lies under the sill
  const top = o.lintel ? h + LINTEL : h
  if (o.lintel) f.panel(m, 0, h, w, top, 0, o.lintel)
  m.paint(o.side)
  m.face([f.at(0, 0, 0), f.at(0, 0, -deep), f.at(0, h, -deep), f.at(0, h, 0)])
  m.face([f.at(w, 0, -deep), f.at(w, 0, 0), f.at(w, h, 0), f.at(w, h, -deep)])
  m.face([f.at(0, h, -deep), f.at(w, h, -deep), f.at(w, h, 0), f.at(0, h, 0)])
  if (o.sill === null) m.face([f.at(0, 0, 0), f.at(w, 0, 0), f.at(w, 0, -deep), f.at(0, 0, -deep)])
  // frame, then the sashes just behind it, then the glass
  const F = 0.045,
    top0 = h - light
  m.paint(paint)
  rim(m, f, 0, 0, w, h, F, -deep, -deep - 0.025)
  if (light) f.block(m, F, top0 - 0.03, w - F, top0 + 0.03, -deep - 0.03, -deep)
  if (light && o.whole) {
    f.block(m, 0.01, top0 - 0.055, w - 0.01, top0 + 0.02, -deep, -deep + 0.03)
    f.block(m, 0.01, top0 - 0.005, w - 0.01, top0 + 0.02, -deep, -deep + 0.055)
    if (split.length === 2) f.block(m, w * split[0] - 0.055, 0.05, w * split[0] + 0.055, top0 - 0.055, -deep - 0.02, -deep + 0.012)
  }
  for (const [v0, v1, lit] of light
    ? [
        [F - 0.005, top0 - 0.025, 0],
        [top0 + 0.025, h - F + 0.005, 1],
      ]
    : [[F - 0.005, h - F + 0.005, 0]]) {
    let u = F - 0.005
    const W = w - 2 * u,
      [nx, ny] = lit ? (o.lights ?? [1, 1]) : bars
    for (const s of lit && o.whole ? [1] : split) {
      const [a, b] = [u, u + s * W]
      m.paint(paint)
      rim(m, f, a, v0, b, v1, e, -deep - 0.014, -deep - 0.055)
      for (let i = 1; i < nx; i++) {
        const c = a + e + ((b - a - 2 * e) * i) / nx
        f.block(m, c - 0.013, v0 + e, c + 0.013, v1 - e, -deep - 0.055, -deep - 0.02)
      }
      for (let i = 1; i < ny; i++) {
        const c = v0 + e + ((v1 - v0 - 2 * e) * i) / ny
        f.block(m, a + e, c - 0.013, b - e, c + 0.013, -deep - 0.055, -deep - 0.02)
      }
      u = b
    }
  }
  p.panes.add(f, 0.02, 0.02, w - 0.02, h - 0.02, -deep - 0.055, look, seed)
  if (o.lattice) diamonds(m, f, F, F, w - F, h - F, o.lattice, -deep + 0.005, paint)
  if (o.shutter) {
    m.paint(cover)
    for (const [a, b] of [
      [0, 0.05],
      [w - 0.05, w],
    ])
      f.block(m, a, 0.015, b, h, -deep, -deep + 0.035)
    slats(m, f, 0.045, w - 0.045, Math.min(h - 0.07, h * (1 - shut)), h, -deep + 0.016, cover)
  }
  if (o.sill !== null) {
    const [out, th, more] = o.ledge ?? [0.045, 0.045, 0.03]
    sill(m, f, -more, w + more, -deep - 0.01, out, th, o.sill ?? ZINC)
    p.stain('sill', f, -more - 0.04, -0.95 - th, w + more + 0.04, -th - 0.01, 0.55)
  }
  return p
}
/** A window that is hung into a wall again and again: `(u, v, shut)` with u its middle and v the lower edge of the opening. Windows with
 *  their shutters equally far down share one model. */
export function windows(o: Win, fine: boolean) {
  const made = new Map<number, Part>()
  return (u: number, v: number, shut = 0): Opening => {
    const part = made.get(shut) ?? casement(o, shut, fine)
    made.set(shut, part)
    return { u, v, part, ring: (f, u, v) => hole(f, u, v, o.w, o.h + (o.lintel ? LINTEL : 0)) }
  }
}

/** What fills one field of a door or a glazed stair: a window into a room, a closed panel, a glazed or a closed door leaf, or nothing. */
export type Field = 'glass' | 'solid' | 'leaf' | 'wood' | 'bare'
export type Grid = {
  w: number
  h: number
  /** Columns from left to right: width, then the fields from the bottom up with their heights. 0 takes what is left. */
  cols: readonly (readonly [number, readonly (readonly [number, Field])[]])[]
  frame: Paint
  /** Width of the frame. */ e?: number
  deep?: number
  side: Paint
  sill?: Paint | null
  ledge?: [number, number, number]
  /** Closed panels, and door leaves without glass. */ fill?: Paint
  door?: Paint
  /** How the closed leaf is made. */ leaf?: 'boards' | 'panels' | 'flat'
  room?: Room
  /** On which side the leaf has its handle: 1 right, −1 left. */ hand?: 1 | -1
  seed?: number
}
const shares = (all: number, l: readonly number[]) => {
  const rest = all - l.reduce((s, v) => s + v, 0),
    n = l.filter(v => !v).length
  return l.map(v => v || rest / n)
}
/** Doors with side lights, glazed stairs: a grid of posts and rails. Its origin is the lower left corner. */
export function grid(o: Grid, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    { w, h, e = 0.06, deep = 0.12, room = 'hall' } = o,
    f = new Face([0, 0, 0], [0, -1, 0]),
    r = random(`${w} ${h} ${o.seed ?? 1}`),
    look = (fw: number): WindowLook => ({
      w,
      h,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [1, 1],
      frame: typeof o.frame === 'object' && typeof o.frame.tint === 'string' ? o.frame.tint : '#333333',
      fw,
      deep,
      arch: 0,
      room,
    }),
    seed = r()
  m.solid = false
  const ws = shares(
    w,
    o.cols.map(c => c[0]),
  )
  if (!fine) {
    f.panel(m, 0, 0, w, h, 0.03, o.frame)
    let u = 0
    o.cols.forEach(([, col], i) => {
      let v = 0
      const hs = shares(
        h,
        col.map(c => c[0]),
      )
      col.forEach(([, kind], k) => {
        const [a, b, c, d] = [u + e / 2, v + e / 2, u + ws[i] - e / 2, v + hs[k] - e / 2]
        if (kind === 'solid' || kind === 'wood') f.panel(m, a, b, c, d, 0.045, kind === 'wood' ? o.door : (o.fill ?? o.frame))
        else if (kind === 'bare') f.panel(m, a, b, c, d, 0.045, { mat: 'plain', tint: '#2c2b29' })
        else p.panes.add(f, a, b, c, d, 0.045, look(0.03), seed)
        v += hs[k]
      })
      u += ws[i]
    })
    return p
  }
  m.paint(o.side)
  m.face([f.at(0, 0, 0), f.at(0, 0, -deep), f.at(0, h, -deep), f.at(0, h, 0)])
  m.face([f.at(w, 0, -deep), f.at(w, 0, 0), f.at(w, h, 0), f.at(w, h, -deep)])
  m.face([f.at(0, h, -deep), f.at(w, h, -deep), f.at(w, h, 0), f.at(0, h, 0)])
  if (o.sill === undefined || o.sill === null) m.face([f.at(0, 0, 0), f.at(w, 0, 0), f.at(w, 0, -deep), f.at(0, 0, -deep)])
  else {
    const [out, th, more] = o.ledge ?? [0.05, 0.05, 0.03]
    sill(m, f, -more, w + more, -deep - 0.01, out, th, o.sill)
  }
  let u = 0
  o.cols.forEach(([, col], i) => {
    const hs = shares(
      h,
      col.map(c => c[0]),
    )
    let v = 0
    col.forEach(([, kind], k) => {
      const edge: [number, number, number, number] = [
          i ? e / 2 : e,
          k ? e / 2 : e,
          i < ws.length - 1 ? e / 2 : e,
          k < col.length - 1 ? e / 2 : e,
        ],
        [a, b, c, d] = [u, v, u + ws[i], v + hs[k]]
      m.paint(o.frame)
      if (kind !== 'bare') rim(m, f, a, b, c, d, edge, -deep, -deep - 0.055)
      const [A, B, C, D] = [a + edge[0], b + edge[1], c - edge[2], d - edge[3]],
        back = -deep - 0.05
      if (kind === 'glass') p.panes.add(f, A, B, C, D, back, look(0.004), seed)
      else if (kind === 'solid') f.panel(m, A, B, C, D, -deep - 0.02, o.fill ?? o.frame)
      else if (kind === 'leaf') {
        // a door of glass in a frame of its own, with a bar to pull
        rim(m, f, A, B, C, D, [0.085, 0.16, 0.085, 0.085], -deep - 0.012, -deep - 0.045)
        p.panes.add(f, A + 0.07, B + 0.14, C - 0.07, D - 0.07, -deep - 0.045, look(0.004), seed)
        pull(m, f, o.hand === -1 ? A + 0.1 : C - 0.1, B, -deep - 0.012)
      } else if (kind === 'wood') {
        const q = o.door ?? o.frame,
          W = C - A,
          H = D - B
        f.panel(m, A, B, C, D, -deep - 0.03, typeof q === 'object' ? { ...q, k: 0.55 } : q)
        if (o.leaf === 'panels')
          for (const [x0, y0, x1, y1] of [
            [0.1, 0.07, 0.9, 0.34],
            [0.1, 0.4, 0.9, 0.93],
          ])
            f.block(m, A + W * x0, B + H * y0, A + W * x1, B + H * y1, -deep - 0.03, -deep - 0.005, q)
        else {
          const n = o.leaf === 'flat' ? 1 : Math.round(W / 0.115)
          for (let j = 0; j < n; j++)
            f.block(m, A + 0.006 + (j * W) / n, B + 0.012, A - 0.006 + ((j + 1) * W) / n, D - 0.006, -deep - 0.03, -deep - 0.012, q)
        }
        pull(m, f, o.hand === -1 ? A + 0.11 : C - 0.11, B, -deep - 0.012)
      }
      v += hs[k]
    })
    u += ws[i]
  })
  return p
}
function pull(m: Mesh, f: Face, u: number, v: number, d: number) {
  tube(m, [f.at(u, v + 0.92, d + 0.05), f.at(u, v + 1.28, d + 0.05)], 0.013, 6, { mat: 'metal', tint: '#b9bcbd' }, true)
  for (const y of [0.95, 1.25]) f.block(m, u - 0.01, v + y - 0.01, u + 0.01, v + y + 0.01, d, d + 0.05)
}
/** Hangs a grid into a wall with its lower left corner at u, v. */
export function gridAt(o: Grid, fine: boolean) {
  const part = grid(o, fine)
  return (u: number, v: number): Opening => ({ u, v, part, ring: (f, u, v) => rect(u, v, u + o.w, v + o.h).map(q => f.at(q[0], q[1])) })
}

// ---- things on the wall
/** A flat bar from one point of a front to another, `e` wide, between the depths d0 and d1. */
export function bar(m: Mesh, f: Face, a: V2, b: V2, e: number, d0: number, d1: number, p?: Paint) {
  if (p) m.paint(p)
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
    [x, y] = [((a[1] - b[1]) / l) * (e / 2), ((b[0] - a[0]) / l) * (e / 2)],
    q = (o: V2, s: number, d: number) => f.at(o[0] + s * x, o[1] + s * y, d)
  m.face([q(a, -1, d1), q(b, -1, d1), q(b, 1, d1), q(a, 1, d1)])
  m.face([q(a, -1, d0), q(b, -1, d0), q(b, -1, d1), q(a, -1, d1)])
  m.face([q(a, 1, d1), q(b, 1, d1), q(b, 1, d0), q(a, 1, d0)])
}
/** A railing in front of a tall window, its origin in the middle of its foot: upright bars, or bars that go up and down. */
export function railing(w: number, h: number, kind: 'bars' | 'zigzag', p: Paint, fine: boolean, d = 0.03, pitch = 0.24): Part {
  const out = new Part(),
    f = new Face([-w / 2, 0, 0], [0, -1, 0]),
    m = out.m
  m.solid = false
  if (!fine) return out
  for (const v of [0.02, h]) f.block(m, 0, v - 0.018, w, v + 0.018, d, d + 0.035, p)
  if (kind === 'bars')
    for (let i = 0, n = Math.round(w / 0.115); i <= n; i++)
      f.block(m, (i * w) / n - 0.008, 0.02, (i * w) / n + 0.008, h, d + 0.008, d + 0.026, p)
  else {
    const n = 2 * Math.round(w / pitch)
    for (let i = 0; i < n; i++)
      bar(m, f, [(i * w) / n, i % 2 ? h : 0.02], [((i + 1) * w) / n, i % 2 ? 0.02 : h], 0.028, d + 0.008, d + 0.026, p)
    for (const u of [0.008, w - 0.008]) f.block(m, u - 0.01, 0.02, u + 0.01, h, d, d + 0.03, p)
  }
  return out
}
/** A field of a front that lies deeper than the wall round it: its four edges. Cut it out of the wall with `gap`. */
export function sunk(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, deep: number, p: Paint) {
  m.paint(p)
  m.face([f.at(u0, v0, 0), f.at(u0, v0, -deep), f.at(u0, v1, -deep), f.at(u0, v1, 0)])
  m.face([f.at(u1, v0, -deep), f.at(u1, v0, 0), f.at(u1, v1, 0), f.at(u1, v1, -deep)])
  m.face([f.at(u0, v0, 0), f.at(u1, v0, 0), f.at(u1, v0, -deep), f.at(u0, v0, -deep)])
  m.face([f.at(u0, v1, -deep), f.at(u1, v1, -deep), f.at(u1, v1, 0), f.at(u0, v1, 0)])
}
/** From the gutter back to the wall, down it, and into an iron pipe at the foot. `from` is how far the gutter hangs in front of the wall. */
export function pipe(out: Part, f: Face, u: number, top: number, foot: number, from = 0.42, p: Paint = ZINC) {
  const FOOT: Paint = { mat: 'paint', tint: '#5d6163' }
  // old zinc is a dull pale grey, not a mirror
  if (p === ZINC) p = { mat: 'paint', tint: '#8f9394' }
  if (p === IRON) p = { mat: 'paint', tint: '#4c4f52' }
  tube(
    out.m,
    [f.at(u, top, from), f.at(u, top - 0.12, from), f.at(u, top - 0.12 - from * 0.9, 0.1), f.at(u, foot + 1.05, 0.1)],
    0.047,
    8,
    p,
  )
  tube(out.m, [f.at(u, foot + 1.15, 0.1), f.at(u, foot - 0.1, 0.1)], 0.057, 8, FOOT, true)
  for (let v = foot + 1.15; v < top - 0.9; v += 2.1) f.block(out.m, u - 0.062, v - 0.018, u + 0.062, v + 0.018, 0, 0.158, FOOT)
  out.stain('damp', f, u - 0.45, foot - 0.05, u + 0.4, foot + 0.9, 0.7, 0.03)
}
/** Where the upright joints lie in the kit's picture of a brick wall, in parts of its width: every other course starts half a brick later. */
const JOINTS = [
    [0.089, 0.294, 0.502, 0.681, 0.886],
    [0.192, 0.398, 0.575, 0.778, 0.984],
  ],
  /** What the picture covers once `bond` has drawn it out, and the height of one of its 14 courses. */
  WIDE = (1.17 / 1.085) * 1.176,
  COURSE = 1.17 / 1.085 / 14
/** Single bricks of another shade, each exactly over one of the wall's own. */
export function odd(
  out: Part,
  f: Face,
  [u0, v0, u1, v1]: readonly [number, number, number, number],
  list: readonly Opening[],
  share: number,
  tints: readonly string[],
) {
  const q = random(`${u0} ${v1} ${f.o[0]} odd`),
    holes = list.map(h => {
      const r = h.ring(f, h.u, h.v).map(p => f.uv(p)),
        [a, b] = [r.map(p => p[0]), r.map(p => p[1])]
      return [Math.min(...a) - 0.01, Math.min(...b) - 0.06, Math.max(...a) + 0.01, Math.max(...b) + 0.26]
    }),
    start = f.o[0] * f.t[0] + f.o[1] * f.t[1],
    z = f.o[2]
  // courses count from the top of the picture, bricks from its left edge
  for (let r = Math.ceil(-(v1 + z) / COURSE); -(r + 1.03) * COURSE - z >= v0; r++) {
    const [lo, hi] = [-(r + 1.03) * COURSE - z, -(r + 0.22) * COURSE - z],
      row = JOINTS[((r % 2) + 2) % 2]
    for (let n = Math.floor((u0 + start) / WIDE); n * WIDE - start < u1; n++)
      for (let i = 0; i < 5; i++) {
        const a = (n + row[i] + 0.006) * WIDE - start,
          b = (n + (row[i + 1] ?? row[0] + 1) - 0.006) * WIDE - start
        if (q() > share || a < u0 || b > u1 || holes.some(([c, d, e, g]) => b > c && a < e && hi > d && lo < g)) continue
        f.panel(out.m, a, lo, b, hi, 0.005, { ...clinker(q.pick(tints)), k: q.range(0.88, 1.08) })
      }
  }
}
/** An oval board that hangs square to the wall: `w` out from it, `h` high, its middle at u, v, d. */
export function oval(out: Part, f: Face, u: number, v: number, d: number, w: number, h: number, th: number, p: Paint) {
  const n = 20,
    side = (s: number) =>
      Array.from({ length: n }, (_, i) =>
        f.at(u + (s * th) / 2, v + Math.sin((i / n) * 6.2832) * (h / 2), d + Math.cos((i / n) * 6.2832) * (w / 2)),
      ),
    [a, b] = [side(1), side(-1)]
  // u × v = d, so seen from +u the ring that turns from d to v runs clockwise
  out.m.face([...a].reverse(), p)
  out.m.face(b, p)
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    out.m.face([b[i], a[i], a[j], b[j]], p)
  }
}
/** Letters straight on the wall. */
export const letters = (out: Part, f: Face, u: number, v: number, w: number, h: number, text: string, fg: string, d = 0.03) =>
  out.signs.push({ text, at: f.at(u, v, d), bearing: compass(f), w, h, kind: 'letters', fg })
/** The blue plate with the house number. */
export const number = (out: Part, f: Face, u: number, v: number, text: string, d = 0.02) =>
  out.signs.push({ text, at: f.at(u, v, d), bearing: compass(f), w: 0.2, h: 0.17, kind: 'number' })
export const compass = (f: Face) => ((Math.atan2(f.n[0], f.n[1]) * 180) / Math.PI + 360) % 360

/** An opening that goes deep into the house: sides, floor and ceiling. Returns the wall at its back, its zero in the lower left corner. */
export function recess(
  out: Part,
  f: Face,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  depth: number,
  side: Paint,
  floor: Paint,
  lid: Paint = side,
): Face {
  const a = (u: number, v: number, d: number) => f.at(u, v, d),
    m = out.m
  m.face([a(u0, v0, 0), a(u0, v0, -depth), a(u0, v1, -depth), a(u0, v1, 0)], side)
  m.face([a(u1, v0, -depth), a(u1, v0, 0), a(u1, v1, 0), a(u1, v1, -depth)], side)
  m.face([a(u0, v0, 0), a(u1, v0, 0), a(u1, v0, -depth), a(u0, v0, -depth)], floor)
  m.face([a(u0, v1, -depth), a(u1, v1, -depth), a(u1, v1, 0), a(u0, v1, 0)], lid)
  // a door that ends just below the ceiling must not show the sky behind the house
  m.face([a(u0, v1 - 0.25, -depth), a(u1, v1 - 0.25, -depth), a(u1, v1, -depth), a(u0, v1, -depth)], side)
  // a second skin above and beside it: without it the sun draws bright lines where two of these sheets meet
  const [l, r, t, b] = [u0 - 0.16, u1 + 0.16, v1 + 0.3, -depth - 0.3]
  m.paint({ mat: 'plain', tint: '#1d1b19' })
  m.face([a(l, t, b), a(r, t, b), a(r, t, -0.12), a(l, t, -0.12)])
  m.face([a(r, v0, b), a(r, v0, -0.12), a(r, t, -0.12), a(r, t, b)])
  m.face([a(l, v0, -0.12), a(l, v0, b), a(l, t, b), a(l, t, -0.12)])
  return new Face(f.at(u0, v0, -depth), f.n, f.t)
}
/** A hole for a recess: nothing hangs in it. */
export const gap = (u0: number, v0: number, u1: number, v1: number): Opening => {
  const part: Inset = new Part()
  part.open = true
  return { u: 0, v: 0, part, ring: f => rect(u0, v0, u1, v1).map(q => f.at(q[0], q[1])) }
}
/** A box dormer on the slope behind the front: from u0 to u1, standing where the roof has reached v0, with a flat lid at v1. */
export function dormerBox(
  out: Part,
  f: Face,
  o: {
    u0: number
    u1: number
    v0: number
    v1: number
    eave: number
    tan: number
    skin: Paint
    /** Its sides, if they are not like the front. */
    cheek?: Paint
    lid?: Paint
    list?: readonly Opening[]
    over?: number
  },
  fine: boolean,
) {
  const { u0, u1, v0, v1, eave, tan, over = 0.16, cheek = o.skin } = o,
    s0 = (v0 - eave) / tan,
    s1 = (v1 - eave) / tan,
    m = out.m,
    lid = o.lid ?? ZINC
  skin(out, f, rect(u0, v0, u1, v1), o.skin, o.list ?? [], fine, -s0, 0)
  m.face([f.at(u0, v0, -s0), f.at(u0, v1, -s0), f.at(u0, v1, -s1)], cheek)
  m.face([f.at(u1, v0, -s0), f.at(u1, v1, -s1), f.at(u1, v1, -s0)], cheek)
  f.block(m, u0 - over, v1, u1 + over, v1 + 0.12, -s1 - 0.3, -s0 + over, lid)
}

// ---- roofs
/** Boards under a wide eaves, level from the wall to the gutter. The path runs along the walls with the outside on its right. */
export const eaves = (out: Part, path: readonly V2[], reach: number, z: number, p: Paint, fine: boolean, lip = 0.16) =>
  sweep(
    out.m,
    path,
    [
      [0, 0],
      [reach, 0],
      [reach, lip],
    ],
    z,
    p,
    false,
    fine,
  )
/** A wide eaves: boards underneath, level with the lower edge of the roof, a board in front that covers the kit's pale one, and a gutter.
 *  `eave`: where the roof meets the wall, above sea level; `tan`: its pitch. The house itself gets the same `reach` as its `eave`. */
export function overhang(
  out: Part,
  path: readonly V2[],
  eave: number,
  reach: number,
  tan: number,
  soffit: Paint,
  fine: boolean,
  rim: Paint = soffit,
  gutter?: Paint,
) {
  const low = eave - tan * reach,
    r = reach + 0.015
  sweep(
    out.m,
    path,
    [
      [0, 0],
      [r, 0],
    ],
    low - 0.07,
    soffit,
    false,
    false,
  )
  sweep(
    out.m,
    path,
    [
      [r, 0],
      [r, 0.21],
    ],
    low - 0.07,
    rim,
    false,
    false,
  )
  if (gutter && fine)
    sweep(
      out.m,
      path,
      [
        [r, -0.01],
        [r + 0.03, -0.045],
        [r + 0.09, -0.045],
        [r + 0.125, 0],
        [r + 0.125, 0.085],
        [r + 0.105, 0.085],
        [r + 0.1, 0.03],
        [r, 0.03],
      ],
      low,
      gutter,
    )
}
/** Slabs on the sloping top of a gable or a parapet, from left to right along `line`; `th` thick, from depth d0 to d1. */
export function coping(out: Part, f: Face, line: readonly V2[], d0: number, d1: number, th: number, p: Paint) {
  const m = out.m,
    up = line.map((q, i): V2 => {
      const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      return [q[0] - ((b[1] - a[1]) / l) * th, q[1] + ((b[0] - a[0]) / l) * th]
    })
  m.paint(p)
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b, A, B] = [line[i], line[i + 1], up[i], up[i + 1]]
    m.face([f.at(...A, d1), f.at(...B, d1), f.at(...B, d0), f.at(...A, d0)])
    m.face([f.at(...a, d1), f.at(...b, d1), f.at(...B, d1), f.at(...A, d1)])
    m.face([f.at(...b, d0), f.at(...a, d0), f.at(...A, d0), f.at(...B, d0)])
    m.face([f.at(...b, d1), f.at(...a, d1), f.at(...a, d0), f.at(...b, d0)])
  }
}
/** A chimney of brick with a slab on it, from z0 up to z1 above sea level. */
export function chimney(
  out: Part,
  x: number,
  y: number,
  z0: number,
  z1: number,
  w: number,
  d: number,
  turn: number,
  p: Paint = clinker('#7a4a3c'),
  pots = 2,
) {
  box(out.m, [x, y, z0], w, d, z1 - z0, turn, p)
  box(out.m, [x, y, z1], w + 0.1, d + 0.1, 0.07, turn, { mat: 'concrete', tint: '#8f8a80' }, true)
  const [c, s] = [Math.cos(turn), Math.sin(turn)]
  for (let i = 0; i < pots; i++) {
    const t = ((i + 0.5) / pots - 0.5) * (w - 0.1)
    lathe(
      out.m,
      [x + c * t, y + s * t, z1 + 0.07],
      [
        [0.11, 0],
        [0.1, 0.22],
        [0.075, 0.22],
      ],
      8,
      { mat: 'paint', tint: '#8d5a45' },
    )
  }
}
/** A window lying in the slope behind a front: its middle at u, its lower edge `s` behind the wall. */
export function roofWindow(out: Part, f: Face, u: number, s: number, eave: number, tan: number, w = 0.78, h = 1.18) {
  const c = 1 / Math.hypot(1, tan),
    n: V3 = [f.n[0] * tan * c, f.n[1] * tan * c, c],
    g = new Face(f.at(u - w / 2, eave + s * tan + 0.13 * c, -s + 0.13 * tan * c), n, f.t)
  g.block(out.m, 0, 0, w, h, -0.05, 0.07, { mat: 'metal', tint: '#53575b' })
  out.panes.add(
    g,
    0.06,
    0.06,
    w - 0.06,
    h - 0.06,
    0.075,
    { w, h, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#53575b', fw: 0.03, deep: 0, arch: 0, room: 'dark' },
    random(`${u} ${s}`)(),
  )
}

// ---- the house as a body of its own
/** A point in front of a wall: u along it, d towards the street, v up. */
export type P3 = readonly [u: number, d: number, v: number]
/** The height of the roof over a point (u, d), or null where there is none. */
function roofAt(roofs: readonly (readonly P3[])[], u: number, d: number): number | null {
  let best: number | null = null
  for (const r of roofs) {
    let inside = true,
      sign = 0
    for (let i = 0; i < r.length; i++) {
      const [a, b] = [r[i], r[(i + 1) % r.length]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1])
      if (l < 0.01) continue
      const o = ((b[0] - a[0]) * (d - a[1]) - (b[1] - a[1]) * (u - a[0])) / l
      if (Math.abs(o) < 0.02) continue
      if (sign && Math.sign(o) !== sign) inside = false
      sign ||= Math.sign(o)
    }
    if (!inside) continue
    // the plane through its first corner and the two that span it best
    let n: P3 | null = null,
      size = 0
    for (let i = 1; i + 1 < r.length; i++) {
      const [p, q] = [r[i], r[i + 1]].map(c => c.map((w, k) => w - r[0][k])),
        m: P3 = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]
      if (Math.abs(m[2]) > size) [n, size] = [m, Math.abs(m[2])]
    }
    if (!n || size < 1e-4) continue
    const v = r[0][2] - (n[0] * (u - r[0][0]) + n[1] * (d - r[0][1])) / n[2]
    if (best === null || v > best) best = v
  }
  return best
}
/** A house drawn by hand in the form the survey uses, so that the kit can raise it: its outline (u, d) and its roof planes (u, d, v), all
 *  measured from the front `f`. Each wall goes up to where the planes end above it. The survey draws bays up to the eaves and leaves
 *  cross gables out; a body of its own puts that right. */
export function body(id: string, f: Face, outline: readonly V2[], roofs: readonly (readonly P3[])[], low = -1): SurveyBuilding {
  const cm = (x: number) => Math.round(x * 100),
    at = (q: P3): number[] => f.at(q[0], q[2], q[1]).map(cm),
    area = outline.reduce((s, [u, d], i) => {
      const [x, y] = outline[(i + 1) % outline.length]
      return s + u * y - x * d
    }, 0),
    // u runs right and d towards the viewer: seen from above the survey's order, clockwise, is this one
    foot = area > 0 ? outline : [...outline].reverse(),
    tops = roofs.flat(),
    walls = foot.map(([u, d], i) => {
      const [x, y] = foot[(i + 1) % foot.length],
        L = Math.hypot(x - u, y - d),
        here = (t: number) => roofAt(roofs, u + ((x - u) * t) / L, d + ((y - d) * t) / L)
      let on = tops
        .map(q => ({
          t: ((q[0] - u) * (x - u) + (q[1] - d) * (y - d)) / L,
          o: ((q[0] - u) * (y - d) - (q[1] - d) * (x - u)) / L,
          v: q[2],
        }))
        .filter(q => Math.abs(q.o) < 0.03 && q.t > -0.03 && q.t < L + 0.03)
        .sort((a, b) => a.t - b.t || a.v - b.v)
      // The ends: a roof plane may run on past them without a corner there, or the corner of a lower roof may lie there as well. So the planes
      // themselves are asked, a hand's breadth inside the wall, and followed to its end.
      for (const [t, k] of [
        [0, 1],
        [L, -1],
      ] as const) {
        // prettier-ignore
        const [p, q] = [here(t + k * 0.06), here(t + k * 0.12)]
        if (p === null || q === null) continue
        const v = p + (p - q)
        if (
          Math.abs(p - q) > 0.5 ||
          (on.every(c => (Math.abs(c.t - t) < 0.03 ? Math.abs(c.v - v) < 0.03 : true)) && on.some(c => Math.abs(c.t - t) < 0.03))
        )
          continue
        on = on.filter(c => Math.abs(c.t - t) >= 0.03)
        on.push({ t, o: 0, v })
      }
      // where the roof steps down within a wall, its top goes down there, not up
      const down = (t: number) => (here(t - 0.06) ?? 0) > (here(t + 0.06) ?? 0)
      on.sort((a, b) => (Math.abs(a.t - b.t) > 0.03 ? a.t - b.t : down((a.t + b.t) / 2) ? b.v - a.v : a.v - b.v))
      const line = on.filter((q, k) => !k || Math.hypot(q.t - on[k - 1].t, q.v - on[k - 1].v) > 0.03)
      if (line.length < 2) throw new Error(`${id}: no roof over the wall from ${u} ${d} to ${x} ${y}`)
      const p = (t: number, v: number): P3 => [u + ((x - u) * t) / L, d + ((y - d) * t) / L, v]
      return [...line.map(q => at(p(q.t, q.v))), at(p(L, low)), at(p(0, low))].flat()
    }),
    z = cm(f.o[2] + low)
  return {
    id,
    cls: 31001,
    rt: 3100,
    z,
    h: cm(f.o[2] + Math.max(...tops.map(q => q[2]))) - z,
    foot: [foot.map(([u, d]) => at([u, d, 0]).slice(0, 2)).flat()],
    walls,
    roofs: roofs.map(r => [r.map(at).flat()]),
  }
}
/** A plain roof with its ridge along the street: two planes over a house from u0 to u1 and from `front` back to `back`. */
export const saddle = (
  u0: number,
  u1: number,
  front: number,
  back: number,
  eave: number,
  ridge: number,
  at: number,
  rear = eave,
): P3[][] => [
  [
    [u0, front, eave],
    [u1, front, eave],
    [u1, at, ridge],
    [u0, at, ridge],
  ],
  [
    [u1, back, rear],
    [u0, back, rear],
    [u0, at, ridge],
    [u1, at, ridge],
  ],
]
export const box2 = (u0: number, d0: number, u1: number, d1: number): V2[] => [
  [u0, d0],
  [u1, d0],
  [u1, d1],
  [u0, d1],
]
/** The sheet beside a front: the wall of a bay or a cross gable at `u` from depth d0 (behind) to d1, seen from the left or the right. Its
 *  u runs from left to right for whoever stands before it. */
export function flank(f: Face, u: number, d0: number, d1: number, side: 'left' | 'right') {
  const n: V3 = side === 'left' ? [-f.t[0], -f.t[1], 0] : f.t
  return { L: d1 - d0, f: new Face(f.at(u, 0, side === 'left' ? d0 : d1), n) }
}

// ---- roofs by hand
/** One roof plane with its thickness: tiles on top, a board round its edge, boards below. Corners counter-clockwise seen from above. */
export function plate(m: Mesh, f: Face, q: readonly P3[], tile: Paint, edge: Paint, fine: boolean, th = 0.11) {
  const top = q.map(p => f.at(p[0], p[2] + th, p[1])),
    low = q.map(p => f.at(p[0], p[2], p[1]))
  m.face(top, tile)
  if (!fine) return
  m.face([...low].reverse(), edge)
  for (let i = 0; i < q.length; i++) {
    const j = (i + 1) % q.length
    m.face([low[i], low[j], top[j], top[i]], edge)
  }
}
const ridges = (m: Mesh, f: Face, lines: readonly (readonly [P3, P3])[], tile: Paint, r = 0.095, lift = 0.12) => {
  for (const l of lines)
    tube(
      m,
      l.map(p => f.at(p[0], p[2] + lift, p[1])),
      r,
      6,
      typeof tile === 'object' ? { ...tile, k: 0.88 } : tile,
      true,
    )
}
/** What the roof behind a front is like: it leaves the wall at the depth `at` and the height `eave` and climbs with `tan`. */
export type Slope = { at: number; eave: number; tan: number }
const reach = (s: Slope, v: number) => s.at - (v - s.eave) / s.tan
/** A wing across the main roof, with a gable to the street or hipped. Its front stands at `d`, its eaves are at `v`, its ridge at `top`.
 *  `hip`: how far behind the front the ridge begins. Returns nothing: the wall with its windows is the caller's. */
export function wing(
  out: Part,
  f: Face,
  s: Slope,
  o: {
    u0: number
    u1: number
    d: number
    v: number
    top: number
    hip?: number
    /** How far the roof stands out at the sides and in front. */ over?: number
    fore?: number
    wall: Paint
    tile: Paint
    soffit: Paint
    gutter?: Paint
  },
  fine: boolean,
) {
  const { u0, u1, d, v, top, hip = 0, over = 0.3, fore = over } = o,
    m = out.m,
    c = (u0 + u1) / 2,
    t = (top - v) / (c - u0),
    low = v - over * t,
    lowF = hip ? v - fore * ((top - v) / hip) : low,
    edge = hip ? Math.min(low, lowF) : low
  // cheeks above the main roof
  for (const [u, side] of [
    [u0, 'left'],
    [u1, 'right'],
  ] as const) {
    const back = reach(s, v),
      foot = s.eave + (s.at - d) * s.tan,
      q: P3[] = [
        [u, d, foot],
        [u, d, v],
        [u, back, v],
      ],
      w = q.map(p => f.at(p[0], p[2], p[1]))
    m.face(side === 'left' ? w : [...w].reverse(), o.wall)
  }
  const yEave = reach(s, edge) - 0.15,
    yTop = reach(s, top) - 0.15,
    front = d + fore,
    tip = d - hip,
    L: P3[] = [
      [u0 - over, yEave, edge],
      [u0 - over, front, edge],
      [c, hip ? tip : front, top],
      [c, yTop, top],
    ],
    R: P3[] = [
      [u1 + over, front, edge],
      [u1 + over, yEave, edge],
      [c, yTop, top],
      [c, hip ? tip : front, top],
    ]
  plate(m, f, L, o.tile, o.soffit, fine)
  plate(m, f, R, o.tile, o.soffit, fine)
  if (hip)
    plate(
      m,
      f,
      [
        [u0 - over, front, edge],
        [u1 + over, front, edge],
        [c, tip, top],
      ],
      o.tile,
      o.soffit,
      fine,
    )
  if (!fine) return
  const e: P3 = [u0 - over, front, edge],
    g: P3 = [u1 + over, front, edge],
    r: P3 = [c, hip ? tip : front, top]
  ridges(
    m,
    f,
    [
      [r, [c, yTop, top]],
      ...(hip
        ? ([
            [e, r],
            [g, r],
          ] as [P3, P3][])
        : []),
    ],
    o.tile,
  )
  if (o.gutter && hip) gutter(m, f, [[u0 - over, yEave + 0.6, edge], e, g, [u1 + over, yEave + 0.6, edge]], o.gutter)
  if (o.gutter && !hip)
    for (const u of [u0 - over, u1 + over])
      gutter(
        m,
        f,
        [
          [u, front - 0.02, low],
          [u, yEave + 0.6, low],
        ],
        o.gutter,
        u > c ? 1 : -1,
      )
}
/** A half-round gutter along the lower edge of a hand-made roof. */
export function gutter(m: Mesh, f: Face, line: readonly P3[], p: Paint, side = 0) {
  tube(
    m,
    line.map(q => f.at(q[0] + side * 0.05, q[2] + 0.04, q[1] + (side ? 0 : 0.05))),
    0.062,
    6,
    p,
    true,
  )
}
/** The low roof over a bay or a door that leans against the wall behind it: hipped at the ends that stand free. Its edge hangs at `low`,
 *  `over` beyond the bay; at the wall it has climbed to `high`. */
export function lean(
  out: Part,
  f: Face,
  o: {
    u0: number
    u1: number
    /** Front of the bay, and the wall it leans on. */ d: number
    at: number
    low: number
    high: number
    over?: number
    /** Which ends are hipped and stand over. */ ends?: [boolean, boolean]
    tile: Paint
    soffit: Paint
    /** The board round it. */ edge?: Paint
    gutter?: Paint
    /** Thickness of the board at the edge. */ th?: number
  },
  fine: boolean,
) {
  const { u0, u1, d, at, low, high, over = 0.35, ends = [true, true], th = 0.1 } = o,
    a = ends[0] ? u0 - over : u0,
    b = ends[1] ? u1 + over : u1,
    fr = d + over,
    k = Math.min(fr - at, (b - a) / 2),
    A = ends[0] ? a + k : a,
    B = ends[1] ? b - k : b,
    m = out.m
  plate(
    m,
    f,
    [
      [a, fr, low],
      [b, fr, low],
      [B, at, high],
      [A, at, high],
    ],
    o.tile,
    o.edge ?? o.soffit,
    fine,
    th,
  )
  if (ends[0])
    plate(
      m,
      f,
      [
        [a, at, low],
        [a, fr, low],
        [A, at, high],
      ],
      o.tile,
      o.edge ?? o.soffit,
      fine,
      th,
    )
  if (ends[1])
    plate(
      m,
      f,
      [
        [b, fr, low],
        [b, at, low],
        [B, at, high],
      ],
      o.tile,
      o.edge ?? o.soffit,
      fine,
      th,
    )
  // boards below, level
  m.face([f.at(a, low, at), f.at(b, low, at), f.at(b, low, fr), f.at(a, low, fr)], o.soffit)
  if (!fine) return
  ridges(
    m,
    f,
    [
      ...(ends[0]
        ? [
            [
              [a, fr, low],
              [A, at, high],
            ] as [P3, P3],
          ]
        : []),
      ...(ends[1]
        ? [
            [
              [b, fr, low],
              [B, at, high],
            ] as [P3, P3],
          ]
        : []),
    ],
    o.tile,
    typeof o.tile === 'object' && o.tile.mat === 'roof-tile' ? 0.09 : 0.03,
    th,
  )
  if (o.gutter)
    gutter(m, f, [...(ends[0] ? [[a, at, low] as P3] : []), [a, fr, low], [b, fr, low], ...(ends[1] ? [[b, at, low] as P3] : [])], o.gutter)
}
/** A dormer whose own roof climbs more gently than the one it stands on. */
export function dormerLean(
  out: Part,
  f: Face,
  s: Slope,
  o: {
    u0: number
    u1: number
    v0: number
    v1: number
    /** Pitch of its roof. */ rise: number
    front: Paint
    cheek: Paint
    tile: Paint
    soffit: Paint
    over?: number
    list?: readonly Opening[]
    gutter?: Paint
  },
  fine: boolean,
) {
  const { u0, u1, v0, v1, rise, over = 0.16 } = o,
    d = reach(s, v0),
    m = out.m,
    // where the two slopes meet
    y = d - (v1 - v0) / Math.max(0.05, s.tan - rise),
    top = v1 + (d - y) * rise,
    a = (u: number, dd: number, v: number) => f.at(u, v, dd)
  skin(out, f, rect(u0, v0, u1, v1), o.front, o.list ?? [], fine, d, 0)
  m.face([a(u0, d, v0), a(u0, d, v1), a(u0, y, top)], o.cheek)
  m.face([a(u1, d, v0), a(u1, y, top), a(u1, d, v1)], o.cheek)
  const e = v1 - over * rise
  plate(
    m,
    f,
    [
      [u0 - over, d + over, e],
      [u1 + over, d + over, e],
      [u1 + over, y - 0.1, top + 0.02],
      [u0 - over, y - 0.1, top + 0.02],
    ],
    o.tile,
    o.soffit,
    fine,
    0.08,
  )
  if (fine && o.gutter)
    gutter(
      m,
      f,
      [
        [u0 - over, d + over, e],
        [u1 + over, d + over, e],
      ],
      o.gutter,
    )
}

// ---- brickwork
/** Mortar between bricks that are laid one by one. */
export const MORTAR: Paint = { mat: 'plaster', tint: '#8b8378' }
const shade = (hex: string, k: number) =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
/** Single bricks need a colour of their own: the material brings its joints along. */
const single = (tint: string, k: number): Paint => ({ mat: 'concrete', tint: shade(tint, k), uv: 1.6 })
/** Bricks standing upright in a row, `d` in front of the wall. */
export const soldier = (m: Mesh, f: Face, u0: number, u1: number, v: number, h: number, d: number, tint: string) =>
  f.block(m, u0, v, u1, v + h, 0, d, clinker(tint, true))
/** A flat arch over a window: upright bricks that lean outwards by `splay` at both ends. */
export function fan(m: Mesh, f: Face, u0: number, u1: number, v0: number, v1: number, splay: number, d: number, tint: string) {
  const n = Math.max(3, Math.round((u1 - u0) / 0.082)) | 1,
    r = random(`${f.o[0]} ${u0} ${v0} fan`),
    a = (i: number, top: boolean) => (top ? u0 - splay + (i * (u1 - u0 + 2 * splay)) / n : u0 + (i * (u1 - u0)) / n),
    g = 0.005
  m.face([f.at(u0, v0, d), f.at(u1, v0, d), f.at(u1 + splay, v1, d), f.at(u0 - splay, v1, d)], MORTAR)
  for (let i = 0; i < n; i++)
    m.face(
      [
        f.at(a(i, false) + g, v0, d + 0.008),
        f.at(a(i + 1, false) - g, v0, d + 0.008),
        f.at(a(i + 1, true) - g, v1, d + 0.008),
        f.at(a(i, true) + g, v1, d + 0.008),
      ],
      single(tint, r.range(0.84, 1.14)),
    )
}
/** A ring of bricks round an arch: its middle at u, v, from radius r0 to r1. */
export function arch(
  m: Mesh,
  f: Face,
  u: number,
  v: number,
  r0: number,
  r1: number,
  d: number,
  tint: string,
  from = 0,
  to = Math.PI,
  wide = 0.085,
) {
  const n = Math.max(5, Math.round(((to - from) * (r0 + r1)) / 2 / wide)) | 1,
    r = random(`${f.o[0]} ${u} ${v} arch`),
    at = (a: number, q: number, h = d) => f.at(u + Math.cos(a) * q, v + Math.sin(a) * q, h)
  for (let i = 0; i < n; i++) {
    const [a, b] = [from + ((to - from) * i) / n, from + ((to - from) * (i + 1)) / n],
      g = 0.006 / r0
    m.face([at(a, r0), at(a, r1), at(b, r1), at(b, r0)], MORTAR)
    m.face(
      [at(a + g, r0, d + 0.008), at(a + g, r1, d + 0.008), at(b - g, r1, d + 0.008), at(b - g, r0, d + 0.008)],
      single(tint, r.range(0.84, 1.14)),
    )
    if (d > 0.015) {
      m.face([at(a, r1, d), at(a, r1, 0), at(b, r1, 0), at(b, r1, d)], clinker(tint))
      m.face([at(a, r0, 0), at(a, r0, d), at(b, r0, d), at(b, r0, 0)], clinker(tint))
    }
  }
}
/** Cuts a convex shape with a convex one, both counter-clockwise. */
function clip(q: V2[], by: readonly V2[]): V2[] {
  for (let i = 0; i < by.length && q.length; i++) {
    const [a, b] = [by[i], by[(i + 1) % by.length]],
      s = (p: V2) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]),
      next: V2[] = []
    q.forEach((p, k) => {
      const c = q[(k + 1) % q.length],
        [x, y] = [s(p), s(c)]
      if (x >= 0) next.push(p)
      if (x >= 0 !== y >= 0) next.push([p[0] + ((c[0] - p[0]) * x) / (x - y), p[1] + ((c[1] - p[1]) * x) / (x - y)])
    })
    q = next
  }
  return q
}
/** Bricks laid in a herringbone at 45° inside a convex shape (counter-clockwise). */
export function weave(
  m: Mesh,
  f: Face,
  shape: readonly V2[],
  d: number,
  tint: string,
  w = 0.105,
  g = 0.012,
  joint: Paint = { mat: 'plain', tint: '#2b2320' },
) {
  const [us, vs] = [shape.map(q => q[0]), shape.map(q => q[1])],
    [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)],
    N = Math.ceil(Math.hypot(u1 - u0, v1 - v0) / w / 2) + 4,
    c = Math.SQRT1_2,
    [cu, cv] = [(u0 + u1) / 2, (v0 + v1) / 2],
    r = random(`${f.o[0]} ${u0} ${v0} weave`),
    lay = (p: number, q: number, a: number, b: number) => {
      const ring = clip(
        (
          [
            [p * w + g, q * w + g],
            [(p + a) * w - g, q * w + g],
            [(p + a) * w - g, (q + b) * w - g],
            [p * w + g, (q + b) * w - g],
          ] as V2[]
        ).map(([x, y]): V2 => [cu + (x - y) * c, cv + (x + y) * c]),
        shape,
      )
      if (ring.length > 2)
        m.face(
          ring.map(k => f.at(k[0], k[1], d + 0.016)),
          single(tint, r.range(0.8, 1.2)),
        )
    }
  m.face(
    shape.map(q => f.at(q[0], q[1], d)),
    joint,
  )
  for (let i = -N; i <= N; i++)
    for (let k = -Math.ceil(N / 3) - 1; k <= Math.ceil(N / 3) + 1; k++) {
      lay(i + 6 * k, i, 3, 1)
      lay(i, i - 5 + 6 * k, 1, 3)
    }
}
/** Corner stones of brick: blocks of `n` courses with a groove between them, `d` in front of the wall. */
export function quoin(m: Mesh, f: Face, u0: number, u1: number, v0: number, v1: number, d: number, p: Paint, step = 0.43, groove = 0.09) {
  const n = Math.max(1, Math.round((v1 - v0) / step)),
    s = (v1 - v0) / n
  for (let i = 0; i < n; i++) f.block(m, u0, v0 + i * s + groove / 2, u1, v0 + (i + 1) * s - groove / 2, 0, d, p)
}
/** A row of single bricks that stand out like teeth. */
export function teeth(m: Mesh, f: Face, u0: number, u1: number, v: number, h: number, d: number, p: Paint, pitch = 0.17) {
  const n = Math.max(1, Math.round((u1 - u0) / pitch))
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n
    f.block(m, u - pitch * 0.26, v, u + pitch * 0.26, v + h, 0, d, p)
  }
}

// ---- things on and before the wall
/** Lead or iron in diamonds. */
function diamonds(
  m: Mesh,
  f: Face,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  [w, h]: readonly [number, number],
  d: number,
  p: Paint,
) {
  const box: V2[] = rect(u0, v0, u1, v1),
    k = h / w
  m.paint(p)
  for (const s of [1, -1])
    for (let i = -Math.ceil((v1 - v0) / h) - 1; i <= Math.ceil((u1 - u0) / w) + Math.ceil((v1 - v0) / h) + 1; i++) {
      // a line through (u0 + i·w, v0) that climbs to the right or to the left
      const a: V2 = [u0 + i * w - s * 10, v0 - 10 * k],
        b: V2 = [u0 + i * w + s * 10, v0 + 10 * k],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n: V2 = [(-(b[1] - a[1]) / l) * 0.007, ((b[0] - a[0]) / l) * 0.007],
        q = clip(
          [
            [a[0] - n[0], a[1] - n[1]],
            [b[0] - n[0], b[1] - n[1]],
            [b[0] + n[0], b[1] + n[1]],
            [a[0] + n[0], a[1] + n[1]],
          ],
          box,
        )
      if (q.length > 2) m.face(q.map(c => f.at(c[0], c[1], d + (s > 0 ? 0 : 0.004))))
    }
}
/** One leaf of a pair of shutters, folded back on the wall. Its origin is the lower left corner. `slats`: louvres from this share of the
 *  height upwards, a flat panel below. */
export function leaf(w: number, h: number, p: Paint, fine: boolean, slat = 0): Part {
  const out = new Part(),
    m = out.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    D = 0.045,
    e = 0.065
  m.solid = false
  if (!fine) {
    f.panel(m, 0, 0, w, h, 0.05, p)
    return out
  }
  f.block(m, 0, 0, w, h, 0.012, D - 0.022, p)
  const low = slat > 0 && slat < 1 ? h * slat : e
  for (const [a, b, c, d] of [
    [0, 0, w, e],
    [0, h - e, w, h],
    [0, e, e, h - e],
    [w - e, e, w, h - e],
    ...(slat > 0 && slat < 1 ? [[e, low - e / 2, w - e, low + e / 2]] : []),
  ])
    f.block(m, a, b, c, d, D - 0.022, D)
  if (slat < 1) {
    const n = Math.max(3, Math.round((h - e - low) / 0.072)),
      s = (h - e - low) / n
    // between the slats one looks into the dark
    f.panel(m, e, low, w - e, h - e, D - 0.0215, { mat: 'plain', tint: '#0c100f' })
    // matt, or the sky shines white on every slat
    m.paint(typeof p === 'object' ? { mat: 'plain', tint: p.tint } : p)
    for (let i = slat > 0 ? 1 : 0; i < n; i++) {
      const v = low + i * s
      m.face([f.at(e, v, D - 0.002), f.at(w - e, v, D - 0.002), f.at(w - e, v + s * 0.58, D - 0.014), f.at(e, v + s * 0.58, D - 0.014)])
    }
  }
  // hinges
  for (const v of [h * 0.14, h * 0.86]) f.block(m, 0.01, v - 0.018, w - 0.01, v + 0.018, D, D + 0.006, IRON)
  return out
}
/** Both leaves of a window from u0 to u1, each with its own width. */
export function shutters(out: Part, f: Face, u0: number, u1: number, v: number, l: Part, w: number, d = 0, gapL = 0, gapR = 0) {
  out.on(f, l, u0 - gapL - w, v, d)
  out.on(f, l, u1 + gapR, v, d)
}
/** What hangs on a bracket beside a door. */
export function lantern(out: Part, f: Face, u: number, v: number, d = 0) {
  const m = out.m,
    c = (q: number, h: number) => f.at(u, v + h, d + q)
  tube(m, [c(0, 0.28), c(0.12, 0.34), c(0.2, 0.28)], 0.012, 5, IRON)
  lathe(
    m,
    c(0.2, -0.02),
    [
      [0.02, 0],
      [0.055, 0.04],
      [0.075, 0.2],
      [0.1, 0.21],
      [0.03, 0.3],
      [0, 0.32],
    ],
    6,
    IRON,
  )
  lathe(
    m,
    c(0.2, 0.03),
    [
      [0.052, 0],
      [0.07, 0.15],
    ],
    6,
    { mat: 'plain', tint: '#d9d2bd' },
  )
}

/** A rod through points (u, v, d) before a front. */
export const tubeAt = (out: Part, f: Face, path: readonly (readonly [number, number, number])[], r: number, tint: string, sides = 5) =>
  tube(out.m, path.map(q => f.at(q[0], q[1], q[2])), r, sides, { mat: 'metal', tint }, true) // prettier-ignore

// ---- front gardens
export type V2s = readonly V2[]
/** A point along a line on the ground, every `s` metres or less, with its corners kept. */
function walk(path: V2s, s: number) {
  const q: V2[] = []
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]],
      n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / s))
    for (let k = 0; k < n; k++) q.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n])
  }
  return [...q, path[path.length - 1]]
}
const level = (q: V2, h: number): V3 => [q[0], q[1], ground(q[0], q[1]) + h]
/** A low wall along a line, `w` thick and `h` high, with a slab or a row of bricks on it. */
export function curb(out: Part, path: V2s, w: number, h: number, p: Paint, cap: Paint | null, fine: boolean, over = 0.03) {
  const q = walk(path, 4)
  sweep(
    out.m,
    q.map(c => level(c, 0)),
    [
      [w / 2, -0.25],
      [w / 2, h],
      [-w / 2, h],
      [-w / 2, -0.25],
    ],
    0,
    p,
    false,
    true,
  )
  if (cap && fine)
    sweep(
      out.m,
      q.map(c => level(c, h)),
      [
        [w / 2 + over, 0],
        [w / 2 + over, 0.06],
        [-w / 2 - over, 0.06],
        [-w / 2 - over, 0],
      ],
      0,
      cap,
      false,
      true,
    )
  solid(out, path, Math.max(h, 0.5))
}
/** Something to bump into along a line. */
export function solid(out: Part, path: V2s, h: number) {
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]]
    out.hit.face([level(a, -0.2), level(b, -0.2), level(b, h), level(a, h)], 'plain')
    out.hit.face([level(b, -0.2), level(a, -0.2), level(a, h), level(b, h)], 'plain')
  }
}
/** A pillar of a garden gate. */
export function pillar(out: Part, at: V2, turn: number, w: number, h: number, p: Paint, cap: Paint, fine: boolean, tip = 0.05) {
  const [x, y, z] = level(at, -0.2)
  box(out.m, [x, y, z], w, w, h + 0.2, turn, p)
  box(out.m, [x, y, z + h + 0.2], w + 0.08, w + 0.08, 0.06, turn, cap, true)
  if (fine && tip) {
    const c = [0, 1, 2, 3].map(i => {
      const a = turn + Math.PI / 4 + (i * Math.PI) / 2,
        r = ((w + 0.08) / 2) * Math.SQRT2
      return [x + Math.cos(a) * r, y + Math.sin(a) * r, z + h + 0.26] as V3
    })
    for (let i = 0; i < 4; i++) out.m.face([c[i], c[(i + 1) % 4], [x, y, z + h + 0.26 + tip]], cap)
  }
  box(out.hit, [x, y, z], w, w, h + 0.2, turn)
}
/** A fence between its posts: `bars` upright rods, `slats` boards, `hoops` rods that end in a bow. `base` is the height of the wall it
 *  stands on, `h` the height of its top above the ground. */
export function fence(
  out: Part,
  path: V2s,
  o: { h: number; base?: number; kind: 'bars' | 'slats' | 'spears' | 'grid'; p: Paint; pitch?: number; thick?: number; post?: number },
  fine: boolean,
) {
  const { h, base = 0.06, kind, p, thick = 0.014, post = 2.2 } = o,
    m = out.m,
    pitch = o.pitch ?? (kind === 'slats' ? 0.12 : 0.115)
  solid(out, path, h)
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      turn = Math.atan2(b[1] - a[1], b[0] - a[0]),
      at = (u: number): V2 => [a[0] + ((b[0] - a[0]) * u) / L, a[1] + ((b[1] - a[1]) * u) / L]
    if (!fine) {
      if (kind === 'slats') m.face([level(a, base), level(b, base), level(b, h), level(a, h)], p)
      continue
    }
    const rails = kind === 'slats' ? [base + 0.15, h - 0.2] : [base + 0.07, h - (kind === 'spears' ? 0.16 : 0.03)]
    for (const v of rails)
      sweep(
        m,
        [level(a, v), level(b, v)],
        [
          [0.016, -0.014],
          [0.016, 0.014],
          [-0.016, 0.014],
          [-0.016, -0.014],
        ],
        0,
        p,
        false,
        true,
      )
    const n = Math.round(L / pitch)
    for (let k = 0; k <= n; k++) {
      const q = at((k * L) / n)
      if (kind === 'slats') box(m, level(q, base), pitch * 0.72, 0.022, h - base, turn, p)
      else box(m, level(q, base), thick, thick, h - base, turn, p)
    }
    for (let k = 0, c = Math.max(1, Math.round(L / post)); k <= c; k++) box(m, level(at((k * L) / c), 0), 0.045, 0.045, h + 0.02, turn, p)
  }
}

// ---- whole houses
export type Level = {
  v: number
  /** How far this line lies inside the walls: front, back, left, right. */ in: readonly [number, number, number, number]
}
/** Roof planes over a rectangle from u0 to u1 and from `front` back to `back`, through level lines one above the other and up to a ridge
 *  from `ridge[0]` to `ridge[1]` at the depth and height given. Ends that lean on a neighbour have 0 as their distance on every level. */
export function roofOver(
  [u0, u1, front, back]: readonly [number, number, number, number],
  levels: readonly Level[],
  ridge: { from: number; to: number; d: number; v: number },
  /** Where a wing stands flush with the front and the eaves stop: from u to u. */
  cut?: readonly [number, number],
): P3[][] {
  const at = (l: Level): [P3, P3, P3, P3] => [
      [u0 + l.in[2], front - l.in[0], l.v],
      [u1 - l.in[3], front - l.in[0], l.v],
      [u1 - l.in[3], back + l.in[1], l.v],
      [u0 + l.in[2], back + l.in[1], l.v],
    ],
    out: P3[][] = []
  for (let i = 0; i + 1 < levels.length; i++) {
    const [a, b] = [at(levels[i]), at(levels[i + 1])]
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4
      if (levels.every(l => l.in[[0, 3, 1, 2][k]] === 0) && (k === 1 || k === 3)) continue // a party wall
      if (cut && !i && !k) {
        const [p, q] = cut
        if (p > a[0][0] + 0.05) out.push([a[0], [p, a[0][1], a[0][2]], [p, b[0][1], b[0][2]], b[0]])
        if (q < a[1][0] - 0.05) out.push([[q, a[0][1], a[0][2]], a[1], b[1], [q, b[0][1], b[0][2]]])
        continue
      }
      out.push([a[k], a[j], b[j], b[k]])
    }
  }
  const t = at(levels[levels.length - 1]),
    [p, q]: [P3, P3] = [
      [ridge.from, ridge.d, ridge.v],
      [ridge.to, ridge.d, ridge.v],
    ]
  out.push([t[0], t[1], q, p], [t[2], t[3], p, q])
  if (ridge.to < t[1][0] - 0.05) out.push([t[1], t[2], q])
  if (ridge.from > t[0][0] + 0.05) out.push([t[3], t[0], p])
  return out
}
/** The plastered underside of wide eaves: it leaves the wall at v0 and meets the gutter at v1. The path runs in u and d with the street on
 *  its right; then comes a gutter unless it is left out. */
export function cove(
  out: Part,
  f: Face,
  path: readonly V2[],
  v0: number,
  v1: number,
  reach: number,
  p: Paint,
  fine: boolean,
  pipe?: Paint,
  lip = 0.3,
) {
  const q = path.map(([u, d]): V2 => {
    const [x, y] = f.at(u, 0, d)
    return [x, y]
  })
  sweep(
    out.m,
    q,
    [
      [0, v0],
      [0.05, v0],
      [0.05, v0 + 0.05],
      [reach, v1],
    ],
    f.o[2],
    p,
    false,
    fine,
  )
  // a board in front of the kit's pale one, as high as the edge of the tiles
  sweep(
    out.m,
    q,
    [
      [reach, v1 - 0.01],
      [reach, v1 + lip],
      [reach - 0.05, v1 + lip],
    ],
    f.o[2],
    pipe ?? p,
    false,
    fine,
  )
  if (pipe)
    sweep(
      out.m,
      q,
      fine
        ? [
            [reach - 0.02, v1 + 0.02],
            [reach + 0.02, v1 - 0.03],
            [reach + 0.09, v1 - 0.03],
            [reach + 0.13, v1 + 0.02],
            [reach + 0.13, v1 + 0.11],
            [reach + 0.105, v1 + 0.11],
            [reach + 0.09, v1 + 0.05],
            [reach - 0.02, v1 + 0.05],
          ]
        : [
            [reach, v1],
            [reach + 0.12, v1],
            [reach + 0.12, v1 + 0.1],
          ],
      f.o[2],
      pipe,
      false,
      fine,
    )
}
/** What the kit should leave alone in a house whose front is made by hand. */
export const BARE: BuildingEdit = {
  surround: 'none',
  course: 'none',
  base: null,
  dormers: 'none',
  chimneys: 0,
  skylights: 0,
  gutter: null,
  balconies: 0,
  door: 'none',
}
/** A landmark that is built in the block's own metres and in heights above sea level. */
export const inPlace = (
  title: string,
  at: readonly [number, number],
  sources: readonly string[],
  build: (fine: boolean) => Part,
): Landmark =>
  landmark({
    title,
    sources: ['Geobasis NRW, building models, surface model and aerial picture (dl-de/zero-2-0)', ...sources],
    at: [at[0], at[1]],
    bearing: 180,
    z: 62,
    build: ({ fine }) => bond(new Part().put(build(fine), [-at[0], -at[1], -62])),
  })
/** The street photos most houses were measured on: a drive along the street on 10 February 2026. */
export const DRIVE = 'https://www.mapillary.com/app/?sequenceKey=F8wClqs0XDRdLT79UcBZb1 (Morina, CC BY-SA 4.0)'
export const COMMONS = (file: string) => `https://commons.wikimedia.org/wiki/File:${file} (RoxFuchs, CC BY-SA 4.0)`
