// The former Blücher barracks, Einsteinstraße 40–44: two wings of three storeys under hipped roofs, cream plaster over a dark red plinth, sandstone round
// every window. Axes and dormers were counted on an aerial photo and on street pictures. Fences and gates are not modelled.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, tube } from '../../../../../kit/shapes.ts'
import { DARK, far, PANE, quad, side } from './bauteile.ts'

const O: V2 = [140, 210],
  at = (x: number, y: number): V2 => [x - O[0], y - O[1]],
  PLASTER: Paint = { mat: 'plaster', tint: '#c9c4ab', uv: 1.3 },
  PLINTH: Paint = { mat: 'brick', tint: '#5b3f3a', uv: 1.2 },
  SAND: Paint = { mat: 'stone', tint: '#a59b85' },
  TILE: Paint = { mat: 'roof-tile', tint: '#54463f' },
  EAVE: Paint = { mat: 'paint', tint: '#8f8773' },
  LEAD: Paint = { mat: 'metal', tint: '#5f5d58' },
  FOOT = 2.95,
  /** Lower edges of the sandstone frames. */ ROWS = [3.65, 7.15, 10.4],
  WALL = 12.72,
  SPACE = 3.03

/** A window with its frame: 1.35 by 2.2 m over all, white casements with a bar across. Zero is the lower left corner of the frame. */
function window(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    [W, H, e] = [1.35, 2.2, 0.18]
  if (!fine) {
    m.face(quad(f, 0, 0, W, H, 0.02), SAND)
    p.panes.add(f, e, e, W - e, H - e, 0.04, { ...PANE, sashes: 2, transom: 0.68, bars: [1, 2], frame: '#dcdcd6', fw: 0.09, room: 'dark' }, 0.4)
    return p
  }
  for (const [u0, v0, u1, v1, d] of [
    [0, e, e, H - e, 0.04],
    [W - e, e, W, H - e, 0.04],
    [0, H - e, W, H, 0.04],
    [-0.05, 0, W + 0.05, e, 0.09],
  ])
    f.block(m, u0, v0, u1, v1, -0.16, d, SAND)
  p.panes.add(f, e, e, W - e, H - e, -0.12, { ...PANE, sashes: 2, transom: 0.68, bars: [1, 2], frame: '#dcdcd6', fw: 0.055 }, 0.4)
  p.stain('sill', f, 0, -0.8, W, -0.02, 0.5)
  return p
}
/** A dormer with a flat lid that slopes a little to the front. Zero is on the slope of the roof, at the foot of its window. */
function dormer(slope: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([-0.75, 0, 0], [0, -1, 0]),
    [W, H] = [1.5, 1.15],
    /** How far back until the roof has climbed to height h. */ back = (h: number) => h / slope
  m.face(quad(f, 0, -0.1, W, H), LEAD)
  p.panes.add(f, 0.28, 0.12, W - 0.28, H - 0.1, 0.02, { ...PANE, sashes: 2, transom: 0.6, frame: '#dcdcd6', fw: 0.07, room: 'dark' }, 0.3)
  const b = back(H + 0.12)
  for (const s of [-1, 1]) {
    const x = 0.75 * s,
      e: V3[] = [
        [x, 0, -0.1],
        [x, 0, H],
        [x, back(H), H],
      ]
    m.face(s > 0 ? [e[0], e[2], e[1]] : e, LEAD)
  }
  const [x, y0] = [0.98, -0.32],
    lid = (z: number): V3[] => [
      [-x, y0, H - 0.02 + z],
      [x, y0, H - 0.02 + z],
      [x, b, H + 0.14 + z],
      [-x, b, H + 0.14 + z],
    ]
  m.face(lid(0.09), { mat: 'roof-flat', tint: '#6f6a62' })
  if (!fine) return p
  m.face([...lid(0)].reverse(), LEAD)
  const [l, h] = [lid(0), lid(0.09)]
  for (let i = 0; i < 4; i++) if (i !== 2) m.face([l[i], l[(i + 1) % 4], h[(i + 1) % 4], h[i]], LEAD)
  return p
}

export default landmark({
  title: 'Ehemalige Blücher-Kaserne, Einsteinstraße 40–44',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Mensa_II_und_Mathematisches_Institut_--_2014_--_8257.jpg',
    'https://www.mapillary.com/app/?pKey=1211121374460209',
    'Geobasis NRW: LoD2, orthophoto',
  ],
  at: [O[0], O[1]],
  bearing: 180,
  z: 60.69,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      r = random('barracks'),
      win = window(fine)
    /** One front with its windows at `us` (left edges of the frames) on every floor but where `skip` says no. */
    const front = (a: V2, b: V2, us: number[], skip: (u: number, k: number) => boolean = () => false, top = WALL): Face => {
      const f = side(a, b),
        L = far(a, b),
        list = us.flatMap(u => ROWS.map((z, k) => [u, z, k] as const)).filter(([u, , k]) => !skip(u, k))
      m.face(quad(f, 0, -0.9, L, FOOT, 0.05), PLINTH)
      m.face([f.at(0, FOOT, 0.05), f.at(L, FOOT, 0.05), f.at(L, FOOT + 0.05), f.at(0, FOOT + 0.05)], SAND)
      m.face(quad(f, 0, FOOT, L, top), PLASTER, fine ? list.map(([u, z]) => quad(f, u + 0.02, z + 0.02, u + 1.33, z + 2.18)) : [])
      for (const [u, z] of list) out.on(f, win, u, z)
      if (fine) {
        f.block(m, 0, top - 0.32, L, top - 0.14, 0, 0.07, EAVE)
        out.stain('ledge', f, 0, top - 1.2, L, top - 0.32, 0.4)
        // slits of the basement in the plinth
        for (const u of us) if (r() < 0.6) f.block(m, u + 0.3, 1.75, u + 1.05, 2.25, 0.05, 0.07, DARK)
      }
      return f
    }
    /** A hipped roof over a rectangle a b c d (counter-clockwise, a b a long side), `hip` metres long at either end; 0 leaves a gable out. */
    const roof = (q: [V2, V2, V2, V2], ridge: number, hips: [number, number], over = 0.55) => {
      const [a, b, c, d] = q,
        mid = (p: V2, s: V2): V2 => [(p[0] + s[0]) / 2, (p[1] + s[1]) / 2],
        [e0, e1] = [mid(d, a), mid(b, c)],
        L = far(e0, e1),
        u: V2 = [(e1[0] - e0[0]) / L, (e1[1] - e0[1]) / L],
        n: V2 = [u[1], -u[0]],
        half = far(a, d) / 2,
        rise = (ridge - WALL) / (half + over),
        out3 = (p: V2, k: number, s: number, z: number): V3 => [p[0] + u[0] * k + n[0] * s, p[1] + u[1] * k + n[1] * s, z],
        [k0, k1] = hips.map(h => (h ? over : 0)),
        low = WALL - 0.02,
        [A, B, C, D] = [out3(a, -k0, over, low), out3(b, k1, over, low), out3(c, k1, -over, low), out3(d, -k0, -over, low)],
        R0 = out3(e0, hips[0], 0, ridge),
        R1 = out3(e1, -hips[1], 0, ridge)
      m.face([A, B, R1, R0], TILE)
      m.face([C, D, R0, R1], TILE)
      if (hips[0]) m.face([D, A, R0], TILE)
      if (hips[1]) m.face([B, C, R1], TILE)
      const ring = [A, B, C, D]
      for (let i = 0; i < 4; i++) {
        const [p, s] = [ring[i], ring[(i + 1) % 4]]
        if ((i === 1 && !hips[1]) || (i === 3 && !hips[0])) continue
        m.face([[p[0], p[1], p[2] - 0.16], [s[0], s[1], s[2] - 0.16], s, p], LEAD)
      }
      m.face([...ring].reverse().map(([x, y, z]) => [x, y, z - 0.16] as V3), EAVE)
      if (fine) tube(m, [[R0[0], R0[1], ridge + 0.02], [R1[0], R1[1], ridge + 0.02]], 0.11, 6, TILE)
      return { rise, over }
    }
    /** Dormers along one eaves line, `us` being their middles. */
    const dormers = (f: Face, us: number[], rise: number, over: number) => {
      const p = dormer(rise, fine),
        up = 0.95,
        d = over - up / rise
      for (const u of us) out.on(f, p, u, WALL + up, d)
    }
    const every = (from: number, step: number, n: number) => Array.from({ length: n }, (_, i) => from + step * i)

    // ---- the western wing
    const [wa, wb, wc, wd] = [at(123.38, 175.32), at(136.82, 179.48), at(120.08, 233.57), at(106.64, 229.41)],
      axes = every(3.2 - 0.675, SPACE, 17),
      west = front(wd, wa, axes),
      L = far(wb, wc)
    // in the east the other wing meets it
    const east = front(wb, wc, axes.map(u => u + 0.1).filter(u => u < 32.6 || u > 42.6))
    front(wa, wb, [4.2, 6.95, 9.5])
    front(wc, wd, [3.3, 6.2, 9.2])
    const a = roof([wb, wc, wd, wa], 18.63, [7.2, 7.2])
    dormers(west, every(5.0, 5.155, 10), a.rise, a.over)
    dormers(east, every(5.2, 5.155, 10).filter(u => u < 31 || u > 44.5), a.rise, a.over)
    for (const [s, f] of [
      [7, side(wa, wb)],
      [7, side(wc, wd)],
    ] as const)
      dormers(f, [s], a.rise, a.over)
    prism(out.hit, [wa, wb, wc, wd], -1, WALL)

    // ---- the southern wing, a little lower, with a middle that stands forward and holds the staircase
    const [sa, sb, sc, sd] = [at(126.83, 211.76), at(175.84, 226.92), at(173.26, 235.26), at(124.25, 220.11)],
      S = far(sa, sb),
      us = every(5.0, 2.93, 16).filter(u => u + 1.4 < S)
    const south = front(sa, sb, us, u => u > 18.6 && u < 27.2),
      north = front(sc, sd, us.map(u => u + 0.4))
    front(sb, sc, [2.2, 5.1])
    const b = roof([sa, sb, sc, sd], 17.05, [0, 4.6], 0.5)
    dormers(south, every(6.3, 5.2, 9).filter(u => u < S - 3), b.rise, b.over)
    dormers(north, every(4.5, 5.2, 8), b.rise, b.over)
    prism(out.hit, [sa, sb, sc, sd], -1, WALL)
    // five tall slits of glass between piers of sandstone, the door below
    south.block(m, 19.2, -0.5, 26.8, 10.6, 0, 0.45, PLASTER)
    south.block(m, 19.0, 10.6, 27.0, 10.85, 0, 0.75, SAND)
    south.block(m, 19.2, -0.5, 26.8, FOOT, 0.45, 0.5, PLINTH)
    for (let i = 0; i < 5; i++) {
      const u = 20.35 + i * 1.14
      south.block(m, u - 0.12, 5.6, u + 0.86, 9.9, 0.45, 0.5, SAND)
      out.panes.add(south, u, 5.75, u + 0.74, 9.75, 0.515, { ...PANE, bars: [2, 6], frame: '#dcdcd6', fw: 0.05, room: 'hall' }, i * 0.2)
    }
    south.block(m, 21.7, 0.6, 24.3, 4.1, 0.5, 0.62, SAND)
    out.panes.add(south, 22.0, 0.95, 24.0, 3.85, 0.63, { ...PANE, sashes: 2, transom: 0.74, bars: [2, 3], frame: '#5a4a38', fw: 0.09, room: 'hall' }, 0.5)
    if (fine) for (let i = 0; i < 3; i++) south.block(m, 21.2 - i * 0.3, -0.4, 24.8 + i * 0.3, 0.92 - i * 0.17, 0.5, 1.5 + i * 0.32, SAND)

    // ---- behind it a short wing and a lower house with a flat roof and a tall chimney
    const [ta, tb, tc, td] = [at(173.26, 235.26), at(171.66, 240.44), at(163.41, 237.89), at(165.01, 232.71)]
    front(ta, tb, [2.0])
    front(tb, tc, [2.0, 5.2])
    front(tc, td, [2.0])
    const ridge = 17.05
    const mid = (p: V2, q: V2): V2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2],
      [m0, m1] = [mid(tb, tc), mid(ta, td)],
      up = (p: V2, z: number): V3 => [p[0], p[1], z],
      deep: V2 = [m1[0] + (m1[0] - m0[0]) * 0.75, m1[1] + (m1[1] - m0[1]) * 0.75]
    m.face([up(ta, WALL), up(tb, WALL), up(m0, ridge - 0.1), up(deep, ridge - 0.1)], TILE)
    m.face([up(tc, WALL), up(td, WALL), up(deep, ridge - 0.1), up(m0, ridge - 0.1)], TILE)
    m.face([up(tb, WALL), up(tc, WALL), up(m0, ridge - 0.1)], PLASTER)
    prism(out.hit, [ta, tb, tc, td], -1, WALL)
    const flat = [at(153.09, 229.03), at(151.49, 234.2), at(134.62, 228.98), at(136.22, 223.81)]
    prism(m, flat, -0.9, 13.4, { mat: 'plaster', tint: '#b9b5a4' }, { mat: 'roof-flat', tint: '#8b867c' })
    prism(out.hit, flat, -1, 13.4)
    const fl = side(flat[1], flat[2])
    for (const z of ROWS) for (const u of [2.4, 6.2, 10, 13.8]) out.on(fl, win, u, z)
    box(m, [...at(149, 227.5), 13.2], 1.3, 1.1, 5.4, 0.3, { mat: 'brick', tint: '#7a4a3c' })
    // pipes, vents and roof lights
    if (fine) {
      for (const [f, u] of [
        [west, 13.8],
        [west, 40.9],
        [west, 0.3],
        [west, 56.3],
        [south, 32.9],
        [south, S - 0.3],
        [east, L - 0.3],
        [east, 0.3],
      ] as [Face, number][])
        tube(m, [f.at(u, 0.2, 0.12), f.at(u, WALL - 0.3, 0.12), f.at(u, WALL - 0.05, 0.5)], 0.055, 6, LEAD)
      for (const [x, y, z] of [
        [119.8, 196, 18.6],
        [123.6, 188, 18.6],
        [126.4, 184.6, 17],
      ])
        lathe(m, [...at(x, y), z - 0.6] as V3, [[0.2, 0], [0.2, 1.1], [0.32, 1.15], [0.3, 1.45], [0, 1.6]], 8, { mat: 'metal', tint: '#9a9d9b' })
    }
    return out
  },
})
