// Mensa am Aasee, Bismarckallee 11: the grid all its parts stand on, and the glass front with its tubes, as the foyer and the western box
// have it. Steel posts, aluminium tubes lying free before them every 60 cm, dark glass a good foot behind.
//
// MEASURED: posts, doors and tubes of the five street facets on fronts laid flat from a drive of 21 May 2026 (Mapillary, n26a 5 to 25, nine
// cameras solved together, 0 to 7 px of 3840 off); the heights also on the surface model, 66.1 m at the roof's edge. The side of the box
// towards the lane comes from one picture of 26 July 2023 (s23b 1), which fits to about 0.4 m: the order of its fields is right, their
// widths are estimates.
import { Panes } from '../../../../../kit/glass.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { type Face, lathe, mitres, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { bar, bump, line, rect } from './fronts.ts'
import { ground } from './plans.ts'

/** The building's own grid: s runs along the lake front from the foyer (north-east) to the lane (south-west), t into the block. */
export const P = (s: number, t: number): V2 => [216.41 - 0.75166 * s + 0.65955 * t, 253.15 - 0.65955 * s - 0.75166 * t]
export const Q = (s: number, t: number, z: number): V3 => [...P(s, t), z]
/** Zero of the street fronts, in metres above sea level. */
export const ZERO = 57.7
/** A wall from one point of the grid to another, seen from outside with the first on the left. */
export const wall = (a: V2, b: V2, z = 0) => line(P(a[0], a[1]), P(b[0], b[1]), z)
/** The same for a wall given in the block's own metres. */
export const sides = (ring: readonly V2[]) => ring.map((a, i) => line(a, ring[(i + 1) % ring.length], 0))

export const ALU: Paint = { mat: 'paint', tint: '#a4a8a6' },
  PALE: Paint = { mat: 'paint', tint: '#c9cbc7' },
  STEEL: Paint = { mat: 'metal', tint: '#b4b8b8' },
  POST: Paint = { mat: 'paint', tint: '#a9adab' },
  CAP: Paint = { mat: 'paint', tint: '#dcdcd6' },
  LEAF: Paint = { mat: 'paint', tint: '#a2a4a5' },
  SHADE: Paint = { mat: 'plain', tint: '#1b1d1d' },
  BASE: Paint = { mat: 'concrete', tint: '#4e4f50' },
  FELT: Paint = { mat: 'roof-flat', tint: '#676a66' }
/** The black behind glass: nothing of the sky may shine through a joint. */
const pane = (w: number, h: number, room: WindowLook['room'], frame = '#8b9091', fw = 0.022): WindowLook => ({
  w,
  h,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame,
  fw,
  deep: 0,
  arch: 0,
  room,
})
export function glass(
  out: Part,
  f: Face,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  d: number,
  room: WindowLook['room'] = 'dark',
  frame?: string,
  fw?: number,
) {
  out.panes.add(f, u0, v0, u1, v1, d, pane(u1 - u0, v1 - v0, room, frame, fw), random(`${u0} ${v0} ${f.o[0]} ${f.o[1]}`)())
}

/** A flat roof behind a parapet: walls are drawn unless `walls` says otherwise, the top of the parapet is `w` wide. */
export function flat(
  out: Part,
  ring: readonly V2[],
  o: { z0: number; roof: number; top: number; w?: number; walls?: Paint | null; cap?: Paint; felt?: Paint; skip?: readonly number[] },
) {
  const { z0, roof, top, w = 0.42, cap = CAP, felt = FELT } = o,
    m = out.m,
    off = mitres(ring, true),
    inner = ring.map((q, i): V2 => [q[0] - off[i][0] * w, q[1] - off[i][1] * w])
  ring.forEach((a, i) => {
    const j = (i + 1) % ring.length,
      b = ring[j]
    if (o.walls !== null && !o.skip?.includes(i)) {
      const { f, L } = line(a, b, 0)
      f.panel(m, 0, z0, L, top, 0, o.walls ?? { mat: 'plaster', tint: '#cfcec7' })
      bump(out, f, 0, z0, L, top)
    }
    m.face(
      [
        [...a, top],
        [...b, top],
        [...inner[j], top],
        [...inner[i], top],
      ],
      cap,
    )
    m.face(
      [
        [...inner[i], roof],
        [...inner[i], top],
        [...inner[j], top],
        [...inner[j], roof],
      ],
      cap,
    )
  })
  m.face(
    inner.map((q): V3 => [q[0], q[1], roof]),
    felt,
  )
}
/** A rooflight: a white frame with a low pyramid of milky glass. */
export function dome(m: Mesh, at: V3, w: number, turn: V2 = [0.75166, 0.65955]) {
  const [a, b] = turn,
    q = (x: number, y: number, z: number): V3 => [at[0] + x * a - y * b, at[1] + x * b + y * a, at[2] + z],
    r = w / 2,
    k: V2[] = [
      [-r, -r],
      [r, -r],
      [r, r],
      [-r, r],
    ]
  k.forEach((p, i) => {
    const n = k[(i + 1) % 4]
    m.face([q(...p, 0), q(...n, 0), q(...n, 0.3), q(...p, 0.3)], CAP)
    m.face([q(...p, 0.3), q(...n, 0.3), q(0, 0, 0.62)], { mat: 'lacquer', tint: '#e3e5e1' })
  })
}

export type Facet = {
  /** Middle of each post, along the facet from its left end. */ posts: readonly number[]
  /** Fields that do not begin at the sill, by number from the left: where the glass starts. */ from?: Readonly<Record<number, number>>
  /** Up to this height one looks through the glass into the hall. */ clear?: number
  /** Where the tubes stop below a height: from u to u. */ cut?: readonly (readonly [number, number, number])[]
}
/** The heights of the tubes over ZERO. */
export const TUBES = [7.9, 7.305, 6.71, 6.115, 5.52, 4.925, 4.33, 3.735, 3.14, 2.545, 1.95, 1.355]
const DEEP = 0.36, // glass behind the line of the roof's edge
  FREE = 0.05 // the tubes' middle behind it
/** Panes that mirror a shady avenue: dark, a little green, no two alike. They meet behind every second tube, `d` behind the front. */
export function mirror(m: Mesh, f: Face, l: number, v: number, r: number, top: number, tubes: readonly number[], d = -DEEP) {
  // from within it is a dark wall: nobody looks through the corner and out into the sky
  if (d === -DEEP)
    m.face(
      rect(l, v, r, top)
        .map(q => f.at(q[0], q[1], d - 0.02))
        .reverse(),
      { mat: 'plain', tint: '#1b211b' },
    )
  const at = [v, ...tubes.filter((h, i) => i % 2 === 1 && h > v + 0.4 && h < top - 0.3), top],
    dice = random(`${f.o[0]} ${l} ${v}`)
  for (let i = 0; i + 1 < at.length; i++) {
    const k = dice()
    f.panel(m, l, at[i], r, at[i + 1], d, { mat: 'lacquer', tint: k < 0.35 ? '#2a3824' : k < 0.7 ? '#334229' : '#202d1e' })
    if (i) f.panel(m, l, at[i] - 0.009, r, at[i] + 0.009, d + 0.004, { mat: 'plain', tint: '#0c0e0c' })
  }
}
/** What lies behind a window here: the same dark glass instead of a lit room, for the trees before the house leave no sky in it. */
export function dim<T extends { part?: Part }>(o: T): T {
  const p = o.part
  if (!p?.panes.count) return o
  const c = p.panes.pos,
    q = (i: number): V3 => [c[i * 3], c[i * 3 + 1], c[i * 3 + 2]]
  for (let i = 0; i < p.panes.count * 4; i += 4) p.m.face([q(i), q(i + 1), q(i + 2), q(i + 3)], { mat: 'lacquer', tint: '#1b2120' })
  p.panes = new Panes()
  return o
}
/** What one sees through the glass: a dim hall three metres deep with slim columns, and the edge of an upper floor if it has one. */
type Hall = {
  z: number
  sill: number
  top: number
  slab: number
  deep: number
  /** Tables along a side of the hall, by number of the side: how far from its left end. */ tables?: Readonly<
    Record<number, readonly number[]>
  >
}
function inside(out: Part, path: readonly V2[], o: Hall) {
  const m = out.m,
    off = mitres(path, false),
    at = (i: number, d: number): V2 => [path[i][0] - off[i][0] * d, path[i][1] - off[i][1] * d],
    row = (d: number) => path.map((_, i) => at(i, d)),
    [near, far, back] = [row(DEEP + 0.03), row(o.deep), row(o.deep + 0.5)],
    low = o.z + o.sill,
    high = o.z + o.top - 0.62, // the ceiling stays below the felt of the roof
    level = (a: readonly V2[], b: readonly V2[], z: number, up: boolean, p: Paint) => {
      const ring = [...a, ...[...b].reverse()].map((q): V3 => [q[0], q[1], z])
      m.face(up ? ring : ring.reverse(), p)
    },
    WALL: Paint = { mat: 'plain', tint: '#151a15' },
    EDGE: Paint = { mat: 'plain', tint: '#2b312b' }
  level(near, far, low - 0.02, true, { mat: 'plain', tint: '#171815' })
  level(near, back, high - 0.02, false, { mat: 'plain', tint: '#1b1f1b' })
  // a second sheet above it, or the sun finds the joint between ceiling and wall
  level(near, back, high + 0.18, false, WALL)
  // the strip between ceiling and roof edge
  for (let i = 0; i + 1 < path.length; i++)
    m.face(
      [
        [...near[i], high - 0.03],
        [...near[i + 1], high - 0.03],
        [...near[i + 1], o.z + o.top],
        [...near[i], o.z + o.top],
      ],
      WALL,
    )
  // the second sheet keeps the sun from creeping in along the foot of the first one
  for (const r of [far, back])
    for (let i = 0; i + 1 < path.length; i++)
      m.face(
        [
          [...r[i], low - 0.1],
          [...r[i + 1], low - 0.1],
          [...r[i + 1], high],
          [...r[i], high],
        ],
        WALL,
      )
  for (const i of [0, path.length - 1]) {
    const q: V3[] = [
      [...near[i], low - 0.1],
      [...far[i], low - 0.1],
      [...far[i], high],
      [...near[i], high],
    ]
    m.face(q, WALL)
    m.face([...q].reverse(), WALL)
  }
  const mid = row(1.5)
  {
    const z = o.z + o.slab
    level(mid, far, z, true, WALL)
    level(mid, far, z - 0.34, false, EDGE)
    for (let i = 0; i + 1 < path.length; i++)
      m.face(
        [
          [...mid[i], z - 0.34],
          [...mid[i + 1], z - 0.34],
          [...mid[i + 1], z + 0.02],
          [...mid[i], z + 0.02],
        ],
        EDGE,
      )
  }
  const cols = row(1.25)
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [cols[i], cols[i + 1]],
      n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3.4))
    for (let k = i ? 0 : 0.5; k < n; k++) {
      const t = (k + 0.02) / n
      lathe(
        m,
        [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, low],
        [
          [0.11, 0],
          [0.11, high - low],
        ],
        10,
        { mat: 'plain', tint: '#4a5a4e' },
      )
    }
    const { f } = line(a, b, low)
    for (const u of o.tables?.[i] ?? []) table(m, f, u)
  }
}
/** A table for four behind the glass, chairs on both sides, a lamp above it. A guess: the panes mirror too much to see what stands there. */
function table(m: Mesh, f: Face, u: number) {
  const WOOD: Paint = { mat: 'plain', tint: '#a58a63' },
    LEG: Paint = { mat: 'plain', tint: '#6f7476' },
    CHAIR: Paint = { mat: 'plain', tint: '#8c4a34' }
  f.block(m, u - 0.6, 0.71, u + 0.6, 0.745, -0.35, 0.35, WOOD)
  for (const x of [-0.5, 0.5]) f.block(m, u + x - 0.03, 0, u + x + 0.03, 0.71, -0.03, 0.03, LEG)
  for (const x of [-0.3, 0.3])
    for (const k of [-1, 1]) {
      const [d0, d1] = k > 0 ? [0.22, 0.6] : [-0.6, -0.22],
        back = k > 0 ? [0.57, 0.6] : [-0.6, -0.57]
      f.block(m, u + x - 0.2, 0.43, u + x + 0.2, 0.46, d0, d1, CHAIR)
      f.block(m, u + x - 0.19, 0.58, u + x + 0.19, 0.84, back[0], back[1], CHAIR)
      for (const e of [-0.18, 0.18]) f.block(m, u + x + e - 0.012, 0, u + x + e + 0.012, 0.84, back[0], back[1], LEG)
      for (const e of [-0.18, 0.18])
        f.block(m, u + x + e - 0.012, 0, u + x + e + 0.012, 0.43, k > 0 ? d0 : d1 - 0.024, k > 0 ? d0 + 0.024 : d1, LEG)
    }
  f.block(m, u - 0.006, 2.2, u + 0.006, 3.4, -0.006, 0.006, LEG)
  lathe(
    m,
    f.at(u, 1.98, 0),
    [
      [0.19, 0],
      [0.16, 0.12],
      [0.03, 0.22],
      [0, 0.22],
    ],
    12,
    { mat: 'plain', tint: '#c9c6ba' },
  )
  lathe(
    m,
    f.at(u, 1.9, 0),
    [
      [0, 0],
      [0.07, 0.03],
      [0.09, 0.08],
      [0.07, 0.13],
    ],
    10,
    { mat: 'glow', tint: '#ffe2ae' },
  )
}
/** The glass front along the edge of its roof, `path` from left to right as one sees it from outside. */
export function curtain(
  out: Part,
  path: readonly V2[],
  facets: readonly Facet[],
  o: Hall & { tubes: readonly number[]; hall: readonly V2[] },
  fine: boolean,
) {
  const m = out.m,
    off = mitres(path, false),
    at = (i: number, d: number): V2 => [path[i][0] + off[i][0] * d, path[i][1] + off[i][1] * d],
    /** Pieces of the front at a height, left out where a door stands. */
    runs = (v: number) => {
      const all: V2[][] = [[path[0]]]
      facets.forEach((c, i) => {
        const { f, L } = line(path[i], path[i + 1], 0),
          here = (u: number): V2 => [f.at(u, 0)[0], f.at(u, 0)[1]]
        for (const [a, b, top] of c.cut ?? []) {
          if (v >= top) continue
          if (a > 0.05) all[all.length - 1].push(here(a))
          else if (all[all.length - 1].length < 2) all.pop()
          if (b < L - 0.05) all.push([here(b)])
        }
        if (!c.cut?.some(([, b, top]) => v < top && b >= L - 0.05)) all[all.length - 1].push(path[i + 1])
        else if (i + 1 < facets.length) all.push([path[i + 1]])
      })
      return all.filter(r => r.length > 1)
    }
  m.solid = false
  facets.forEach((c, i) => {
    const { f, L } = line(path[i], path[i + 1], o.z),
      end = (k: number, d: number) => {
        const q = at(k, d)
        return (q[0] - path[i][0]) * f.t[0] + (q[1] - path[i][1]) * f.t[1]
      },
      [a, b] = [end(i, -DEEP), end(i + 1, -DEEP)],
      cuts = [a, ...c.posts.filter(u => u > a + 0.12 && u < b - 0.12), b]
    bump(out, f, 0, -1, L, o.top)
    for (let k = 0; k + 1 < cuts.length; k++) {
      const [l, r] = [cuts[k], cuts[k + 1]],
        low = c.from?.[k] ?? o.sill,
        // at eye level one looks into the hall, above it the panes throw back the trees of the promenade and are nearly black
        open = fine && c.clear ? Math.max(low, c.clear) : low
      // no slit under the panes, or the sun draws a line on the pavement
      if (low === o.sill) f.panel(m, l, low - 0.14, r, low + 0.01, -DEEP - 0.01, SHADE)
      if (open > low)
        out.clear.face(
          rect(l, low, r, open).map(q => f.at(q[0], q[1], -DEEP)),
          { mat: 'plain', tint: '#c2cfca' },
        )
      if (open < o.top) mirror(m, f, l, open, r, o.top, fine ? [...o.tubes].reverse() : [])
    }
    for (const u of c.posts) {
      const low = Math.max(o.sill, ...(c.cut ?? []).filter(([p, q]) => u > p + 0.15 && u < q - 0.15).map(q => q[2]))
      if (fine) f.block(m, u - 0.025, low, u + 0.025, o.top, -0.27, -0.19, POST)
      else f.panel(m, u - 0.05, low, u + 0.05, o.top, -0.2, POST)
      if (fine)
        for (const v of o.tubes)
          if (v > low && !(c.cut ?? []).some(([p, q, top]) => v < top && u > p + 0.02 && u < q - 0.02))
            f.block(m, u - 0.011, v - 0.02, u + 0.011, v + 0.02, -0.2, -FREE, POST)
    }
  })
  if (fine) inside(out, o.hall, o)
  for (const v of o.tubes)
    for (const r of runs(v))
      sweep(
        m,
        r,
        fine
          ? [
              [-FREE - 0.045, -0.012],
              [-FREE - 0.015, -0.036],
              [-FREE + 0.025, -0.03],
              [-FREE + 0.04, 0],
              [-FREE + 0.025, 0.03],
              [-FREE - 0.015, 0.036],
              [-FREE - 0.045, 0.012],
              [-FREE - 0.045, -0.012],
            ]
          : [
              [0, -0.045],
              [0, 0.045],
            ],
        o.z + v,
        PALE,
        false,
        fine,
      )
  // the sill, and a dark foot that stands back, so that the glass seems to float
  for (const r of runs(o.sill - 0.02)) {
    sweep(
      m,
      r,
      [
        [-DEEP - 0.06, -0.12],
        [-0.1, -0.12],
        [-0.1, -0.05],
        [-DEEP, 0],
      ],
      o.z + o.sill,
      ALU,
      false,
      fine,
    )
    sweep(
      m,
      r,
      [
        [-DEEP - 0.06, -1.1],
        [-DEEP - 0.06, o.sill - 0.11],
      ],
      o.z,
      BASE,
      false,
      false,
    )
  }
  // the edge of the roof: a thin plate that runs out over the tubes
  sweep(
    m,
    path,
    [
      [-DEEP - 0.1, 0],
      [0.03, 0],
      [0.05, 0.03],
      [0.05, 0.13],
      [0.02, 0.16],
    ],
    o.z + o.top,
    ALU,
    false,
    fine,
  )
}

// ---- the word over the entrance
/** A bold line along points of a front: both edges, the front, the ends. */
function stroke(m: Mesh, f: Face, path: readonly V2[], w: number, d0: number, d1: number) {
  const n = mitres(path, false),
    at = (i: number, k: number, d: number) => f.at(path[i][0] + n[i][0] * k * w * 0.5, path[i][1] + n[i][1] * k * w * 0.5, d)
  for (let i = 0; i + 1 < path.length; i++) {
    m.face([at(i, 1, d1), at(i + 1, 1, d1), at(i + 1, -1, d1), at(i, -1, d1)])
    m.face([at(i, 1, d0), at(i + 1, 1, d0), at(i + 1, 1, d1), at(i, 1, d1)])
    m.face([at(i, -1, d1), at(i + 1, -1, d1), at(i + 1, -1, d0), at(i, -1, d0)])
  }
  const e = path.length - 1
  m.face([at(0, -1, d1), at(0, -1, d0), at(0, 1, d0), at(0, 1, d1)])
  m.face([at(e, 1, d1), at(e, 1, d0), at(e, -1, d0), at(e, -1, d1)])
}
/** "mensa" in heavy blue letters, as it stands before the tubes of the middle facet: 3.25 m long, the letters 57 cm high. */
function word(out: Part, f: Face, u: number, v: number, fine: boolean) {
  const m = out.m,
    H = 0.57,
    w = 0.145,
    arc = (x: number, y: number, rx: number, ry: number, a: number, b: number, n = fine ? 9 : 3): V2[] =>
      Array.from({ length: n + 1 }, (_, i) => {
        const t = ((a + ((b - a) * i) / n) * Math.PI) / 180
        return [u + x + rx * Math.cos(t), v + y + ry * Math.sin(t)]
      }),
    draw = (...q: V2[]) => stroke(m, f, q, w, 0.02, 0.09),
    stem = (x: number, top = H) => draw([u + x, v], [u + x, v + top]),
    arch = (x: number, r: number) => draw(...arc(x + r, H - w / 2 - 0.16, r, 0.16, 172, 0), [u + x + 2 * r, v])
  m.paint({ mat: 'lacquer', tint: '#2d5cc0' })
  // m
  stem(0.07)
  arch(0.07, 0.165)
  arch(0.4, 0.165)
  // e
  const ring = (x: number, a: number, b: number, r = 0.2) => draw(...arc(x, H / 2, r, H / 2 - w / 2, a, b, fine ? 16 : 6))
  ring(1.14, 0, 318)
  draw([u + 0.95, v + H / 2 - 0.02], [u + 1.41, v + H / 2 - 0.02])
  // n
  stem(1.63)
  arch(1.63, 0.18)
  // s
  draw(...arc(2.37, H * 0.715, 0.15, H * 0.16, 28, 245, fine ? 9 : 3), ...arc(2.37, H * 0.285, 0.16, H * 0.16, 65, -152, fine ? 9 : 3))
  // a
  draw(...arc(2.93, H - w / 2 - 0.15, 0.17, 0.15, 150, 0), [u + 3.1, v])
  draw(...arc(2.93, 0.165, 0.165, 0.1, 55, 340, fine ? 10 : 4))
}

// ---- the foyer
const A0: V2 = [234.89, 253.04],
  A: V2 = [231.73, 256.76],
  B: V2 = [226.74, 258.98],
  C: V2 = [221.78, 257.55],
  D: V2 = [216.41, 253.15],
  E = P(0.17, 6.93)
/** Two flat grey leaves with long bars, as both entrances have them. */
function gates(out: Part, f: Face, u0: number, u1: number, v0: number, v1: number, d: number, fine: boolean) {
  const m = out.m,
    c = (u0 + u1) / 2
  f.panel(m, u0, v0, u1, v1, d - 0.03, fine ? { mat: 'paint', tint: '#5c6061' } : LEAF)
  if (!fine) return
  for (const [a, b, k] of [
    [u0 + 0.03, c - 0.008, 1],
    [c + 0.008, u1 - 0.03, -1],
  ] as const) {
    f.block(m, a, v0 + 0.02, b, v1 - 0.03, d - 0.03, d, LEAF)
    const u = k > 0 ? b - 0.1 : a + 0.1
    tube(m, [f.at(u, v0 + 0.5, d + 0.07), f.at(u, v0 + 1.35, d + 0.07)], 0.017, 6, STEEL, true)
    for (const v of [0.6, 1.25]) f.block(m, u - 0.01, v0 + v - 0.01, u + 0.01, v0 + v + 0.01, d, d + 0.07, STEEL)
    const h = k > 0 ? a + 0.02 : b - 0.02
    for (const v of [0.3, 1.2, 2.2]) f.block(m, h - 0.02, v0 + v, h + 0.02, v0 + v + 0.13, d, d + 0.022, POST)
  }
  out.stain('damp', f, u0, v0, u1, v0 + 0.4, 0.5, d + 0.004)
}
/** The thin roof over an entrance, hung from two posts. */
function canopy(out: Part, f: Face, u0: number, u1: number, v: number, posts: readonly number[], fine: boolean) {
  const m = out.m,
    a = (u: number, w: number, d: number) => f.at(u, w, d),
    lid: Paint = { mat: 'paint', tint: '#a9adab' }
  // it climbs a little towards the street
  m.face([a(u0, v + 0.07, 1.02), a(u1, v + 0.07, 1.02), a(u1, v + 0.15, 1.02), a(u0, v + 0.15, 1.02)], lid)
  m.face([a(u0, v + 0.05, -0.2), a(u1, v + 0.05, -0.2), a(u1, v + 0.07, 1.02), a(u0, v + 0.07, 1.02)], lid)
  m.face([a(u0, v + 0.15, 1.02), a(u1, v + 0.15, 1.02), a(u1, v + 0.1, -0.2), a(u0, v + 0.1, -0.2)], lid)
  m.face([a(u0, v + 0.05, -0.2), a(u0, v + 0.07, 1.02), a(u0, v + 0.15, 1.02), a(u0, v + 0.1, -0.2)], lid)
  m.face([a(u1, v + 0.07, 1.02), a(u1, v + 0.05, -0.2), a(u1, v + 0.1, -0.2), a(u1, v + 0.15, 1.02)], lid)
  if (fine) for (const u of posts) tube(m, [a(u, v + 0.62, -0.16), a(u, v + 0.14, 0.72)], 0.013, 6, STEEL, true)
}
export function foyer(out: Part, fine: boolean) {
  const m = out.m,
    top = 8.34,
    path = [A0, A, B, C, D],
    floor = 58.14 - ZERO
  curtain(
    out,
    [...path, E],
    [
      { posts: [0.1, 0.8, 2.5, 3.72, 4.79], clear: 8.34 },
      { posts: [0.17, 1.58, 4, 5.38], from: { 1: 3.14, 2: 3.14 }, cut: [[1.55, 5.34, 3.4]], clear: 8.34 },
      { posts: [0.05, 1.38, 3.79, 5.1], from: { 1: 3.14, 2: 3.14 }, cut: [[1.35, 5.02, 3.4]], clear: 3.14 },
      { posts: [0.1, 1.72, 3.03, 5.4, 6.72] },
      // above the terrace the same front turns the corner once more
      { posts: [0.34, 2.1, 3.9, 5.7, 6.6], from: Array(6).fill(5.45), cut: [[0, 9, 5.45]] },
    ],
    { z: ZERO, sill: 0.93, top, tubes: TUBES, slab: 4.5, deep: 3.4, hall: [...path, E], tables: { 0: [1.1, 3] } },
    fine,
  )
  const de = line(D, E, ZERO)
  de.f.block(m, 0.05, 5.33, de.L, 5.45, -DEEP - 0.06, -0.1, ALU)
  // below it the foyer leans on the white wing: a closed wall, seen from within
  if (fine)
    m.face(
      [
        de.f.at(de.L, 0.9, -DEEP - 0.05),
        de.f.at(0.2, 0.9, -DEEP - 0.05),
        de.f.at(0.2, top, -DEEP - 0.05),
        de.f.at(de.L, top, -DEEP - 0.05),
      ],
      {
        mat: 'plain',
        tint: '#1a1f1a',
      },
    )
  const ab = line(A, B, ZERO),
    bc = line(B, C, ZERO)
  for (const [f, u0, u1, r0, r1, c0, c1] of [
    [ab.f, 1.6, 3.98, 4.03, 5.34, 0.9, 4.5],
    [bc.f, 1.36, 3.72, 3.8, 5.04, 0.7, 5.05],
  ] as const) {
    gates(out, f, u0, u1, floor, 3.12, -0.3, fine)
    f.block(m, u0, 3.1, r1, 3.2, -0.38, -0.18, POST)
    f.block(m, u1 - 0.01, -0.3, r0 + 0.01, 3.1, -0.42, -0.28, POST)
    canopy(out, f, c0, c1, 3.52, f === ab.f ? [1.58, 4] : [1.38, 3.79], fine)
    // the doorstep: a slab before the leaves, a finger's breadth above the ground at its highest corner
    const lies = [0, 0.25, 0.5, 0.75, 1].flatMap(k =>
        [-0.2, 0.3, 0.75].map(d => {
          const q = f.at(u0 - 0.35 + (r1 - u0 + 0.45) * k, 0, d)
          return ground(q[0], q[1]) - ZERO
        }),
      ),
      up = Math.max(floor, ...lies.map(h => h + 0.05))
    // the north-eastern door is level with the forecourt
    if (f === bc.f) {
      f.block(m, u0 - 0.35, Math.min(...lies) - 0.2, r1 + 0.1, up, -0.5, 0.75, { mat: 'paving', tint: '#a19d94' })
      out.hit.face([f.at(u0 - 0.35, up, 0.75), f.at(r1 + 0.1, up, 0.75), f.at(r1 + 0.1, up, -0.4), f.at(u0 - 0.35, up, -0.4)], 'plain')
    }
    if (f === ab.f) {
      // beside this door a steel panel of full height
      f.block(m, r0, floor, r1, 3.1, -0.34, -0.27, { mat: 'paint', tint: '#4b4a4a' })
      if (fine) f.block(m, r0 + 0.35, 1.5, r0 + 0.85, 1.86, -0.27, -0.255, { mat: 'paint', tint: '#c9cac6' })
    } else {
      // beside the other one closed fields, the lowest a board for notices
      f.block(m, r0, floor - 0.2, r1, 0.9, -0.42, -0.36, BASE)
      f.block(m, r0, 0.9, r1, 1, -0.36, -0.12, ALU)
      for (const [a, b] of [
        [1.02, 1.93],
        [1.99, 2.5],
        [2.56, 3.08],
      ])
        f.block(m, r0, a, r1, b, -0.34, -0.25, LEAF)
      if (fine) {
        f.block(m, r0 + 0.1, 1.12, r1 - 0.1, 1.86, -0.25, -0.235, { mat: 'paint', tint: '#a8abaa' })
        for (const [x0, y0, w, h, t] of [
          [0.16, 1.2, 0.22, 0.24, '#7b7f80'],
          [0.45, 1.28, 0.14, 0.18, '#d0d1cc'],
          [0.68, 1.24, 0.38, 0.28, '#6d7375'],
          [0.18, 1.62, 0.3, 0.14, '#d5d5d0'],
        ] as const)
          f.block(m, r0 + x0, y0, r0 + x0 + w, y0 + h, -0.235, -0.23, { mat: 'paint', tint: t })
      }
    }
  }
  word(out, bc.f, 1.36, 6.84, fine)

  // the roof: a broad pale edge towards the street, felt behind it, a shallow eight-sided step with the lantern in its middle
  const edge = [...path, E],
    back = [P(0.4, 18.5), P(-13.82, 18.5), P(-13.82, 12.27)],
    off = mitres(edge, false),
    inner = edge.map((q, i): V2 => [q[0] - off[i][0] * 0.68, q[1] - off[i][1] * 0.68]),
    z1 = ZERO + top + 0.16
  for (let i = 0; i + 1 < edge.length; i++) {
    m.face(
      [
        [...edge[i], z1],
        [...edge[i + 1], z1],
        [...inner[i + 1], z1],
        [...inner[i], z1],
      ],
      CAP,
    )
    m.face(
      [
        [...inner[i], 65.7],
        [...inner[i], z1],
        [...inner[i + 1], z1],
        [...inner[i + 1], 65.7],
      ],
      CAP,
    )
  }
  m.face(
    [...inner, ...back].map((q): V3 => [...q, 65.72]),
    FELT,
  )
  const mid: V2 = [225.95, 251.55],
    eight = (r: number, turn = 0.39) =>
      Array.from({ length: 8 }, (_, i): V2 => [
        mid[0] + r * Math.cos(turn + (i * Math.PI) / 4),
        mid[1] + r * Math.sin(turn + (i * Math.PI) / 4),
      ])
  prism(m, eight(4.95), 65.7, 66.1, { mat: 'roof-flat', tint: '#7d7f79' })
  const e = eight(1.78),
    hat = eight(2)
  prism(m, eight(1.66), 66.1, 68.1, SHADE, false)
  e.forEach((a, i) => {
    const { f, L } = line(a, e[(i + 1) % 8], 66.1)
    f.block(m, 0, 0, L, 0.28, -0.1, 0, ALU)
    glass(out, f, 0.05, 0.28, L - 0.05, 1.05, -0.06, 'dark', '#a4a8a6', 0.03)
    glass(out, f, 0.05, 1.13, L - 0.05, 1.95, -0.06, 'dark', '#a4a8a6', 0.03)
    if (fine) {
      f.block(m, 0, 1.03, L, 1.13, -0.08, 0.03, PALE)
      f.block(m, -0.02, 0, 0.05, 2, -0.08, 0.03, PALE)
      f.block(m, L - 0.05, 0, L + 0.02, 2, -0.08, 0.03, PALE)
    }
    const [p, q] = [hat[i], hat[(i + 1) % 8]]
    m.face(
      [
        [...p, 68.06],
        [...q, 68.06],
        [...q, 68.18],
        [...p, 68.18],
      ],
      PALE,
    )
    m.face(
      [
        [...p, 68.18],
        [...q, 68.18],
        [...mid, 68.6],
      ],
      { mat: 'lacquer', tint: '#e1e2dd' },
    )
    m.face(
      [
        [...q, 68.06],
        [...p, 68.06],
        [...mid, 68.06],
      ],
      PALE,
    )
  })
}

// ---- the western box
/** Corners of the box at the edge of its roof and of the hall behind it, in the grid. */
export const BOX = { ne: [35.8, -0.77] as V2, nw: [42.95, -0.85] as V2, sw: [42.8, 6.8] as V2, se: [35.5, 6.95] as V2 }
export const BOXTUBES = TUBES.map(v => v - 0.21).concat([0.55])
export function western(out: Part, fine: boolean) {
  const m = out.m,
    top = 8.14,
    { ne, nw, sw, se } = BOX,
    [a, b, c, d] = [ne, nw, sw, se].map(q => P(q[0], q[1])),
    o = { z: ZERO, sill: 0.42, top, tubes: BOXTUBES, slab: 4.2, deep: 1.9, hall: [d, a, b, c], tables: { 2: [0.95, 2.45, 5.6] } }
  curtain(
    out,
    [P(35.72, 1.15), a, b, c],
    [
      // towards the terrace: glass for two metres, then grey panels under a dark band
      { posts: [0.1, 1.5], from: Array(3).fill(5.3), cut: [[0, 9, 5.3]] },
      { posts: [0.42, 1.35, 3.6, 4.75, 6.75] },
      { posts: [0.5, 2, 4.68, 5.84, 7.3], from: { 3: 2.94 }, cut: [[4.7, 5.82, 2.96]], clear: top },
    ],
    o,
    fine,
  )
  const h = wall(se, [35.72, 1.15], ZERO)
  h.f.block(m, 0, 4, h.L, 7.45, -0.5, -0.2, { mat: 'paint', tint: '#9ea2a2' })
  h.f.block(m, 0, 7.45, h.L, top, -0.5, 0, { mat: 'paint', tint: '#2f2b2b' })
  h.f.block(m, 0, top, h.L, top + 0.16, -0.5, 0.05, ALU)
  for (let u = 0.9; u < h.L; u += 1.2) h.f.block(m, u - 0.012, 5.3, u + 0.012, 7.45, -0.2, -0.18, POST)
  // the free-standing corner of the glass, where the white wing ends
  const k = wall([35.75, 0.4], ne, ZERO)
  k.f.block(m, 0, -0.6, k.L - 0.36, 5.5, -0.42, -0.36, SHADE)
  if (fine) {
    const w = wall(se, ne, ZERO)
    m.face([w.f.at(w.L, 0.2, -DEEP - 0.08), w.f.at(0, 0.2, -DEEP - 0.08), w.f.at(0, 5.4, -DEEP - 0.08), w.f.at(w.L, 5.4, -DEEP - 0.08)], {
      mat: 'plain',
      tint: '#1b211b',
    })
  }
  for (const u of [0.15, 0.62]) k.f.block(m, u - 0.05, 0.3, u + 0.05, 5.5, -0.36, -0.22, { mat: 'paint', tint: '#5d6265' })

  // the door to the lane, with steps, a landing of grating and a steel railing
  const s = wall(nw, sw, ZERO),
    lift = 0.62
  s.f.block(m, 4.72, lift, 4.82, 2.9, -0.36, -0.14, POST)
  s.f.block(m, 5.7, lift, 5.8, 2.9, -0.36, -0.14, POST)
  s.f.block(m, 4.72, 2.78, 5.8, 2.92, -0.36, -0.14, POST)
  s.f.block(m, 4.72, -0.5, 5.8, lift + 0.12, -0.42, -0.2, BASE)
  glass(out, s.f, 4.82, lift + 0.1, 5.7, 2.78, -0.24, 'dark', '#8b9091', 0.07)
  if (fine) tube(m, [s.f.at(4.98, lift + 0.95, -0.15), s.f.at(4.98, lift + 1.3, -0.15)], 0.015, 6, STEEL, true)
  landing(out, s.f, 4.2, 6.5, lift, fine)

  flat(out, [a, b, c, d], { z0: 65, roof: 65.72, top: ZERO + top + 0.16, w: 0.46, walls: null })
  dome(m, Q(40.9, 1.2, 65.72), 1.25)
  dome(m, Q(41.05, 4.6, 65.72), 1.1)
  if (fine) tube(m, [Q(38.4, 2, 65.7), Q(38.4, 2, 69.1)], 0.018, 5, STEEL)
}
/** A landing of steel grating before a door that lies above the lane, with three steps at its left end and a railing round it. */
export function landing(out: Part, f: Face, u0: number, u1: number, v: number, fine: boolean) {
  const m = out.m,
    [x, y] = f.at(u0 - 0.5, 0, 0.6),
    low = ground(x, y) - f.o[2],
    n = 3,
    GRATE: Paint = { mat: 'metal', tint: '#7e8385' }
  m.solid = false
  f.block(m, u0, v - 0.08, u1, v, 0.02, 1.15, GRATE)
  out.hit.face([f.at(u0, v, 1.15), f.at(u1, v, 1.15), f.at(u1, v, 0), f.at(u0, v, 0)], 'plain')
  out.hit.face([f.at(u0 - 0.9, low, 1.15), f.at(u0, v, 1.15), f.at(u0, v, 0), f.at(u0 - 0.9, low, 0)], 'plain')
  if (!fine) return
  for (let i = 1; i < n; i++) {
    const h = low + ((v - low) * i) / n
    f.block(m, u0 - (n - i) * 0.3, h - 0.04, u0 - (n - i - 1) * 0.3, h, 0.06, 1.1, GRATE)
  }
  for (const u of [u0 + 0.05, u1 - 0.05])
    for (const d of [0.1, 1.08]) f.block(m, u - 0.03, low - 0.1, u + 0.03, v - 0.08, d - 0.03, d + 0.03, GRATE)
  const r = (q: V3[], t = 0.021) => tube(m, q, t, 6, STEEL, true)
  r([f.at(u0 - 0.85, low + 0.95, 1.1), f.at(u0, v + 0.95, 1.1), f.at(u1 - 0.03, v + 0.95, 1.1), f.at(u1 - 0.03, v + 0.95, 0.05)])
  r([f.at(u0 - 0.85, low + 0.5, 1.1), f.at(u0, v + 0.5, 1.1), f.at(u1 - 0.03, v + 0.5, 1.1), f.at(u1 - 0.03, v + 0.5, 0.05)], 0.012)
  for (const [u, d, b] of [
    [u0 - 0.85, 1.1, low],
    [u0, 1.1, v],
    [(u0 + u1) / 2, 1.1, v],
    [u1 - 0.03, 1.1, v],
    [u1 - 0.03, 0.08, v],
  ])
    bar(m, f, [u, b - 0.05], [u, b + 0.94], 0.04, d - 0.008, d + 0.008, STEEL)
}
