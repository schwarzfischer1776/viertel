// The former Blücher barracks, Einsteinstraße 40–44: three wings of three storeys under hipped roofs, cream plaster over a dark red plinth, sandstone round
// every window. Axes and dormers were counted on an aerial photo and on street pictures. The eastern wing reaches into the next block in the north, where
// the surveyed one is hidden. Fences, gates and the porter's lodge are not modelled.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, tube } from '../../../../../kit/shapes.ts'
import { DARK, far, PANE, quad, side } from './bauteile.ts'
import { slabs } from './platten.ts'

/** Where the plinth ends, the lower edges of the sandstone frames, where the wall ends. Read off street pictures whose cameras were solved against the
 *  surveyed roofs: the eastern wing stands lower in its yard than the others. */
type Levels = { foot: number; rows: readonly number[]; top: number }
const WEST: Levels = { foot: 2.35, rows: [3.15, 6.15, 9.65], top: 12.72 },
  EAST: Levels = { foot: 1.35, rows: [2.1, 5.68, 9.22], top: 12.45 },
  O: V2 = [140, 210],
  Z = 60.69,
  at = (x: number, y: number): V2 => [x - O[0], y - O[1]],
  PLASTER: Paint = { mat: 'plaster', tint: '#ccc8b4', uv: 1.3 },
  PLINTH: Paint = { mat: 'brick', tint: '#5b3f3a', uv: 1.2 },
  SAND: Paint = { mat: 'stone', tint: '#a59b85' },
  TILE: Paint = { mat: 'roof-shingle', tint: '#554d45' },
  EAVE: Paint = { mat: 'paint', tint: '#8f8773' },
  LEAD: Paint = { mat: 'metal', tint: '#5f5d58' },
  /** Downpipes painted like the wall. */ PIPE: Paint = { mat: 'paint', tint: '#b5b09c' },
  SPACE = 3.03

/** A window with its frame, 1.35 by 2.25 m over all if nothing else is said: white casements with a bar across. Zero is the lower left corner of the frame. */
function window(fine: boolean, W = 1.35, H = 2.25, sashes = 2): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    e = 0.18,
    low = H < 1.5 // the ones under the eaves of the staircases have one row of panes
  if (!fine) {
    m.face(quad(f, 0, 0, W, H, 0.02), SAND)
    p.panes.add(
      f,
      e,
      e,
      W - e,
      H - e,
      0.04,
      { ...PANE, sashes, transom: low ? 0 : 0.77, bars: [1, low ? 1 : 3], frame: '#e6e6e0', fw: 0.1, room: 'dark' },
      0.4,
    )
    return p
  }
  for (const [u0, v0, u1, v1, d] of [
    [0, e, e, H - e, 0.04],
    [W - e, e, W, H - e, 0.04],
    [0, H - e, W, H, 0.04],
    [-0.05, 0, W + 0.05, e, 0.09],
  ])
    f.block(m, u0, v0, u1, v1, -0.16, d, SAND)
  p.panes.add(
    f,
    e,
    e,
    W - e,
    H - e,
    -0.12,
    { ...PANE, sashes, transom: low ? 0 : 0.77, bars: [1, low ? 1 : 3], frame: '#e6e6e0', fw: 0.08 },
    0.4,
  )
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
  p.panes.add(f, 0.28, 0.12, W - 0.28, H - 0.1, 0.02, { ...PANE, sashes: 2, transom: 0.6, frame: '#e6e6e0', fw: 0.08, room: 'dark' }, 0.3)
  // a narrow light sill, and lead dressed over the tiles below it
  f.block(m, 0.16, 0, W - 0.16, 0.1, 0, 0.1, { mat: 'paint', tint: '#c9c8bf' })
  m.face([[-0.8, -0.3, 0.03 - 0.3 * slope], [0.8, -0.3, 0.03 - 0.3 * slope], [0.8, 0.02, 0.03 + 0.02 * slope], [-0.8, 0.02, 0.03 + 0.02 * slope]], LEAD) // prettier-ignore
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
  const [x, y0] = [1.18, -0.36],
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
    'https://www.mapillary.com/app/?pKey=1211121374460209 (Morina, CC BY-SA 4.0)',
    'https://www.mapillary.com/app/?pKey=1958892381553045 (descilla, CC BY-SA 4.0): south front of the eastern wing',
    'https://www.mapillary.com/app/?pKey=1091574566425385 (Morina, CC BY-SA 4.0): the same from the other side',
    'Geobasis NRW: LoD2, orthophoto',
  ],
  at: [O[0], O[1]],
  bearing: 180,
  z: Z,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      r = random('barracks'),
      win = window(fine)
    /** One front with its windows at `us` (left edges of the frames) on every floor but where `skip` says no. */
    const front = (
      a: V2,
      b: V2,
      us: number[],
      skip: (u: number, k: number) => boolean = () => false,
      { foot: FOOT, rows, top }: Levels = WEST,
      more: (readonly [number, number, number, number, Part])[] = [],
    ): Face => {
      const f = side(a, b),
        L = far(a, b),
        list = us.flatMap(u => rows.map((z, k) => [u, z, k] as const)).filter(([u, , k]) => !skip(u, k)),
        hole = (u: number, z: number, w: number, h: number) => quad(f, u + 0.02, z + 0.02, u + w - 0.02, z + h - 0.02)
      // the plinth stands out by 5 cm and has to reach round the corners by as much
      m.face(quad(f, -0.05, -0.9, L + 0.05, FOOT, 0.05), PLINTH)
      m.face([f.at(-0.05, FOOT, 0.05), f.at(L + 0.05, FOOT, 0.05), f.at(L, FOOT + 0.05), f.at(0, FOOT + 0.05)], SAND)
      m.face(
        quad(f, 0, FOOT, L, top),
        PLASTER,
        fine ? [...list.map(([u, z]) => hole(u, z, 1.35, 2.25)), ...more.map(([u, z, w, h]) => hole(u, z, w, h))] : [],
      )
      for (const [u, z] of list) out.on(f, win, u, z)
      for (const [u, z, , , p] of more) out.on(f, p, u, z)
      if (fine) {
        f.block(m, 0, top - 0.32, L, top - 0.14, 0, 0.07, EAVE)
        out.stain('ledge', f, 0, top - 0.75, L, top - 0.32, 0.12)
        // slits of the basement in the plinth
        for (const u of us) if (r() < 0.6) f.block(m, u + 0.3, FOOT - 0.62, u + 1.05, FOOT - 0.22, 0.05, 0.07, DARK)
      }
      return f
    }
    /** A downpipe that bends out to the gutter. */
    const spout = (f: Face, u: number, top: number) =>
      tube(m, [f.at(u, 0.2, 0.12), f.at(u, top - 1.05, 0.12), f.at(u, top - 0.9, 0.15), f.at(u, top - 0.4, 0.44), f.at(u, top - 0.2, 0.5), f.at(u, top - 0.04, 0.5)], 0.055, 7, PIPE) // prettier-ignore
    /** A hipped roof over a rectangle a b c d (counter-clockwise, a b a long side), `hip` metres long at either end; 0 leaves a gable out. */
    const roof = (q: [V2, V2, V2, V2], ridge: number, hips: [number, number], over = 0.55, WALL = WEST.top) => {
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
      m.face(
        [...ring].reverse().map(([x, y, z]) => [x, y, z - 0.16] as V3),
        EAVE,
      )
      if (fine)
        tube(
          m,
          [
            [R0[0], R0[1], ridge + 0.02],
            [R1[0], R1[1], ridge + 0.02],
          ],
          0.11,
          6,
          TILE,
        )
      return { rise, over }
    }
    /** Dormers along one eaves line, `us` being their middles. */
    const dormers = (f: Face, us: number[], rise: number, over: number, WALL = WEST.top) => {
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
    const east = front(
      wb,
      wc,
      axes.map(u => u + 0.1).filter(u => u < 32.6 || u > 42.6),
    )
    front(wa, wb, [4.2, 6.95, 9.5])
    front(wc, wd, [3.3, 6.2, 9.2])
    const a = roof([wb, wc, wd, wa], 18.63, [7.2, 7.2])
    dormers(west, every(5.0, 5.155, 10), a.rise, a.over)
    dormers(
      east,
      every(5.2, 5.155, 10).filter(u => u < 31 || u > 44.5),
      a.rise,
      a.over,
    )
    for (const [s, f] of [
      [7, side(wa, wb)],
      [7, side(wc, wd)],
    ] as const)
      dormers(f, [s], a.rise, a.over)
    prism(out.hit, [wa, wb, wc, wd], -1, WEST.top)

    // ---- the southern wing, a little lower, with a middle that stands forward and holds the staircase
    const [sa, sb, sc, sd] = [at(126.83, 211.76), at(175.84, 226.92), at(173.26, 235.26), at(124.25, 220.11)],
      S = far(sa, sb),
      us = every(5.0, 2.93, 16).filter(u => u + 1.4 < S)
    const south = front(sa, sb, us, u => u > 18.6 && u < 27.2),
      north = front(
        sc,
        sd,
        us.map(u => u + 0.4),
      )
    front(sb, sc, [2.2, 5.1])
    const b = roof([sa, sb, sc, sd], 17.05, [0, 4.6], 0.5)
    dormers(
      south,
      every(6.3, 5.2, 9).filter(u => u < S - 3),
      b.rise,
      b.over,
    )
    dormers(north, every(4.5, 5.2, 8), b.rise, b.over)
    prism(out.hit, [sa, sb, sc, sd], -1, WEST.top)
    // five tall slits of glass between piers of sandstone, the door below
    south.block(m, 19.2, -0.5, 26.8, 10.1, 0, 0.45, PLASTER)
    south.block(m, 19.0, 10.1, 27.0, 10.35, 0, 0.75, SAND)
    south.block(m, 19.2, -0.5, 26.8, WEST.foot, 0.45, 0.5, PLINTH)
    for (let i = 0; i < 5; i++) {
      const u = 20.35 + i * 1.14
      south.block(m, u - 0.12, 5.1, u + 0.86, 9.4, 0.45, 0.5, SAND)
      out.panes.add(south, u, 5.25, u + 0.74, 9.25, 0.515, { ...PANE, bars: [2, 6], frame: '#dcdcd6', fw: 0.05, room: 'hall' }, i * 0.2)
    }
    south.block(m, 21.7, 0.6, 24.3, 4.1, 0.5, 0.62, SAND)
    out.panes.add(
      south,
      22.0,
      0.95,
      24.0,
      3.85,
      0.63,
      { ...PANE, sashes: 2, transom: 0.74, bars: [2, 3], frame: '#5a4a38', fw: 0.09, room: 'hall' },
      0.5,
    )
    for (let i = 0; i < 3; i++)
      for (const o of fine ? [m, out.hit] : [out.hit])
        south.block(o, 21.2 - i * 0.3, -0.4, 24.8 + i * 0.3, 0.92 - i * 0.17, 0.5, 1.5 + i * 0.32, o === m ? SAND : undefined)
    south.block(out.hit, 19.2, -1, 26.8, 10.35, -0.2, 0.5)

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
    m.face([up(ta, WEST.top), up(tb, WEST.top), up(m0, ridge - 0.1), up(deep, ridge - 0.1)], TILE)
    m.face([up(tc, WEST.top), up(td, WEST.top), up(deep, ridge - 0.1), up(m0, ridge - 0.1)], TILE)
    m.face([up(tb, WEST.top), up(tc, WEST.top), up(m0, ridge - 0.1)], PLASTER)
    prism(out.hit, [ta, tb, tc, td], -1, WEST.top)
    const flat = [at(153.09, 229.03), at(151.49, 234.2), at(134.62, 228.98), at(136.22, 223.81)]
    front(flat[1], flat[2], [2.4, 6.2, 10, 13.8], undefined, { ...WEST, top: 13.4 })
    for (const i of [0, 2]) m.face(quad(side(flat[i], flat[(i + 1) % 4]), 0, -0.9, far(flat[i], flat[(i + 1) % 4]), 13.4), PLASTER)
    m.face(flat.map(p => up(p, 13.4)), { mat: 'roof-flat', tint: '#8b867c' }) // prettier-ignore
    prism(out.hit, flat, -1, 13.4)
    box(m, [...at(149, 227.5), 13.2], 1.3, 1.1, 5.4, 0.3, { mat: 'brick', tint: '#7a4a3c' })
    // ---- the eastern wing beside the drive. Its axes were read off the solved aerial photo: 2.9 m apart, three of them staircases with
    // windows between the floors, fourteen dormers. What leads into the house on the side of the yard is left out on purpose (spec/RULES.md). The front to the street has five axes, the middle one wide, and two blind ones on the ground floor
    const [ea, eb, ec, ed] = [at(208.27, 206.22), at(224.47, 209.79), at(207.72, 285.84), at(191.53, 282.28)],
      E = far(ed, ea),
      stairs = [6.2, 20.7, 55.4],
      row = every(3.35, 2.896, 25).map(u => u - 0.675),
      free = (u: number) => stairs.every(s => Math.abs(u + 0.675 - s) > 1),
      small = window(fine, 1.35, 0.72),
      wide = window(fine, 1.95, 2.25, 3),
      yard = front(ed, ea, row.filter(free), (u, k) => u > 71 && !k, EAST, stairs.flatMap(s => [[s - 0.675, 3.7, 1.35, 2.25, win], [s - 0.675, 7.25, 1.35, 2.25, win], [s - 0.675, 10.85, 1.35, 0.72, small]] as const)), // prettier-ignore
      gable = front(ea, eb, [2.87, 5.45, 11.17, 13.72].map(u => u - 0.675), (u, k) => u < 6 && !k, EAST, EAST.rows.map(z => [8.3 - 0.975, z, 1.95, 2.25, wide] as const)), // prettier-ignore
      garden = front(eb, ec, row.map(u => E - u - 1.35).reverse(), (u, k) => u > E - 9 && k < 2, EAST)
    front(
      ec,
      ed,
      [2.87, 5.45, 11.17, 13.72].map(u => u - 0.675),
      undefined,
      EAST,
    )
    const c = roof([eb, ec, ed, ea], 18.87, [5.45, 5.3], 0.55, EAST.top),
      axes14 = every(5.95, 4.92, 14)
    dormers(yard, axes14, c.rise, c.over, EAST.top)
    dormers(
      garden,
      axes14.map(u => E - u),
      c.rise,
      c.over,
      EAST.top,
    )
    dormers(gable, [8.3], c.rise, c.over, EAST.top)
    prism(out.hit, [ea, eb, ec, ed], -1, EAST.top)
    if (fine) {
      // bars that hold the snow, on the slope just over the gutter
      for (const f of [yard, gable]) for (const v of [0.38, 0.52]) tube(m, [f.at(0.4, EAST.top + v, 0.55 - v / c.rise), f.at((f === yard ? E : far(ea, eb)) - 0.4, EAST.top + v, 0.55 - v / c.rise)], 0.018, 4, LEAD) // prettier-ignore
      for (const [f, u] of [
        [yard, 0.25],
        [yard, 22.2],
        [yard, 48.4],
        [yard, 71.4],
        [yard, E - 0.25],
        [gable, 16.35],
      ] as [Face, number][])
        spout(f, u, EAST.top)
      box(m, [...at(212.75, 231.4), 16.9], 0.95, 2.1, 1.35, 0.217, { mat: 'metal', tint: '#c3bfb2' })
      for (const [x, y, z] of [[211.3, 231, 18.8], [208.9, 241.8, 18.8], [214.1, 219.9, 18.3], [216.2, 217.8, 17.2], [207.1, 249.6, 18.8]]) lathe(m, [...at(x, y), z - 0.7] as V3, [[0.13, 0], [0.13, 0.75], [0.2, 0.8], [0.18, 1.0], [0, 1.08]], 8, { mat: 'metal', tint: '#8d8f8c' }) // prettier-ignore
    }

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
        spout(f, u, WEST.top)
      // on the ridge of the western wing three hoods, a chimney with two flues and small vents, each on the slope it stands on (orthophoto)
      const [e0, e1] = [mid(wa, wb), mid(wc, wd)],
        l = far(e0, e1),
        ax: V2 = [(e1[0] - e0[0]) / l, (e1[1] - e0[1]) / l],
        slopeAt = (x: number, y: number): V3 => {
          const [px, py] = at(x, y),
            [dx, dy] = [px - e0[0], py - e0[1]],
            [along, off] = [dx * ax[0] + dy * ax[1], Math.abs(dx * ax[1] - dy * ax[0])]
          return [px, py, Math.min(18.63 - off * a.rise, WEST.top + ((along + 0.55) * (18.63 - WEST.top)) / 7.75)]
        },
        HOOD: Paint = { mat: 'metal', tint: '#9a9d9b' }
      for (const [x, y] of [
        [125.6, 189.2],
        [125.7, 185.7],
        [126.4, 183],
      ]) {
        // prettier-ignore
        const [px, py, z] = slopeAt(x, y)
        lathe(m, [px, py, z - 0.4], [[0.16, 0], [0.16, 1.05], [0.3, 1.1], [0.27, 1.32], [0, 1.44]], 10, HOOD) // prettier-ignore
      }
      for (const [x, y] of [
        [122.6, 195.6],
        [128.2, 188.1],
        [125.6, 196.6],
        [129.6, 184.2],
        [126.4, 180.8],
        [121.1, 201],
        [124.8, 198.4],
      ]) {
        // prettier-ignore
        const [px, py, z] = slopeAt(x, y)
        lathe(m, [px, py, z - 0.2], [[0.06, 0], [0.06, 0.55], [0.09, 0.56], [0, 0.62]], 7, HOOD) // prettier-ignore
      }
      const [px, py, z] = slopeAt(125.35, 179.85)
      box(m, [px, py, z - 0.6], 1.35, 0.82, 2.15, 0.3, { mat: 'brick', tint: '#6d5648' })
      box(m, [px, py, z + 1.55], 1.5, 0.96, 0.12, 0.3, SAND, true)
      for (const s of [-0.33, 0.33]) lathe(m, [px + s * 0.955, py + s * 0.295, z + 1.67], [[0.14, 0], [0.12, 0.28], [0.09, 0.28], [0.09, 0.05]], 8, DARK) // prettier-ignore
      // the pavement and the parking bay before the barracks
      slabs(m, out.hit, (x, y, h) => [x - O[0], y - O[1], h - Z], true)
    }
    return out
  },
})
