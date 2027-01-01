// The lane and the corner south of the Aegidiimarkt: barrier, signs, posts, racks with bicycles, motorcycles, the notice pillar, and the
// piece of paving that lies in the next block.
//
// Sources: two solved photos (Commons Aegidiimarkt_Münster_01, 2011, and _03, 2020), laid flat on the ground and checked against the
// shadows in the aerial picture of 27 February 2026; street pictures of August and September 2025. Places are good to about 0.5 m, in the
// row of motorcycles to 1 m. Every height is the official terrain plus the 6 cm by which the kit draws pavements above it.
// Real names, logos and number plates are left out; the posters are invented.
import { bikeFit, bikeModel, type BikeKind } from '../../../../../kit/bikes.ts'
import { Part } from '../../../../../kit/landmark.ts'
import { Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, Face, facing, lathe, tube } from '../../../../../kit/shapes.ts'
import { body, motorcycle, type MotoKind } from './motorrad.ts'

const YELLOW: Paint = { mat: 'paint', tint: '#d9a013' },
  STEEL: Paint = { mat: 'metal', tint: '#8b9092' },
  DARK: Paint = { mat: 'paint', tint: '#3b3e40' },
  RAIL: Paint = { mat: 'paint', tint: '#35312d' },
  WHITE: Paint = { mat: 'paint', tint: '#e9e8e2' },
  RED: Paint = { mat: 'paint', tint: '#b3231d' },
  BLUE: Paint = { mat: 'paint', tint: '#1b4f9c' },
  BACK: Paint = { mat: 'metal', tint: '#7d8284' },
  CONCRETE: Paint = { mat: 'concrete', tint: '#a8a69c' }

// ---- bicycles
/** The colour a mesh stores for this paint. */
const dye = (tint: string) => {
  const m = new Mesh()
  m.paint({ mat: 'lacquer', tint })
  m.vert(0, 0, 0, 0, 0, 1, 0, 0)
  return [...m.col.subarray(0, 4)]
}
const stock = new Map<string, Part>()
/** A bicycle in one colour, built once. It leans a little to the left, on its stand. */
function bicycle(kind: BikeKind, tint: string, basket: boolean, black: boolean): Part {
  const key = kind + tint + basket + black
  let p = stock.get(key)
  if (!p) {
    p = new Part()
    const from = bikeModel(kind, 2, basket),
      white = dye('#ffffff'),
      own = dye(tint),
      // the kit draws every bar, rim and carrier in bright steel; on many town bicycles they are black
      steel = [156, 162, 164],
      leather = [51, 38, 29]
    // the grips are open tubes: an end for each
    for (const [mid, on] of bikeFit(kind).grips) {
      const past = (by: number): V3 => [0, 1, 2].map(k => mid[k] + (mid[k] - on[k]) * by) as unknown as V3
      tube(from, [past(0.37), past(0.4)], 0.0165, 8, { mat: 'plain', tint: '#33261d' }, true)
    }
    for (let v = 0; v < from.verts; v++) {
      // the kit's saddle is two boxes: gone, a round one follows
      if (Math.abs(from.pos[v * 3]) < 0.1 && from.pos[v * 3 + 1] > 0.05 && leather.every((c, k) => from.col[v * 4 + k] === c))
        from.pos.set([0, 0.3, 0.95], v * 3)
      if (white.every((c, k) => from.col[v * 4 + k] === c)) own.forEach((c, k) => (from.col[v * 4 + k] = c))
      else if (black && (steel.every((c, k) => from.col[v * 4 + k] === c) || leather.every((c, k) => from.col[v * 4 + k] === c)))
        for (let k = 0; k < 3; k++) from.col[v * 4 + k] = from.pos[v * 3 + 2] > 0.72 ? 27 : 70
      from.pos[v * 3] += from.pos[v * 3 + 2] * 0.07
    }
    p.m.append(from)
    body(
      p.m,
      [
        [-0.07, 0.956, 0.012, 0.01, 0.014],
        [-0.1, 0.957, 0.02, 0.016, 0.022],
        [-0.22, 0.955, 0.03, 0.018, 0.03],
        [-0.31, 0.958, 0.066, 0.022, 0.036],
        [-0.39, 0.966, 0.08, 0.022, 0.04],
        [-0.425, 0.968, 0.064, 0.016, 0.034],
        [-0.44, 0.966, 0.036, 0.006, 0.018],
      ],
      { mat: 'plain', tint: black ? '#1d1c1b' : '#33261d' },
      2.4,
      10,
      0.067,
    )
    stock.set(key, p)
  }
  return p
}
const BLACK = '#1b1d1f',
  LOOKS: [BikeKind, string, boolean, boolean][] = [
    ['holland', BLACK, true, true],
    ['trekking', '#26364a', false, true],
    ['holland', '#232527', false, true],
    ['trekking', '#6a6f71', false, false],
    ['diamond', '#2e5f93', false, true],
    ['holland', '#7b2a26', false, false],
    ['trekking', BLACK, false, true],
    ['holland', '#b9b08f', false, false],
    ['diamond', '#33363a', false, true],
    ['holland', '#2d4a38', false, true],
    ['trekking', '#4a2230', false, true],
    ['diamond', '#1f7f7a', false, false],
    ['holland', '#3a3c3e', false, true],
  ]
/** x, y, height, compass bearing it faces, and which of the looks above. */
const BIKES: [number, number, number, number, number][] = [
  // in front of the rack at the slanted corner, seen from behind in the photo
  [146.75, 229.5, 59.07, 352, 0],
  [147.57, 229.71, 59.08, 341, 4],
  [148.52, 229.94, 59.09, 347, 2],
  [148.89, 230.03, 59.09, 351, 6],
  [149.8, 230.26, 59.11, 343, 5],
  [150.26, 230.37, 59.11, 349, 3],
  // behind it
  [146.55, 231.49, 59.04, 169, 3],
  [147.0, 231.59, 59.04, 173, 2],
  [147.54, 231.73, 59.05, 173, 10],
  [148.23, 231.91, 59.07, 164, 1],
  [148.68, 232.02, 59.09, 168, 7],
  [149.04, 232.1, 59.1, 158, 8],
  [149.52, 232.22, 59.12, 160, 9],
  [149.99, 232.35, 59.14, 166, 2],
  [150.34, 232.43, 59.15, 160, 3],
  [150.88, 232.56, 59.16, 172, 11],
  [151.32, 232.67, 59.16, 159, 1],
  // askew at its end, beside the lime
  [152.0, 230.95, 59.12, 196, 12],
  // along the front on the lane
  [132.27, 242.13, 58.86, 207, 7],
  [132.3, 240.82, 58.78, 30, 1],
  [133.71, 242.28, 58.97, 212, 2],
  [134.16, 242.0, 58.97, 204, 8],
  [133.78, 239.93, 58.79, 34, 9],
  [134.43, 239.54, 58.79, 33, 6],
  [135.9, 240.96, 58.92, 209, 3],
  [135.66, 238.8, 58.77, 28, 2],
  [137.35, 237.91, 58.79, 29, 10],
  [138.87, 239.3, 58.92, 211, 9],
  [139.22, 239.09, 58.92, 205, 4],
  [139.05, 236.88, 58.81, 31, 8],
  [139.65, 236.52, 58.82, 31, 0],
  [141.15, 237.93, 58.9, 208, 2],
  // from the lamp half way along the lane to the arcade
  [121.72, 245.39, 58.57, 294, 2],
  [122.02, 245.78, 58.59, 304, 8],
  [122.38, 246.27, 58.62, 299, 6],
  [122.57, 246.68, 58.66, 295, 1],
  [122.87, 247.15, 58.71, 294, 10],
  [123.16, 247.69, 58.79, 300, 9],
  [123.47, 248.09, 58.85, 294, 3],
  [123.73, 248.55, 58.91, 300, 0],
  [120.3, 247.11, 58.59, 122, 12],
  [120.65, 247.61, 58.62, 131, 4],
  [120.91, 248.09, 58.66, 118, 8],
  [121.22, 248.53, 58.72, 119, 7],
  [121.54, 249.03, 58.8, 115, 2],
  [121.84, 249.53, 58.88, 128, 11],
  // on the wall across the lane
  [116.1, 240.55, 58.63, 301, 8],
  [113.9, 241.85, 58.64, 123, 2],
  [118.2, 239.31, 58.63, 121, 6],
  [120.15, 238.16, 58.63, 302, 9],
]

// ---- motorcycles: x, y, height, bearing, kind, colour, turn of the bars, case
const MOTOS: [number, number, number, number, MotoKind, string, number, string?][] = [
  [152.65, 232.75, 59.17, 188, 'tourer', '#16171a', 10],
  [161.1, 245.6, 59.29, 196, 'naked', '#8d9294', 20],
  [162.3, 245.75, 59.29, 190, 'naked', '#1c1e20', -16],
  [163.35, 247, 59.3, 24, 'naked', '#2a2c2f', 12],
  [163.75, 248.6, 59.32, 206, 'scooter', '#43474a', 18],
  [166.3, 248.2, 59.3, 246, 'sport', '#23407a', 22],
  [167.1, 247.85, 59.28, 38, 'naked', '#202224', 10, '#1f2022'],
  [168.05, 249, 59.27, 120, 'tourer', '#a9adae', 12],
  [169.35, 249.3, 59.24, 40, 'scooter', '#22324a', -12, '#1d1e20'],
]

// ---- posts: x, y, height, band of red and white
const POSTS: [number, number, number, boolean][] = [
  [148.1, 228, 59.08, true],
  [149.4, 227.5, 59.06, true],
  [150.85, 226.9, 59.02, true],
  [151.8, 228.2, 59.06, false],
  [153, 229.5, 59.07, false],
  [155.9, 234.2, 59.16, true],
  [160.55, 244.3, 59.27, true],
  [162.15, 244.35, 59.27, true],
  [165.6, 244.75, 59.22, true],
  [167.2, 245.9, 59.23, true],
  // two at the other side of the lane's mouth
  [144.5, 224.5, 59.03, true],
  [145.15, 224.1, 59.03, false],
]
/** Lamps along the lane, arm along the lane, and the one at its southern corner: x, y, bearing of the arm, ground. `kirchplatz.ts` builds them. */
export const LANE_LAMPS: [number, number, number, number][] = [
  [133.3, 237.1, 122, 58.63],
  [120.2, 245.3, 122, 58.48],
  [107, 253.7, 122, 58.3],
  [144.55, 218.77, 41, 58.88],
]

/** A round or many-cornered plate on a wall sheet. */
const disc = (m: Mesh, f: Face, u: number, v: number, r: number, d: number, p: Paint, n = 28) =>
    m.face(
      Array.from({ length: n }, (_, i) => f.at(u + Math.cos((i / n) * 6.2832) * r, v + Math.sin((i / n) * 6.2832) * r, d)),
      p,
    ),
  poly = (m: Mesh, f: Face, ring: V2[], d: number, p: Paint) =>
    m.face(
      ring.map(q => f.at(q[0], q[1], d)),
      p,
    ),
  /** A stroke of a drawing. */
  stroke = (m: Mesh, f: Face, a: V2, b: V2, w: number, d: number, p: Paint) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      x = (-(b[1] - a[1]) / l) * (w / 2),
      y = ((b[0] - a[0]) / l) * (w / 2)
    poly(
      m,
      f,
      [
        [a[0] - x, a[1] - y],
        [b[0] - x, b[1] - y],
        [b[0] + x, b[1] + y],
        [a[0] + x, a[1] + y],
      ],
      d,
      p,
    )
  },
  /** The front of a thing modelled facing south, `y` metres in front of its middle. */
  front = (y: number) => new Face([0, -y, 0], [0, -1, 0]),
  rear = (y: number) => new Face([0, y, 0], [0, 1, 0])

/** Absolute no-stopping, the way the road traffic act draws it. */
function noStopping(m: Mesh, f: Face, u: number, v: number, r: number, d: number) {
  disc(m, f, u, v, r, d, RED)
  disc(m, f, u, v, r * 0.83, d + 0.002, BLUE)
  const k = r * 0.6
  stroke(m, f, [u - k, v - k], [u + k, v + k], r * 0.17, d + 0.004, RED)
  stroke(m, f, [u - k, v + k], [u + k, v - k], r * 0.17, d + 0.004, RED)
}
const pole = (m: Mesh, h: number, r: number, p: Paint, n: number) =>
  lathe(
    m,
    [0, 0, -0.2],
    [
      [r, 0],
      [r, h + 0.2],
      [0, h + 0.215],
    ],
    n,
    p,
  )

function post(band: boolean): Part {
  const p = new Part(),
    at = (a: number, b: number, c: Paint) =>
      lathe(
        p.m,
        [0, 0, 0],
        [
          [0.0385, a],
          [0.0385, b],
        ],
        10,
        c,
      )
  pole(p.m, 1.05, 0.038, { mat: 'metal', tint: '#a2a7a8' }, 10)
  if (band) {
    // bleached by the sun
    const red: Paint = { mat: 'paint', tint: '#a63a31' },
      white: Paint = { mat: 'paint', tint: '#d3d1c8' }
    at(0.93, 1.03, red)
    at(0.83, 0.93, white)
    at(0.73, 0.83, red)
    at(0.63, 0.73, white)
  }
  box(p.hit, [0, 0, -0.1], 0.1, 0.1, 1.15)
  return p
}

/** Three flat bars on flat posts, `long` metres along x. */
function rack(long: number): Part {
  const p = new Part(),
    n = Math.round(long / 1.9)
  for (let i = 0; i <= n; i++) box(p.m, [(i / n - 0.5) * (long - 0.1), 0, -0.1], 0.012, 0.06, 1.02, 0, RAIL)
  for (const z of [0.32, 0.58, 0.84]) box(p.m, [0, -0.036, z], long, 0.012, 0.075, 0, RAIL, true)
  box(p.hit, [0, 0, 0], long, 0.08, 0.92)
  return p
}

/** The yellow housing with its arm. The housing faces the street, the arm runs along −x. */
function barrier(long: number): Part {
  const p = new Part(),
    { m } = p,
    f = front(0.2)
  box(m, [0, 0, -0.1], 0.46, 0.44, 0.14, 0, { mat: 'concrete', tint: '#8d8a80' })
  box(m, [0, 0, 0.04], 0.42, 0.4, 0.84, 0, YELLOW)
  // the hood, a little wider, its upper edge bevelled
  const hood: Paint = { mat: 'paint', tint: '#e0ab1e' },
    ring = (k: number): V2[] => [
      [-0.22 + k, -0.21 + k],
      [0.22 - k, -0.21 + k],
      [0.22 - k, 0.21 - k],
      [-0.22 + k, 0.21 - k],
    ],
    lay = (a: V2[], za: number, b: V2[], zb: number) =>
      a.forEach((q, i) => {
        const r = (i + 1) % 4
        m.face(
          [[...q, za] as unknown as V3, [...a[r], za] as unknown as V3, [...b[r], zb] as unknown as V3, [...b[i], zb] as unknown as V3],
          hood,
        )
      })
  lay(ring(0.008), 0.87, ring(0), 0.89)
  lay(ring(0), 0.89, ring(0), 1.1)
  lay(ring(0), 1.1, ring(0.035), 1.15)
  m.face(
    ring(0.035).map(q => [q[0], q[1], 1.15] as V3),
    hood,
  )
  f.block(m, 0.01, 0.97, 0.19, 1.06, 0, 0.016, { mat: 'metal', tint: '#a3a6a5' })
  f.block(m, 0.1, 0.55, 0.17, 0.8, 0, 0.008, DARK)
  disc(m, f, -0.06, 0.46, 0.155, 0.006, RED)
  disc(m, f, -0.06, 0.46, 0.115, 0.008, WHITE)
  // arm: eight red and white pieces, round, thinner towards its end
  const z = 0.98,
    n = 10
  box(m, [-0.26, 0, z - 0.07], 0.12, 0.1, 0.14, 0, DARK, true)
  for (let i = 0; i < n; i++) {
    const a = -0.3 - (i / n) * long,
      b = -0.3 - ((i + 1) / n) * long
    tube(
      m,
      [
        [a, 0, z],
        [b, 0, z],
      ],
      k => 0.052 - ((i + k) / n) * 0.016,
      10,
      i % 2 ? WHITE : RED,
      i === n - 1,
    )
  }
  box(p.hit, [0, 0, -0.1], 0.46, 0.44, 1.25)
  box(p.hit, [-0.3 - long / 2, 0, 0.9], long, 0.1, 0.16)
  return p
}

/** The yellow post: the lane is kept free for the fire brigade. */
function fireLane(): Part {
  const p = new Part(),
    { m } = p,
    f = front(0.045),
    b = rear(-0.022)
  pole(m, 3.3, 0.034, YELLOW, 12)
  f.block(m, -0.43, 2.28, 0.43, 3.2, -0.02, 0, WHITE)
  b.panel(m, -0.43, 2.28, 0.43, 3.2, 0, BACK)
  for (const [a, c] of [
    [
      [-0.4, 2.31],
      [0.4, 2.31],
    ],
    [
      [0.4, 2.31],
      [0.4, 3.17],
    ],
    [
      [0.4, 3.17],
      [-0.4, 3.17],
    ],
    [
      [-0.4, 3.17],
      [-0.4, 2.31],
    ],
  ] as [V2, V2][])
    stroke(m, f, a, c, 0.012, 0.002, DARK)
  noStopping(m, f, -0.21, 2.72, 0.135, 0.002)
  const say = (text: string, u: number, v: number, w: number, h: number) =>
    p.signs.push({ text, at: f.at(u, v, 0.005), bearing: 180, w, h, kind: 'letters', fg: '#1c1d1e', bg: '#e9e8e2' })
  say('Bewegungsfläche', 0, 3.085, 0.8, 0.125)
  say('für die Feuerwehr', 0, 2.945, 0.8, 0.125)
  say('Liefern frei', 0.16, 2.785, 0.42, 0.11)
  say('7 – 11 h', 0.16, 2.665, 0.42, 0.11)
  say('Widerrechtlich abgestellte\nFahrzeuge werden\nabgeschleppt', 0, 2.435, 0.72, 0.235)
  f.block(m, -0.06, 2.06, 0.06, 2.2, -0.01, 0, BACK)
  box(p.hit, [0, 0, -0.1], 0.1, 0.1, 3.3)
  return p
}

/** The blue car park sign on its grey post. Its faces look along the street, the panel hangs on the side of the building. */
function parking(): Part {
  const p = new Part(),
    { m } = p
  pole(m, 4.3, 0.052, { mat: 'metal', tint: '#868b8c' }, 14)
  for (const z of [2.88, 3.71]) {
    lathe(
      m,
      [0, 0, z],
      [
        [0.058, 0],
        [0.058, 0.06],
      ],
      12,
      BACK,
    )
    box(m, [-0.12, 0, z + 0.01], 0.16, 0.035, 0.04, 0, BACK, true)
  }
  const u0 = 0.13,
    W = 1.02,
    lo = 2.66,
    hi = 4.04
  for (const s of [1, -1]) {
    // seen from the front the panel is on the left of the post, from behind on the right
    const f = s > 0 ? front(0.03) : rear(0.03),
      at = (q: number): number => (s > 0 ? -u0 - W + q : u0 + q),
      w = (q: number, v: number): V2 => [at(q), lo + v]
    f.block(m, at(0), lo, at(W), hi, -0.03, 0, BLUE)
    for (const [a, b] of [
      [w(0.035, 0.035), w(W - 0.035, 0.035)],
      [w(W - 0.035, 0.035), w(W - 0.035, 1.345)],
      [w(W - 0.035, 1.345), w(0.035, 1.345)],
      [w(0.035, 1.345), w(0.035, 0.035)],
    ])
      stroke(m, f, a, b, 0.022, 0.002, WHITE)
    // roof
    stroke(m, f, w(0.13, 0.98), w(W / 2 + 0.012, 1.24), 0.08, 0.002, WHITE)
    stroke(m, f, w(W / 2 - 0.012, 1.24), w(W - 0.13, 0.98), 0.08, 0.002, WHITE)
    // P: stem and bow
    poly(m, f, [w(0.37, 0.4), w(0.46, 0.4), w(0.46, 0.96), w(0.37, 0.96)], 0.002, WHITE)
    const arc = (r: number): V2[] =>
      Array.from({ length: 11 }, (_, i) => w(0.55 + Math.sin((i / 10) * Math.PI) * r, 0.79 - Math.cos((i / 10) * Math.PI) * r))
    poly(m, f, [w(0.46, 0.62), ...arc(0.17), w(0.46, 0.96), w(0.46, 0.875), ...arc(0.085).reverse(), w(0.46, 0.705)], 0.002, WHITE)
    // arrow, towards the building and the entrance on both faces
    const tip = s > 0 ? 0.16 : W - 0.16,
      tail = s > 0 ? W - 0.16 : 0.16,
      k = s > 0 ? 1 : -1
    stroke(m, f, w(tip + k * 0.1, 0.22), w(tail, 0.22), 0.06, 0.002, WHITE)
    const head = [w(tip, 0.22), w(tip + k * 0.16, 0.12), w(tip + k * 0.16, 0.32)]
    poly(m, f, s > 0 ? head : head.reverse(), 0.003, WHITE)
  }
  box(p.hit, [0, 0, -0.1], 0.14, 0.14, 4.2)
  return p
}

/** A warning triangle; the photo shows only its back, so the face is the plain "danger" one. */
function triangle(): Part {
  const p = new Part(),
    { m } = p,
    f = front(0.04),
    b = rear(-0.034),
    tri = (r: number): V2[] => [0, 1, 2].map(i => [Math.sin((i * 2 * Math.PI) / 3) * -r, 2.72 + Math.cos((i * 2 * Math.PI) / 3) * r] as V2)
  pole(m, 3.2, 0.03, { mat: 'metal', tint: '#7f8486' }, 10)
  for (const [z, c] of [
    [1.0, RED],
    [1.14, WHITE],
    [1.28, RED],
    [1.42, WHITE],
  ] as [number, Paint][])
    lathe(
      m,
      [0, 0, z],
      [
        [0.0315, 0],
        [0.0315, 0.14],
      ],
      10,
      c,
    )
  poly(m, f, tri(0.52), 0, RED)
  poly(m, f, tri(0.37), 0.002, WHITE)
  stroke(m, f, [0, 2.69], [0, 2.9], 0.05, 0.004, DARK)
  disc(m, f, 0, 2.63, 0.03, 0.004, DARK, 12)
  poly(
    m,
    b,
    tri(0.52)
      .map(q => [-q[0], q[1]] as V2)
      .reverse(),
    0,
    BACK,
  )
  // the foot of recycled plastic, two plates
  for (const [z, w] of [
    [0, 0.8],
    [0.11, 0.76],
  ])
    box(m, [0, 0, z], w, 0.4, 0.1, 0, { mat: 'plain', tint: z ? '#8f8a2c' : '#b0942a' })
  box(p.hit, [0, 0, -0.1], 0.8, 0.4, 0.3)
  box(p.hit, [0, 0, 0], 0.1, 0.1, 3.2)
  return p
}

/** What hangs on the lamp post at the corner: no stopping, seen by those who drive south-west, and the plate of a hydrant. */
function lampSigns(): Part {
  const p = new Part(),
    { m } = p,
    f = front(0.1),
    b = rear(-0.094)
  noStopping(m, f, 0, 2.72, 0.3, 0)
  disc(m, b, 0, 2.72, 0.3, 0, BACK)
  f.block(m, -0.12, 2.1, 0.12, 2.32, -0.006, 0, WHITE)
  p.signs.push({ text: 'H 100\n1,4\n3,2', at: f.at(0, 2.21, 0.004), bearing: 180, w: 0.2, h: 0.19, kind: 'letters', fg: '#9c1f1a' })
  for (const z of [2.2, 2.6, 2.84])
    lathe(
      m,
      [0, 0, z],
      [
        [0.092, 0],
        [0.092, 0.03],
      ],
      10,
      BACK,
    )
  return p
}
/** 30, on the lamp post at the southern corner of the lane. */
function thirty(): Part {
  const p = new Part(),
    { m } = p,
    f = front(0.1),
    b = rear(-0.094)
  disc(m, f, 0, 2.9, 0.3, 0, RED)
  disc(m, f, 0, 2.9, 0.235, 0.002, WHITE)
  disc(m, b, 0, 2.9, 0.3, 0, BACK)
  p.signs.push({ text: '30', at: f.at(0, 2.9, 0.005), bearing: 180, w: 0.36, h: 0.27, kind: 'letters', fg: '#1c1d1e' })
  f.block(m, -0.21, 2.38, 0.21, 2.55, -0.006, 0, WHITE)
  p.signs.push({ text: 'Lärmschutz', at: f.at(0, 2.465, 0.004), bearing: 180, w: 0.38, h: 0.12, kind: 'letters', fg: '#1c1d1e' })
  return p
}

/** The steel pillar for drivers at the barrier, and the block of pale concrete beside it. */
function pillar(): Part {
  const p = new Part(),
    { m } = p,
    f = front(0.17),
    skin: Paint = { mat: 'metal', tint: '#c3c7c7' },
    /** An upright slab with round corners: half width, half depth, radius of the corners. */
    slab = (w: number, d: number, r: number, y: number, z0: number, z1: number, c: Paint) => {
      const ring: V2[] = []
      for (const [sx, sy, a0] of [
        [1, -1, -90],
        [1, 1, 0],
        [-1, 1, 90],
        [-1, -1, 180],
      ])
        for (let i = 0; i <= 4; i++) {
          const a = ((a0 + i * 22.5) * Math.PI) / 180
          ring.push([sx * (w - r) + Math.cos(a) * r, y + sy * (d - r) + Math.sin(a) * r])
        }
      ring.forEach((q, i) => {
        const n = ring[(i + 1) % ring.length]
        m.face(
          [
            [...q, z0],
            [...n, z0],
            [...n, z1],
            [...q, z1],
          ] as V3[],
          c,
        )
      })
      m.face(ring.map(q => [...q, z1] as V3))
      m.face(ring.map(q => [...q, z0] as V3).reverse())
    }
  slab(0.21, 0.17, 0.05, 0, -0.1, 1.47, skin)
  slab(0.34, 0.07, 0.06, 0.1, 1.06, 1.455, { mat: 'metal', tint: '#a9adad' })
  f.block(m, -0.12, 0.98, 0.12, 1.34, -0.02, 0.008, { mat: 'metal', tint: '#8f9494' })
  for (let i = 0; i < 4; i++) stroke(m, f, [-0.05, 1.24 + i * 0.018], [0.05, 1.24 + i * 0.018], 0.006, 0.01, DARK)
  disc(m, f, 0, 1.08, 0.022, 0.01, { mat: 'metal', tint: '#d6d9d8' }, 12)
  box(m, [-0.7, 0.06, -0.1], 0.42, 0.42, 0.52, 0.1, { mat: 'concrete', tint: '#c6c2b4' })
  box(p.hit, [0, 0, -0.1], 0.42, 0.36, 1.55)
  box(p.hit, [-0.7, 0.06, -0.1], 0.42, 0.42, 0.52, 0.1)
  return p
}
/** The drum of concrete and the ticket machine at the lane's southern corner, seen in 2025. */
function corner(): Part {
  const p = new Part(),
    { m } = p
  lathe(
    m,
    [-0.75, 0, -0.1],
    [
      [0.33, 0],
      [0.33, 0.52],
      [0.3, 0.55],
      [0, 0.55],
    ],
    20,
    CONCRETE,
  )
  const grey: Paint = { mat: 'paint', tint: '#a7aaa8' }
  box(m, [0, 0, -0.1], 0.4, 0.34, 0.2, 0, { mat: 'paint', tint: '#6d7070' })
  box(m, [0, 0, 0.1], 0.34, 0.28, 1.02, 0, grey)
  box(m, [0, 0, 1.12], 0.48, 0.36, 0.46, 0, grey, true)
  box(m, [0, 0, 1.58], 0.52, 0.4, 0.05, 0, { mat: 'paint', tint: '#7c807f' }, true)
  const f = front(0.18)
  f.panel(m, -0.13, 1.33, 0.13, 1.5, 0.003, { mat: 'paint', tint: '#22303a' })
  f.block(m, -0.17, 1.18, -0.02, 1.27, 0, 0.012, { mat: 'metal', tint: '#c5c8c7' })
  f.block(m, 0.04, 1.17, 0.17, 1.28, 0, 0.012, DARK)
  box(p.hit, [-0.75, 0, -0.1], 0.6, 0.6, 0.65)
  box(p.hit, [0, 0, -0.1], 0.48, 0.36, 1.7)
  return p
}

/** The notice pillar: 1.73 m across and 4.27 m high in the survey. In the photo one series of posters runs round it, blue above and below and a
 *  sunset between; the pictures and words here are our own. */
function notices(fine: boolean): Part {
  const p = new Part(),
    { m } = p,
    R = 0.84,
    ink: Paint = { mat: 'plain', tint: '#1a2666' },
    wrap = (z0: number, z1: number, a0: number, a1: number, c: Paint, r = R) =>
      lathe(
        m,
        [0, 0, 0],
        [
          [r, z0],
          [r, z1],
        ],
        Math.max(2, Math.round((a1 - a0) / 0.16)),
        c,
        a0,
        a1,
      )
  lathe(
    m,
    [0, 0, 0],
    [
      [0.865, -0.15],
      [0.865, 0.16],
      [0.83, 0.2],
      [0.83, 3.98],
    ],
    40,
    { mat: 'plain', tint: '#3a3f46' },
  )
  lathe(
    m,
    [0, 0, 0],
    [
      [0.84, 3.94],
      [0.97, 3.98],
      [0.98, 4.07],
      [0.9, 4.14],
      [0, 4.27],
    ],
    40,
    { mat: 'paint', tint: '#26292c' },
  )
  const all = Math.PI * 2
  wrap(0.22, 1.38, 0, all, ink)
  wrap(2.6, 3.92, 0, all, ink)
  // the sunset: a soft run of colours, two lines of hills in front of it
  const sky: [number, number, number][] = [
      [150, 62, 34],
      [203, 99, 36],
      [226, 146, 52],
      [238, 190, 104],
      [240, 217, 160],
      [228, 219, 200],
      [188, 198, 212],
    ],
    bands = 18
  for (let i = 0; i < bands; i++) {
    const s = (i / (bands - 1)) * 5.999,
      k = Math.floor(s),
      tint =
        '#' +
        sky[k]
          .map((c, j) =>
            Math.round(c + (sky[k + 1][j] - c) * (s - k))
              .toString(16)
              .padStart(2, '0'),
          )
          .join('')
    wrap(1.38 + (i * 1.22) / bands, 1.38 + ((i + 1) * 1.22) / bands, 0, all, { mat: 'plain', tint })
  }
  for (const [tint, base, high, d] of [
    ['#7a4a4a', 0.2, 0.09, 0.0055],
    ['#2e2130', 0.09, 0.06, 0.007],
  ] as [string, number, number, number][]) {
    const n = 90,
      q = (i: number, z: number): V3 => [Math.cos((i / n) * all) * (R + d), Math.sin((i / n) * all) * (R + d), 1.38 + z],
      h = (i: number) => base + high * (Math.sin((i / n) * all * 3 + base * 20) * 0.6 + Math.sin((i / n) * all * 9 + 1) * 0.3)
    for (let i = 0; i < n; i++) m.face([q(i, 0), q(i + 1, 0), q(i + 1, h(i + 1)), q(i, h(i))], { mat: 'plain', tint })
  }
  box(p.hit, [0, 0, -0.1], 1.5, 1.5, 4.2)
  box(p.hit, [0, 0, -0.1], 1.5, 1.5, 4.2, Math.PI / 4)
  if (!fine) return p
  // edges of the sheets, pasted one over the other
  for (let k = 0; k < 6; k++) {
    const w = (k / 6) * all + 0.1,
      q = (a: number, z: number): V3 => [Math.cos(a) * (R + 0.0075), Math.sin(a) * (R + 0.0075), z]
    m.face([q(w, 0.22), q(w + 0.009, 0.22), q(w + 0.009, 3.92), q(w, 3.92)], { mat: 'plain', tint: '#121a47' })
  }
  for (let k = 0; k < 3; k++) {
    // three times round: a low sun, dots, words
    const a = 0.42 + (k * all) / 3,
      dot = (u: number, z: number, r: number, tint: string) => {
        // bent with the pillar: a fan of thin upright strips
        const h = 14,
          y = (i: number) => Math.sin((i / h) * Math.PI) * r,
          q = (i: number, v: number): V3 => {
            const w = a + (u - Math.cos((i / h) * Math.PI) * r) / R
            return [Math.cos(w) * (R + 0.005), Math.sin(w) * (R + 0.005), z + v]
          }
        for (let i = 0; i < h; i++)
          m.face(
            i
              ? i < h - 1
                ? [q(i, -y(i)), q(i + 1, -y(i + 1)), q(i + 1, y(i + 1)), q(i, y(i))]
                : [q(i, -y(i)), q(h, 0), q(i, y(i))]
              : [q(0, 0), q(1, -y(1)), q(1, y(1))],
            {
              mat: 'plain',
              tint,
            },
          )
      },
      /** Words round the pillar in flat pieces so small that none stands off it. `u` is the left end, in metres along the wall. */
      say = (pieces: [text: string, wide: number][], u: number, z: number, h: number, gap: number, fg: string) => {
        for (const [text, w] of pieces) {
          const b = a + (u + w / 2) / R,
            d = R + 0.005 + (w * w) / 8 / R
          p.signs.push({ text, at: [Math.cos(b) * d, Math.sin(b) * d, z], bearing: 90 - (b * 180) / Math.PI, w, h, kind: 'letters', fg })
          u += w + gap
        }
      },
      wide: Record<string, number> = { A: 0.62, b: 0.53, e: 0.51, n: 0.53, d: 0.53, k: 0.5, u: 0.53, r: 0.36, s: 0.48 }
    dot(0.1, 1.86, 0.17, '#fbf0cf')
    dot(-0.4, 0.84, 0.27, '#e07b1c')
    dot(0.3, 0.62, 0.13, '#c9cdf0')
    dot(0.36, 1.0, 0.17, '#eab04b')
    dot(0.52, 1.19, 0.06, '#c9cdf0')
    dot(-0.56, 3.13, 0.09, '#e07b1c')
    dot(-0.67, 3.01, 0.05, '#eab04b')
    say(
      [...'Abendkurse'].map(c => [c, wide[c] * 0.24] as [string, number]),
      -0.44,
      3.1,
      0.2,
      0,
      '#f2f1ec',
    )
    say(
      [
        ['Herbst', 0.2],
        ['und', 0.11],
        ['Winter', 0.19],
      ],
      -0.42,
      2.9,
      0.085,
      0.03,
      '#d5d8ee',
    )
    say(
      [
        ['Neue', 0.15],
        ['Wege', 0.16],
        ['zur', 0.1],
        ['Ruhe', 0.15],
      ],
      -0.3,
      1.29,
      0.075,
      0.025,
      '#f2f1ec',
    )
  }
  return p
}

/** The left-turn arrow on the road beside the corner, x, y and height of its outline. */
const ARROW: V3[][] = [
  [
    [156.72, 225.3, 59.006],
    [157.42, 226.17, 59.039],
    [157.28, 226.28, 59.032],
    [156.58, 225.41, 59.001],
  ],
  [
    [157.42, 226.17, 59.039],
    [158.12, 227.03, 59.056],
    [157.98, 227.14, 59.049],
    [157.28, 226.28, 59.032],
  ],
  [
    [158.12, 227.03, 59.056],
    [158.82, 227.9, 59.06],
    [158.66, 228.02, 59.057],
    [157.98, 227.14, 59.049],
  ],
  [
    [158.82, 227.9, 59.06],
    [159.0, 228.2, 59.061],
    [158.96, 228.5, 59.056],
    [158.66, 228.34, 59.051],
    [158.66, 228.02, 59.057],
  ],
  [
    [159.5, 229.3, 59.07],
    [158.35, 228.75, 59.039],
    [157.95, 227.6, 59.043],
  ],
]
/** A square drain in the gutter. */
function drain(): Part {
  const p = new Part(),
    iron: Paint = { mat: 'metal', tint: '#3a3c3d' }
  box(p.m, [0, 0, -0.03], 0.46, 0.46, 0.036, 0, { mat: 'concrete', tint: '#6f6d68' })
  box(p.m, [0, 0, 0], 0.34, 0.34, 0.01, 0, { mat: 'paint', tint: '#151617' })
  for (let i = 0; i < 7; i++) box(p.m, [(i - 3) * 0.05, 0, 0], 0.024, 0.34, 0.014, 0, iron)
  return p
}

// ---- the paving beyond the block's edge
/** Terrain on a 2 m grid from x 84 to 180, y 248 to 268, in centimetres above 58 m. */
const GROUND = [
  [
    0, 0, 0, 1, 11, 17, 16, 21, 34, 35, 36, 38, 41, 41, 39, 38, 42, 48, 54, 66, 83, 86, 99, 107, 111, 114, 117, 119, 121, 123, 125, 126,
    127, 128, 128, 128, 128, 127, 126, 125, 126, 124, 121, 112, 103, 104, 109, 113, 109,
  ],
  [
    -1, 3, 4, 11, 17, 24, 16, 14, 22, 27, 31, 33, 35, 34, 37, 41, 48, 53, 68, 89, 99, 104, 108, 112, 116, 119, 122, 125, 127, 129, 131, 132,
    133, 134, 134, 134, 133, 133, 131, 126, 125, 125, 121, 119, 110, 101, 103, 108, 113,
  ],
  [
    8, 18, 20, 20, 22, 23, 17, 15, 16, 24, 28, 28, 29, 34, 40, 50, 64, 75, 90, 99, 104, 108, 113, 117, 121, 124, 127, 130, 132, 134, 136,
    137, 138, 138, 139, 139, 138, 138, 137, 132, 126, 124, 121, 118, 116, 109, 99, 102, 107,
  ],
  [
    10, 23, 34, 32, 29, 25, 19, 15, 16, 20, 23, 27, 34, 47, 61, 77, 85, 92, 98, 103, 108, 113, 117, 121, 125, 128, 132, 134, 137, 139, 140,
    141, 142, 143, 143, 143, 143, 142, 141, 139, 131, 127, 123, 120, 116, 111, 105, 95, 100,
  ],
  [
    16, 27, 38, 35, 29, 25, 20, 16, 14, 19, 27, 33, 40, 53, 76, 82, 89, 95, 101, 106, 111, 116, 121, 125, 128, 132, 135, 138, 140, 143, 144,
    145, 146, 147, 147, 147, 147, 146, 146, 144, 142, 138, 133, 127, 120, 113, 110, 103, 92,
  ],
  [
    21, 22, 26, 31, 30, 26, 22, 17, 13, 24, 31, 38, 51, 70, 78, 85, 92, 98, 104, 109, 114, 119, 124, 128, 132, 135, 138, 141, 144, 146, 147,
    149, 150, 150, 151, 151, 150, 150, 149, 148, 147, 145, 142, 139, 136, 128, 116, 107, 100,
  ],
  [
    -8, -27, -23, -6, 25, 26, 23, 22, 22, 30, 36, 40, 58, 74, 81, 87, 94, 100, 106, 112, 117, 122, 126, 131, 134, 138, 142, 147, 150, 152,
    151, 154, 157, 154, 154, 154, 154, 153, 152, 151, 150, 148, 146, 143, 140, 137, 129, 110, 104,
  ],
  [
    -48, -37, -26, -14, 14, 29, 30, 28, 29, 30, 41, 43, 56, 75, 82, 89, 96, 102, 108, 113, 119, 124, 128, 133, 136, 142, 149, 152, 156, 157,
    157, 162, 161, 156, 157, 157, 157, 156, 155, 154, 153, 151, 149, 146, 143, 140, 136, 119, 105,
  ],
  [
    -48, -36, -25, -14, 2, 31, 33, 33, 34, 33, 38, 53, 66, 76, 83, 90, 97, 103, 109, 115, 120, 125, 130, 134, 144, 148, 151, 154, 155, 156,
    160, 160, 163, 160, 159, 159, 159, 158, 158, 156, 155, 153, 151, 149, 146, 143, 136, 109, 109,
  ],
  [
    -48, -36, -25, -14, 3, 35, 39, 36, 36, 35, 38, 52, 69, 77, 84, 91, 98, 104, 110, 116, 121, 127, 135, 144, 145, 146, 150, 153, 154, 156,
    158, 163, 165, 160, 160, 160, 160, 160, 159, 158, 156, 155, 153, 150, 148, 145, 128, 108, 114,
  ],
  [
    -48, -36, -25, -14, -2, 23, 39, 38, 37, 43, 43, 54, 69, 77, 84, 91, 98, 105, 111, 116, 123, 130, 141, 140, 142, 145, 147, 151, 153, 154,
    156, 158, 159, 160, 161, 161, 161, 161, 160, 159, 158, 156, 154, 151, 149, 146, 141, 136, 124,
  ],
]
const ground = (x: number, y: number) => {
  const u = Math.max(0, Math.min(47.999, (x - 84) / 2)),
    v = Math.max(0, Math.min(9.999, (y - 248) / 2)),
    i = Math.floor(u),
    j = Math.floor(v),
    f = u - i,
    g = v - j
  return (
    58 + ((GROUND[j][i] * (1 - f) + GROUND[j][i + 1] * f) * (1 - g) + (GROUND[j + 1][i] * (1 - f) + GROUND[j + 1][i + 1] * f) * g) / 100
  )
}
/** What is left of a polygon inside a convex, counter-clockwise one. */
function clip(p: V2[], by: V2[]): V2[] {
  by.forEach((a, i) => {
    const b = by[(i + 1) % by.length],
      side = (q: V2) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])
    p = p.flatMap((q, k) => {
      const r = p[(k + 1) % p.length],
        [s, t] = [side(q), side(r)],
        cut: V2[] = s >= 0 !== t >= 0 ? [[q[0] + ((r[0] - q[0]) * s) / (s - t), q[1] + ((r[1] - q[1]) * s) / (s - t)]] : []
      return s >= 0 ? [q, ...cut] : cut
    })
  })
  return p
}
/** The same blocks as the recipe's paint, in the same rows, for the next block's side of the line. They lie 2 to 4 cm above its ground,
 *  because the kit draws that up to 3 cm off the height data. At the seam they come down to this block's paint. */
function floor(fine: boolean, Z: number, AT: V2): Part {
  const out = new Part(),
    // the heights come every 2 m: from afar that is fine enough
    step = fine ? 1 : 2,
    // the kit counts its pattern from a round number of the survey grid; whole repeats of 1.6 m are left out, they look the same
    [ox, oy] = [405250 % 720, 5757250 % 720],
    whole = (v: number) => Math.round(v / 1.6) * 1.6,
    top = (q: V2) =>
      ground(q[0], q[1]) +
      0.06 -
      Z +
      (q[1] < 250
        ? 0.02 * (q[1] - 249)
        : Math.min(0.05, 0.02 + 0.035 * (q[1] - 250)) + ((q[0] > 103 && q[0] < 124 && q[1] > 258.5) || q[0] > 155 ? 0.012 : 0)),
    lay = (shape: V2[], tint: string, rows: number, more = 0) => {
      // against the clock, or the blocks look down
      const turn = shape.reduce((s, q, i) => s + q[0] * shape[(i + 1) % shape.length][1] - shape[(i + 1) % shape.length][0] * q[1], 0),
        area = turn > 0 ? shape : [...shape].reverse()
      const a = ((90 - rows) * Math.PI) / 180,
        [c, s] = [Math.cos(a), Math.sin(a)],
        [xs, ys] = [area.map(q => q[0]), area.map(q => q[1])],
        [u0, v0] = [whole((xs[0] + ox) * c + (255 + oy) * s), whole(-(xs[0] + ox) * s + (255 + oy) * c)]
      out.m.paint({ mat: 'paving-red', tint })
      for (let x = Math.floor(Math.min(...xs) / 2) * 2; x < Math.max(...xs); x += step)
        for (let y = fine ? 249 : 248; y < Math.max(...ys); y += step) {
          const cell = clip(area, [
            [x, y],
            [x + step, y],
            [x + step, y + step],
            [x, y + step],
          ])
          if (cell.length < 3) continue
          // a piece may have a corner that points inwards: the fan starts where none of its triangles turns over
          const up = (k: number) =>
              cell.reduce((least, _, i) => {
                const [q, r, s] = [cell[k], cell[(k + i) % cell.length], cell[(k + i + 1) % cell.length]]
                return Math.min(least, (r[0] - q[0]) * (s[1] - q[1]) - (s[0] - q[0]) * (r[1] - q[1]))
              }, 0),
            from = cell.map((_, k) => k).reduce((best, k) => (up(k) > up(best) + 1e-9 ? k : best), 0)
          cell.push(...cell.splice(0, from))
          const v = cell.map(q => {
            const [X, Y] = [q[0] + ox, q[1] + oy]
            return out.m.vert(q[0] - AT[0], q[1] - AT[1], top(q) + more, 0, 0, 1, X * c + Y * s - u0, -X * s + Y * c - v0)
          })
          for (let i = 2; i < v.length; i++) out.m.tri(v[0], v[i - 1], v[i])
        }
      if (!fine) return
      // the rim, down into the ground, so that nobody looks under it
      area.forEach((a, i) => {
        const b = area[(i + 1) % area.length],
          n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])),
          on = (k: number): V2 => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n],
          at = (q: V2, d: number): V3 => [q[0] - AT[0], q[1] - AT[1], top(q) - d]
        for (let k = 0; k < n; k++) {
          const [q, r] = [on(k), on(k + 1)]
          if (q[1] < 250.2 || r[1] < 250.2) continue
          const ring = [at(q, 0), at(r, 0), at(r, 0.1), at(q, 0.1)]
          out.m.face(ring)
          out.m.face(ring.reverse())
        }
      })
    }
  lay(
    [
      [84, 249],
      [109.8, 249],
      [108, 250],
      [100, 254.6],
      [97, 266.6],
      [94.6, 265.6],
      [90, 257.2],
      [84, 250],
    ],
    '#5e5b58',
    31,
  )
  lay(
    [
      [108, 250],
      [109.8, 249],
      [124.5, 249],
      [122, 250],
      [109, 257.6],
      [107.9, 261.2],
      [97, 266.6],
      [100, 254.6],
    ],
    '#65635b',
    31,
  )
  lay(
    [
      [109.05, 249.04],
      [99.85, 254.34],
      [100.15, 254.86],
      [109.35, 249.56],
    ],
    '#625f5a',
    121,
    0.004,
  )
  // under the arcade, and in front of the shops by the second lime
  lay(
    [
      [122, 249],
      [127, 249],
      [127.2, 250],
      [128.9, 253],
      [124.3, 255.4],
      [122.9, 252.6],
      [118, 255.2],
      [113, 257.9],
      [110.1, 259.5],
      [109.9, 261],
      [107.9, 261.2],
      [109, 257.6],
      [122, 250],
    ],
    '#6c544d',
    121,
  )
  lay(
    [
      [159.9, 249],
      [169.5, 249],
      [170.4, 250],
      [177.85, 258],
      [172.5, 258.1],
      [168.2, 257.7],
      [170.5, 262.8],
      [167.2, 262.8],
      [163.9, 257.6],
      [162.9, 255.4],
      [161.2, 253.4],
      [159.9, 250],
    ],
    '#6c544d',
    41,
  )
  return out
}

/** Everything, in the axes of `kirchplatz.ts`: block metres less `AT`, heights less `Z`. */
export function gasse(fine: boolean, AT: V2, Z: number): Part {
  const out = new Part(),
    set = (p: Part, x: number, y: number, z: number, bearing: number) => out.put(p, [x - AT[0], y - AT[1], z - Z], facing(bearing))
  out.put(floor(fine, Z, AT), [0, 0, 0])
  set(notices(fine), 110.31, 253.79, 58.54, 180)
  if (!fine) return out
  for (const ring of ARROW)
    out.m.face(
      ring.map((q): V3 => [q[0] - AT[0], q[1] - AT[1], q[2] - Z]),
      { mat: 'plain', tint: '#e9e8e2' },
      [],
      undefined,
      [0, 0, 1],
    )
  const plain = post(false),
    banded = post(true),
    grate = drain()
  for (const [x, y, z, band] of POSTS) set(band ? banded : plain, x, y, z, 211)
  for (const [x, y, z, face, look] of BIKES) set(bicycle(...LOOKS[look]), x, y, z, face)
  for (const [x, y, z, face, kind, tint, bars, top] of MOTOS) set(motorcycle(kind, tint, bars, top), x, y, z, face)
  set(rack(5.7), 149.2, 231.15, 59.1, 166)
  set(rack(4.2), 134.7, 240.55, 58.86, 211)
  set(rack(4.2), 139.4, 237.85, 58.85, 211)
  set(rack(4.2), 121.9, 247.6, 58.69, 122)
  set(barrier(4.4), 145.5, 229, 59.04, 128)
  set(fireLane(), 146.2, 229.1, 59.06, 176)
  set(pillar(), 143.1, 230.3, 58.91, 128)
  set(corner(), 143.9, 222.9, 59.03, 41)
  set(parking(), 153.9, 230.2, 59.08, 221)
  set(triangle(), 156.4, 233.6, 59.13, 41)
  set(lampSigns(), 155.5, 232.5, 59.12, 41)
  set(thirty(), 144.55, 218.77, 58.94, 41)
  set(grate, 133.5, 235.6, 58.68, 211)
  set(grate, 119.55, 243.5, 58.53, 211)
  return out
}
