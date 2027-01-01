// The new physics tower beside Einsteinstraße: a five-cornered tower with round corners, belts of red-brown metal and a crown that hides the
// machines. The upper floors are clad; the lower ones still stand in scaffolding, as in the newest free photos.
// Block coordinates, heights above sea level.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, sweep, tube, type Random } from '../../../../../kit/shapes.ts'
import { barrier, far, grow, panels, plate, quad, rounded, scaffold, side, steps, STEEL, type Coat } from './teile.ts'

// Outline from OpenStreetMap way 1342194914, checked against the aerial picture; counter-clockwise from the south-west
const CORNERS: V2[] = [
    [45.62, -8.2],
    [70.15, -19.1],
    [77.25, 15.55],
    [54.55, 28.5],
    [44.5, 17.35],
  ],
  FOOT = 64.45,
  RAW_TOP = 78.8, // below this line the cladding is missing
  PITCH = 3.6, // from one belt to the next
  ROWS = 7,
  BELT = 1.32,
  CROWN = RAW_TOP + ROWS * PITCH, // 104.0
  RIM = 110.05
const RED: Coat = { mat: 'paint', tint: '#7d4038' },
  DARKRED: Coat = { mat: 'paint', tint: '#5d302b' },
  POST: Coat = { mat: 'paint', tint: '#2a3036' },
  RAW: Coat = { mat: 'concrete', tint: '#a19a8c' },
  ROOF: Coat = { mat: 'roof-flat', tint: '#a8aaa5' },
  GREY: Coat = { mat: 'metal', tint: '#b9bdbb' },
  WHITE: Coat = { mat: 'paint', tint: '#d9dbd6' }

/** The cellar of the tower: its roof lies level with the street above, and towards Domagkstraße a curved wall of raw concrete holds it. */
function base(out: Part, r: Random, fine: boolean) {
  const { m, hit } = out,
    TOP = 64.74,
    RAIL = 65.22,
    edge: V2[] = [
      [80, -18.4],
      [86, -15],
      [88.3, -12],
      [90.2, -9],
      [93.4, -4.6],
      [96.4, 0],
      [99.2, 5.2],
      [101.3, 10.25],
      [103, 15.3],
      [104.35, 21.1],
      [105.1, 25.6],
      [105.85, 30.3],
      [96, 29.7],
      [88.2, 29.1],
      [79.5, 28.9],
    ],
    ring: V2[] = [...edge, [79.8, 17.2], [76.6, 1], [72.6, -12], [71.5, -18.6]]
  m.face(
    ring.map(q => [q[0], q[1], TOP] as V3),
    { mat: 'roof-flat', tint: '#63666a' },
  )
  prism(hit, ring, 57, TOP)
  for (let i = 0; i + 1 < edge.length; i++) {
    const [a, b] = [edge[i], edge[i + 1]],
      f = side(a, b),
      l = far(a, b)
    panels(m, f, steps(0, l, Math.max(1, Math.round(l / 2.9))), [57.6, 60.5, 63.1, RAIL], RAW, r, fine)
    m.face([f.at(0, RAIL, 0), f.at(l, RAIL, 0), f.at(l, RAIL, -0.32), f.at(0, RAIL, -0.32)], { mat: 'metal', tint: '#8f9496' })
    m.face(quad(f, 0, TOP, l, RAIL, -0.32).reverse(), { mat: 'roof-flat', tint: '#4b4e51' })
    barrier(hit, a, b, TOP - 0.2, RAIL)
    if (fine) out.stain('ledge', f, 0, RAIL - 1.6, l, RAIL - 0.02, 0.8)
  }
  if (!fine) return
  // two rows of roof lights like little glass tents, and a shaft that is not covered yet
  for (const [x0, y0, x1, y1] of [
    [87.9, 0.1, 89.6, 2.9],
    [87.4, 5.6, 89.55, 8.45],
    [87.4, 8.55, 89.55, 11.4],
  ]) {
    const [cx, h] = [(x0 + x1) / 2, TOP + 0.38],
      glass: Coat = { mat: 'lacquer', tint: '#8fb3c6' },
      A: V3 = [cx, y0 + 0.9, h + 0.42],
      B: V3 = [cx, y1 - 0.9, h + 0.42],
      q: V3[] = [
        [x0, y0, h],
        [x1, y0, h],
        [x1, y1, h],
        [x0, y1, h],
      ]
    box(m, [cx, (y0 + y1) / 2, TOP], x1 - x0 + 0.12, y1 - y0 + 0.12, 0.38, 0, { mat: 'metal', tint: '#b4b9ba' })
    m.face([q[0], q[1], A], glass)
    m.face([q[1], q[2], B, A], glass)
    m.face([q[2], q[3], B], glass)
    m.face([q[3], q[0], A, B], glass)
    for (const [a, b] of [
      [q[0], A],
      [q[1], A],
      [q[2], B],
      [q[3], B],
      [A, B],
    ])
      tube(m, [a, b], 0.03, 4, WHITE)
  }
  box(m, [87.9, 14.05, TOP], 1.9, 5.2, 0.3, 0, RAW)
  m.face(
    [
      [87.1, 11.6, TOP + 0.31],
      [88.7, 11.6, TOP + 0.31],
      [88.7, 16.5, TOP + 0.31],
      [87.1, 16.5, TOP + 0.31],
    ],
    { mat: 'plaster', tint: '#15181a' },
  )
  // what builders leave on a roof
  box(m, [91.05, 8.6, TOP], 1.1, 4.2, 0.9, 0, { mat: 'paint', tint: '#dcded9' })
  box(m, [87.65, 23, TOP], 1.1, 3.2, 0.34, 0, { mat: 'wood', tint: '#c9b48a' })
  for (let k = 0; k < 4; k++)
    box(m, [94.95, 8.5 + k * 0.62, TOP], 2.7, 0.16, 0.16 + (k % 2) * 0.16, 0.02 * k, { mat: 'wood', tint: '#a98d62' })
  for (const [x, y, z, a] of [
    [107.4, 19.8, 59.5, 0.1],
    [107.2, 18.4, 59.5, 0.04],
    [106.9, 16.2, 59.45, -0.1],
  ]) {
    box(m, [x, y, z], 1.2, 0.9, 0.14, a, { mat: 'wood', tint: '#9b7f57' })
    // bricks in layers, every other one a little further in
    for (let k = 0; k < 11; k++)
      box(m, [x, y, z + 0.14 + k * 0.078], k % 2 ? 1.12 : 1.14, k % 2 ? 0.82 : 0.84, 0.074, a, {
        mat: 'plaster',
        tint: ['#9a5a45', '#8c4f3d', '#a4634c'][k % 3],
      })
    for (const s of [-0.3, 0.3])
      box(m, [x + s * Math.cos(a), y + s * Math.sin(a), z + 0.13], 0.03, 0.86, 0.87, a, { mat: 'paint', tint: '#3c4146' })
    box(hit, [x, y, z], 1.2, 0.9, 1, a)
  }
}

/** One site office: a white box of ribbed sheet, a door and a window in one short end, a window with a shutter in the other. */
function office(fine: boolean, l = 6.04, h = 2.78): Part {
  const out = new Part(),
    { m } = out,
    w = 2.42,
    body: Coat = { mat: 'paint', tint: '#c7cbc9' },
    frame: Coat = { mat: 'paint', tint: '#bfc4c3' }
  box(m, [0, 0, 0], w, l, h, 0, body)
  if (!fine) return out
  // the dark joint on which the next storey stands
  box(m, [0, 0, 0], w + 0.06, l + 0.06, 0.022, 0, { mat: 'paint', tint: '#6d7271' })
  for (const x of [-1, 1]) for (const y of [-1, 1]) box(m, [x * (w / 2 - 0.05), y * (l / 2 - 0.05), 0], 0.15, 0.15, h, 0, frame)
  for (const y of [-1, 1]) for (const z of [0, h - 0.18]) box(m, [0, y * (l / 2 - 0.04), z], w, 0.13, 0.18, 0, frame)
  for (const x of [-1, 1]) for (let k = 1; k < 14; k++) box(m, [x * (w / 2), -l / 2 + (k * l) / 14, 0.18], 0.05, 0.14, h - 0.36, 0, body)
  const s = side([-w / 2, -l / 2], [w / 2, -l / 2]),
    n = side([w / 2, l / 2], [-w / 2, l / 2])
  m.face(quad(s, 0.2, 0.2, 1.1, 2.24, 0.05), { mat: 'paint', tint: '#9aa3a6' })
  s.block(m, 0.98, 1.1, 1.04, 1.26, 0.05, 0.1, { mat: 'metal', tint: '#565b5d' })
  for (const [f, a, b] of [
    [s, 1.32, 2.2],
    [n, 0.55, 1.9],
  ] as const) {
    f.block(m, a - 0.06, 0.98, b + 0.06, 2.2, 0, 0.05, { mat: 'paint', tint: '#eceeec' })
    m.face(quad(f, a, 1.04, b, 2.0, 0.055), { mat: 'lacquer', tint: '#2b353c' })
    f.block(m, a - 0.06, 2.0, b + 0.06, 2.2, 0.05, 0.14, frame)
  }
  return out
}
/** The builders' yard across Domagkstraße: offices stacked three high with a gallery in front, a second row, and boxes along the kerb. */
function yard(out: Part, fine: boolean) {
  const { m, hit } = out,
    unit = office(fine),
    G: Coat = { mat: 'metal', tint: '#9aa0a1' },
    put = (x: number, y: number, z: number, turn: number, part = unit) => out.put(part, [x, y, z], turn)
  // fifteen offices; the row leans three degrees
  const a = -0.055,
    [cx, cy, z] = [131.15, 23.05, 58.8],
    at = (u: number, v: number): V2 => [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)]
  for (let s = 0; s < 3; s++) for (let k = -2; k <= 2; k++) put(...at(k * 2.45, 0), z + s * 2.78, a)
  box(hit, [cx, cy, 57.5], 12.3, 6.1, 10, a)
  const room = at(-7.7, -0.9)
  put(room[0], room[1], z, a, office(fine, 4.9, 4.2))
  box(hit, [room[0], room[1], 57.5], 2.9, 4.9, 5.5, a)
  for (const s of [1, 2]) {
    const g = at(0, -3.6),
      up = z + s * 2.78
    box(m, [g[0], g[1], up - 0.1], 12.3, 1.1, 0.08, a, G)
    if (!fine) continue
    for (const h of [0.5, 1])
      tube(
        m,
        [
          [...at(-6.1, -4.1), up + h],
          [...at(6.1, -4.1), up + h],
        ] as V3[],
        0.022,
        5,
        G,
      )
    for (let k = -5; k <= 5; k++)
      tube(
        m,
        [
          [...at(k * 1.22, -4.1), up - 0.1],
          [...at(k * 1.22, -4.1), up + 1],
        ] as V3[],
        0.02,
        5,
        G,
      )
  }
  if (fine) {
    for (const k of [-5, 0, 5])
      tube(
        m,
        [
          [...at(k * 1.22, -4.1), z],
          [...at(k * 1.22, -4.1), z + 5.6],
        ] as V3[],
        0.04,
        6,
        G,
      )
    // two flights of steel stairs at its eastern end
    for (const s of [0, 1]) {
      const [x0, x1] = s ? [10.2, 6.2] : [6.2, 10.2]
      for (const v of [-4.1, -3.2])
        tube(
          m,
          [
            [...at(x0, v), z + s * 2.78],
            [...at(x1, v), z + s * 2.78 + 2.78],
          ] as V3[],
          0.06,
          5,
          G,
        )
      for (let k = 1; k < 14; k++) {
        const q = at(x0 + ((x1 - x0) * k) / 14, -3.65)
        box(m, [q[0], q[1], z + s * 2.78 + (2.78 * k) / 14], 0.27, 0.9, 0.04, a, G)
      }
      tube(
        m,
        [
          [...at(x0, -4.1), z + s * 2.78 + 1],
          [...at(x1, -4.1), z + s * 2.78 + 3.82],
        ] as V3[],
        0.022,
        5,
        G,
      )
    }
    const q = at(10.4, -3.65)
    box(m, [q[0], q[1], z + 2.74], 1, 1, 0.08, a, G)
  }
  // the second row, one storey on a high floor, its doors look west
  const b = 0.19
  for (let k = 0; k < 7; k++) {
    const t = (k - 3) * 2.45
    put(144.7 - Math.sin(b) * -t * -1 + 0, 9.2 + Math.cos(b) * t, 59.1, b - Math.PI / 2)
  }
  box(hit, [144.7, 9.2, 57.5], 6.1, 17.2, 4.6, b)
  // stores along the kerb
  for (const [x, y, h, turn] of [
    [119.5, 15.8, 59.25, -0.06],
    [118.35, 9, 59.45, -0.13],
    [121.6, 31.2, 58.9, Math.PI / 2 - 0.02],
  ]) {
    put(x, y, h, turn)
    box(hit, [x, y, h - 1], 2.44, 6.04, 3.7, turn)
  }
}

export default landmark({
  title: 'Physics tower under construction',
  sources: [
    'https://www.openstreetmap.org/way/1342194914',
    'https://www.mapillary.com/app/?pKey=1428571758941299',
    'https://www.opengeodata.nrw.de/produkte/geobasis/lusat/akt/dop/dop_jp2_f10/',
  ],
  at: [0, 0],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      r = random('turm'),
      ring = rounded(CORNERS, [1.6, 2.6, 2.6, 2.8, 2.2], fine ? 7 : 2),
      n = ring.length,
      level = (q: readonly V2[], z: number) => q.map(c => [c[0], c[1], z] as V3)

    // ---- raw lower floors: walls of concrete with openings, and the edge of each floor
    const inner = grow(CORNERS, -0.45),
      raw = [FOOT - 0.8, 68.1, 71.7, 75.3, RAW_TOP]
    inner.forEach((a, i) => {
      const b = inner[(i + 1) % inner.length],
        f = side(a, b),
        l = far(a, b),
        k = Math.max(3, Math.round(l / 3.75)),
        us = steps(0, l, k)
      if (!fine) return m.face(quad(f, 0, raw[0], l, RAW_TOP), { ...RAW, k: 0.85 })
      const holes: [number, number, number, number][] = []
      for (let s = 0; s < 4; s++)
        for (let j = 0; j < k; j++) {
          if ((i * 3 + j) % 7 === 3) continue // closed bays: here the walls carry
          const v = raw[s] + (s ? 0.95 : 2)
          holes.push([us[j] + 0.35, v, us[j + 1] - 0.35, raw[s + 1] - 0.45])
        }
      panels(m, f, us, raw, RAW, r, fine, holes)
      for (const h of holes) {
        // a raw room behind the opening: reveal, and a dark wall some way back
        const d = -0.34
        m.face([f.at(h[0], h[1], d), f.at(h[0], h[1], 0), f.at(h[2], h[1], 0), f.at(h[2], h[1], d)].reverse(), { ...RAW, k: 0.9 })
        m.face([f.at(h[0], h[3], 0), f.at(h[0], h[3], d), f.at(h[2], h[3], d), f.at(h[2], h[3], 0)].reverse(), { ...RAW, k: 0.6 })
        m.face([f.at(h[0], h[1], d), f.at(h[0], h[1], 0), f.at(h[0], h[3], 0), f.at(h[0], h[3], d)].reverse(), { ...RAW, k: 0.75 })
        m.face([f.at(h[2], h[1], 0), f.at(h[2], h[1], d), f.at(h[2], h[3], d), f.at(h[2], h[3], 0)].reverse(), { ...RAW, k: 0.75 })
        if (h[1] > 75 || r() < 0.55)
          out.panes.add(
            f,
            h[0],
            h[1],
            h[2],
            h[3],
            d,
            {
              w: h[2] - h[0],
              h: h[3] - h[1],
              sill: 0,
              sashes: 3,
              transom: 0,
              bars: [1, 1],
              frame: '#2c3338',
              fw: 0.07,
              deep: 0.1,
              arch: 0,
              room: 'dark',
            },
            r(),
          )
        else m.face(quad(f, h[0], h[1], h[2], h[3], d), { mat: 'plaster', tint: '#2b2a28' })
      }
      for (const z of raw.slice(1, -1)) out.stain('ledge', f, 0.3, z - 1.1, l - 0.3, z - 0.05, 0.8)
    })
    // the broad foot on the east side
    const foot: V2[] = [
      [70.6, -15.5],
      [73.4, -12],
      [77.6, 1],
      [80.6, 12.5],
      [80.2, 16.6],
      [77.8, 17.6],
      [76, 14],
    ]
    plate(m, foot, FOOT - 0.8, 68.1, ROOF, { ...RAW, k: 0.92 })
    if (fine) {
      const p = [...foot].slice(1, 6).map(c => [c[0], c[1], 68.1] as V3)
      tube(
        m,
        p.map(q => [q[0], q[1], q[2] + 1.05]),
        0.024,
        5,
        STEEL,
      )
      tube(
        m,
        p.map(q => [q[0], q[1], q[2] + 0.55]),
        0.018,
        4,
        STEEL,
      )
      for (let i = 0; i + 1 < p.length; i++)
        for (const t of steps(0, 1, Math.max(1, Math.round(far([p[i][0], p[i][1]], [p[i + 1][0], p[i + 1][1]]) / 2))))
          tube(
            m,
            [
              [p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t, 68],
              [p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t, 69.15],
            ],
            0.022,
            4,
            STEEL,
          )
    }

    // ---- clad floors: belts with three ribs, strips of glass with dark posts between them
    const glass = grow(ring, -0.2),
      rib = (z: number, h: number): V2[] =>
        fine
          ? [
              [-0.24, 0],
              [0.02, 0],
              [0.1, 0.05],
              [0.1, h * 0.3],
              [0.03, h * 0.335],
              [0.03, h * 0.36],
              [0.1, h * 0.39],
              [0.1, h * 0.63],
              [0.03, h * 0.665],
              [0.03, h * 0.69],
              [0.1, h * 0.72],
              [0.1, h * 0.97],
              [0.03, h],
              [-0.24, h],
            ]
          : [
              [-0.24, 0],
              [0.08, 0],
              [0.08, h],
              [-0.24, h],
            ]
    for (let s = 0; s <= ROWS; s++) {
      const z = RAW_TOP + s * PITCH - 0.25
      m.wear = 0.3
      sweep(m, ring, rib(z, s === ROWS ? BELT + 0.4 : BELT), z, RED, true)
    }
    for (let i = 0; i < n; i++) {
      const a = glass[i],
        b = glass[(i + 1) % n],
        l = far(a, b),
        f = side(a, b),
        k = Math.max(1, Math.round(l / 1.24))
      for (let s = 0; s < ROWS; s++) {
        const v0 = RAW_TOP + s * PITCH - 0.25 + BELT - 0.05,
          v1 = RAW_TOP + (s + 1) * PITCH - 0.2
        if (!fine) {
          m.face(quad(f, 0, v0, l, v1), { mat: 'paint', tint: '#7e9097' })
          continue
        }
        for (let j = 0; j < k; j++) {
          const [u0, u1] = [(l * j) / k, (l * (j + 1)) / k]
          out.panes.add(
            f,
            u0,
            v0,
            u1,
            v1,
            0,
            {
              w: u1 - u0,
              h: v1 - v0,
              sill: 0,
              sashes: 1,
              transom: 0,
              bars: [1, 1],
              frame: '#2a3036',
              fw: 0.05,
              deep: 0.1,
              arch: 0,
              room: 'office',
            },
            Math.floor(r() * 9) / 9 + s * 0.01,
          )
          // posts only where a wall is straight; the round corners are glass with a joint
          const w = l > 1.5 ? 0.13 : 0.035
          f.block(m, u0 - w, v0, u0 + w, v1, 0, l > 1.5 ? 0.17 : 0.06, POST)
        }
      }
    }
    // a core behind the glass keeps daylight out, and another one behind the raw floors
    prism(m, grow(CORNERS, -1.2), FOOT, RAW_TOP, { mat: 'plaster', tint: '#33322f' })
    prism(m, grow(CORNERS, -4.5), RAW_TOP, CROWN - 0.3, { mat: 'plaster', tint: '#3a3c3d' })

    // ---- the crown: pipes all round, a red sheet behind them on the sides that look to the street
    const deck = CROWN + 0.55
    plate(m, grow(ring, -0.3), deck - 0.4, deck, ROOF)
    const walk = grow(ring, -1.5)
    for (let i = 0; i < n; i++) {
      const a = ring[i],
        b = ring[(i + 1) % n],
        l = far(a, b),
        mid: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
        closed = mid[1] > 15.2 || (mid[1] > 12 && mid[0] > 75)
      if (closed) {
        const [c, d] = [walk[i], walk[(i + 1) % n]],
          f = side(c, d),
          w = far(c, d)
        m.face(quad(f, 0, deck, w, RIM - 0.3), DARKRED)
        m.face(quad(f, 0, deck, w, RIM - 0.3, -0.05).reverse(), DARKRED)
        if (fine && w > 1.5)
          for (const u of steps(0, w, Math.round(w / 0.42)))
            f.block(m, u - 0.03, deck, u + 0.03, RIM - 0.3, 0, 0.05, { ...DARKRED, k: 1.12 })
      }
      if (fine) {
        const f = side(a, b),
          k = l > 2 ? Math.round(l / 2.48) : 0
        for (let j = 0; j < k; j++) {
          const u = (l * (j + 0.5)) / k
          box(m, f.at(u, deck, -0.3), 0.12, 0.16, RIM - deck, Math.atan2(f.t[1], f.t[0]), { ...RED, k: 0.85 })
          f.block(m, u - 0.05, deck + 2.6, u + 0.05, deck + 2.75, -1.5, -0.2, { ...RED, k: 0.8 })
        }
      }
    }
    const lines = fine ? [105.75, 106.5, 107.3, 108.2, 109.2] : [106, 107.6, 109.2]
    for (const z of lines) {
      const g = grow(ring, 0.02 + (RIM - z) * 0.01)
      tube(m, [...level(g, z), level(g, z)[0]], fine ? 0.13 : 0.2, fine ? 8 : 3, RED)
    }
    // the rail on top and the net below it
    const top = grow(ring, -0.05)
    tube(m, [...level(top, RIM + 1.05), level(top, RIM + 1.05)[0]], 0.075, fine ? 7 : 3, RED)
    sweep(
      m,
      top,
      [
        [-1.3, 0],
        [0.12, 0],
        [0.12, 0.22],
        [-1.3, 0.22],
      ],
      RIM - 0.12,
      { ...RED, k: 0.92 },
      true,
    )
    if (fine) {
      const net: Coat = { mat: 'metal', tint: '#c9ccc9' }
      for (const h of [0.35, 0.58, 0.81]) tube(m, [...level(top, RIM + h), level(top, RIM + h)[0]], 0.008, 3, net)
      for (let i = 0; i < n; i++) {
        const a = top[i],
          b = top[(i + 1) % n],
          l = far(a, b),
          k = l > 1.5 ? Math.round(l / 0.31) : 1
        for (let j = 0; j < k; j++) {
          const t = j / k,
            big = l > 1.5 ? j % 8 === 0 : i % 3 === 0,
            x = a[0] + (b[0] - a[0]) * t,
            y = a[1] + (b[1] - a[1]) * t
          tube(
            m,
            [
              [x, y, RIM + 0.08],
              [x, y, RIM + 1.05],
            ],
            big ? 0.03 : 0.007,
            big ? 5 : 3,
            net,
          )
        }
      }
    }
    // ---- on the roof: core, big fans, pipes, as in the aerial picture
    const concrete: Coat = { mat: 'concrete', tint: '#b3b4ae' }
    box(m, [60.6, 5.5, deck], 9.2, 17, 113.4 - deck, 0, concrete)
    box(m, [54.7, 5, deck], 2.6, 10, 112.2 - deck, 0, concrete)
    box(m, [57.4, 5.2, 113.4], 5.4, 8.4, 2.9, 0, WHITE)
    for (const [x, y, s] of [
      [49.8, 13.6, 4.2],
      [50, 7.6, 4.3],
      [50.6, 0, 3.9],
      [55.7, 17.2, 4.3],
      [61.2, 17.6, 4.2],
      [68.6, 14, 4.2],
    ]) {
      box(m, [x, y, deck + 0.9], s, s, 2.1, 0, WHITE)
      lathe(
        m,
        [x, y, deck + 3],
        [
          [s * 0.47, 0],
          [s * 0.44, 0.75],
          [s * 0.41, 0.75],
          [s * 0.41, 0.1],
          [0, 0.1],
        ],
        fine ? 28 : 8,
        GREY,
      )
      if (!fine) continue
      for (const [dx, dy] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        box(m, [x + dx * s * 0.42, y + dy * s * 0.42, deck], 0.16, 0.16, 0.95, 0, GREY)
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3,
          f = new Face([x, y, deck + 3.5], [0, 0, 1], [Math.cos(a), Math.sin(a), 0])
        m.face([f.at(0.25, -0.1, -0.05), f.at(s * 0.39, -0.16, -0.08), f.at(s * 0.39, 0.3, 0.1), f.at(0.25, 0.16, 0.06)], GREY)
      }
      lathe(
        m,
        [x, y, deck + 3.1],
        [
          [0.3, 0],
          [0.3, 0.45],
          [0, 0.5],
        ],
        12,
        GREY,
      )
      tube(
        m,
        [
          [x - s / 2, y, deck + 0.5],
          [x + s / 2, y, deck + 0.5],
        ],
        0.11,
        8,
        STEEL,
      )
    }
    for (const [x, y, w, d, h] of [
      [68.3, -3.6, 2.6, 5.4, 2.2],
      [69.2, 1.6, 2.2, 1.6, 1.3],
      [69.9, 5, 2.2, 1.6, 1.3],
      [70.2, 9, 3, 1.8, 1.3],
    ]) {
      box(m, [x, y, deck + 0.3], w, d, h, 0.02, WHITE)
      if (fine)
        for (let k = 0; k < Math.round(d / 1.3); k++)
          for (const s of [-1, 1])
            lathe(
              m,
              [x + s * w * 0.25, y - d / 2 + 0.65 + k * 1.3, deck + 0.3 + h],
              [
                [0.5, 0],
                [0.48, 0.12],
                [0.42, 0.12],
                [0.42, 0.02],
                [0, 0.02],
              ],
              12,
              { mat: 'paint', tint: '#3a3f42' },
            )
    }
    if (fine) {
      for (let k = 0; k < 4; k++)
        lathe(
          m,
          [64.1, 6 + k * 1.3, 113.4],
          [
            [0.5, 0],
            [0.5, 0.9],
            [0.44, 0.9],
            [0.44, 0.2],
            [0, 0.2],
          ],
          14,
          GREY,
        )
      tube(
        m,
        [
          [57, 14.4, deck + 1.9],
          [57, 20.4, deck + 1.9],
          [62, 20.4, deck + 1.9],
        ],
        0.22,
        8,
        GREY,
      )
      tube(
        m,
        [
          [65.6, 12.5, deck + 1.9],
          [68.6, 12.5, deck + 1.9],
        ],
        0.22,
        8,
        GREY,
      )
      for (const [x, y] of [
        [59, 3],
        [58, 8],
      ])
        tube(
          m,
          [
            [x, y, 116.3],
            [x, y, 119],
          ],
          0.03,
          5,
          STEEL,
        )
    }

    // ---- scaffolding round the raw floors, with a tower of stairs on the north side
    if (fine) {
      const wall = grow(CORNERS, 0.15)
      wall.forEach((a, i) => {
        const b = wall[(i + 1) % wall.length],
          l = far(a, b),
          at = (u: number): V2 => [a[0] + ((b[0] - a[0]) * u) / l, a[1] + ((b[1] - a[1]) * u) / l]
        // the east side carries its scaffold on the roof of the foot
        scaffold(m, at(0.7), at(l - 0.7), i === 1 ? [68.15, 68.15] : [FOOT, FOOT], i === 1 ? 5 : 7, r, { toe: '#c9a33c' })
      })
      const f = side(wall[2], wall[3]),
        u = 9
      for (const [a, d] of [
        [u, 1.3],
        [u + 5, 1.3],
        [u, 2.7],
        [u + 5, 2.7],
      ])
        tube(m, [f.at(a, FOOT - 0.1, d), f.at(a, RAW_TOP + 1.2, d)], 0.03, 5, STEEL)
      for (let k = 0; k < 7; k++) {
        const [v, w] = [FOOT + k * 2 + 0.2, FOOT + k * 2 + 2.2],
          [p, q] = k % 2 ? [u + 4.3, u + 0.7] : [u + 0.7, u + 4.3]
        for (const d of [1.45, 2.55])
          (m.face([f.at(p, v, d), f.at(q, w, d), f.at(q, w + 0.22, d), f.at(p, v + 0.22, d)], GREY),
            m.face([f.at(p, v, d), f.at(p, v + 0.22, d), f.at(q, w + 0.22, d), f.at(q, w, d)], GREY))
        for (let j = 0; j < 10; j++) {
          const t = (j + 0.5) / 10,
            [x, z] = [p + (q - p) * t, v + 0.15 + (w - v) * t]
          f.block(m, x - 0.13, z, x + 0.13, z + 0.03, 1.45, 2.55, GREY)
        }
        for (const h of [0.5, 1]) tube(m, [f.at(p, v + h + 0.2, 2.62), f.at(q, w + h + 0.2, 2.62)], 0.018, 3, STEEL)
      }
    }
    // what stops people and cars: the walls and the outer row of standards
    prism(out.hit, grow(CORNERS, 0.3), FOOT - 1, RAW_TOP)
    prism(out.hit, foot, FOOT - 1, 68.1)
    const ring2 = grow(CORNERS, 1.2)
    ring2.forEach((a, i) => i !== 1 && barrier(out.hit, a, ring2[(i + 1) % ring2.length], FOOT - 1, FOOT + 2))
    // ---- what belongs to it: the cellar under the forecourt and the builders' yard across the street
    base(out, r, fine)
    yard(out, fine)
    return out
  },
})
