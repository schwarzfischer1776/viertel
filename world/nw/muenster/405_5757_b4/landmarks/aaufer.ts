import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, prism, tube } from '../../../../../kit/shapes.ts'

const zinc: Paint = { mat: 'metal', tint: '#a4a9a8' },
  iron: Paint = { mat: 'paint', tint: '#8d9393' },
  stone: Paint = { mat: 'rustic', tint: '#8f8571' },
  kerb: Paint = { mat: 'concrete', tint: '#a8a294' },
  slab: Paint = { mat: 'paving', tint: '#8f8a82', uv: 0.6 },
  board: Paint = { mat: 'paint', tint: '#d5d8d8' }

// Everything is written in metres of the block and metres above sea level.
const O: V3 = [160, 60, 53]
const at = (x: number, y: number, z: number): V3 => [x - O[0], y - O[1], z - O[2]]

/** Steel tubes on posts with a ball where they meet, as along the whole Aa path. */
function railing(p: Part, line: readonly V3[], fine: boolean, pace = 1.28) {
  const up = (q: V3, h: number): V3 => [q[0], q[1], q[2] + h]
  for (let i = 1; i < line.length; i++) p.hit.face([line[i - 1], line[i], up(line[i], 1.02), up(line[i - 1], 1.02)])
  if (!fine) return
  const post = new Part()
  lathe(
    post.m,
    [0, 0, -0.12],
    [
      [0.03, 0],
      [0.03, 0.6],
      [0.046, 0.625],
      [0.046, 0.655],
      [0.03, 0.68],
      [0.03, 1.09],
      [0.046, 1.11],
      [0.046, 1.145],
      [0.022, 1.172],
      [0, 1.176],
    ],
    8,
    zinc,
  )
  tube(
    p.m,
    line.map(q => up(q, 1)),
    0.024,
    7,
    zinc,
    true,
  )
  tube(
    p.m,
    line.map(q => up(q, 0.52)),
    0.019,
    6,
    zinc,
    true,
  )
  const long = [0]
  for (let i = 1; i < line.length; i++) long.push(long[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]))
  const all = long[long.length - 1],
    n = Math.max(1, Math.round(all / pace))
  for (let k = 0, i = 1; k <= n; k++) {
    const s = (all * k) / n
    while (i < line.length - 1 && long[i] < s) i++
    const t = (s - long[i - 1]) / (long[i] - long[i - 1]),
      [a, b] = [line[i - 1], line[i]]
    p.put(post, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t])
  }
}

/** Solid steps from `lo` to `hi`. The collision surface is a smooth slope, which keeps the walker steady. */
function stairs(p: Part, lo: V3, hi: V3, w: number, count: number, base: number, fine: boolean, pram = false) {
  const run = Math.hypot(hi[0] - lo[0], hi[1] - lo[1]),
    turn = Math.atan2(hi[1] - lo[1], hi[0] - lo[0]),
    h = hi[2] - lo[2],
    go = run / count,
    rise = h / count,
    b = base - O[2] - lo[2],
    y = w / 2,
    q = new Part()
  q.hit.face([
    [0, -y, 0],
    [run, -y, h],
    [run, y, h],
    [0, y, 0],
  ])
  for (const s of [-1, 1]) {
    const edge: V3[] = [
      [0, s * y, b],
      [run, s * y, b],
      [run, s * y, h],
    ]
    q.hit.face([...edge, [0, s * y, 0]])
    if (fine)
      for (let i = count - 1; i >= 0; i--) {
        if (i < count - 1) edge.push([(i + 1) * go, s * y, (i + 1) * rise])
        edge.push([i * go, s * y, (i + 1) * rise])
      }
    edge.push([0, s * y, 0])
    q.m.face(s < 0 ? edge : edge.reverse(), stone)
  }
  if (!fine)
    q.m.face(
      [
        [0, -y, 0],
        [run, -y, h],
        [run, y, h],
        [0, y, 0],
      ],
      slab,
    )
  else {
    for (let i = 0; i < count; i++) {
      const x = i * go,
        z = (i + 1) * rise
      // a pale block forms each edge, two rows of slabs fill the tread behind it
      box(q.m, [x + 0.07, 0, z - rise - (i ? 0 : 0.12)], 0.14, w - 0.012, rise + (i ? 0 : 0.12), 0, kerb)
      q.m.face(
        [
          [x + 0.14, -y, z - 0.004],
          [x + go, -y, z - 0.004],
          [x + go, y, z - 0.004],
          [x + 0.14, y, z - 0.004],
        ],
        slab,
      )
    }
    if (pram)
      for (const v of [-y + 0.3, -y + 0.86]) {
        // two narrow tracks for prams, laid over the edges of the steps
        const e = 0.11,
          k: V3[] = [
            [-0.2, v - e, 0.03],
            [run, v - e, h + 0.03],
            [run, v + e, h + 0.03],
            [-0.2, v + e, 0.03],
          ]
        q.m.face(k, kerb)
        for (const s of [-1, 1]) {
          const side: V3[] = [
            [-0.2, v + s * e, -0.14],
            [run, v + s * e, h - 0.14],
            [run, v + s * e, h + 0.03],
            [-0.2, v + s * e, 0.03],
          ]
          q.m.face(s < 0 ? side : side.reverse(), kerb)
        }
      }
  }
  p.put(q, lo, turn)
}

/** A frame with upright bars. `slope` lowers the top towards the far end, like the wing over the bank. */
function leaf(w: number, h: number, fine: boolean, slope = 0, sign = false): Part {
  const p = new Part(),
    top = (x: number) => h - (slope * x) / w
  p.hit.face([
    [0, 0, 0],
    [w, 0, 0],
    [w, 0, top(w)],
    [0, 0, top(0)],
  ])
  if (!fine) return p
  const bar = (a: V3, b: V3, r: number) => tube(p.m, [a, b], r, 4, zinc, true)
  for (const x of [0.03, w - 0.03]) box(p.m, [x, 0, 0.07], 0.05, 0.05, top(x) - 0.07, 0, zinc, true)
  bar([0.03, 0, 0.1], [w - 0.03, 0, 0.1], 0.032)
  bar([0.03, 0, top(0.03) - 0.03], [w - 0.03, 0, top(w - 0.03) - 0.03], 0.032)
  const n = Math.round(w / 0.125)
  for (let i = 1; i < n; i++) {
    const x = (w * i) / n
    box(p.m, [x, 0, 0.1], 0.022, 0.022, top(x) - 0.13, 0, zinc)
    // the saw-tooth strip on top
    box(p.m, [x, 0, top(x) - 0.01], 0.045, 0.006, 0.045, 0, iron)
  }
  if (sign) box(p.m, [w - 0.4, 0, 0.64], 0.66, 0.07, 0.93, 0, board, true)
  return p
}
function post(p: Part, x: number, y: number, z: number, h: number, turn: number) {
  box(p.m, at(x, y, z - 0.25), 0.1, 0.1, h + 0.25, turn, zinc)
  box(p.hit, at(x, y, z), 0.12, 0.12, h, turn)
}

// 1.35 m from the middle of the path towards the water: x, y, height of the ground.
const bank = [
  [62.67, 0.39, 53.69],
  [64.63, 3.58, 53.64],
  [66.6, 6.78, 53.6],
  [68.71, 9.46, 53.63],
  [70.83, 12.14, 53.52],
  [72.95, 14.82, 53.47],
  [75.07, 17.51, 53.42],
  [77.18, 20.19, 53.33],
  [79.68, 22.87, 53.37],
  [82.17, 25.55, 53.42],
  [84.67, 28.24, 53.35],
  [87.16, 30.92, 53.19],
  [89.66, 33.6, 53.27],
  [92.15, 36.28, 53.32],
  [94.64, 38.97, 53.44],
  [97.14, 41.65, 53.32],
  [99.7, 44.1, 53.22],
  [102.27, 46.55, 53.24],
  [104.84, 49.01, 53.21],
  [107.4, 51.46, 53.17],
  [109.97, 53.92, 53.16],
  [112.54, 56.37, 53.14],
  [115.1, 58.82, 53.11],
  [117.67, 61.28, 53.08],
  [119.86, 63.36, 53.01],
  [122.05, 65.45, 53.01],
  [125.31, 67.97, 53.03],
  [128.57, 70.49, 53.01],
  [131.84, 73.01, 52.98],
  [135.1, 75.54, 53],
  [138.36, 78.06, 52.96],
  [141.21, 80.38, 52.92],
  [144.05, 82.7, 52.88],
  [146.89, 85.02, 53.01],
  [149.74, 87.34, 53.08],
  [152.39, 90.82, 52.97],
  [155.04, 94.29, 52.99],
  [157.69, 97.76, 52.99],
  [159.7, 100.92, 52.97],
  [161.71, 104.07, 53.03],
  [163.73, 107.23, 53.01],
  [165.74, 110.38, 53.01],
  [167.76, 113.54, 53],
  [169.72, 116.7, 53.14],
] as const

export default landmark({
  title: 'Aa path: stairs to Spiegelturm, railing and gates',
  sources: [
    'OpenStreetMap ways 10191739, 614225816, 86353462 (11 steps, handrails on both sides, ramp for prams) and 937266267 (8 steps); gates on nodes of these ways. Geobasis NRW terrain and DOM1.',
    'https://commons.wikimedia.org/wiki/File:Münster,_Aaseitenweg_--_2022_--_0411.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Aaseitenweg_--_2022_--_0413.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster-Altstadt-Jesuitengang-Überwasserkirche_DSC4072.jpg',
  ],
  at: [O[0], O[1]],
  bearing: 180,
  z: O[2],
  build({ fine }) {
    const p = new Part()
    railing(
      p,
      bank.map(([x, y, z]) => at(x, y, z + 0.05)),
      fine,
    )

    // Up to Spiegelturm. The quay beside the water carries the head of the stairs on to the gate.
    const foot = at(170.575, 116.182, 53.28),
      head = at(172.856, 119.685, 55.03)
    stairs(p, foot, head, 2, 11, 51.3, fine, true)
    const quay: V2[] = [
        [173.694, 119.139],
        [174.66, 120.58],
        [177.03, 124.07],
        [180.71, 128.44],
        [179.19, 129.72],
        [175.38, 125.19],
        [172.94, 121.6],
        [172.018, 120.231],
      ],
      ring = quay.map(([x, y]): V2 => [x - O[0], y - O[1]])
    prism(p.m, ring, 51.3 - O[2], 55.03 - O[2], stone, slab)
    prism(p.hit, ring, 51.3 - O[2], 55.03 - O[2])
    // Behind the gate the quay rises gently with the lane until it meets the wall of the bridge.
    const lane = [
      [at(179.19, 129.72, 55.03), at(180.71, 128.44, 55.03)],
      [at(181.8, 132.95, 55.07), at(183.32, 131.67, 55.07)],
      [at(185.21, 137.12, 55.12), at(186.73, 135.84, 55.12)],
    ]
    for (let i = 1; i < lane.length; i++) {
      const [[a, b], [c, d]] = [lane[i - 1], lane[i]],
        low = (q: V3): V3 => [q[0], q[1], 51.3 - O[2]]
      for (const m of [p.m, p.hit]) {
        m.face([a, b, d, c], slab)
        m.face([low(c), low(a), a, c], stone)
      }
    }
    railing(p, [at(179.5, 129.95, 55.04), at(181.9, 132.85, 55.07), at(184.72, 136.32, 55.13)], fine, 1.1)
    railing(
      p,
      [at(169.78, 116.7, 53.28), at(172.06, 120.2, 55.03), at(173, 121.58, 55.03), at(175.44, 125.16, 55.03), at(179.22, 129.64, 55.03)],
      fine,
      1.1,
    )
    railing(p, [at(171.37, 115.66, 53.28), at(173.65, 119.17, 55.03)], fine, 1.1)
    const way = Math.atan2(128.7 - 124.3, 180.4 - 176.7)
    post(p, 180.56, 128.5, 55.03, 2.05, way)
    post(p, 179.38, 129.5, 55.03, 2.05, way)
    p.put(leaf(1.42, 1.95, fine), at(180.56, 128.5, 55.05), way - 0.12)

    // Under the footbridge: an open gate, and a wing that reaches out over the bank.
    const along = Math.atan2(4.1, 4.3)
    post(p, 118.93, 62.58, 53.1, 2.1, along)
    post(p, 120.73, 60.86, 53.12, 2.1, along)
    p.put(leaf(1.45, 2.02, fine, 0.42), at(118.93, 62.58, 53.1), along + Math.PI / 2)
    p.put(leaf(2.35, 2.02, fine), at(120.73, 60.86, 53.12), along + 0.1)

    // Between path and Siegelkammer.
    stairs(p, at(132.64, 51.36, 54.24), at(134.82, 50.01, 55.43), 2.1, 8, 53.6, fine)
    const landing = [at(134.27, 49.11, 0), at(135.82, 48.15, 0), at(136.93, 49.93, 0), at(135.38, 50.9, 0)].map(([x, y]): V2 => [x, y])
    prism(p.m, landing, 54.2 - O[2], 55.43 - O[2], stone, slab)
    prism(p.hit, landing, 54.2 - O[2], 55.43 - O[2])
    for (const s of [-1, 1]) {
      const nx = 0.526 * 0.98 * s,
        ny = 0.85 * 0.98 * s
      railing(p, [at(132.64 + nx, 51.36 + ny, 54.24), at(134.82 + nx, 50.01 + ny, 55.43)], fine, 1.1)
    }

    // The double gate to the library garden, closed as in the photo.
    const a = [39.98, 18.62],
      b = [43.6, 17.28],
      turn = Math.atan2(b[1] - a[1], b[0] - a[0])
    post(p, a[0], a[1], 55.6, 2.05, turn)
    post(p, b[0], b[1], 55.5, 2.05, turn)
    const half = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 - 0.06
    p.put(leaf(half, 2, fine, 0, true), at(a[0] + 0.05, a[1] - 0.02, 55.6), turn)
    p.put(leaf(half, 2, fine, 0, true), at(b[0] - 0.05, b[1] + 0.02, 55.6), turn + Math.PI)
    return p
  },
})
