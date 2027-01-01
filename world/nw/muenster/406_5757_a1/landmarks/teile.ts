// Small parts that several models of this block share: paints, curtain walls of steel and glass, letters with a depth, round posts.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, lathe, random } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { bar } from './fronts.ts'

export const STEEL: Paint = { mat: 'paint', tint: '#2c3235' },
  ALU: Paint = { mat: 'paint', tint: '#9ea2a3' },
  PALE: Paint = { mat: 'paint', tint: '#c9ccca' },
  BLACK: Paint = { mat: 'paint', tint: '#202325' },
  WHITE: Paint = { mat: 'paint', tint: '#dfdfda' },
  CONCRETE: Paint = { mat: 'concrete', tint: '#a19d95' },
  SAND: Paint = { mat: 'stone', tint: '#d8cdb2' }

/** Shares of light in a colour, 0 to 1. */
export const linear = (c: string) => [1, 3, 5].map(i => (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2)
/** Paint that looks like this light however dark the place is: the engine brings no daylight into houses, and mirrors under a canopy see none.
 *  By day it draws pale lamps at three tenths of their colour and saturated ones at 1.6 times (engine/surface.ts); this turns that round. */
export function lamp(l: readonly number[]): Paint {
  const most = Math.max(...l, 0.001),
    t = Math.max(0, Math.min(1, (1 - Math.min(...l) / most - 0.3) / 0.3)),
    gain = Math.max(0.3 + 1.3 * t * t * (3 - 2 * t), most)
  return {
    mat: 'glow',
    tint:
      '#' +
      l
        .map(x =>
          Math.round(255 * (x / gain) ** (1 / 2.2))
            .toString(16)
            .padStart(2, '0'),
        )
        .join(''),
  }
}

/** A wall from a to b seen from outside with a on the left, its zero `z` above sea level. */
export const face = (a: V2, b: V2, z: number) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1])
  return { L, f: new Face([a[0], a[1], z], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]) }
}
export const look = (
  w: number,
  h: number,
  room: WindowLook['room'],
  frame = '#2c3235',
  fw = 0.004,
  more: Partial<WindowLook> = {},
): WindowLook => ({
  w,
  h,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame,
  fw,
  deep: 0.05,
  arch: 0,
  room,
  ...more,
})

/** One row of a curtain wall, from v0 to v1. `mirror`: glass against the sun that shows more of the sky than of the room, as a tint to shine
 *  through it. `panel`: a closed field of this paint. */
export type Row = {
  v0: number
  v1: number
  room?: WindowLook['room']
  mirror?: string
  /** The mirror is as bright as its colour says, even in the shade of a canopy. */ sky?: boolean
  /** With both: the share of bays that mirror. */ mix?: number
  panel?: Paint
  /** With `mirror`, which then is for afar: close by one looks through to what the model has built behind. */ open?: boolean
}
const glass = (q: Row, k: number): Paint => (q.sky ? lamp(linear(q.mirror!).map(x => x * k ** 2.2)) : { mat: 'lacquer', tint: q.mirror, k })
/** Glass between slim posts. `posts` are the places of the posts from left to right, `rails` the heights of the bars across, each with its
 *  height. The glass stands `deep` behind the front of the bars. */
export function curtain(
  out: Part,
  f: Face,
  posts: readonly number[],
  rows: readonly Row[],
  fine: boolean,
  o: { p?: Paint; post?: number; rails?: readonly (readonly [number, number])[]; deep?: number; seed?: string } = {},
) {
  const { p = STEEL, post = 0.055, deep = 0.09 } = o,
    m = out.m,
    r = random(o.seed ?? `${f.o[0]} ${f.o[1]} glass`),
    [u0, u1] = [posts[0], posts[posts.length - 1]],
    [v0, v1] = [Math.min(...rows.map(q => q.v0)), Math.max(...rows.map(q => q.v1))]
  for (const q of rows) {
    if (q.panel) {
      f.panel(m, u0, q.v0, u1, q.v1, -deep * 0.5, q.panel)
      continue
    }
    if (q.mirror && q.room) {
      // some bays show their room, the others the houses opposite and the sky
      for (let i = 0; i + 1 < posts.length; i++) {
        const w = posts[i + 1] - posts[i],
          bay = random(`${o.seed} bay ${Math.floor(i / 4)}`)()
        if (bay < (q.mix ?? 0.5)) {
          f.panel(
            m,
            posts[i],
            q.v0,
            posts[i + 1],
            q.v1,
            -deep - 0.03,
            glass(q, fine ? r.range(q.sky ? 0.72 : 0.88, q.sky ? 1.18 : 1.1) : 1),
          )
          if (fine)
            out.clear.face(
              [f.at(posts[i], q.v0, -deep), f.at(posts[i + 1], q.v0, -deep), f.at(posts[i + 1], q.v1, -deep), f.at(posts[i], q.v1, -deep)],
              'plain',
            )
        } else if (w > 0.12) out.panes.add(f, posts[i], q.v0, posts[i + 1], q.v1, -deep, look(w, q.v1 - q.v0, q.room), r())
      }
      continue
    }
    if (q.open && fine) {
      out.clear.face([f.at(u0, q.v0, -deep), f.at(u1, q.v0, -deep), f.at(u1, q.v1, -deep), f.at(u0, q.v1, -deep)], 'plain')
      continue
    }
    if (q.mirror) {
      // a pane each has its own slight shade, as they never lie in one plane
      for (let i = 0; i + 1 < posts.length; i++)
        f.panel(m, posts[i], q.v0, posts[i + 1], q.v1, -deep - 0.03, glass(q, fine ? r.range(q.sky ? 0.82 : 0.9, q.sky ? 1.12 : 1.08) : 1))
      if (fine) out.clear.face([f.at(u0, q.v0, -deep), f.at(u1, q.v0, -deep), f.at(u1, q.v1, -deep), f.at(u0, q.v1, -deep)], 'plain')
      continue
    }
    for (let i = 0; i + 1 < posts.length; i++) {
      const w = posts[i + 1] - posts[i]
      if (w > 0.12) out.panes.add(f, posts[i], q.v0, posts[i + 1], q.v1, -deep, look(w, q.v1 - q.v0, q.room ?? 'hall'), r())
    }
  }
  m.paint(p)
  if (!fine) {
    for (const [v, h] of o.rails ?? []) if (h > 0.2) f.panel(m, u0, v - h / 2, u1, v + h / 2, 0.01)
    for (let i = 0; i < posts.length; i += 3) f.panel(m, posts[i] - post, v0, posts[i] + post, v1, 0.012)
    return
  }
  for (const u of posts) f.block(m, u - post / 2, v0, u + post / 2, v1, -deep - 0.02, 0)
  for (const [v, h] of o.rails ?? []) f.block(m, u0, v - h / 2, u1, v + h / 2, -deep - 0.02, 0.006)
}
/** n + 1 posts at equal distances. */
export const even = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)

// ---- letters made of sheet metal
/** Strokes of each letter on a grid: baseline 0, height of small letters 0.72, of capitals 1. First the width, then lines of points. */
const arc = (x: number, y: number, rx: number, ry: number, from: number, to: number, n = 7): V2[] =>
  Array.from({ length: n + 1 }, (_, i): V2 => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180
    return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]
  })
const X = 0.66 // middle line of the upper edge of small letters
const arch = (x0: number, x1: number, y = X): V2[] => [[x0, 0.4], ...arc((x0 + x1) / 2, y - 0.2, (x1 - x0) / 2, 0.2, 180, 0, 6), [x1, 0]]
const bowl = (x: number): V2[] => arc(x, X / 2 + 0.03, 0.21, X / 2 - 0.03, 0, 360, 12)
const GLYPHS: Record<string, [number, V2[][]]> = {
  M: [
    0.84,
    [
      [
        [0.08, 0],
        [0.08, 0.94],
        [0.42, 0.12],
        [0.76, 0.94],
        [0.76, 0],
      ],
    ],
  ],
  H: [
    0.74,
    [
      [
        [0.08, 0],
        [0.08, 1],
      ],
      [
        [0.66, 0],
        [0.66, 1],
      ],
      [
        [0.08, 0.52],
        [0.66, 0.52],
      ],
    ],
  ],
  W: [
    1.0,
    [
      [
        [0.04, 1],
        [0.27, 0.06],
        [0.5, 0.94],
        [0.73, 0.06],
        [0.96, 1],
      ],
    ],
  ],
  u: [
    0.56,
    [
      [[0.07, 0.72], [0.07, 0.3], ...arc(0.27, 0.26, 0.2, 0.2, 180, 360, 6), [0.47, 0.3]],
      [
        [0.47, 0.72],
        [0.47, 0],
      ],
    ],
  ],
  n: [
    0.56,
    [
      [
        [0.07, 0],
        [0.07, 0.72],
      ],
      arch(0.07, 0.47),
    ],
  ],
  h: [
    0.56,
    [
      [
        [0.07, 0],
        [0.07, 1],
      ],
      arch(0.07, 0.47),
    ],
  ],
  s: [0.5, [[...arc(0.25, 0.5, 0.17, 0.16, 20, 200, 6), [0.25, 0.37], ...arc(0.25, 0.22, 0.19, 0.17, 60, -160, 7)]]],
  t: [
    0.36,
    [
      [[0.16, 0.92], [0.16, 0.2], ...arc(0.28, 0.18, 0.12, 0.13, 180, 290, 4)],
      [
        [0.02, 0.66],
        [0.33, 0.66],
      ],
    ],
  ],
  e: [0.56, [[[0.08, 0.37], [0.48, 0.37], ...arc(0.28, 0.36, 0.21, 0.3, 0, 320, 11)]]],
  r: [
    0.38,
    [
      [
        [0.07, 0],
        [0.07, 0.72],
      ],
      [[0.07, 0.42], ...arc(0.29, 0.44, 0.2, 0.22, 180, 75, 5)],
    ],
  ],
  f: [
    0.36,
    [
      [[0.15, 0], [0.15, 0.78], ...arc(0.29, 0.8, 0.14, 0.15, 180, 80, 4)],
      [
        [0.02, 0.66],
        [0.33, 0.66],
      ],
    ],
  ],
  a: [
    0.55,
    [
      [...arc(0.27, 0.47, 0.18, 0.19, 160, 0, 6), [0.45, 0]],
      [[0.45, 0.42], ...arc(0.24, 0.2, 0.17, 0.14, 90, 270, 6), [0.4, 0.12], [0.45, 0.2]],
    ],
  ],
  p: [
    0.58,
    [
      [
        [0.07, 0.72],
        [0.07, -0.28],
      ],
      bowl(0.3),
    ],
  ],
  b: [
    0.58,
    [
      [
        [0.07, 0],
        [0.07, 1],
      ],
      bowl(0.3),
    ],
  ],
  o: [0.58, [bowl(0.29)]],
  A: [
    0.76,
    [
      [
        [0.03, 0],
        [0.38, 1],
        [0.73, 0],
      ],
      [
        [0.16, 0.34],
        [0.6, 0.34],
      ],
    ],
  ],
  G: [0.84, [[...arc(0.43, 0.5, 0.35, 0.47, 50, 330, 11), [0.76, 0.46], [0.46, 0.46]]]],
  Z: [
    0.7,
    [
      [
        [0.07, 0.94],
        [0.62, 0.94],
        [0.07, 0.06],
        [0.64, 0.06],
      ],
    ],
  ],
  d: [
    0.58,
    [
      [
        [0.51, 0],
        [0.51, 1],
      ],
      bowl(0.28),
    ],
  ],
  i: [
    0.2,
    [
      [
        [0.1, 0],
        [0.1, 0.72],
      ],
      [
        [0.1, 0.88],
        [0.1, 1],
      ],
    ],
  ],
  l: [
    0.2,
    [
      [
        [0.1, 0],
        [0.1, 1],
      ],
    ],
  ],
  '(': [0.34, [arc(0.42, 0.38, 0.32, 0.66, 125, 235, 7)]],
  ')': [0.34, [arc(-0.08, 0.38, 0.32, 0.66, 55, -55, 7)]],
  ' ': [0.3, []],
}
/** Letters cut from sheet metal that stand free, `h` high and `deep` thick, from u on. With `W` the line is stretched to this length.
 *  Letters that are not in the font come out as a gap. */
export function standing(
  m: Mesh,
  f: Face,
  u: number,
  v: number,
  text: string,
  h: number,
  W: number,
  d0: number,
  d1: number,
  p: Paint,
  e = 0.14,
) {
  const list = [...text].map(c => (c === 'ü' ? 'u' : c)),
    total = list.reduce((s, c) => s + (GLYPHS[c]?.[0] ?? 0.5), 0),
    k = W / (total * h)
  let x = u
  list.forEach((c, i) => {
    const g = GLYPHS[c]
    if (!g) return void (x += 0.5 * h * k)
    for (const l of g[1])
      for (let j = 0; j + 1 < l.length; j++) {
        const [a, b] = [l[j], l[j + 1]],
          L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          // a little longer than the line, so that there is no gap at a bend
          [s, t] = [((b[0] - a[0]) / L) * e * 0.3, ((b[1] - a[1]) / L) * e * 0.3]
        bar(m, f, [x + (a[0] - s) * h * k, v + (a[1] - t) * h], [x + (b[0] + s) * h * k, v + (b[1] + t) * h], e * h, d0, d1, p)
      }
    if (text[i] === 'ü')
      for (const q of [0.15, 0.39]) f.block(m, x + (q - 0.055) * h * k, v + 0.83 * h, x + (q + 0.055) * h * k, v + 0.97 * h, d0, d1, p)
    x += g[0] * h * k
  })
}
/** A round post that one bumps into. */
export function post(out: Part, x: number, y: number, z: number, r: number, h: number, p: Paint, sides = 12) {
  lathe(
    out.m,
    [x, y, z],
    [
      [r, 0],
      [r, h],
    ],
    sides,
    p,
  )
  lathe(
    out.hit,
    [x, y, z],
    [
      [Math.max(r, 0.08), 0],
      [Math.max(r, 0.08), Math.min(h, 2.4)],
    ],
    6,
  )
}
/** A ring lying flat against a wall. */
export function hoop(m: Mesh, f: Face, u: number, v: number, r: number, e: number, d0: number, d1: number, p: Paint, n = 36) {
  m.paint(p)
  for (let i = 0; i < n; i++) {
    const at = (k: number, R: number, d: number): V3 => {
      const a = (k / n) * Math.PI * 2
      return f.at(u + Math.cos(a) * R, v + Math.sin(a) * R, d)
    }
    m.face([at(i, r - e, d1), at(i, r, d1), at(i + 1, r, d1), at(i + 1, r - e, d1)])
    m.face([at(i, r, d1), at(i, r, d0), at(i + 1, r, d0), at(i + 1, r, d1)])
    m.face([at(i, r - e, d0), at(i, r - e, d1), at(i + 1, r - e, d1), at(i + 1, r - e, d0)])
  }
}
