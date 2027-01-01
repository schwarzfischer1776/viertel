// What the buildings of this block share: walls as sheets of paper, railings, slabs of fair-faced concrete with their joints, strips of window.
// Lengths along a wall count from its left end, seen from outside.
import { bikeModel, bikeOf } from '../../../../../kit/bikes.ts'
import { Part } from '../../../../../kit/landmark.ts'
import { Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, tube, type Random } from '../../../../../kit/shapes.ts'
import { growTree } from '../../../../../kit/trees.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

export type Coat = Exclude<Paint, string>
export const STEEL: Coat = { mat: 'metal', tint: '#9aa1a3' },
  DARKSTEEL: Coat = { mat: 'paint', tint: '#3b4145' },
  FRAME: Coat = { mat: 'paint', tint: '#31383d' },
  JOINT: Coat = { mat: 'plaster', tint: '#55544f' },
  LAMP: Coat = { mat: 'glow', tint: '#f3ead0' }

export const far = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** The wall from a to b as a sheet of paper; outside lies on the right of the way, so a counter-clockwise outline gives walls that face out. */
export const side = (a: V2, b: V2, z = 0) => {
  const l = far(a, b)
  return new Face([a[0], a[1], z], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0])
}
export const quad = (f: Face, u0: number, v0: number, u1: number, v1: number, d = 0): V3[] => [
  f.at(u0, v0, d),
  f.at(u1, v0, d),
  f.at(u1, v1, d),
  f.at(u0, v1, d),
]
/** Even steps from a to b, both included. */
export const steps = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
export const smooth = (t: number) => {
  const k = Math.min(1, Math.max(0, t))
  return k * k * (3 - 2 * k)
}
/** A level plate: top, underside and the edge all round. `ring` runs counter-clockwise. */
export function plate(m: Mesh, ring: readonly V2[], z0: number, z1: number, top: Paint, edge: Paint = top, under: Paint = edge) {
  m.face(
    ring.map(q => [q[0], q[1], z1] as V3),
    top,
  )
  m.face(
    [...ring].reverse().map(q => [q[0], q[1], z0] as V3),
    under,
  )
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    m.face(
      [
        [a[0], a[1], z0],
        [b[0], b[1], z0],
        [b[0], b[1], z1],
        [a[0], a[1], z1],
      ],
      edge,
    )
  })
}
/** Fair-faced concrete: big smooth panels, each a shade of its own, with a thin joint between them and the holes of the formwork ties. */
export function panels(
  m: Mesh,
  f: Face,
  us: readonly number[],
  vs: readonly number[],
  p: Coat,
  r: Random,
  fine: boolean,
  holes: readonly (readonly [number, number, number, number])[] = [],
  ties = false,
  seam: Paint = JOINT,
) {
  const J = 0.008
  if (!fine) return m.face(quad(f, us[0], vs[0], us[us.length - 1], vs[vs.length - 1]), p)
  m.face(
    quad(f, us[0], vs[0], us[us.length - 1], vs[vs.length - 1], -0.02),
    seam,
    holes.map(h => quad(f, h[0], h[1], h[2], h[3], -0.02)),
  )
  for (let i = 0; i + 1 < us.length; i++)
    for (let k = 0; k + 1 < vs.length; k++) {
      const [u0, u1, v0, v1] = [
          us[i] + (i ? J : 0),
          us[i + 1] - (i + 2 < us.length ? J : 0),
          vs[k] + (k ? J : 0),
          vs[k + 1] - (k + 2 < vs.length ? J : 0),
        ],
        cut = holes.filter(h => h[0] < u1 && h[2] > u0 && h[1] < v1 && h[3] > v0),
        coat = { ...p, k: (p.k ?? 1) * r.range(0.93, 1.04) }
      if (!cut.length) m.face(quad(f, u0, v0, u1, v1), coat)
      else {
        // around an opening the panel falls into strips: left and right of it, below and above
        const h = cut[0],
          [a, b, c, d] = [Math.max(u0, h[0]), Math.min(u1, h[2]), Math.max(v0, h[1]), Math.min(v1, h[3])]
        if (a > u0) m.face(quad(f, u0, v0, a, v1), coat)
        if (b < u1) m.face(quad(f, b, v0, u1, v1), coat)
        if (c > v0) m.face(quad(f, a, v0, b, c), coat)
        if (d < v1) m.face(quad(f, a, d, b, v1), coat)
      }
      if (ties && u1 - u0 > 1.2 && v1 - v0 > 1.2)
        for (const [s, t] of [
          [0.2, 0.25],
          [0.8, 0.25],
          [0.2, 0.75],
          [0.8, 0.75],
        ]) {
          const [u, v] = [u0 + (u1 - u0) * s, v0 + (v1 - v0) * t]
          if (!cut.some(h => u > h[0] - 0.1 && u < h[2] + 0.1 && v > h[1] - 0.1 && v < h[3] + 0.1))
            m.face(quad(f, u - 0.018, v - 0.018, u + 0.018, v + 0.018, 0.009), JOINT)
        }
    }
}
/** A strip of glass between posts: one pane per field, set back into a reveal. */
export function strip(
  out: Part,
  f: Face,
  us: readonly number[],
  v0: number,
  v1: number,
  look: Partial<WindowLook>,
  r: Random,
  fine: boolean,
  d = -0.12,
  reveal: Paint | null = FRAME,
) {
  const m = out.m,
    [a, b] = [us[0], us[us.length - 1]]
  if (!fine) return m.face(quad(f, a, v0, b, v1, d), { mat: 'paint', tint: '#39444c' })
  for (let i = 0; i + 1 < us.length; i++) {
    const w = us[i + 1] - us[i]
    out.panes.add(
      f,
      us[i],
      v0,
      us[i + 1],
      v1,
      d,
      {
        w,
        h: v1 - v0,
        sill: 0,
        sashes: 1,
        transom: 0,
        bars: [1, 1],
        frame: '#31383d',
        fw: 0.055,
        deep: 0.1,
        arch: 0,
        room: 'office',
        ...look,
      },
      r(),
    )
  }
  if (reveal) {
    m.paint(reveal)
    m.face([f.at(a, v0, d), f.at(a, v0, 0), f.at(b, v0, 0), f.at(b, v0, d)].reverse())
    m.face([f.at(a, v1, 0), f.at(a, v1, d), f.at(b, v1, d), f.at(b, v1, 0)].reverse())
    m.face([f.at(a, v0, d), f.at(a, v0, 0), f.at(a, v1, 0), f.at(a, v1, d)].reverse())
    m.face([f.at(b, v0, 0), f.at(b, v0, d), f.at(b, v1, d), f.at(b, v1, 0)].reverse())
  }
}
/** Steel railing along a path that lies on the floor: handrail, posts every `gap`, and either upright bars or level tubes between them. */
export function railing(
  m: Mesh,
  path: readonly V3[],
  o: { h?: number; gap?: number; bars?: number; levels?: number; r?: number; paint?: Paint; fill?: Paint; foot?: number },
  fine = true,
) {
  const { h = 1.05, gap = 1.8, bars = 0, levels = 0, r = 0.024, paint = STEEL, fill = paint, foot = 0.1 } = o,
    up = (z: number) => path.map(q => [q[0], q[1], q[2] + z] as V3)
  tube(m, up(h), r, fine ? 6 : 3, paint)
  if (!fine) return
  for (let k = 1; k <= levels; k++) tube(m, up(foot + ((h - foot) * k) / (levels + 1)), r * 0.45, 4, fill)
  if (bars) {
    for (const z of [foot, h - 0.1]) tube(m, up(z), r * 0.55, 4, fill)
  }
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(l / gap)),
      to = (t: number, z: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + z]
    for (let k = i ? 1 : 0; k <= n; k++) tube(m, [to(k / n, -0.12), to(k / n, h)], r * 0.9, 5, paint)
    if (bars) {
      const c = Math.floor(l / bars)
      for (let k = 0; k < c; k++) {
        const t = (k + 0.5) / c
        tube(m, [to(t, foot), to(t, h - 0.1)], 0.0075, 3, fill)
      }
    }
  }
}
/** A thin upright wall in the collision mesh, seen from both sides. */
export function barrier(hit: Mesh, a: V2, b: V2, z0: number, z1: number, z2 = z0, z3 = z1, w = 0.12) {
  const f = side(a, b),
    l = far(a, b),
    q = (d: number): V3[] => [f.at(0, z0, d), f.at(l, z2, d), f.at(l, z3, d), f.at(0, z1, d)]
  hit.face(q(w / 2))
  hit.face(q(-w / 2).reverse())
  hit.face([f.at(0, z1, w / 2), f.at(l, z3, w / 2), f.at(l, z3, -w / 2), f.at(0, z1, -w / 2)])
}

const dye = (tint: string) => {
  const m = new Mesh()
  m.paint({ mat: 'lacquer', tint })
  m.vert(0, 0, 0, 0, 0, 1, 0, 0)
  return [...m.col.subarray(0, 4)]
}
/** A handful of bicycles, each with a colour of its own, to be put in many places. They face −y and lean a little on their stand. */
export function bicycles(n: number, seed: number, detail: 1 | 2): Part[] {
  const white = dye('#ffffff')
  return Array.from({ length: n }, (_, i) => {
    const { kind, basket } = bikeOf(seed + i * 7),
      // most bicycles at a university are black or dark
      paint = ['#17191b', '#22282c', '#151617', '#2b3a4f', '#1b1c1e', '#6b1f24', '#8f9498', '#1a1c1d', '#2f4a3a'][(seed + i) % 9],
      b = bikeModel(kind, detail, basket),
      own = dye(paint),
      p = new Part(),
      lean = i % 3 === 1 ? 0.07 : -0.08
    for (let v = 0; v < b.verts; v++) {
      if (white.every((c, k) => b.col[v * 4 + k] === c)) own.forEach((c, k) => (b.col[v * 4 + k] = c))
      b.pos[v * 3] += b.pos[v * 3 + 2] * lean
    }
    p.m = b
    return p
  })
}

/** A thick pen stroke that stands `d` in front of a wall: the front face, and sides that show when one looks along it. */
export function stroke(m: Mesh, f: Face, path: readonly V2[], w: number, d: number, paint: Paint, rim: Paint, closed = false) {
  const n = path.length,
    off = path.map((q, i) => {
      const a = path[closed ? (i + n - 1) % n : Math.max(0, i - 1)],
        b = path[closed ? (i + 1) % n : Math.min(n - 1, i + 1)],
        l = far(a, b) || 1
      return [(-(b[1] - a[1]) / l) * (w / 2), ((b[0] - a[0]) / l) * (w / 2)] as V2
    }),
    at = (i: number, s: number, h: number) => f.at(path[i % n][0] + off[i % n][0] * s, path[i % n][1] + off[i % n][1] * s, h)
  for (let i = 0; i + 1 < n + (closed ? 1 : 0); i++) {
    m.face([at(i, -1, d), at(i + 1, -1, d), at(i + 1, 1, d), at(i, 1, d)], paint)
    m.face([at(i, 1, d), at(i + 1, 1, d), at(i + 1, 1, 0), at(i, 1, 0)], rim)
    m.face([at(i + 1, -1, d), at(i, -1, d), at(i, -1, 0), at(i + 1, -1, 0)], rim)
  }
}

/**
 * A maple for places where the surveyed ground lies too low for the kit's trees. It grows like those, trunk, limbs and twigs, but each twig
 * carries single leaves, because a landmark has no pictures of twigs. Its foot is at the origin; `h` and `R` are height and crown radius.
 */
export function streetTree(h: number, R: number, variant: number, fine: boolean, tints: readonly string[]): Part {
  const out = new Part(),
    m = out.m,
    r = random(`street${variant}`),
    grown = growTree('maple', variant, fine ? 1 : 0),
    sx = R / grown.r,
    { pos, nor, tone } = grown.leaves,
    w = grown.wood,
    // along a street the lower branches are taken off: the crown starts at a third of the height
    lift = (z: number) => {
      const t = z / grown.h
      return h * (t < 0.18 ? t * 1.95 : 0.351 + (t - 0.18) * 0.7915)
    }
  for (let v = 0; v < w.verts; v++) {
    w.pos[v * 3] *= sx
    w.pos[v * 3 + 1] *= sx
    w.pos[v * 3 + 2] = lift(w.pos[v * 3 + 2])
  }
  if (fine) out.m = w
  else
    tube(
      m,
      [
        [0, 0, -0.1],
        [0, 0, h * 0.6],
      ],
      0.1,
      4,
      { mat: 'bark', tint: '#5f5549' },
    )
  const crown = out.m,
    // the twigs are written the way the engine turns them: x, up, -y
    at = (v: number): V3 => [pos[v * 3] * sx, -pos[v * 3 + 2] * sx, lift(pos[v * 3 + 1])],
    cards = pos.length / 12,
    every = fine ? 1 : Math.max(1, Math.floor(cards / 70)),
    n = fine ? 5 : 1
  for (let c = 0; c < cards; c += every) {
    const [a, b, d] = [at(c * 4), at(c * 4 + 1), at(c * 4 + 3)],
      shade = tone[c * 16] / 255,
      tint = tints[Math.floor((tone[c * 16 + 1] / 255) * tints.length * 0.999)],
      o: V3 = [nor[c * 16] / 127, -nor[c * 16 + 2] / 127, nor[c * 16 + 1] / 127]
    for (let i = 0; i < n; i++) {
      const [u, v] = fine ? [(i * 0.618 + r() * 0.3) % 1, (i + r()) / n] : [0.5, 0.5],
        on = (k: number) => a[k] + (b[k] - a[k]) * u + (d[k] - a[k]) * v + (fine ? r.range(-0.1, 0.1) : 0),
        p: V3 = [on(0), on(1), on(2)],
        q: V3 = [o[0] + r.range(-0.75, 0.75), o[1] + r.range(-0.75, 0.75), o[2] + r.range(-0.5, 0.75)],
        l = Math.hypot(...q) || 1,
        z = q[2] / l,
        g = r.range(0, 6.3),
        f = new Face(p, [q[0] / l, q[1] / l, z], Math.abs(z) > 0.95 ? [1, 0, 0] : undefined),
        s = fine ? r.range(0.092, 0.148) : 0.85,
        tip = (e: number, k: number) => f.at(Math.cos(g + e) * s * k, Math.sin(g + e) * s * k)
      // four points, one of them drawn out: from two steps away that is a maple leaf
      crown.face([tip(0, 1.25), tip(1.5, 0.95), tip(3.1, 0.8), tip(4.7, 0.95)], {
        mat: 'foliage',
        tint,
        uv: 0.15,
        k: (0.42 + 0.62 * shade) * r.range(0.85, 1.12),
      })
    }
  }
  return out
}

/** An outline with rounded corners: `r` is the radius, one for all or one per corner. The ring runs counter-clockwise and stays so. */
export function rounded(ring: readonly V2[], r: number | readonly number[], n: number): V2[] {
  return ring.flatMap((c, i) => {
    const a = ring[(i + ring.length - 1) % ring.length],
      b = ring[(i + 1) % ring.length],
      R = typeof r === 'number' ? r : r[i],
      ua: V2 = [(a[0] - c[0]) / far(a, c), (a[1] - c[1]) / far(a, c)],
      ub: V2 = [(b[0] - c[0]) / far(b, c), (b[1] - c[1]) / far(b, c)],
      half = Math.acos(Math.max(-1, Math.min(1, ua[0] * ub[0] + ua[1] * ub[1]))) / 2
    if (R < 0.01 || half > 1.55) return [c]
    const d = R / Math.tan(half),
      l = Math.hypot(ua[0] + ub[0], ua[1] + ub[1]),
      o: V2 = [c[0] + ((ua[0] + ub[0]) / l) * (R / Math.sin(half)), c[1] + ((ua[1] + ub[1]) / l) * (R / Math.sin(half))],
      p0: V2 = [c[0] + ua[0] * d, c[1] + ua[1] * d],
      a0 = Math.atan2(p0[1] - o[1], p0[0] - o[0]),
      turn = Math.PI - 2 * half
    return Array.from({ length: n + 1 }, (_, k): V2 => [o[0] + R * Math.cos(a0 + (turn * k) / n), o[1] + R * Math.sin(a0 + (turn * k) / n)])
  })
}
/** The ring moved outwards by d (inwards when negative); corners are mitred. */
export const grow = (ring: readonly V2[], d: number): V2[] =>
  ring.map((c, i) => {
    const a = ring[(i + ring.length - 1) % ring.length],
      b = ring[(i + 1) % ring.length],
      n = (p: V2, q: V2): V2 => [(q[1] - p[1]) / far(p, q), -(q[0] - p[0]) / far(p, q)],
      [u, v] = [n(a, c), n(c, b)],
      k = d / (1 + u[0] * v[0] + u[1] * v[1])
    return [c[0] + (u[0] + v[0]) * k, c[1] + (u[1] + v[1]) * k]
  })

/** Scaffolding in front of a wall from a to b (outside on the right): standards in two rows, boards on every lift, rails, toe boards, braces. */
export function scaffold(
  m: Mesh,
  a: V2,
  b: V2,
  z: readonly [number, number],
  lifts: number,
  r: Random,
  o: { toe?: string; bay?: number; lift?: number; gap?: number } = {},
) {
  const { toe = '#3f7fb4', bay = 2.57, lift = 2, gap = 0.3 } = o,
    f = side(a, b),
    l = far(a, b),
    n = Math.max(1, Math.round(l / bay)),
    zinc: Coat = { mat: 'metal', tint: '#a9adab' },
    board: Coat = { mat: 'wood', tint: '#8c7a62' },
    g = (u: number) => z[0] + ((z[1] - z[0]) * u) / l,
    top = Math.max(z[0], z[1]) + 0.25
  for (let i = 0; i <= n; i++) {
    const u = (l * i) / n
    for (const d of [gap, gap + 0.73])
      tube(m, [f.at(u, g(u) - 0.1, d), f.at(u, top + lifts * lift + (d > gap ? 1.05 : 0), d)], 0.026, 4, zinc)
    if (i < n)
      for (let k = 1; k <= lifts; k++) {
        const v = top + (k - 1) * lift + (lift - 0.05),
          u1 = (l * (i + 1)) / n,
          deck = { ...board, k: r.range(0.72, 1.1) }
        // the boards, seen from below and from above, and the coloured board at their outer edge
        m.face([f.at(u, v, gap), f.at(u, v, gap + 0.7), f.at(u1, v, gap + 0.7), f.at(u1, v, gap)], deck)
        m.face([f.at(u, v - 0.05, gap), f.at(u1, v - 0.05, gap), f.at(u1, v - 0.05, gap + 0.7), f.at(u, v - 0.05, gap + 0.7)], deck)
        m.face(
          [f.at(u, v - 0.05, gap + 0.7), f.at(u1, v - 0.05, gap + 0.7), f.at(u1, v + 0.15, gap + 0.72), f.at(u, v + 0.15, gap + 0.72)],
          { mat: 'paint', tint: toe, k: r.range(0.8, 1.1) },
        )
        for (const h of [0.5, 1]) tube(m, [f.at(u, v + h, gap + 0.73), f.at(u1, v + h, gap + 0.73)], 0.02, 3, zinc)
        if (i % 4 === 1)
          tube(
            m,
            k % 2 ? [f.at(u, v - lift, gap + 0.76), f.at(u1, v, gap + 0.76)] : [f.at(u1, v - lift, gap + 0.76), f.at(u, v, gap + 0.76)],
            0.02,
            3,
            zinc,
          )
      }
  }
}

/** An old pine as they stand beside the road bridge: a bare reddish trunk, and above it long boughs with heavy dark cushions of needles and sky between them. */
export function pine(m: Mesh, at: V3, h: number, r: Random, fine: boolean) {
  const [x, y, z] = at,
    bend = [r.range(-0.7, 0.7), r.range(-0.7, 0.7)],
    stem = (t: number): V3 => [x + bend[0] * Math.sin(t * 2.6), y + bend[1] * Math.sin(t * 2.2), z - 0.2 + h * t],
    bark: Coat = { mat: 'bark', tint: '#6d5446' },
    R = 0.021 * h * 0.5
  for (let i = 0; i < 6; i++)
    tube(m, [stem(i / 6), stem((i + 1) / 6)], R * (1 - i * 0.13), fine ? 9 : 4, i > 2 ? { ...bark, tint: '#8a6347' } : bark)
  const pads = fine ? 39 : 12,
    GREENS = ['#4c6038', '#566a3c', '#445a34', '#61743f'],
    DEEP = ['#415534', '#485c38', '#3b4e30']
  /** One blade, seen from one side only. Its light is that of the cushion, mirrored where the blade looks the other way. */
  const blade = (p: V3, q: V3, tip: V3, lit: V3, coat: Coat) => {
    const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
      w = [tip[0] - p[0], tip[1] - p[1], tip[2] - p[2]],
      g = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
      l = Math.hypot(...g) || 1,
      s = (lit[0] * g[0] + lit[1] * g[1] + lit[2] * g[2]) / l
    m.face(
      [p, q, tip],
      coat,
      [],
      undefined,
      s >= 0 ? lit : [lit[0] - (2 * s * g[0]) / l, lit[1] - (2 * s * g[1]) / l, lit[2] - (2 * s * g[2]) / l],
    )
  }
  for (let i = 0; i < pads; i++) {
    // long boughs below that hang at their ends, a round loose top
    const t = 0.36 + 0.63 * ((i + 0.5) / pads),
      a = i * 2.39996 + r.range(-0.5, 0.5),
      wideAt = t < 0.55 ? 0.8 + (t - 0.36) * 1.05 : Math.sqrt(Math.max(0.03, 1 - ((t - 0.55) / 0.47) ** 2)),
      out = h * 0.185 * wideAt * r.range(0.35, 1.1),
      s = stem(t),
      c: V3 = [s[0] + Math.cos(a) * out, s[1] + Math.sin(a) * out, s[2] + out * (-0.3 + (t - 0.36) * 1.2)],
      wide = h * r.range(0.05, 0.082) * (1.2 - t * 0.35),
      flat = wide * r.range(0.42, 0.6),
      dot = (b: number, e: number, k: number): V3 => {
        const q = Math.sqrt(1 - e * e)
        return [c[0] + Math.cos(b) * q * wide * k, c[1] + Math.sin(b) * q * wide * k, c[2] + e * flat * k - 0.25 * (q * k) ** 2 * flat]
      }
    if (fine)
      tube(m, [[s[0], s[1], s[2] - 0.35], [(s[0] + c[0]) / 2, (s[1] + c[1]) / 2, (s[2] + c[2]) / 2 + 0.08], c], 0.045, 4, {
        ...bark,
        tint: '#7b5a45',
      })
    if (!fine) {
      for (let k = 0; k < 9; k++) {
        const e = 1 - (1.75 * (k + 0.5)) / 9,
          b = k * 2.39996,
          f = new Face(dot(b, e, 0.9), [Math.cos(b) * 0.6, Math.sin(b) * 0.6, 0.55], [-Math.sin(b + 0.7), Math.cos(b + 0.7), 0]),
          g = wide * 0.75
        m.face([f.at(-g, -g * 0.7), f.at(g, -g * 0.7), f.at(g, g * 0.7), f.at(-g, g * 0.7)], {
          mat: 'foliage',
          tint: r.pick(GREENS),
          k: 0.9 + 0.2 * e,
          uv: 0.3,
        })
      }
      continue
    }
    // old needles and twigs inside, dark and every which way, so that the cushion has a body
    for (let k = 0; k < 66; k++) {
      const p = dot(r() * 6.283, r.range(-0.9, 0.8), r.range(0.1, 0.66)),
        d = (n: number): V3 => [p[0] + r.range(-n, n), p[1] + r.range(-n, n), p[2] + r.range(-n, n) * 0.6]
      blade(p, d(0.13), d(0.3), [0, 0, 1], { mat: 'foliage', tint: r.pick(DEEP), k: r.range(0.75, 1.05), uv: 0.3 })
    }
    // the young shoots: brushes of needles that stand up at their ends
    const n = 66
    for (let k = 0; k < n; k++) {
      const e = 1 - (1.8 * (k + 0.5)) / n,
        b = k * 2.39996 + r() * 0.5,
        deep = 1.05 - 0.4 * r() ** 2,
        ring = Math.sqrt(1 - e * e),
        o: V3 = [Math.cos(b) * ring, Math.sin(b) * ring, e],
        root = dot(b, e, deep * 0.9),
        soft = [o[0] * 0.8, o[1] * 0.8, o[2] * 0.7 + 0.45],
        sl = Math.hypot(...soft),
        lit: V3 = [soft[0] / sl, soft[1] / sl, soft[2] / sl],
        coat: Coat = { mat: 'foliage', tint: r.pick(GREENS), k: (0.62 + 0.6 * deep) * (0.82 + 0.25 * e), uv: 0.3 }
      for (let j = 0; j < 7; j++) {
        const w = [o[0] * 0.8 + r.range(-0.9, 0.9), o[1] * 0.8 + r.range(-0.9, 0.9), 0.35 + o[2] * 0.4 + r.range(-0.7, 0.6)],
          wl = Math.hypot(...w) || 1,
          long = r.range(0.14, 0.27),
          c0 = r() * 6.283,
          [cx, cy, cz] = [Math.cos(c0) * 0.014, Math.sin(c0) * 0.014, r.range(-0.012, 0.012)]
        blade(
          [root[0] - cx, root[1] - cy, root[2] - cz],
          [root[0] + cx, root[1] + cy, root[2] + cz],
          [root[0] + (w[0] / wl) * long, root[1] + (w[1] / wl) * long, root[2] + (w[2] / wl) * long],
          lit,
          coat,
        )
      }
    }
  }
}

/** Ivy and weeds that have grown along a foot: `high` at the thickest, in waves along the way. */
export function ivy(m: Mesh, a: V3, b: V3, high: number, r: Random) {
  const l = far([a[0], a[1]], [b[0], b[1]]),
    f = side([a[0], a[1]], [b[0], b[1]]),
    from = r.range(0, 9)
  for (let i = 0; i < l * 75; i++) {
    const u = r.range(0, l),
      wave = 0.25 + 0.75 * Math.max(0, Math.sin(u * 0.9 + from) * 0.6 + Math.sin(u * 2.3 + from) * 0.4),
      v = high * wave * r() ** 1.6,
      d = r.range(-0.16, 0.2) * (1.3 - v / high),
      p = f.at(u, 0, d),
      e = new Face(
        [p[0], p[1], a[2] + ((b[2] - a[2]) * u) / l + v + 0.02],
        [f.n[0] * 0.75 + r.range(-0.5, 0.5), f.n[1] * 0.75 + r.range(-0.5, 0.5), 0.6],
        [f.t[0], f.t[1], 0],
      ),
      s = r.range(0.035, 0.085)
    m.face([e.at(-s, 0), e.at(0, -s * 1.1), e.at(s, 0), e.at(s * 0.5, s), e.at(-s * 0.5, s)], {
      mat: 'foliage',
      tint: r.pick(['#6f8a3c', '#5b7534', '#73893e', '#4f6a30', '#6b7f35']),
      uv: 0.15,
      k: r.range(0.6, 1),
    })
  }
}
/** Something that ivy has covered all round: a dark heart and leaves on it like tiles. */
export function ivyHeap(m: Mesh, at: V3, R: number, h: number, r: Random, fine: boolean) {
  const shape: [number, number][] = [
    [R * 0.96, 0],
    [R, h * 0.4],
    [R * 0.95, h * 0.75],
    [R * 0.66, h * 0.93],
    [0, h],
  ]
  lathe(
    m,
    at,
    shape.map(([q, v]) => [q * 0.93, v * 0.97] as [number, number]),
    fine ? 12 : 6,
    { mat: 'foliage', tint: '#2f4420' },
  )
  if (!fine) return
  for (let i = 0; i < 1500; i++) {
    const v = h * (i / 1500) ** 0.85,
      k = shape.findIndex(q => q[1] >= v),
      [q0, v0] = shape[Math.max(0, k - 1)],
      [q1, v1] = shape[Math.max(1, k)],
      q = (q0 + ((q1 - q0) * (v - v0)) / (v1 - v0 || 1)) * r.range(0.95, 1.1),
      a = i * 2.39996,
      up = v > h * 0.75 ? 0.9 : 0.25,
      e = new Face(
        [at[0] + Math.cos(a) * q, at[1] + Math.sin(a) * q, at[2] + v],
        [Math.cos(a), Math.sin(a), up + r.range(-0.25, 0.35)],
        [-Math.sin(a), Math.cos(a), 0],
      ),
      s = r.range(0.07, 0.12)
    m.face([e.at(-s, s * 0.3), e.at(0, -s), e.at(s, s * 0.3), e.at(0, s * 0.8)], {
      mat: 'foliage',
      tint: r.pick(['#4c6a2c', '#3e5a26', '#5a7833', '#47642a']),
      uv: 0.2,
      k: r.range(0.7, 1.1),
    })
  }
}

/** The old railing of the ring: flat bars on edge, galvanised. Posts every 2 m. */
export function bars(m: Mesh, a: V3, b: V3, fine: boolean, h = 1.06) {
  const P: Paint = { mat: 'metal', tint: '#a0a5a4' },
    l = far([a[0], a[1]], [b[0], b[1]]),
    f = side([a[0], a[1]], [b[0], b[1]]),
    at = (u: number, v: number, d: number): V3 => {
      const q = f.at(u, 0, d)
      return [q[0], q[1], a[2] + ((b[2] - a[2]) * u) / l + v]
    },
    slab = (u0: number, v0: number, u1: number, v1: number, d: number, p: Paint) => {
      m.face([at(u0, v0, d), at(u1, v0, d), at(u1, v1, d), at(u0, v1, d)], p)
      m.face([at(u1, v0, -d), at(u0, v0, -d), at(u0, v1, -d), at(u1, v1, -d)], p)
      m.face([at(u0, v1, d), at(u1, v1, d), at(u1, v1, -d), at(u0, v1, -d)], p)
    }
  slab(0, h - 0.06, l, h, 0.03, P)
  if (!fine) return slab(0, 0.15, l, h - 0.06, 0.01, { mat: 'metal', tint: '#7f8584' })
  slab(0, 0.12, l, 0.16, 0.018, P)
  const turn = Math.atan2(f.t[1], f.t[0]),
    n = Math.round(l / 0.14)
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n) * l,
      [q0, q1] = [at(u, 0.14, 0.022), at(u, 0.14, -0.022)],
      up = (q: V3): V3 => [q[0], q[1], q[2] + h - 0.18],
      [r0, r1] = [at(u + 0.012, 0.14, 0.022), at(u + 0.012, 0.14, -0.022)]
    m.face([q0, r0, up(r0), up(q0)], P)
    m.face([r1, q1, up(q1), up(r1)], P)
    m.face([r0, r1, up(r1), up(r0)], P)
    m.face([q1, q0, up(q0), up(q1)], P)
  }
  for (const u of steps(0.04, l - 0.04, Math.max(1, Math.round(l / 2)))) box(m, at(u, -0.12, 0), 0.05, 0.06, h + 0.1, turn, P)
}
