// Three rows of flats from the 1950s between Hittorfstraße and Rottendorffweg, each house in a colour of its own: ochre, pale yellow, orange, rose.
// Entrances and staircases look east, balconies west. The fronts to Hittorfstraße were read from street pictures, the balconies from the air.
// With them the clinker house on the corner (eckhaus.ts), its fence, the white garden wall at the bend of Rottendorffweg, the garages in the yards
// (garagen.ts), and the signs of the cycle street (schilder.ts).
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, facing, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { DARK, far, PANE, quad, side, STEEL } from './bauteile.ts'
import { groundAt } from './boden.ts'
import { CORNER, corner } from './eckhaus.ts'
import { garages } from './garagen.ts'
import { cycleStreet, giveWay, notice, priority } from './schilder.ts'

const O: V2 = [45, 60],
  at = (x: number, y: number): V2 => [x - O[0], y - O[1]],
  BASE = 62.3
const WHITE: Paint = { mat: 'paint', tint: '#d6d6d1' },
  SHUTTER: Paint = { mat: 'paint', tint: '#a8a7a2' },
  PLINTH: Paint = { mat: 'concrete', tint: '#5d5853' },
  TILE: Paint = { mat: 'roof-tile', tint: '#47474a' },
  STACK: Paint = { mat: 'paint', tint: '#4d3f38' },
  PARAPET: Paint = { mat: 'paint', tint: '#c3c6c4' },
  LEAD: Paint = { mat: 'metal', tint: '#85898a' }
type Hole = { u: number; v: number; w: number; h: number; part: Part }
type House = {
  /** Corners from the south-east, counter-clockwise. */ ring: [V2, V2, V2, V2]
  /** Ground, eaves and ridge above sea level. */ z: number
  eaves: number
  ridge: number
  wall: string
  /** Left edges of the windows to the east from the south end, small and wide ones, and of the stair windows. */ small: number[]
  wide: number[]
  stairs: number[]
  /** To the west, from the north end: windows [from, width] and balconies [from, to]. */ west: [number, number][]
  balconies: [number, number][]
  /** Windows in the southern gable, from its left end. */ gable?: number[]
  /** Chimneys as shares of the ridge from south to north. */ stacks: number[]
}
/** A window in its white frame, with a hood over it and perhaps a shutter that has come down. */
function pane(w: number, h: number, shut: number, hood: boolean, fine: boolean, sashes = w > 1.5 ? 2 : 1): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    D = 0.17
  if (!fine) {
    p.panes.add(f, 0, 0, w, h, 0.02, { ...PANE, sashes, frame: '#e4e4df', fw: 0.12, room: 'home' }, 0.3)
    return p
  }
  m.paint(WHITE)
  m.face([f.at(0, 0, 0), f.at(0, 0, -D), f.at(0, h, -D), f.at(0, h, 0)])
  m.face([f.at(w, 0, -D), f.at(w, 0, 0), f.at(w, h, 0), f.at(w, h, -D)])
  m.face([f.at(0, h, -D), f.at(w, h, -D), f.at(w, h, 0), f.at(0, h, 0)])
  m.face([f.at(0, 0, 0), f.at(w, 0, 0), f.at(w, 0, -D), f.at(0, 0, -D)])
  if (shut < 1) p.panes.add(f, 0, 0, w, h * (1 - shut), -D, { ...PANE, sashes, frame: '#e4e4df', fw: 0.07, room: 'home' }, 0.4)
  if (shut > 0) {
    m.face(quad(f, 0, h * (1 - shut), w, h, -0.09), SHUTTER)
    m.face([f.at(0, h * (1 - shut), -D), f.at(w, h * (1 - shut), -D), f.at(w, h * (1 - shut), -0.09), f.at(0, h * (1 - shut), -0.09)].reverse(), SHUTTER)
  }
  for (const [u0, v0, u1, v1] of [
    [-0.07, 0, 0, h],
    [w, 0, w + 0.07, h],
  ])
    f.block(m, u0, v0, u1, v1, 0, 0.025, WHITE)
  f.block(m, -0.1, -0.07, w + 0.1, 0, -0.02, 0.07, WHITE)
  if (hood) f.block(m, -0.14, h, w + 0.14, h + 0.13, 0, 0.17, WHITE)
  else f.block(m, -0.07, h, w + 0.07, h + 0.06, 0, 0.025, WHITE)
  p.stain('sill', f, -0.1, -0.8, w + 0.1, -0.07, 0.5)
  return p
}
/** The way in, under a sheet of yellowed plastic. */
function door(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0])
  p.panes.add(f, 0, 0, 1.15, 2.05, fine ? -0.12 : 0.02, { ...PANE, transom: 0, bars: [1, 3], frame: '#6e5a47', fw: 0.13, room: 'dark' }, 0.6)
  if (!fine) return p
  for (const e of [
    [f.at(0, 0, 0), f.at(0, 0, -0.12), f.at(0, 2.05, -0.12), f.at(0, 2.05, 0)],
    [f.at(1.15, 0, -0.12), f.at(1.15, 0, 0), f.at(1.15, 2.05, 0), f.at(1.15, 2.05, -0.12)],
    [f.at(0, 2.05, -0.12), f.at(1.15, 2.05, -0.12), f.at(1.15, 2.05, 0), f.at(0, 2.05, 0)],
  ])
    m.face(e, WHITE)
  f.block(m, -0.5, 2.32, 1.65, 2.38, 0, 1.25, { mat: 'paint', tint: '#b6a468' })
  for (const u of [-0.45, 1.6]) tube(m, [f.at(u, 2.85, 0.02), f.at(u, 2.36, 1.15)], 0.014, 5, STEEL)
  f.block(m, -0.4, -0.35, 1.55, 0, 0, 1.1, PLINTH)
  f.block(m, -0.4, -0.35, 1.55, -0.17, 1.1, 1.42, PLINTH)
  return p
}
/** A balcony, half niche and half in the open, with a pale parapet. */
function balcony(w: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    [H, D, OUT] = [2.5, 1.05, 0.55]
  if (!fine) {
    m.face(quad(f, 0, 0.95, w, H, 0.01), DARK)
    m.face(quad(f, 0, -0.12, w, 0.95, 0.35), PARAPET)
    return p
  }
  const back: Paint = { mat: 'plaster', tint: '#9d978a' }
  m.face(quad(f, 0, 0, w, H, -D), back)
  m.face([f.at(0, 0, 0), f.at(0, 0, -D), f.at(0, H, -D), f.at(0, H, 0)], back)
  m.face([f.at(w, 0, -D), f.at(w, 0, 0), f.at(w, H, 0), f.at(w, H, -D)], back)
  m.face([f.at(0, H, -D), f.at(w, H, -D), f.at(w, H, 0), f.at(0, H, 0)], back)
  p.panes.add(f, 0.25, 0.05, 1.15, 2.2, -D + 0.02, { ...PANE, frame: '#e4e4df', fw: 0.09, room: 'home' }, 0.2)
  p.panes.add(f, 1.35, 0.85, w - 0.3, 2.2, -D + 0.02, { ...PANE, sashes: 2, frame: '#e4e4df', fw: 0.08, room: 'home' }, 0.7)
  f.block(m, -0.05, -0.16, w + 0.05, 0.0, -D, OUT, PARAPET)
  f.block(m, -0.05, 0.02, w + 0.05, 0.93, OUT - 0.07, OUT, PARAPET)
  for (const [a, b] of [
    [-0.05, 0.0],
    [w, w + 0.05],
  ])
    f.block(m, a, 0.02, b, 0.93, 0, OUT - 0.07, PARAPET)
  f.block(m, -0.07, 0.93, w + 0.07, 0.98, OUT - 0.1, OUT + 0.02, LEAD)
  return p
}

const HOUSES: House[] = [
  // Hittorfstraße 65, 63, 61
  {
    ring: [at(80.48, 66.84), at(79.3, 89.37), at(69.83, 88.87), at(71.01, 66.35)],
    z: 62.32, eaves: 71.91, ridge: 75.22, wall: '#bc8752',
    small: [4.35, 6.45, 13.35, 15.5], wide: [1.6, 18], stairs: [10.4],
    west: [[5.8, 2.2], [9.6, 2.2], [13.6, 2.2], [16.2, 1]], balconies: [[0.9, 4.4], [18.9, 22.3]],
    stacks: [0.2, 0.33, 0.78, 0.9],
  },
  {
    ring: [at(82.74, 52.12), at(81.97, 66.92), at(72.57, 66.43), at(73.34, 51.63)],
    z: 62.38, eaves: 71.93, ridge: 75.21, wall: '#cbbf9b',
    small: [0.45 - 0.3, 1.85 - 0.3, 6.85, 9.05], wide: [11.5], stairs: [4.15],
    west: [[0.7, 0.95], [7.2, 1.9]], balconies: [[2.4, 5.9], [10.1, 13.6]],
    stacks: [0.16, 0.28, 0.56, 0.78],
  },
  {
    ring: [at(83.53, 36.96), at(82.74, 52.12), at(73.34, 51.63), at(74.22, 36.57)],
    z: 62.38, eaves: 71.93, ridge: 75.2, wall: '#cbbf9b',
    small: [4.9, 7.0, 10.3, 12.4], wide: [1.25], stairs: [8.55],
    west: [[0.6, 1.9], [5.2, 1.9]], balconies: [[7.7, 11.1], [2.0 + 0.7, 5.0]],
    gable: [2.35], stacks: [0.22, 0.45, 0.74, 0.85],
  },
  // Rottendorffweg 46, 44, 42
  {
    ring: [at(42.74, 64.06), at(41.3, 83.19), at(31.9, 82.48), at(33.35, 63.35)],
    z: 62.57, eaves: 72.14, ridge: 75.47, wall: '#bb7f69',
    small: [4.2, 6.2, 11.2, 13.2], wide: [1.3, 15.6], stairs: [8.9],
    west: [[6, 2.7], [10.8, 2.7]], balconies: [[0.8, 4.2], [15.1, 18.6]],
    stacks: [0.2, 0.3, 0.72, 0.8],
  },
  {
    ring: [at(45.38, 49.44), at(44.21, 64.17), at(34.93, 63.47), at(36.1, 48.71)],
    z: 62.6, eaves: 72.17, ridge: 75.46, wall: '#c59b63',
    small: [1.4, 6.9, 9.0], wide: [11.6], stairs: [4.2],
    west: [[1.8, 1], [8.3, 2]], balconies: [[3.3, 7.0], [11.0, 14.4]],
    stacks: [0.15, 0.5, 0.62, 0.9],
  },
  {
    ring: [at(46.18, 39.32), at(45.38, 49.44), at(36.1, 48.71), at(36.82, 38.55)],
    z: 62.66, eaves: 72.14, ridge: 75.43, wall: '#c59b63',
    small: [1.2, 3.3, 8.2], wide: [], stairs: [5.8],
    west: [[1.2, 1.9]], balconies: [[4.2, 7.6]],
    gable: [2.2, 5.6], stacks: [0.35, 0.7],
  },
  // Rottendorffweg 52, 50
  {
    ring: [at(6.39, 62.16), at(4.9, 75.76), at(-4.04, 74.78), at(-2.54, 61.18)],
    z: 62.81, eaves: 72.58, ridge: 75.72, wall: '#b56c64',
    small: [3.4, 5.5], wide: [10.2], stairs: [7.8],
    west: [[6.5, 2.7], [10.7, 2.2]], balconies: [[1.5, 5]],
    stacks: [0.25, 0.7, 0.88],
  },
  {
    ring: [at(10.99, 39.8), at(8.5, 62.39), at(-0.66, 61.39), at(1.85, 38.73)],
    z: 62.83, eaves: 72.5, ridge: 75.76, wall: '#bb7f69',
    small: [4.3, 6.5, 12.6, 14.8], wide: [1.3, 18.8], stairs: [9.6],
    west: [[1.6, 2], [8.1, 2.3], [12, 2]], balconies: [[4, 8 - 0.3], [14.8, 19]],
    gable: [2.4], stacks: [0.12, 0.33, 0.55, 0.75, 0.92],
  },
]

/** A point on the ground, or `up` metres above it. */
const on = (x: number, y: number, up = 0): V3 => [x - O[0], y - O[1], groundAt(x, y) - BASE + up]
/** The white wall of the garden at the bend, 1.75 m high, with a grey foot and a cap of tiles, and the steps beside it. */
function garden(out: Part, fine: boolean) {
  const m = out.m,
    path = ([[36.24, 13.6], [35.75, 10], [35.12, 6], [34.75, 2.6]] as V2[]).map(q => on(...q)),
    h = 1.75
  sweep(m, path, [[0.12, 0.3], [0.12, h], [-0.12, h], [-0.12, 0.3]], 0, { mat: 'plaster', tint: '#cbc8bf', uv: 1.4 }, false)
  sweep(m, path, [[0.14, -0.4], [0.14, 0.32], [-0.14, 0.32], [-0.14, -0.4]], 0, { mat: 'concrete', tint: '#8b8a86' }, false)
  sweep(m, path, [[0.19, h - 0.01], [0.19, h + 0.04], [0, h + 0.13], [-0.19, h + 0.04], [-0.19, h - 0.01]], 0, { mat: 'roof-tile', tint: '#b9b2a6' }, false)
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]]
    box(out.hit, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.min(a[2], b[2]) - 0.3], Math.hypot(b[0] - a[0], b[1] - a[1]), 0.26, h + 0.4, Math.atan2(b[1] - a[1], b[0] - a[0]))
  }
  for (let i = 0; i < 3; i++) {
    const q = on(35.98 - i * 0.32, 15.52)
    box(m, [q[0], q[1], q[2] - 0.3], 0.36, 1.3, 0.3 + 0.16 * (i + 1), 0, { mat: 'brick', tint: '#6d4a3e' })
  }
  if (!fine) return
  // white paint runs grey under the cap and green over the foot
  for (let i = 0; i + 1 < path.length; i++) {
    const f = side([path[i + 1][0], path[i + 1][1]], [path[i][0], path[i][1]], Math.min(path[i][2], path[i + 1][2])),
      L = far([path[i][0], path[i][1]], [path[i + 1][0], path[i + 1][1]])
    out.stain('ledge', f, 0.05, h - 0.6, L - 0.05, h, 0.5, 0.135)
    out.stain('damp', f, 0.05, 0.3, L - 0.05, 0.8, 0.35, 0.135)
  }
}
/** Piers of clinker with a white fence between them, and a gate at the corner. */
function fence(out: Part, fine: boolean) {
  const m = out.m,
    line = (y: number): V2 => [82.98 + (y - 3.2) * 0.125, y],
    PIER: Paint = { mat: 'brick', tint: '#5f4b44' },
    turn = Math.atan2(1, 0.125)
  const spots: [y: number, w: number, h: number][] = [[16.45, 0.6, 1.3], [13.35, 0.4, 1.25], [10.75, 0.4, 1.05], [8.15, 0.4, 1.05], [5.55, 0.4, 1.05], [2.95, 0.4, 1.05]]
  for (const [y, w, h] of spots) {
    const q = on(...line(y))
    box(m, [q[0], q[1], q[2] - 0.3], w, 0.4, h + 0.3, turn, PIER)
    box(m, [q[0], q[1], q[2] + h], w + 0.07, 0.47, 0.05, turn, { mat: 'concrete', tint: '#77716a' })
  }
  for (let i = 0; i + 1 < spots.length; i++) {
    const [y1, w1] = spots[i],
      [y0, w0] = spots[i + 1],
      gate = i === 0,
      a = on(...line(y0 + w0 / 2)),
      b = on(...line(y1 - w1 / 2)),
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
      at = (t: number, up: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + up]
    if (gate) box(m, [mid[0], mid[1], mid[2] + 0.05], L, 0.035, 0.34, turn, WHITE)
    else box(m, [mid[0], mid[1], mid[2] - 0.3], L, 0.24, 0.62, turn, PIER)
    const [lo, hi] = gate ? [0.39, 1.14] : [0.38, 0.98]
    box(m, [mid[0], mid[1], mid[2] + lo], L, 0.03, 0.03, turn, WHITE)
    box(m, [mid[0], mid[1], mid[2] + hi], L, 0.03, 0.03, turn, WHITE)
    if (fine) for (let k = 1, n = Math.round(L / 0.12); k < n; k++) tube(m, [at(k / n, lo), at(k / n, hi)], 0.011, 4, WHITE)
    box(out.hit, [mid[0], mid[1], mid[2] - 0.3], L, 0.3, 1.4, turn)
  }
  // more fence out of sight of the solved picture: the wall runs on to the neighbour
  for (const [y, w, h] of spots) { const q = on(...line(y)); box(out.hit, [q[0], q[1], q[2] - 0.3], w, 0.4, h + 0.3, turn) }
}

export default landmark({
  title: 'Wohnzeilen an Hittorfstraße und Rottendorffweg',
  sources: [
    'https://www.mapillary.com/app/?pKey=1195043016032686',
    'https://www.mapillary.com/app/?pKey=905301775380242',
    'https://www.mapillary.com/app/?pKey=1694279020766125',
    'https://www.mapillary.com/app/?pKey=471572404965074',
    'https://www.mapillary.com/app/?pKey=1632327557954817',
    'https://www.mapillary.com/app/?pKey=1269789871756163',
    'https://www.mapillary.com/app/?pKey=470881190848847',
    'https://www.mapillary.com/app/?pKey=1132833654270728',
    'https://www.mapillary.com/app/?pKey=5767036136650925',
    'https://www.mapillary.com/app/?pKey=803582370711934',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Mensa_II_und_Mathematisches_Institut_--_2014_--_8257.jpg',
    'Geobasis NRW: LoD2, DOM1, orthophoto',
  ],
  at: [O[0], O[1]],
  bearing: 180,
  z: BASE,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      r = random('rows'),
      kept = new Map<string, Part>(),
      keep = (key: string, make: () => Part) => kept.get(key) ?? (kept.set(key, make()), kept.get(key)!),
      window = (w: number, h: number, hood = true) => {
        const shut = r.weighted([[0, 6], [0.35, 2], [0.75, 1], [1, 2]] as const)
        return keep(`${w} ${h} ${shut} ${hood}`, () => pane(w, h, shut, hood, fine))
      }
    // insulated and painted not long ago
    m.wear = 0.55
    for (const o of HOUSES) {
      const [a, b, c, d] = o.ring,
        g = o.z - BASE,
        e = o.eaves - BASE - 0.3,
        top = o.ridge - BASE,
        wall: Paint = { mat: 'plaster', tint: o.wall, uv: 1.6 },
        FOOT = g + 0.95,
        /** Sills of the three storeys. */ sills = [1.9, 4.75, 7.72].map(v => v + g)
      const front = (f: Face, L: number, list: Hole[]) => {
        m.face(quad(f, 0, g - 1.3, L, FOOT, -0.03), PLINTH)
        m.face(quad(f, 0, FOOT, L, e), wall, fine ? list.map(q => quad(f, q.u, Math.max(FOOT, q.v), q.u + q.w, q.v + q.h)) : [])
        for (const q of list) out.on(f, q.part, q.u, q.v)
        if (fine) out.stain('ledge', f, 0, e - 0.8, L, e, 0.35)
      }
      // ---- east: windows, staircases, doors
      const fe = side(a, b),
        LE = far(a, b),
        east: Hole[] = []
      for (const v of sills) {
        for (const u of o.small) if (u > 0.1 && u + 1.05 < LE) east.push({ u, v, w: 1, h: 1.35, part: window(1, 1.35) })
        for (const u of o.wide) if (u + 2.05 < LE) east.push({ u, v: v - 0.1, w: 2, h: 1.45, part: window(2, 1.45) })
      }
      for (const u of o.stairs) {
        const tall = keep('stairs', () => pane(0.95, 1.75, 0, false, fine)),
          low = keep('attic', () => pane(0.7, 0.7, 0, false, fine))
        for (const v of [3.12, 5.8]) east.push({ u, v: v + g, w: 0.95, h: 1.75, part: tall })
        east.push({ u: u + 0.12, v: 8.45 + g, w: 0.7, h: 0.7, part: low })
        const way = keep('door', () => door(fine))
        // the door reaches into the plinth
        fe.block(m, u - 0.32, g - 0.4, u + 1.07, g + 0.3, -0.02, 0.0, PLINTH)
        out.on(fe, way, u - 0.1, g + 0.3, 0.02)
      }
      front(fe, LE, east)
      // ---- west: windows and balconies
      const fw = side(c, d),
        LW = far(c, d),
        west: Hole[] = []
      for (const v of sills) {
        for (const [u, w] of o.west) if (u + w < LW) west.push({ u, v: v - 0.05, w, h: 1.45, part: window(w, 1.45, false) })
        for (const [p, q] of o.balconies) {
          const w = Math.min(q, LW - 0.4) - p
          west.push({ u: p, v: v - 0.85, w, h: Math.min(2.5, e - v + 0.84), part: keep(`balcony ${w.toFixed(2)}`, () => balcony(w, fine)) })
        }
      }
      front(fw, LW, west)
      // ---- gables
      for (const [f, L, south] of [
        [side(d, a), far(d, a), true],
        [side(b, c), far(b, c), false],
      ] as [Face, number, boolean][]) {
        const list: Hole[] = south && o.gable ? sills.flatMap(v => o.gable!.map(u => ({ u, v: v - 0.05, w: 1.45, h: 1.45, part: window(1.45, 1.45) }))) : []
        m.face(quad(f, 0, g - 1.3, L, FOOT, -0.03), PLINTH)
        m.face([f.at(0, FOOT), f.at(L, FOOT), f.at(L, e), f.at(L / 2, top - 0.12), f.at(0, e)], wall, fine ? list.map(q => quad(f, q.u, q.v, q.u + q.w, q.v + q.h)) : [])
        for (const q of list) out.on(f, q.part, q.u, q.v)
        if (fine && o.gable) {
          // the round window under the ridge
          const c0 = [L / 2, top - 2.1],
            ring = Array.from({ length: 20 }, (_, i) => f.at(c0[0] + 0.36 * Math.cos((i * Math.PI) / 10), c0[1] + 0.36 * Math.sin((i * Math.PI) / 10), 0.03)),
            hole = Array.from({ length: 20 }, (_, i) => f.at(c0[0] + 0.27 * Math.cos((i * Math.PI) / 10), c0[1] + 0.27 * Math.sin((i * Math.PI) / 10), 0.03))
          m.face(ring, WHITE, [hole])
          m.face(hole.map(([p, q, s]) => [p - f.n[0] * 0.015, q - f.n[1] * 0.015, s] as V3), { mat: 'paint', tint: '#6f777a' })
        }
      }
      // ---- roof: two planes that stand out a little, gutters, chimneys
      const over = 0.38,
        verge = 0.12,
        mid = (p: V2, q: V2): V2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2],
        [s, n] = [mid(d, a), mid(b, c)],
        len = far(s, n),
        along: V2 = [(n[0] - s[0]) / len, (n[1] - s[1]) / len],
        push = (p: V2, k: number): V2 => [p[0] + along[0] * k, p[1] + along[1] * k],
        [rs, rn] = [push(s, -verge), push(n, verge)]
      for (const [p, q, f, L] of [
        [a, b, fe, LE],
        [c, d, fw, LW],
      ] as [V2, V2, Face, number][]) {
        const half = far(s, a),
          drop = ((top - e) * over) / half,
          [p1, q1] = [push(p, p === a ? -verge : verge), push(q, q === b ? verge : -verge)],
          o3 = (x: V2, z: number): V3 => [x[0] + f.n[0] * over, x[1] + f.n[1] * over, z],
          [ra, rb] = p === a ? [rs, rn] : [rn, rs],
          z0 = e - drop + 0.12,
          upper: V3[] = [o3(p1, z0), o3(q1, z0), [rb[0], rb[1], top + 0.1], [ra[0], ra[1], top + 0.1]]
        m.face(upper, TILE)
        m.face([...upper].reverse().map(([x, y, z]) => [x, y, z - 0.12] as V3), { mat: 'wood', tint: '#5a4b40' })
        // edges
        for (let i = 0; i < 4; i++) {
          if (i === 2) continue
          const [x, y] = [upper[i], upper[(i + 1) % 4]]
          m.face([[x[0], x[1], x[2] - 0.12], [y[0], y[1], y[2] - 0.12], y, x], i ? { mat: 'paint', tint: '#4a4744' } : LEAD)
        }
        if (fine) {
          tube(m, [f.at(-verge, e - drop + 0.02, over + 0.07), f.at(L + verge, e - drop + 0.02, over + 0.07)], 0.065, 7, LEAD)
          tube(m, [f.at(p === a ? L - 0.35 : 0.3, g, 0.08), f.at(p === a ? L - 0.35 : 0.3, e - 0.35, 0.08), f.at(p === a ? L - 0.35 : 0.3, e - drop, over + 0.05)], 0.045, 6, LEAD)
        }
      }
      for (const t of o.stacks) {
        const [x, y] = [s[0] + (n[0] - s[0]) * t, s[1] + (n[1] - s[1]) * t]
        box(m, [x, y, top - 0.5], 0.95, 0.62, 1.45, Math.atan2(along[1], along[0]) + Math.PI / 2, STACK)
        if (fine) box(m, [x, y, top + 0.95], 1.08, 0.75, 0.07, Math.atan2(along[1], along[0]) + Math.PI / 2, { mat: 'concrete', tint: '#77736c' }, true)
      }
      prism(out.hit, o.ring, g - 1.3, o.eaves - BASE)
    }
    out.put(corner(fine), [CORNER.at[0] - O[0], CORNER.at[1] - O[1], CORNER.z - BASE], CORNER.turn)
    garden(out, fine)
    fence(out, fine)
    garages(out, at, on, BASE, fine)
    if (fine) {
      out.put(cycleStreet(), on(101.75, 36), facing(188))
      out.put(priority(), on(87.55, 31.7), facing(8))
      out.put(giveWay(), on(84.8, 18.4), facing(276))
      out.put(notice(), on(103.7, 35.8), facing(222))
    }
    return out
  },
})
