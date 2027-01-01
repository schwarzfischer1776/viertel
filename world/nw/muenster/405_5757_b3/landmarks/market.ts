// What all wings of Aegidiimarkt share. One section runs through the whole complex: round columns in front of
// recessed shops, ribbons of windows between tiled bands, and a closed storey on top with slots, balconies and
// terraces cut into it. Tile size, window rhythm, rails and heights were read from photos with a solved camera.
import { lump } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, compass, Face, lathe, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

export const DATUM = 56.17,
  up = (z: number) => z - DATUM
/** Glazed tiles, 14 cm wide and 35 cm high, upright and without a shift from course to course. */
const COURSE = 0.35,
  WIDE = 0.14,
  JOINT = 0.011,
  CLAY = '#98604d'
/** The plain colour of a tiled wall: for the far version and for small pieces. */
export const tile: Paint = { mat: 'plain', tint: '#8c5848' }
export const tileDark: Paint = { mat: 'plain', tint: '#744236' }
const grout: Paint = { mat: 'plain', tint: '#6b473c' },
  groutDark: Paint = { mat: 'plain', tint: '#43291f' },
  groutPale: Paint = { mat: 'plain', tint: '#c9b5a8' },
  coping: Paint = { mat: 'paint', tint: '#7b4438' },
  deck: Paint = { mat: 'paving', tint: '#8f8a80' }
export const roofing: Paint = { mat: 'roof-flat', tint: '#a3a698' }
export const gravel: Paint = { mat: 'roof-flat', tint: '#8d8a80' }
export const felt: Paint = { mat: 'roof-flat', tint: '#63676a' }
export const soffit: Paint = { mat: 'paint', tint: '#6b3a30' }
const gap: Paint = { mat: 'plain', tint: '#2a1a17' }
export const frame: Paint = { mat: 'paint', tint: '#33251f' }
export const yellow: Paint = { mat: 'paint', tint: '#d6990f' }
export const steel: Paint = { mat: 'metal', tint: '#59605f' }
const alu: Paint = { mat: 'metal', tint: '#c3c5c2' },
  satin: Paint = { mat: 'lacquer', tint: '#9fa8a8' }
export const glass: Paint = { mat: 'plain', tint: '#b9c6c4' }
// Undersides and upper edges of the bands, metres above sea level.
export const FLOOR = 55.6,
  TOP = 73.05
export const LEVELS: V2[] = [
    [62.3, 63.42],
    [65.72, 66.78],
    [68.95, 70.05],
  ],
  /** Where the closed storey begins above one, two or three ribbons. */ CLOSED = [65.72, 68.85, 72.2],
  MID: V2 = [59.0, 59.95]
const WALL = 0.45 // the outer wall in front of a terrace

export const look = (w: number, h: number, room: WindowLook['room'], sashes: number, transom = 0, fw = 0.055): WindowLook => ({
  w,
  h,
  sill: 0,
  sashes,
  transom,
  bars: [1, 1],
  frame: '#33271f',
  fw,
  deep: 0,
  arch: 0,
  room,
})
/** An opening in a closed wall, from `a` to `b` metres along the side. */
export type Cut = {
  kind: 'slot' | 'open' | 'loggia' | 'window'
  a: number
  b: number
  z0?: number
  z1?: number
  /** How far it reaches into the house. */ deep?: number
  /** Runs round the corner at the end of the side, and there is this wide on the next one. */ next?: number
  /** Free columns, metres along the side. */ cols?: number[]
  /** Upright strips of glass beside a column. */ strips?: V2[]
  /** Balustrades; the whole width when left out, none when empty. */ rails?: V2[]
  /** What stands at the back. */ back?: 'glass' | 'tile'
  /** White flower boxes on the rail. */ boxes?: boolean
  /** Tiled piers between the columns. */ piers?: number[]
}
export type Side = {
  /** How far the shops stand back. */ ground?: number
  /** Ground in front, metres above sea level: shop doors and plinths start there. */ g?: number
  mid?: boolean
  cuts?: Cut[]
  blind?: boolean
  /** Stands inside another wing: nothing to see. */ hide?: boolean
  /** A tiled wall instead of shops behind the columns. */ wall?: boolean
  /** With an `attic`: nothing stands above this side, the wing ends here in a parapet. */ step?: boolean
  /** Ribbons left open below the closed wall; the others are closed as well. */ open?: 0 | 1
  /** False: the neighbouring wing has the column at the corner where this side starts. */ post?: boolean
  /** Columns along the side, metres from its start; spread evenly when left out. */ cols?: number[]
}
/** A closed storey or tower: an outline, its height and what is cut into each side. */
export type Block = { ring: V2[]; low: number; top: number; sides?: Side[]; cover?: Paint; /** Seen from below. */ floats?: boolean }
/** A public way through the ground floor, along the line from `a` to `b` in the outer walls. */
export type Way = { a: V2; b: V2; half: number }
export type Wing = {
  ring: V2[]
  sides: Side[]
  /** Ribbons of windows before the closed storey. */ ribbons?: 1 | 2 | 3
  top?: number
  floor?: number
  cover?: Paint
  ways?: Way[]
  /** Closed storeys with outlines of their own; the wing then ends above its last band with a flat roof. */ attic?: (Omit<Block, 'low'> & {
    low?: number
  })[]
}

/** Moves every side of a closed outline inwards by its own distance. */
export function inset(ring: V2[], by: (i: number) => number): V2[] {
  const line = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      t: V2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      d = by(i)
    return { p: [a[0] - t[1] * d, a[1] + t[0] * d] as V2, t }
  })
  return line.map(({ p, t }, i) => {
    const o = line[(i + line.length - 1) % line.length],
      c = o.t[0] * t[1] - o.t[1] * t[0]
    if (Math.abs(c) < 0.05) return p
    const k = ((p[0] - o.p[0]) * t[1] - (p[1] - o.p[1]) * t[0]) / c
    return [o.p[0] + o.t[0] * k, o.p[1] + o.t[1] * k]
  })
}
export const sideOf = (ring: V2[], i: number) => {
  const a = ring[i],
    b = ring[(i + 1) % ring.length],
    l = Math.hypot(b[0] - a[0], b[1] - a[1])
  return { f: new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, (a[0] - b[0]) / l, 0]), l, t: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as V2 }
}
const opposite = (v: V3): V3 => [-v[0], -v[1], -v[2]]
const trunk: Paint = { mat: 'metal', tint: '#2f2b29' },
  bloom: Paint = { mat: 'paint', tint: '#c92c1c' }

export function market(out: Part, fine: boolean, seed: string) {
  const m = out.m,
    rnd = random(seed)
  /** Tiles get a part of their own per wing: texture places are stored in steps of the largest one, and joints need fine steps. */
  let skin: Mesh = m
  const fresh = () => {
    if (!fine) return
    const p = new Part()
    out.put(p, [0, 0, 0])
    skin = p.m
    skin.wear = 0
  }

  // ---- tiles
  const put = (on: Mesh, f: Face, u: number, z: number, d: number, s: number, v: number) => {
    const p = f.at(u, up(z), d)
    return on.vert(p[0], p[1], p[2], f.n[0], f.n[1], f.n[2], s, v)
  }
  const pane4 = (on: Mesh, f: Face, a: number, b: number, z0: number, z1: number, d: number, s: V2, v: V2) => {
    const i = put(on, f, a, z0, d, s[0], v[0])
    put(on, f, b, z0, d, s[0], v[1])
    put(on, f, b, z1, d, s[1], v[1])
    put(on, f, a, z1, d, s[1], v[0])
    on.tri(i, i + 1, i + 2)
    on.tri(i, i + 2, i + 3)
  }
  const courses = (z0: number, z1: number) => Math.max(1, Math.round((z1 - z0) / COURSE))
  /** A tiled wall without the openings in `holes` ([from, to, bottom, top], which have to lie on courses). Every course is one strip
   *  per piece of wall: along it the picture of laid slabs gives the upright joints, a shade for every tile and smaller copies for
   *  the distance; the level joints are thin strips between the courses. */
  function tiles(
    f: Face,
    u0: number,
    u1: number,
    z0: number,
    z1: number,
    holes: (readonly [number, number, number, number])[] = [],
    k = 1,
    d = 0,
  ) {
    if (u1 - u0 < 0.03 || z1 - z0 < 0.03) return
    if (!fine) return void f.panel(m, u0, up(z0), u1, up(z1), d, tile)
    const n = courses(z0, z1),
      h = (z1 - z0) / n,
      w = (u1 - u0) / Math.max(1, Math.round((u1 - u0) / WIDE)),
      free = (z: number) => {
        let spans: V2[] = [[u0, u1]]
        for (const [a, b, lo, hi] of holes)
          if (z > lo && z < hi)
            spans = spans.flatMap(([p, q]) => [[p, Math.min(q, a)] as V2, [Math.max(p, b), q] as V2].filter(([p, q]) => q - p > 0.004))
        return spans
      },
      turn = Math.floor(rnd() * 40)
    for (let r = 0; r < n; r++) {
      const lo = z0 + r * h,
        cell = Math.floor(rnd() * 6),
        s: V2 = [((cell + 0.1) / 6) * 1.8, ((cell + 0.9) / 6) * 1.8],
        off = turn + Math.floor(rnd() * 30)
      skin.paint({ mat: 'paving', tint: CLAY, k: k * (0.98 + rnd() * 0.04) })
      for (const [a, b] of free(lo + h / 2))
        pane4(skin, f, a, b, r ? lo + JOINT / 2 : lo, r < n - 1 ? lo + h - JOINT / 2 : lo + h, d, s, [
          (-((a - u0) / w + off) / 6) * 1.8,
          (-((b - u0) / w + off) / 6) * 1.8,
        ])
      if (!r) continue
      skin.paint(k < 1 ? groutDark : r % 9 === 3 ? groutPale : grout)
      const below = free(lo - h / 2),
        above = free(lo + h / 2),
        both = [...below, ...above].sort((p, q) => p[0] - q[0])
      let at = -1e9
      for (const [a, b] of both) {
        if (b <= at + 0.004) continue
        pane4(skin, f, Math.max(a, at), b, lo - JOINT / 2 - 0.001, lo + JOINT / 2 + 0.001, d, [0, 0.01], [0, (b - a) * 0.3])
        at = b
      }
    }
    // Movement joints: pale upright lines every five or six metres.
    const len = u1 - u0,
      parts = Math.round(len / 5.6)
    for (let i = 1; i < parts; i++) {
      const u = u0 + (i * len) / parts
      if (holes.some(([a, b]) => u > a - 0.1 && u < b + 0.1)) continue
      skin.paint(groutPale)
      pane4(skin, f, u - 0.007, u + 0.007, z0, z1, d + 0.003, [0, 0.5], [0, 0.01])
    }
  }
  /** The side faces of an opening: `left` looks to the right, along the wall, and its u runs inwards. */
  const left = (f: Face, a: number) => new Face(f.at(a, 0, 0), f.t),
    right = (f: Face, b: number, deep: number) => new Face(f.at(b, 0, -deep), opposite(f.t))
  const level = (f: Face, a: number, b: number, d0: number, d1: number, z: number, p: Paint, on = m) =>
    on.face([f.at(a, up(z), -d0), f.at(b, up(z), -d0), f.at(b, up(z), -d1), f.at(a, up(z), -d1)], p)
  /** An underside of red-brown panels with open joints. */
  function ceiling(f: Face, a: number, b: number, d0: number, d1: number, z: number, board = true) {
    const q = (u: number, d: number, e = 0): V3 => f.at(u, up(z) - e, -d)
    if (board) m.face([q(a, d1), q(b, d1), q(b, d0), q(a, d0)], soffit)
    if (!fine || b - a < 1) return
    const n = Math.round((b - a) / 1.25)
    m.paint(gap)
    for (let i = 1; i < n; i++) {
      const u = a + (i * (b - a)) / n
      m.face([q(u - 0.01, d1, 0.004), q(u + 0.01, d1, 0.004), q(u + 0.01, d0 + 0.02, 0.004), q(u - 0.01, d0 + 0.02, 0.004)])
    }
  }

  /** Where columns stand. Two wings that share a corner share its column. */
  const posts: V2[] = []
  // ---- columns: twelve tiles round, 33 cm high, with pale joints
  const drums = new Map<string, Part>()
  const drum = (runs: V2[], r = 0.41) => {
    const key = `${r}|${runs.map(q => q.map(v => v.toFixed(2)).join('-')).join('|')}`,
      had = drums.get(key)
    if (had) return had
    const part = new Part()
    for (const [z0, z1] of runs) {
      if (!fine) {
        lathe(
          part.m,
          [0, 0, z0],
          [
            [r, 0],
            [r, z1 - z0],
          ],
          6,
          tile,
        )
        continue
      }
      lathe(
        part.m,
        [0, 0, z0],
        [
          [r * 0.984, 0],
          [r * 0.984, z1 - z0],
        ],
        12,
        { mat: 'plain', tint: '#b9a294' },
      )
      const n = Math.max(1, Math.round((z1 - z0) / 0.335)),
        h = (z1 - z0) / n
      part.m.wear = 0
      for (let i = 0; i < n; i++)
        for (let c = 0; c < 12; c++) {
          const w = [(c / 12) * Math.PI * 2 + 0.012, ((c + 1) / 12) * Math.PI * 2 - 0.012],
            cell = Math.floor(rnd() * 6),
            row = Math.floor(rnd() * 6),
            lo = z0 + i * h + 0.005,
            hi = z0 + (i + 1) * h - 0.005
          part.m.paint({ mat: 'paving', tint: CLAY })
          const v = (
            [
              [w[0], lo],
              [w[1], lo],
              [w[1], hi],
              [w[0], hi],
            ] as V2[]
          ).map(([a, z], j) =>
            part.m.vert(
              Math.cos(a) * r,
              Math.sin(a) * r,
              z,
              Math.cos(a),
              Math.sin(a),
              0,
              ((cell + (j > 1 ? 0.88 : 0.12)) / 6) * 1.8,
              (-(row + (j === 1 || j === 2 ? 0.84 : 0.16)) / 6) * 1.8,
            ),
          )
          part.m.tri(v[0], v[1], v[2])
          part.m.tri(v[0], v[2], v[3])
        }
    }
    drums.set(key, part)
    return part
  }

  // ---- balustrades, windows and what stands in an opening
  /** A broad aluminium handrail over a pane of satin glass. */
  function rail(f: Face, a: number, b: number, z: number, d = 0.2) {
    if (b - a < 0.3) return
    const n = Math.max(1, Math.round((b - a) / 2.2)),
      w = (b - a) / n
    for (let i = 0; i < n; i++)
      f.block(m, a + i * w + 0.02, up(z) + 0.05, a + (i + 1) * w - 0.02, up(z) + 0.66, -d - 0.012, -d + 0.012, satin)
    f.block(m, a, up(z) + 0.72, b, up(z) + 0.83, -d - 0.09, -d + 0.09, alu)
    f.block(m, a, up(z) + 0.01, b, up(z) + 0.05, -d - 0.03, -d + 0.03, alu)
  }
  /** Three panes one above the other beside a column. */
  function strip(f: Face, a: number, b: number, z0: number, z1: number, d: number) {
    const k = [0, 0.34, 0.67, 1].map(s => up(z0) + 0.03 + s * (z1 - z0 - 0.06))
    for (let i = 0; i < 3; i++) out.panes.add(f, a, k[i], b, k[i + 1], d, look(b - a, k[i + 1] - k[i], 'office', 1, 0, 0.06), rnd())
  }
  function flowers(f: Face, a: number, b: number, z: number) {
    for (let u = a + 0.45; u < b - 0.4; u += 0.9) {
      f.block(m, u - 0.38, up(z) + 0.84, u + 0.38, up(z) + 1.0, -0.16, 0.03, { mat: 'paint', tint: '#e8e6df' })
      for (let k = 0; k < 9; k++)
        lump(
          m,
          f.at(u - 0.33 + k * 0.083, up(z) + 1.04 + rnd() * 0.1, -0.07 + (rnd() - 0.5) * 0.08),
          0.06 + rnd() * 0.05,
          k % 3 ? { mat: 'foliage', tint: '#567033' } : bloom,
          0.8,
          k,
          5,
        )
    }
  }
  const dress = (f: Face, c: Cut, a: number, b: number, z0: number, z1: number) => {
    for (const u of c.cols ?? []) out.on(f, drum([[0, z1 - z0]], 0.36), u, up(z0), -0.44)
    for (const [p, q] of c.strips ?? []) strip(f, p, q, z0, z1, -0.72)
    for (const u of c.piers ?? []) {
      f.block(m, u - 0.24, up(z0), u + 0.24, up(z1), -0.44, -0.004, tile)
      tiles(f, u - 0.24, u + 0.24, z0, z1)
    }
    for (const [p, q] of c.rails ?? [[a, b] as V2]) {
      rail(f, p, q, z0)
      if (c.boxes) flowers(f, p, q, z0)
    }
  }
  /** Glass from wall to wall with a door, and a yellow board where it is wide. */
  function backGlass(f: Face, a: number, b: number, z0: number, z1: number, d: number) {
    const w = b - a
    if (w < 0.5) return
    const n = Math.max(1, Math.round(w / 1.05)),
      cut = w > 3.2 ? Math.floor(n / 2) : 0,
      s = (w - (cut ? 0.42 : 0)) / n
    if (cut) {
      f.block(m, a + cut * s, up(z0), a + cut * s + 0.42, up(z1), d - 0.03, d + 0.03, yellow)
      out.panes.add(f, a, up(z0), a + cut * s, up(z1), d, look(cut * s, z1 - z0, 'home', cut, 0, 0.07), rnd())
    }
    const p = cut ? a + cut * s + 0.42 : a
    out.panes.add(f, p, up(z0), b, up(z1), d, look(b - p, z1 - z0, 'home', n - cut, 0, 0.07), rnd())
  }

  /** Closed walls with what is cut into them, a coping and a roof. */
  function block({ ring, low, top, sides = [], cover = gravel, floats }: Block) {
    fresh()
    const S = (i: number) => sides[i] ?? {},
      // The neighbour's half of an opening that runs round a corner.
      halves = new Map<number, { a: number; b: number; z0: number; z1: number; c: Cut }>(),
      holes: V3[][] = [],
      base = (i: number) => (S(i).open === 0 ? LEVELS[0][0] : S(i).open === 1 ? LEVELS[1][0] : low),
      sized = (i: number, c: Cut) => {
        const lo = base(i),
          h = (top - lo) / courses(lo, top),
          snap = (z: number) => lo + Math.round((z - lo) / h) * h
        return { z0: snap(c.z0 ?? top - 3.15), z1: snap(c.z1 ?? top - 0.7) }
      }
    ring.forEach((_, i) => {
      for (const c of S(i).cuts ?? []) if (c.next) halves.set((i + 1) % ring.length, { a: 0, b: c.next, ...sized(i, c), c })
    })
    ring.forEach((_, i) => {
      const s = S(i)
      if (s.hide) return
      const { f, l } = sideOf(ring, i),
        lo = base(i),
        cuts = (s.cuts ?? []).map(c => ({ c, a: c.a, b: c.next ? l : c.b, ...sized(i, c) })),
        half = halves.get(i)
      const gaps = [...cuts, ...(half ? [half] : [])].map(q => [q.a, q.b, q.z0, q.z1] as const)
      if (fine) {
        tiles(f, 0, l, lo, top, gaps)
        for (const [a, b, z0] of gaps) out.stain('ledge', f, a + 0.05, up(Math.max(lo, z0 - 1.1)), b - 0.05, up(z0), 0.8)
        out.stain('ledge', f, 0.1, up(top - 1.6), l - 0.1, up(top), 0.45)
      } else {
        f.panel(m, 0, up(lo), l, up(top), 0, tile)
        for (const [a, b, z0, z1] of gaps) if (b - a > 1.8) f.panel(m, a, up(z0), b, up(z1), 0.02, { mat: 'plain', tint: '#3c2c28' })
        return
      }
      for (const q of cuts) carve(f, l, q.a, q.b, q.z0, q.z1, q.c, i)
    })
    /** Everything behind one opening. */
    function carve(f: Face, l: number, a: number, b: number, z0: number, z1: number, c: Cut, i: number) {
      const corner = !!c.next,
        g = corner ? sideOf(ring, (i + 1) % ring.length) : null,
        D = c.deep ?? (c.kind === 'slot' ? 0.8 : c.kind === 'window' ? 0.3 : c.kind === 'loggia' ? 1.7 : 3.9)
      if (c.kind === 'window' || c.kind === 'slot' || c.kind === 'loggia') {
        const B = corner && c.kind === 'slot' ? l - D : b
        tiles(left(f, a), 0, D, z0, z1, [], 0.9)
        if (!corner) tiles(right(f, b, D), 0, D, z0, z1, [], 0.9)
        ceiling(f, a, b, 0, D, z1)
        level(f, a, b, 0, D, z0, c.kind === 'loggia' ? deck : coping)
        if (g && c.kind === 'slot') {
          // round the corner: glass on both sides of the corner column
          tiles(right(g.f, c.next!, D), 0, D, z0, z1, [], 0.9)
          ceiling(g.f, D, c.next!, 0, D, z1)
          level(g.f, D, c.next!, 0, D, z0, coping)
          if (c.next! - D > 0.3) strip(g.f, D, c.next! - 0.02, z0, z1, -D + 0.02)
          if (B - a > 0.3) {
            f.block(m, a, up(z0), a + 0.3, up(z1), -D, -D + 0.05, yellow)
            strip(f, a + 0.3, B, z0, z1, -D + 0.02)
          }
          out.on(f, drum([[0, z1 - z0]], 0.36), l - 0.44, up(z0), -0.44)
          return
        }
        if (c.kind === 'window')
          out.panes.add(
            f,
            a,
            up(z0),
            b,
            up(z1),
            -D + 0.01,
            look(b - a, z1 - z0, 'office', Math.max(1, Math.round((b - a) / 1.15)), 0.32, 0.08),
            rnd(),
          )
        else if (c.back === 'glass') backGlass(f, a + 0.05, b - 0.05, z0 + 0.03, z1 - 0.03, -D + 0.02)
        else tiles(new Face(f.at(a, 0, -D), f.n), 0, b - a, z0, z1, [], 0.85)
        dress(f, { ...c, rails: c.rails ?? (c.kind === 'loggia' ? undefined : []) }, a, b, z0, z1)
        return
      }
      // A terrace: open to the sky, walls all round, a beam over the opening.
      const sole = z0 - 0.3,
        rim = top - 0.28,
        B = corner ? l - WALL : b,
        inner = (F: Face, p: number, q: number, lo: number, hi: number) =>
          tiles(new Face(F.at(q, 0, -WALL), opposite(F.n)), 0, q - p, lo, hi)
      tiles(left(f, a), 0, WALL, z0, z1)
      tiles(left(f, a), WALL, D, sole, top)
      if (!corner) {
        tiles(right(f, b, D), 0, D - WALL, sole, top)
        tiles(right(f, b, D), D - WALL, D, z0, z1)
      }
      tiles(new Face(f.at(a, 0, -D), f.n), 0, B - a, sole, top)
      inner(f, a, B, sole, z0)
      inner(f, a, B, z1, top)
      ceiling(f, a, b, 0, WALL, z1)
      level(f, a, b, 0, WALL, z0, coping)
      level(f, a, B, WALL, D, sole, deck)
      if (g) {
        const w = c.next!
        ceiling(g.f, WALL, Math.min(w, D), 0, WALL, z1)
        level(g.f, WALL, Math.min(w, D), 0, WALL, z0, coping)
        inner(g.f, WALL, D, sole, z0)
        inner(g.f, WALL, D, z1, top)
        if (w < D) inner(g.f, w, D, z0, z1)
        tiles(right(g.f, w, WALL), 0, WALL, z0, z1)
        out.on(f, drum([[0, z1 - z0]], 0.36), l - 0.44, up(z0), -0.44)
        if (w > 2) rail(g.f, 0.85, w, z0)
      }
      if (c.back !== 'tile') backGlass(f, a + 0.35, B - 0.35, sole + 0.05, Math.min(sole + 2.5, top - 0.5), -D + 0.03)
      dress(f, corner && !c.rails ? { ...c, rails: [[a, l - 0.85]] } : c, a, b, z0, z1)
      holes.push([f.at(a, up(rim), -WALL), f.at(B, up(rim), -WALL), f.at(B, up(rim), -D), f.at(a, up(rim), -D)])
      f.block(m, a - 0.4, up(rim), a, up(top) + 0.05, -D - 0.4, -0.42, coping)
      f.block(m, a, up(rim), B, up(top) + 0.05, -D - 0.4, -D, coping)
      if (!corner) f.block(m, b, up(rim), b + 0.4, up(top) + 0.05, -D - 0.4, -0.42, coping)
    }
    // Coping: a thin sheet that stands out a little, flat over the parapet, and the roof behind.
    ring.forEach((a, i) => {
      if (S(i).hide) return
      const j = (i + 1) % ring.length,
        edge = (d: number) => inset(ring, k => (S(k).hide ? 0 : d)),
        [p, q] = [edge(-0.035), edge(0.46)],
        z = up(top)
      const quad = (x: V2, y: V2, zx: number, zy: number) =>
        m.face(
          [
            [x[0], x[1], zx],
            [y[0], y[1], zx],
            [y[0], y[1], zy],
            [x[0], x[1], zy],
          ],
          coping,
        )
      quad(p[i], p[j], z - 0.015, z + 0.05)
      m.face(
        [
          [p[i][0], p[i][1], z + 0.05],
          [p[j][0], p[j][1], z + 0.05],
          [q[j][0], q[j][1], z + 0.05],
          [q[i][0], q[i][1], z + 0.05],
        ],
        coping,
      )
      quad(q[j], q[i], z - 0.3, z + 0.05)
      if (fine)
        m.face(
          [
            [a[0], a[1], z - 0.015],
            [ring[j][0], ring[j][1], z - 0.015],
            [p[j][0], p[j][1], z - 0.015],
            [p[i][0], p[i][1], z - 0.015],
          ].reverse() as unknown as V3[],
          coping,
        )
    })
    m.face(
      inset(ring, i => (S(i).hide ? 0 : 0.42)).map(q => [q[0], q[1], up(top) - 0.28] as V3),
      cover,
      holes,
    )
    if (floats) m.face(ring.map(q => [q[0], q[1], up(low)] as V3).reverse(), soffit)
    prism(out.hit, ring, up(low), up(top))
  }

  /** One wing, from the shops to the roof. */
  function wing({ ring, sides, ribbons = 2, top = TOP, floor = FLOOR, cover = gravel, ways = [], attic }: Wing) {
    fresh()
    const lines = ways.map(({ a, b, half }) => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1])
        return { a, l, half, d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as V2, ends: [[], []] as [number[], number[]] }
      }),
      REACH = 3.2, // recessed shops lie this far inside the outer wall at most
      /** What a side keeps between the ways that cross it. */
      pieces = (p: V2, q: V2, note = false) => {
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
          t: V2 = [(q[0] - p[0]) / l, (q[1] - p[1]) / l],
          at = (u: number): V2 => [p[0] + t[0] * u, p[1] + t[1] * u]
        let spans: V2[] = [[0, l]]
        for (const w of lines) {
          const c = t[0] * w.d[1] - t[1] * w.d[0]
          if (Math.abs(c) < 0.5) continue
          const hit = (k: number) => {
            const x = w.a[0] - w.d[1] * k - p[0],
              y = w.a[1] + w.d[0] * k - p[1]
            return { u: (x * w.d[1] - y * w.d[0]) / c, s: (x * t[1] - y * t[0]) / c }
          }
          const mid = hit(0)
          if (mid.u < 0 || mid.u > l || mid.s < -REACH || mid.s > w.l + REACH) continue
          const h = w.half / Math.abs(c)
          spans = spans.flatMap(([a, b]) =>
            [[a, Math.min(b, mid.u - h)] as V2, [Math.max(a, mid.u + h), b] as V2].filter(([a, b]) => b - a > 0.05),
          )
          if (note) [w.half, -w.half].forEach((k, i) => w.ends[i].push(hit(k).s))
        }
        return spans.map(([a, b]) => ({ a: at(a), b: at(b), ...sideOf([at(a), at(b)], 0) }))
      },
      inWay = (q: V3) =>
        lines.some(w => {
          const x = q[0] - w.a[0],
            y = q[1] - w.a[1],
            s = x * w.d[0] + y * w.d[1]
          return s > -REACH && s < w.l + REACH && Math.abs(x * w.d[1] - y * w.d[0]) < w.half + 0.42
        }),
      wall = (on: Mesh, a: V2, b: V2, p?: Paint) =>
        on.face(
          [
            [a[0], a[1], up(floor)],
            [b[0], b[1], up(floor)],
            [b[0], b[1], up(LEVELS[0][0])],
            [a[0], a[1], up(LEVELS[0][0])],
          ],
          p,
        )
    const n = ring.length,
      S = (i: number) => sides[i % n] ?? {},
      bands = LEVELS.slice(0, ribbons),
      low = CLOSED[ribbons - 1],
      back = inset(ring, i => S(i).ground ?? 2.3),
      pane = inset(ring, i => (S(i).hide ? -0.5 : 0.75)), // a strip runs on into the neighbour, or one could look past its end
      axis = inset(ring, () => 0.44),
      /** Heights where a column shows: between the bands it disappears into the tiles. */
      runs = (i: number): V2[] => {
        const open = Math.min(ribbons, S(i).open ?? 3),
          first: V2[] = S(i).mid
            ? [
                [floor, MID[0]],
                [MID[1], LEVELS[0][0]],
              ]
            : [[floor, LEVELS[0][0]]]
        return [...first, ...bands.slice(0, open).map(([, z], k): V2 => [z, k + 1 < ribbons ? LEVELS[k + 1][0] : low])].map(([a, b]) => [
          up(a),
          up(b) + 0.02,
        ])
      },
      stand = (x: number, y: number, i: number) => {
        if (inWay([x, y, 0]) || posts.some(q => Math.hypot(q[0] - x, q[1] - y) < 1.25)) return
        posts.push([x, y])
        out.put(drum(runs(i)), [x, y, 0], sideOf(ring, i % n).f.t[1])
        box(out.hit, [x, y, up(floor)], 0.62, 0.62, LEVELS[0][0] - floor)
      }
    m.face(ring.map(q => [q[0], q[1], up(LEVELS[0][0]) + 0.02] as V3).reverse(), soffit)
    if (ways.length) {
      back.forEach((a, i) => {
        for (const e of pieces(a, back[(i + 1) % n], true)) wall(out.hit, e.a, e.b)
      })
      for (const { a, d, half, ends } of lines)
        ends.forEach((s, i) => {
          if (!s.length) return
          const k = i ? -half : half,
            at = (s: number): V2 => [a[0] + d[0] * s - d[1] * k, a[1] + d[1] * s + d[0] * k],
            run: [V2, V2] = i ? [at(Math.max(...s)), at(Math.min(...s))] : [at(Math.min(...s)), at(Math.max(...s))],
            e = sideOf(run, 0)
          tiles(e.f, 0, e.l, floor, LEVELS[0][0])
          wall(out.hit, ...run)
          // lamps along the wall of the passage
          if (fine)
            for (let u = 1.5; u < e.l - 0.8; u += 2.6) {
              e.f.block(m, u - 0.17, up(61.1), u + 0.17, up(61.2), 0, 0.1, frame)
              e.f.block(m, u - 0.15, up(60.96), u + 0.15, up(61.1), 0.01, 0.09, { mat: 'glow', tint: '#e8d3a2' })
            }
        })
    } else
      prism(
        out.hit,
        inset(ring, i => (S(i).ground ?? 2.3) - 0.05),
        up(floor),
        up(LEVELS[0][0]),
      )
    prism(out.hit, ring, up(LEVELS[0][0]), up(attic ? 70.1 : top))
    // A dark core, so that no gap between two shop fronts lets one look through the house.
    if (fine && !ways.length)
      prism(
        m,
        inset(ring, i => (S(i).hide ? 0.05 : (S(i).ground ?? 2.3) + 1.3)),
        up(floor),
        up(LEVELS[0][0]),
        { mat: 'plain', tint: '#1c1816' },
      )
    ring.forEach((_, i) => {
      const s = S(i)
      if (s.hide) return
      const { f, l, t } = sideOf(ring, i),
        along = (r: V2[]) => {
          const e = sideOf(r, i)
          return e.t[0] * t[0] + e.t[1] * t[1] > 0.5 ? e : null
        },
        open = Math.min(ribbons, s.open ?? 3)
      // Shops behind the columns.
      const whole = along(back)
      if (whole && whole.l > 0.4 && !s.blind)
        for (const g of pieces(back[i], back[(i + 1) % n]))
          s.wall ? tiles(g.f, 0, g.l, floor, LEVELS[0][0]) : shops(g.f, g.l, s.mid ? MID[0] : LEVELS[0][0], s.g ?? floor + 1, floor)
      if (s.blind) tiles(f, 0, l, floor, LEVELS[0][0])
      else {
        ceiling(f, 0.1, l - 0.1, 0.05, s.ground ?? 2.3, LEVELS[0][0] + 0.015, false)
        if (fine && (s.ground ?? 2.3) > 1)
          for (let u = 1.6; u < l - 1; u += 2.5) {
            const q = (x: number, y: number): V3 => f.at(u + x, up(LEVELS[0][0]) + 0.008, -1.35 + y)
            m.face([q(-0.08, -0.08), q(0.08, -0.08), q(0.08, 0.08), q(-0.08, 0.08)], { mat: 'glow', tint: '#d8c9a4' })
          }
      }
      const glassy = along(pane)
      if (s.mid) {
        for (const e of pieces(ring[i], ring[(i + 1) % n])) {
          tiles(e.f, 0, e.l, MID[0], MID[1], [], 0.94)
          ceiling(e.f, 0, e.l, 0, 2.4, MID[0])
          level(e.f, 0, e.l, 0, 0.8, MID[1], tileDark)
        }
        if (glassy) for (const w of pieces(pane[i], pane[(i + 1) % n])) panels(w.f, w.l, MID[1], LEVELS[0][0])
      }
      for (let k = 0; k < open; k++) {
        const [z0, z1] = bands[k],
          next = k + 1 < ribbons ? LEVELS[k + 1][0] : low
        tiles(f, 0, l, z0, z1, [], 0.94)
        if (fine) out.stain('sill', f, 0.1, up(z0), l - 0.1, up(z1), 0.9)
        level(f, 0, l, 0, 0.8, z1, tileDark)
        if (fine || k + 1 === open) ceiling(f, -0.0, l, 0, 0.8, next + 0.004)
        if (glassy && glassy.l > 0.3) panels(glassy.f, glassy.l, z1, next)
      }
      // Columns at the corners and in the length of a side.
      if (s.blind) return
      const before = S(i + n - 1),
        thin = (q: Side) => q.blind || q.hide || (q.ground ?? 2.3) < 0.6
      if (s.post !== false && (!thin(s) || !thin(before))) stand(axis[i][0], axis[i][1], i)
      if (S(i + 1).post !== false && (S(i + 1).blind || S(i + 1).hide)) stand(axis[(i + 1) % n][0], axis[(i + 1) % n][1], i)
      const k = Math.max(1, Math.round(l / 8))
      for (const u of s.cols ?? Array.from({ length: k - 1 }, (_, j) => ((j + 1) * l) / k)) {
        const q = f.at(u, 0, -0.44)
        stand(q[0], q[1], i)
      }
    })
    if (!attic) return block({ ring, low, top, cover, sides: sides.map(s => s) })
    // The wing ends above its last band; closed storeys stand on it, and between them lie terraces.
    block({ ring, low, top: low + 1.2, cover, sides: ring.map((_, i) => ({ hide: !S(i).step })) })
    for (const a of attic) block({ low, ...a })
  }

  /** Shop windows, doors and the dark board above them. */
  function shops(f: Face, l: number, z1: number, g: number, floor: number) {
    const n = Math.max(1, Math.round(l / 2.9)),
      w = l / n,
      tall = z1 - g > 3.2,
      head = tall ? z1 - 0.42 : z1 - 0.25
    if (!fine) return void out.panes.add(f, 0, up(floor), l, up(z1), 0, look(l, z1 - floor, 'shop', n, 0.7), rnd())
    f.block(m, 0, up(floor), l, up(g) + 0.14, -0.1, 0.03, { mat: 'plain', tint: '#4b3a34' })
    // A shop takes three or four bays. Its front is one pane, so that one room lies behind it and not a box behind every sash.
    for (let first = 0; first < n;) {
      const left = n - first,
        size = left < 5 ? left : 3 + Math.floor(rnd() * 2),
        room = rnd.pick(['dark', 'dark', 'shop', 'dark', 'hall'] as const),
        /** Some shops have a window one can look into, with things in it. */ show =
          w > 2.2 && g > 58 ? rnd.pick(['', 'books', 'clothes', 'pots', '', 'flowers']) : '',
        door = w > 1.7 ? first + Math.floor(rnd() * size) : -1,
        glaze = (p: number, q: number) => {
          if (q - p < 0.1) return
          const bays = Math.max(1, Math.round((q - p) / (w / (w > 2.2 ? 2 : 1))))
          if (show && q - p > 1.2) return display(f, p, q, up(g) + 0.14, up(head), bays, show)
          out.panes.add(f, p, up(g) + 0.14, q, up(head), 0, look(q - p, head - g - 0.14, room, bays, tall ? 0.74 : 0, 0.05), rnd())
        },
        c = (door + 0.5) * w,
        end = (first + size) * w
      if (door < 0) glaze(first * w, end)
      else {
        glaze(first * w, c - 0.95)
        glaze(c + 0.95, end)
        out.panes.add(
          f,
          c - 0.95,
          up(g) + 0.03,
          c + 0.95,
          up(head),
          -0.04,
          look(1.9, head - g - 0.03, room, 2, Math.min(0.82, 2.25 / (head - g)), 0.08),
          rnd(),
        )
        for (const s of [-1, 1]) tube(m, [f.at(c + s * 0.14, up(g) + 0.85, 0.05), f.at(c + s * 0.14, up(g) + 1.35, 0.05)], 0.016, 5, alu)
      }
      // Posters, opening hours and price cards on the glass.
      const tint = rnd.pick(['#b8322c', '#2f6b4f', '#2b4c86', '#d8a52a', '#7a2c4e'])
      for (let k = first; k < first + size; k++) {
        if (k === door || w < 1.7) continue
        if (rnd() < 0.35) {
          const u = k * w + 0.25 + rnd() * (w - 1.1),
            h = 0.84,
            z = up(g) + 0.75 + rnd() * 0.3
          f.panel(m, u, z, u + 0.59, z + h, 0.012, { mat: 'paint', tint: rnd() < 0.5 ? '#e5e1d6' : tint })
          f.panel(m, u + 0.05, z + 0.34, u + 0.54, z + h - 0.06, 0.016, {
            mat: 'paint',
            tint: rnd.pick(['#6f8fa3', '#c98f5a', '#39424a', '#a9b28c']),
          })
          f.panel(m, u + 0.05, z + 0.2, u + 0.45, z + 0.26, 0.016, { mat: 'paint', tint: '#2c2c2c' })
        }
        if (rnd() < 0.3) f.panel(m, k * w + 0.12, up(head) - 0.62, (k + 1) * w - 0.12, up(head) - 0.34, 0.012, { mat: 'paint', tint })
      }
      if (door >= 0) f.panel(m, c + 0.3, up(g) + 1.25, c + 0.52, up(g) + 1.56, 0.002, { mat: 'paint', tint: '#e9e7e0' })
      f.block(m, first * w - 0.07, up(g), first * w + 0.07, up(head), -0.06, 0.06, frame)
      first += size
    }
    f.block(m, 0, up(head), l, up(z1), -0.08, 0.04, frame)
  }

  /** A shop window with room behind it: a lit back wall, a low floor and goods. */
  function display(f: Face, a: number, b: number, z0: number, z1: number, bays: number, kind: string) {
    const D = 1.05,
      lit = (c: string): Paint => ({ mat: 'glow', tint: c }),
      wall = { books: '#3a2f22', clothes: '#4b473f', pots: '#40423c', flowers: '#2f3629' }[kind] ?? '#3c352b',
      q = (u: number, z: number, d: number): V3 => f.at(u, z, -d)
    m.face([q(a, z0, D), q(b, z0, D), q(b, z1, D), q(a, z1, D)], lit(wall))
    m.face([q(a, z0 + 0.3, 0.04), q(b, z0 + 0.3, 0.04), q(b, z0 + 0.3, D), q(a, z0 + 0.3, D)], lit('#2b241c'))
    m.face([q(a, z1, D), q(b, z1, D), q(b, z1, 0.04), q(a, z1, 0.04)], lit('#26221d'))
    m.face([q(a, z0, 0.04), q(a, z0, D), q(a, z1, D), q(a, z1, 0.04)], lit('#2e2820'))
    m.face([q(b, z0, D), q(b, z0, 0.04), q(b, z1, 0.04), q(b, z1, D)], lit('#2e2820'))
    f.block(m, a, z0, b, z0 + 0.3, -0.05, -0.03, { mat: 'paint', tint: '#57504a' })
    for (let u = a + 0.5; u < b - 0.2; u += 0.9)
      m.face(
        [q(u - 0.05, z1 - 0.01, 0.5), q(u - 0.05, z1 - 0.01, 0.4), q(u + 0.05, z1 - 0.01, 0.4), q(u + 0.05, z1 - 0.01, 0.5)],
        lit('#fff0cf'),
      )
    const thing = (u: number, d: number, z: number, w: number, h: number, deep: number, c: string) => {
      // the light comes from above and from the front: the top is brightest, the sides are dark
      const k = (s: number): Paint => ({ mat: 'glow', tint: c, k: s }),
        [p, r, n, o] = [u - w / 2, u + w / 2, d - deep / 2, d + deep / 2]
      m.face([q(p, z, n), q(r, z, n), q(r, z + h, n), q(p, z + h, n)], k(0.75))
      m.face([q(p, z + h, n), q(r, z + h, n), q(r, z + h, o), q(p, z + h, o)], k(1))
      m.face([q(p, z, o), q(p, z, n), q(p, z + h, n), q(p, z + h, o)], k(0.5))
      m.face([q(r, z, n), q(r, z, o), q(r, z + h, o), q(r, z + h, n)], k(0.5))
    }
    const base = z0 + 0.3
    if (kind === 'books') {
      for (let r = 0; r < 4; r++) {
        thing((a + b) / 2, 0.9, base + 0.45 + r * 0.42, b - a - 0.3, 0.03, 0.26, '#342c24')
        for (let u = a + 0.25; u < b - 0.25; u += 0.09 + rnd() * 0.07)
          if (rnd() < 0.86)
            thing(
              u,
              0.88,
              base + 0.48 + r * 0.42,
              0.045 + rnd() * 0.04,
              0.2 + rnd() * 0.1,
              0.18,
              rnd.pick(['#3a231f', '#232c36', '#3f3d34', '#28342c', '#4b4331', '#363432']),
            )
      }
      for (let u = a + 0.45; u < b - 0.3; u += 0.55)
        thing(u, 0.4, base, 0.34, 0.06 + rnd() * 0.18, 0.26, rnd.pick(['#4a3431', '#323d48', '#58554c', '#4d4731']))
    } else if (kind === 'clothes') {
      for (let u = a + 0.6; u < b - 0.4; u += 0.95) {
        const c = rnd.pick(['#312024', '#232a34', '#424039', '#202020', '#463d32', '#303934']),
          at = f.at(u, base, -0.55)
        const part = (rows: V2[], tint: string) => lathe(m, at, rows, 9, { mat: 'glow', tint })
        part(
          [
            [0.16, 0],
            [0.16, 0.02],
            [0.015, 0.03],
            [0.015, 0.55],
          ],
          '#2c2c2c',
        )
        part(
          [
            [0.25 + rnd() * 0.05, 0.5],
            [0.16, 0.95],
            [0.19, 1.22],
            [0.2, 1.36],
            [0.06, 1.44],
          ],
          c,
        )
        part(
          [
            [0.05, 1.42],
            [0.05, 1.5],
            [0.085, 1.57],
            [0.095, 1.66],
            [0.06, 1.75],
            [0, 1.77],
          ],
          '#43403b',
        )
      }
    } else
      for (let u = a + 0.4; u < b - 0.25; u += 0.48) {
        const h = 0.12 + Math.floor(rnd() * 3) * 0.24,
          d = 0.35 + rnd() * 0.4,
          r = 0.09 + rnd() * 0.06,
          at = f.at(u, base + h, -d)
        thing(u, d, base, 0.36, h, 0.36, '#42403c')
        lathe(
          m,
          at,
          [
            [r * 0.6, 0],
            [r, r],
            [r * 0.95, r * 1.7],
            [r * 0.5, r * 2.3],
            [r * 0.6, r * 2.6],
          ],
          10,
          { mat: 'glow', tint: rnd.pick(['#452f26', '#2c3a45', '#504e49', '#424534']) },
        )
        if (kind === 'flowers')
          for (let i = 0; i < 4; i++)
            lump(
              m,
              [at[0] + (rnd() - 0.5) * 0.2, at[1] + (rnd() - 0.5) * 0.2, at[2] + r * 2.6 + 0.08 + rnd() * 0.18],
              0.07 + rnd() * 0.06,
              { mat: 'glow', tint: rnd.pick(['#28301f', '#313b26', '#4c292c', '#554e31', '#493a46']) },
              0.9,
              i,
              5,
            )
      }
    const pane = [q(a, z0 + 0.02, 0), q(b, z0 + 0.02, 0), q(b, z1, 0), q(a, z1, 0)]
    out.clear.face(pane, glass)
    for (let i = 0; i <= bays; i++) f.block(m, a + (i * (b - a)) / bays - 0.03, z0, a + (i * (b - a)) / bays + 0.03, z1, -0.05, 0.03, frame)
    f.block(m, a, z0 - 0.01, b, z0 + 0.06, -0.05, 0.03, frame)
  }

  /** A strip of windows: groups of two and three sashes between yellow boards. One sash of a group opens, over a fixed light. */
  function panels(f: Face, l: number, lo: number, hi: number) {
    const z0 = up(lo),
      z1 = up(hi)
    if (!fine) return void out.panes.add(f, 0, z0, l, z1, 0, look(l, z1 - z0, 'office', Math.max(1, Math.round(l / 1.2))), rnd())
    const BOARD = 0.46,
      groups = Math.max(1, Math.round((l + BOARD) / (2.5 * 1.04 + BOARD))),
      one = rnd() < 0.5 ? 1 : 0,
      /** One office reaches over the whole strip: lamps on here, dark there, blinds in some. */ room = rnd.pick([
        'office',
        'hall',
        'dark',
        'hall',
        'office',
      ] as const),
      count = Array.from({ length: groups }, (_, i) => (l < 2.3 ? Math.max(1, Math.round(l / 1.04)) : (i + one) % 2 ? 3 : 2)),
      s = (l - (groups - 1) * BOARD) / count.reduce((a, b) => a + b, 0)
    let u = 0
    count.forEach((n, i) => {
      const end = u + n * s,
        tilt = n > 2 || rnd() < 0.3
      let a = u
      if (tilt) {
        const h = (z1 - z0) * 0.26
        out.panes.add(f, a, z0, a + s, z0 + h, 0, look(s, h, room, 1, 0, 0.065), rnd())
        out.panes.add(f, a, z0 + h, a + s, z1 - 0.1, 0.015, look(s, z1 - z0 - h - 0.1, room, 1, 0, 0.1), rnd())
        a += s
      }
      out.panes.add(f, a, z0, end, z1 - 0.1, 0, look(end - a, z1 - z0 - 0.1, room, Math.round((end - a) / s), 0, 0.06), rnd())
      // box of the outside blind, and the blind itself let down here and there
      f.block(m, u, z1 - 0.13, end, z1, -0.02, 0.07, frame)
      if (rnd() < 0.16) {
        const drop = 0.35 + rnd() * 1.2,
          slats = Math.round(drop / 0.09)
        for (let k = 0; k < n; k++) {
          const p = u + k * s + 0.05,
            q = p + s - 0.1
          f.panel(m, p, z1 - 0.13 - drop, q, z1 - 0.13, 0.05, { mat: 'paint', tint: '#b9b5aa' })
          m.paint({ mat: 'paint', tint: '#8d897f' })
          for (let j = 1; j < slats; j++) f.panel(m, p, z1 - 0.13 - j * 0.09, q, z1 - 0.118 - j * 0.09, 0.053)
        }
      }
      // the red rail inside
      m.paint({ mat: 'paint', tint: '#7a2f26' })
      for (let k = tilt ? 1 : 0; k < n; k++) f.panel(m, u + k * s + 0.05, z0 + 0.8, u + (k + 1) * s - 0.05, z0 + 0.818, 0.004)
      for (const e of [u, end]) f.block(m, e - 0.035, z0, e + 0.035, z1, -0.04, 0.035, frame)
      if (i + 1 < groups) f.block(m, end + 0.03, z0, end + BOARD - 0.03, z1 - 0.02, -0.05, 0.03, yellow)
      u = end + BOARD
    })
  }

  /** A closed shaft with a coping. */
  function tower(ring: V2[], top: number, floor = FLOOR) {
    block({ ring, low: floor, top, floats: floor > FLOOR + 3 })
  }
  /** Letters on a board, `u` and `z` at its middle. */
  function board(f: Face, u: number, z: number, w: number, h: number, text: string, bg: string, fg: string, d = 0.1) {
    if (!fine) return
    f.block(m, u - w / 2, up(z) - h / 2, u + w / 2, up(z) + h / 2, d - 0.14, d, { mat: 'paint', tint: bg })
    out.signs.push({ text, at: f.at(u, up(z), d + 0.015), bearing: compass(f.n), w, h, kind: 'shop', bg, fg })
  }

  /** A café awning let down under the lowest band, `u` from a to b: cloth, a short valance, arms. */
  function awning(f: Face, a: number, b: number, z: number, out2 = 2.1, cloth = '#bdb9af') {
    const p = (u: number, d: number, e: number): V3 => f.at(u, up(z) - e, d),
      c: Paint = { mat: 'paint', tint: cloth }
    for (const flip of [false, true]) {
      const top = [p(a, 0.02, 0), p(b, 0.02, 0), p(b, out2, 0.62), p(a, out2, 0.62)],
        low = [p(a, out2, 0.62), p(b, out2, 0.62), p(b, out2 + 0.01, 0.84), p(a, out2 + 0.01, 0.84)]
      m.face(flip ? top : top.reverse(), c)
      m.face(flip ? low.reverse() : low, c)
    }
    if (!fine) return
    f.block(m, a - 0.04, up(z) - 0.02, b + 0.04, up(z) + 0.14, 0, 0.16, alu)
    f.block(m, a, up(z) - 0.66, b, up(z) - 0.6, out2 - 0.05, out2 + 0.03, alu)
    for (const u of [a + 0.5, b - 0.5]) tube(m, [p(u, 0.1, 0.1), p(u + 0.35, out2 * 0.5, 0.42), p(u, out2, 0.64)], 0.025, 5, alu)
  }
  /** A fan palm in a pot, as they stand before the café. */
  function palm([x, y, z]: V3, high = 1.15) {
    box(out.hit, [x, y, z], 0.9, 0.9, 1.9)
    if (!fine)
      return void lathe(
        m,
        [x, y, z],
        [
          [0.35, 0],
          [0.5, 0.8],
          [0, 0.8],
        ],
        6,
        { mat: 'paint', tint: '#9c1f2b' },
      )
    lathe(
      m,
      [x, y, z],
      [
        [0.36, 0],
        [0.4, 0.05],
        [0.47, 0.66],
        [0.53, 0.68],
        [0.53, 0.82],
        [0.46, 0.82],
        [0.44, 0.74],
        [0, 0.74],
      ],
      18,
      { mat: 'paint', tint: '#9c1f2b' },
    )
    const rows = Array.from({ length: 11 }, (_, i): V2 => [0.085 + (i % 2) * 0.018, (i * high) / 10])
    lathe(m, [x, y, z + 0.74], [...rows, [0, high]], 9, { mat: 'bark', tint: '#6d5a43' })
    const n = 20
    for (let i = 0; i < n; i++) {
      const w = i * 2.4 + rnd() * 0.3,
        lift = 1.15 - (i / n) * 1.7,
        long = 0.42 + rnd() * 0.16,
        d: V3 = [Math.cos(w) * Math.cos(lift), Math.sin(w) * Math.cos(lift), Math.sin(lift)],
        s: V3 = [-Math.sin(w), Math.cos(w), 0],
        root: V3 = [x, y, z + 0.72 + high],
        hub = root.map((v, k) => v + d[k] * long) as unknown as V3
      tube(m, [root, hub], 0.011, 4, { mat: 'paint', tint: '#64743a' })
      m.paint({ mat: 'paint', tint: i % 4 === 3 ? '#7d8447' : ['#4f6a33', '#587339', '#456030'][i % 3] })
      for (let k = -5; k <= 5; k++) {
        const g = k * 0.25,
          r = 0.5 - Math.abs(k) * 0.022,
          dir = [0, 1, 2].map(q => d[q] * Math.cos(g) + s[q] * Math.sin(g)),
          side = [0, 1, 2].map(q => -d[q] * Math.sin(g) + s[q] * Math.cos(g)),
          tip: V3 = [hub[0] + dir[0] * r, hub[1] + dir[1] * r, hub[2] + dir[2] * r - 0.09],
          mid = (e: number): V3 => [
            hub[0] + dir[0] * r * 0.55 + side[0] * e,
            hub[1] + dir[1] * r * 0.55 + side[1] * e,
            hub[2] + dir[2] * r * 0.55 + 0.01,
          ]
        m.face([hub, mid(-0.035), tip, mid(0.035)])
        m.face([hub, mid(0.035), tip, mid(-0.035)])
      }
    }
  }
  /** A dark pot with a small olive tree, or a low shrub when `tree` is false. */
  function tub([x, y, z]: V3, tree = true, r = 0.42) {
    box(out.hit, [x, y, z], r * 1.8, r * 1.8, 1.2)
    lathe(
      m,
      [x, y, z],
      [
        [r * 0.72, 0],
        [r, 0.62],
        [r * 1.04, 0.62],
        [r * 1.04, 0.7],
        [r * 0.9, 0.7],
        [0, 0.62],
      ],
      fine ? 16 : 6,
      { mat: 'paint', tint: '#34383c' },
    )
    if (!fine) return
    if (tree)
      tube(
        m,
        [
          [x, y, z + 0.6],
          [x + 0.04, y - 0.03, z + 1],
          [x - 0.02, y + 0.03, z + 1.45],
        ],
        0.035,
        6,
        { mat: 'bark', tint: '#6f6656' },
      )
    for (let i = 0; i < 15; i++) {
      const w = rnd() * 6.28,
        d = Math.sqrt(rnd()) * (tree ? 0.44 : 0.3)
      lump(
        m,
        [x + Math.cos(w) * d, y + Math.sin(w) * d, z + (tree ? 1.35 : 0.72) + rnd() * (tree ? 0.75 : 0.35)],
        0.17 + rnd() * 0.12,
        { mat: 'foliage', tint: tree ? (i % 2 ? '#75805f' : '#66734f') : i % 2 ? '#4d6132' : '#5b6e3b' },
        0.85,
        i,
        6,
      )
    }
  }
  function barrel(at: V3) {
    box(out.hit, at, 0.66, 0.66, 0.92)
    const oak: Paint = { mat: 'wood', tint: '#8a6a4a' },
      r = (h: number) => 0.3 + 0.07 * Math.sin((h / 0.92) * Math.PI)
    lathe(m, at, [...[0, 0.2, 0.46, 0.72, 0.92].map((h): V2 => [r(h), h]), [0, 0.92]], fine ? 18 : 6, oak)
    if (fine)
      for (const h of [0.04, 0.22, 0.66, 0.84])
        lathe(
          m,
          [at[0], at[1], at[2] + h],
          [
            [r(h) + 0.002, 0],
            [r(h) + 0.01, 0.004],
            [r(h) + 0.01, 0.045],
            [r(h) + 0.002, 0.05],
          ],
          18,
          { mat: 'metal', tint: '#6b6864' },
        )
  }

  /** Folded glass roofs: each bay rises to a point. Geraniums hang over the edges that `planted` names. */
  function canopies(rings: V2[][], planted?: (a: V2, b: V2) => boolean) {
    for (const ring of rings) {
      const c: V2 = [ring.reduce((s, q) => s + q[0], 0) / ring.length, ring.reduce((s, q) => s + q[1], 0) / ring.length],
        z = up(62.75),
        tip: V3 = [c[0], c[1], z + 1.35]
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length],
          e: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z + 0.5]
        for (const [p, q] of [
          [[a[0], a[1], z] as V3, e],
          [e, [b[0], b[1], z] as V3],
        ]) {
          out.clear.face([p, q, tip], glass)
          out.clear.face([tip, q, p], glass)
          if (!fine) continue
          tube(m, [p, q], 0.05, 5, steel)
          tube(m, [q, tip], 0.035, 5, steel)
          for (const k of [0.35, 0.68])
            tube(
              m,
              [p.map((v, j) => v + (tip[j] - v) * k) as unknown as V3, q.map((v, j) => v + (tip[j] - v) * k) as unknown as V3],
              0.02,
              4,
              steel,
            )
        }
      })
      // One steel trunk with an arm to every corner.
      tube(
        m,
        [
          [c[0], c[1], up(56)],
          [c[0], c[1], z - 1.35],
        ],
        0.13,
        fine ? 10 : 4,
        trunk,
      )
      box(out.hit, [c[0], c[1], up(56)], 0.28, 0.28, 5.4)
      for (const a of ring)
        tube(
          m,
          [
            [c[0], c[1], z - 1.4],
            [a[0], a[1], z - 0.04],
          ],
          0.07,
          fine ? 6 : 3,
          trunk,
        )
      if (!fine) continue
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length],
          l = Math.hypot(b[0] - a[0], b[1] - a[1])
        if (planted && !planted(a, b)) return
        const n = Math.max(3, Math.round(l / 0.55)),
          line = Array.from({ length: n + 1 }, (_, k): V3 => {
            const s = k / n,
              rise = 0.5 * (1 - Math.abs(2 * s - 1))
            return [
              a[0] + (b[0] - a[0]) * s + (rnd() - 0.5) * 0.16,
              a[1] + (b[1] - a[1]) * s + (rnd() - 0.5) * 0.16,
              z + rise + 0.05 + rnd() * 0.12,
            ]
          })
        const spot = () => {
          const v = rnd() * (n - 0.001),
            j = Math.floor(v)
          return line[j].map((c0, x) => c0 + (line[j + 1][x] - c0) * (v - j))
        }
        // Hanging geraniums: small single leaves round a thin core, and flower heads that sit on the outside of the leaves.
        tube(
          m,
          line.map((q): V3 => [q[0], q[1], q[2] - 0.08]),
          0.19,
          6,
          { mat: 'foliage', tint: '#4b6029' },
        )
        const sprig = (r: number): [V3, V3] => {
          const q = spot(),
            w = rnd() * Math.PI * 2,
            e = rnd() * 1.7 - 0.95,
            d: V3 = [Math.cos(w) * Math.cos(e), Math.sin(w) * Math.cos(e), Math.sin(e)]
          return [[q[0] + d[0] * r, q[1] + d[1] * r, q[2] - 0.1 + d[2] * r * (d[2] < 0 ? 1.7 : 0.9)], d]
        }
        for (let k = 0; k < l * 84; k++) {
          const [c, d] = sprig(0.12 + rnd() * 0.26),
            s = 0.062 + rnd() * 0.05,
            w = Math.atan2(d[1], d[0]) + (rnd() - 0.5) * 1.4,
            tip: V3 = [Math.cos(w) * s, Math.sin(w) * s, (d[2] - 0.35 + rnd() * 0.5) * s],
            side: V3 = [-Math.sin(w) * s * 0.9, Math.cos(w) * s * 0.9, (rnd() - 0.5) * s],
            leaf: V3[] = [
              [c[0] - tip[0] * 0.8, c[1] - tip[1] * 0.8, c[2] - tip[2] * 0.8],
              [c[0] + side[0], c[1] + side[1], c[2] + side[2]],
              [c[0] + tip[0], c[1] + tip[1], c[2] + tip[2]],
              [c[0] - side[0], c[1] - side[1], c[2] - side[2]],
            ],
            green: Paint = { mat: 'foliage', tint: ['#64803a', '#778f45', '#4d652c', '#6d883c'][k % 4] }
          m.face(leaf, green)
          m.face([...leaf].reverse(), green)
        }
        // A flower head is no more than an eight-sided bead: from the court only its colour and size count.
        for (let k = 0; k < l * 27; k++) {
          const [c] = sprig(0.3 + rnd() * 0.13),
            r = 0.026 + rnd() * 0.026,
            at = (i: number): V3 => [c[0] + [1, 0, -1, 0][i % 4] * r, c[1] + [0, 1, 0, -1][i % 4] * r, c[2]]
          m.paint({ mat: 'paint', tint: k % 5 ? '#d33a22' : '#e2603f' })
          for (let i = 0; i < 4; i++) {
            m.face([at(i), at(i + 1), [c[0], c[1], c[2] + r * 0.8]])
            m.face([at(i + 1), at(i), [c[0], c[1], c[2] - r * 0.7]])
          }
        }
      })
    }
  }
  /** Short names for the usual openings. A slot holds a column and a strip of glass beside it. */
  const slot = (u: number, z0?: number, z1?: number, turn = false): Cut => ({
      kind: 'slot',
      a: u - 0.78,
      b: u + 0.78,
      z0,
      z1,
      cols: [turn ? u + 0.35 : u - 0.35],
      strips: [turn ? [u - 0.74, u - 0.03] : [u + 0.03, u + 0.74]],
    }),
    terrace = (a: number, b: number, more: Partial<Cut> = {}): Cut => ({ kind: 'open', a, b, ...more }),
    loggia = (a: number, b: number, z0: number, z1: number, more: Partial<Cut> = {}): Cut => ({
      kind: 'loggia',
      a,
      b,
      z0,
      z1,
      back: 'glass',
      ...more,
    })
  return { wing, block, tower, awning, palm, tub, barrel, canopies, panels, tiles, board, rail, drum, slot, terrace, loggia }
}
