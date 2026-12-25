// The passage behind both fronts, and what one walks past in it: one long wall of dark wood, brown marble and glass. The two houses
// share it; only at the outer party walls the walls come down in round arches.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { shop } from './markt-laden.ts'
import { F, houseNo, PALE } from './markt-parts.ts'
import { arcade, bar, type Bow, bow, tone } from './prinzipalmarkt-25-zier.ts'

export const D = 3.5
const TOP = 4.4,
  WOOD: Paint = { mat: 'wood', tint: '#3e2d23' },
  BEAM: Paint = { mat: 'wood', tint: '#33261f' },
  MARBLE: Paint = { mat: 'stone', tint: '#69573f' },
  IRON: Paint = { mat: 'metal', tint: '#2f302f' },
  FRAME = '#33261f',
  LIP = 0.004

export function laube(o: { left: Bow[]; right: Bow[]; L: number; mid: number; t: number }, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    { L, mid, t } = o,
    ceiling: V3[] = [[0, 0, TOP], [0, D, TOP], [L, D, TOP], [L, 0, TOP]]
  m.face(ceiling, PALE)
  out.hit.face(ceiling)
  // ---- the wooden wall with the shops behind it
  const S = new Face([0, D, 0], [0, -1, 0]),
    books = new Part(),
    china = new Part()
  shop(books, { L: 4.62, D, top: TOP, bays: [{ u0: 0.45, u1: 4.47, kind: 'glass', v0: 0.62, v1: 3 }], goods: 'buch', wall: WOOD, base: MARBLE, frame: FRAME, seed: 183 }, fine)
  shop(china, { L: 2.9, D, top: TOP, bays: [{ u0: 0.19, u1: 2.74, kind: 'glass', v0: 0.62, v1: 3 }], goods: 'porzellan', wall: WOOD, base: MARBLE, frame: FRAME, seed: 107 }, fine)
  out.put(books, [0, 0, 0])
  out.put(china, [mid, 0, 0])
  const pane = (u0: number, v0: number, u1: number, v1: number, d: number, l: Partial<WindowLook>, seed: number) =>
      out.panes.add(S, u0, v0, u1, v1, d, { w: u1 - u0, h: v1 - v0, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: FRAME, fw: 0.05, deep: 0.1, arch: 0, room: 'shop', ...l }, seed),
    // the way into the bookshop lies in a niche
    [n0, n1, n2, deep] = [4.78, 6.64, 3, 0.95],
    dark = mid + 2.9
  const wall = (u0: number, u1: number, holes: V2[][] = []) => {
    flat2(u0, u1, holes)
    out.hit.face([S.at(u0, -0.25), S.at(u1, -0.25), S.at(u1, TOP), S.at(u0, TOP)])
  }
  const flat2 = (u0: number, u1: number, holes: V2[][]) =>
    m.face([S.at(u0, -0.25), S.at(u1, -0.25), S.at(u1, TOP), S.at(u0, TOP)], WOOD, holes.map(h => h.map(q => S.at(q[0], q[1]))))
  // one row of small panes runs over all of it
  if (fine) for (const [a, b, n] of [[0.45, 4.62, 5], [4.62, 7.6, 4], [7.8, 10.56, 3], [10.62, 13.6, 4]]) pane(a, 3.24, b, 4.16, 0.012, { sashes: n, bars: [6, 8], fw: 0.05 }, 0.13 * n)
  if (!fine) {
    wall(4.62, mid)
    wall(dark, L)
    pane(n0, 0, 7.5, 3, 0.02, { sashes: 3, fw: 0.1 }, 0.3)
    return out
  }
  // two hidden skins above the ceiling, facing down as only such faces throw a shadow
  for (const e of [0.12, 0.32]) m.face([[0, 0.05, TOP + e], [0, D + 0.4, TOP + e], [L, D + 0.4, TOP + e], [L, 0.05, TOP + e]], PALE)
  // inner side of the front
  const shift = o.right.map(b => ({ ...b, c: b.c + mid })),
    inside: V2[] = [...arcade(mid, o.left, 8), ...arcade(L, shift, 10).slice(1), [L, TOP], [0, TOP]]
  inside.splice(1 + o.left.length * 11, 0, [mid, shift[0].foot])
  m.face(inside.map(q => F.at(q[0], q[1], -t)).reverse(), PALE)

  // ---- the walls across the passage at both ends, half of each: the neighbours build the other half
  const across = (s: 0 | 1, k: number, y0: number, spring: number) => {
    const x = s ? L - k : k,
      f = s ? new Face([x, D, 0], [-1, 0, 0]) : new Face([x, 0, 0], [1, 0, 0]),
      at = (y: number, z: number, d = 0) => f.at(s ? D - y : y, z, d),
      y1 = 3.12,
      arc = bow((y0 + y1) / 2, spring, (y1 - y0) / 2, 180, 0, 12),
      ring = [[0, spring] as V2, ...arc, [D, spring] as V2, [D, TOP] as V2, [0, TOP] as V2].map(q => at(q[0], q[1]))
    m.face(s ? ring.reverse() : ring, PALE)
    for (let i = 0; i + 1 < arc.length; i++) {
      const q = [at(...arc[i]), at(...arc[i], -k), at(...arc[i + 1], -k), at(...arc[i + 1])]
      m.face(s ? q.reverse() : q)
    }
    // the pier beside the shops, with a plain cap
    const c = s ? L - k / 2 : k / 2
    box(m, [c, (y1 + D) / 2, -0.25], k, D - y1, spring + 0.25, 0, PALE)
    box(m, [c + (s ? -0.02 : 0.02), (y1 + D) / 2 - 0.02, spring - 0.08], k + 0.04, D - y1 + 0.04, 0.08, 0, PALE, true)
    box(out.hit, [c, (y1 + D) / 2, -0.25], k, D - y1, spring + 0.25, 0, 'plain')
  }
  across(0, 0.42, 1, 1.7)
  across(1, 0.46, 0.95, 2.14)

  // ---- wood round the windows: a sill of dark stone, a beam, posts
  const strip = (u0: number, v0: number, u1: number, v1: number, d: number, p: Paint = BEAM) => bar(m, S, u0, v0, u1, v1, 0, d, p)
  for (const [a, b] of [[0.4, 4.52], [7.8, 10.45]]) strip(a, 0.5, b, 0.62, 0.06, { mat: 'stone', tint: '#2f2a27' })
  for (const [a, b] of [[0.42, 4.62], [4.62, 7.68], [7.74, 10.56], [10.62, 13.61]]) strip(a, 3, b, 3.21, 0.05)
  for (const u of [4.62, 6.7, 7.6, 10.5]) strip(u, 0, u + 0.14, 3, 0.03)
  // the niche
  wall(4.62, mid, [[[n0, -0.25], [n1, -0.25], [n1, n2], [n0, n2]]])
  const b = D + deep
  m.paint(WOOD)
  m.face([[n0, D, -0.25], [n0, b, -0.25], [n0, b, n2], [n0, D, n2]])
  m.face([[n1, b, -0.25], [n1, D, -0.25], [n1, D, n2], [n1, b, n2]])
  m.face([[n0, b, -0.25], [n1, b, -0.25], [n1, b, n2], [n0, b, n2]])
  m.face([[n0, D, n2], [n0, b, n2], [n1, b, n2], [n1, D, n2]], tone(PALE, 0.9))
  m.face([[n0, D - 0.02, 0.05], [n1, D - 0.02, 0.05], [n1, b, 0.05], [n0, b, 0.05]], MARBLE)
  m.face([[n0, D - 0.02, -0.2], [n1, D - 0.02, -0.2], [n1, D - 0.02, 0.05], [n0, D - 0.02, 0.05]])
  const door = new Face([0, b, 0], [0, -1, 0]),
    c = (n0 + n1) / 2
  for (const s of [0, 1]) {
    const u = s ? c + 0.01 : n0 + 0.08
    out.panes.add(door, u, 0.06, u + 0.84, 2.3, LIP, { w: 0.84, h: 2.24, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: FRAME, fw: 0.11, deep: 0.05, arch: 0, room: 'shop' }, 0.35 + s * 0.2)
    door.block(m, c + (s ? 0.06 : -0.09), 0.95, c + (s ? 0.09 : -0.06), 1.45, 0.04, 0.07, { mat: 'metal', tint: '#a98f55' })
  }
  out.panes.add(door, n0 + 0.08, 2.4, n1 - 0.08, 2.95, LIP, { w: 1.7, h: 0.55, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: FRAME, fw: 0.07, deep: 0.05, arch: 0, room: 'shop' }, 0.6)
  m.face([[c - 0.11, D + 0.36, n2 - 0.01], [c - 0.11, D + 0.58, n2 - 0.01], [c + 0.11, D + 0.58, n2 - 0.01], [c + 0.11, D + 0.36, n2 - 0.01]], { mat: 'glow', tint: '#ffd79c' })
  out.hit.face([[n0, b, -0.25], [n1, b, -0.25], [n1, b, n2], [n0, b, n2]])
  // a narrow window beside it
  pane(6.95, 0.62, 7.52, 3, 0.012, { fw: 0.06 }, 0.72)
  strip(6.9, 0.5, 7.57, 0.62, 0.06, { mat: 'stone', tint: '#2f2a27' })
  S.panel(m, 6.86, -0.25, 7.6, 0.5, 0.012, MARBLE)

  // ---- behind the right arch the front is shut: panelled wood with a door in it
  wall(dark, L)
  const panel = (u0: number, v0: number, u1: number, v1: number) => {
    strip(u0, v0, u1, v1, 0.02)
    S.panel(m, u0 + 0.07, v0 + 0.07, u1 - 0.07, v1 - 0.07, 0.024, tone(WOOD, 0.8))
  }
  for (const [u0, u1] of [[10.72, 11.5], [12.92, 13.55]]) {
    panel(u0, 0.12, u1, 1.1)
    panel(u0, 1.2, u1, 2.9)
  }
  for (const [u0, u1] of [[11.62, 12.2], [12.22, 12.8]]) {
    panel(u0, 0.06, u1, 0.98)
    strip(u0, 1.0, u1, 2.3, 0.02)
    pane(u0 + 0.08, 1.08, u1 - 0.08, 2.22, 0.026, { bars: [2, 4], room: 'dark', fw: 0.03 }, u0 % 1)
  }
  strip(11.58, 2.32, 12.84, 2.4, 0.04)
  S.block(m, 12.26, 0.98, 12.29, 1.4, 0.05, 0.08, { mat: 'metal', tint: '#a98f55' })
  houseNo(out, '26', 11.3, 2.05, -D + 0.03, 0.2)

  // ---- lanterns: small iron boxes with two lit panes
  const lantern = new Part(),
    l = lantern.m
  tube(l, [[0, 0, 0], [0, 0, 2.84 - TOP]], 0.012, 3, IRON)
  box(l, [0, 0, 2.76 - TOP], 0.24, 0.24, 0.05, 0, IRON, true)
  box(l, [0, 0, 2.81 - TOP], 0.12, 0.12, 0.05, 0, IRON)
  box(l, [0, 0, 2.47 - TOP], 0.2, 0.2, 0.29, 0, IRON, true)
  for (let i = 0; i < 4; i++) {
    const [x, y] = [[0, -1], [1, 0], [0, 1], [-1, 0]][i],
      side = new Face([x * 0.1, y * 0.1, 0], [x, y, 0])
    side.panel(l, -0.078, 2.5 - TOP, 0.078, 2.74 - TOP, 0.002, { mat: 'glow', tint: '#f4e3bd', k: 0.9 })
  }
  for (const u of [3.83, 8.4, 12.2]) out.put(lantern, [u, (t + D) / 2, TOP])
  return out
}
