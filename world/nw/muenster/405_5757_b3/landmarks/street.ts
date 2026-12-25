// What stands in the streets and has no counterpart in the kit: the double lanterns along
// Pferdegasse, the Fürstenberg monument, the court of the Geomuseum and the stone posts and
// board in front of St. Petri. Places come from the solved photos and the aerial picture.
import { lump } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, prism, tube } from '../../../../../kit/shapes.ts'

const steel: Paint = { mat: 'paint', tint: '#6d7376' },
  patina: Paint = { mat: 'copper', tint: '#3d6358' },
  granite: Paint = { mat: 'concrete', tint: '#a2a394' },
  sand: Paint = { mat: 'ashlar', tint: '#a8946f' },
  black: Paint = { mat: 'paint', tint: '#25282c' },
  white: Paint = { mat: 'paint', tint: '#e4e4df' }
const Z = 55

/** Slim post with two upright glass cylinders under silver caps. */
function lantern(fine: boolean): Part {
  const part = new Part(),
    m = part.m,
    n = fine ? 12 : 5
  lathe(
    m,
    [0, 0, -0.3],
    [
      [0.085, 0],
      [0.085, 1.3],
      [0.055, 1.36],
      [0.05, 4.15],
    ],
    n,
    steel,
  )
  tube(
    m,
    [
      [-0.36, 0, 3.85],
      [0.36, 0, 3.85],
    ],
    0.03,
    6,
    steel,
    true,
  )
  for (const s of [-1, 1]) {
    lathe(
      m,
      [s * 0.36, 0, 3.78],
      [
        [0, 0],
        [0.12, 0.01],
        [0.13, 0.1],
        [0.13, 0.14],
      ],
      n,
      steel,
    )
    lathe(
      m,
      [s * 0.36, 0, 3.92],
      [
        [0.12, 0],
        [0.135, 0.62],
      ],
      n,
      { mat: 'glow', tint: '#c9c6ba', k: 0.6 },
    )
    lathe(
      m,
      [s * 0.36, 0, 4.54],
      [
        [0.16, 0],
        [0.165, 0.1],
        [0.12, 0.17],
        [0, 0.19],
      ],
      n,
      steel,
    )
    if (fine)
      for (let i = 0; i < 4; i++)
        tube(
          m,
          [
            [s * 0.36 + 0.137 * Math.cos(i * 1.571), 0.137 * Math.sin(i * 1.571), 3.9],
            [s * 0.36 + 0.15 * Math.cos(i * 1.571), 0.15 * Math.sin(i * 1.571), 4.55],
          ],
          0.009,
          4,
          steel,
        )
  }
  box(part.hit, [0, 0, 0], 0.18, 0.18, 4)
  return part
}

/** Franz von Fürstenberg, bronze of 1875, in a long coat with his hat under the left arm. Faces −y. */
function minister(fine: boolean): Part {
  const part = new Part(),
    m = part.m,
    S = fine ? 20 : 7,
    b = 0.72
  box(m, [0, 0, -0.4], 1.12, 1.02, 0.98, 0, granite)
  box(m, [0, 0, 0.58], 0.86, 0.8, 0.12, 0, patina)
  // legs in stockings, the right one set forward
  for (const [x, y] of [
    [-0.12, -0.17],
    [0.13, 0.08],
  ] as const) {
    tube(
      m,
      [
        [x, y, b],
        [x, y + 0.01, b + 0.13],
        [x, y + 0.035, b + 0.34],
        [x * 0.95, y * 0.8 - 0.01, b + 0.54],
        [x * 0.85, y * 0.35, b + 0.95],
      ],
      i => [0.058, 0.05, 0.076, 0.07, 0.11][i],
      fine ? 10 : 5,
      patina,
    )
    tube(
      m,
      [
        [x, y + 0.07, b + 0.045],
        [x * 1.12, y - 0.1, b + 0.045],
        [x * 1.18, y - 0.2, b + 0.03],
      ],
      i => [0.052, 0.054, 0.03][i],
      fine ? 8 : 4,
      patina,
      true,
    )
  }
  // Coat: open in front below the waist, folds towards the hem.
  const ring = (t: number): [number, number, number] => {
    const k: [number, number, number, number][] = [
      [0, 0.29, 0.25, 0.05],
      [0.28, 0.25, 0.21, 0.03],
      [0.5, 0.2, 0.155, 0],
      [0.72, 0.245, 0.165, -0.01],
      [0.88, 0.235, 0.14, 0],
      [0.96, 0.12, 0.1, 0],
      [1, 0.07, 0.075, 0],
    ]
    const i = Math.max(
        1,
        k.findIndex(q => q[0] >= t),
      ),
      [p, q] = [k[i - 1], k[i]],
      f = (t - p[0]) / (q[0] - p[0])
    return [p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f, p[3] + (q[3] - p[3]) * f]
  }
  const coat = (t: number, a: number): V3 => {
    const [rx, ry, dy] = ring(t),
      skirt = Math.max(0, 1 - t / 0.5),
      fold = 1 + 0.09 * skirt * Math.sin(a * 7 + 1) + 0.03 * Math.sin(a * 5 + t * 9)
    return [Math.sin(a) * rx * fold, -Math.cos(a) * ry * fold + dy, b + 0.52 + t * 1.12]
  }
  const rows = fine ? 15 : 5
  m.paint(patina)
  m.sheet(rows, S + 1, (i, j) => {
    const t = i / (rows - 1),
      gap = t < 0.42 ? 0.5 * (1 - t / 0.42) : 0,
      a = gap + ((Math.PI * 2 - 2 * gap) * j) / S,
      e = 0.02,
      q = coat(t, a),
      u = coat(t, a + e),
      v = coat(Math.min(1, t + e), a),
      o = coat(Math.max(0, t - e), a),
      A = [u[0] - q[0], u[1] - q[1], u[2] - q[2]],
      B = [v[0] - o[0], v[1] - o[1], v[2] - o[2]],
      n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]],
      l = Math.hypot(...n) || 1
    return { p: q, n: [n[0] / l, n[1] / l, n[2] / l] as V3, u: a * 0.25, v: t }
  })
  // arms: the right hand open at the hip, the left holding the hat. They start inside the coat.
  for (const s of [-1, 1]) {
    const hand: V3 = s < 0 ? [-0.27, -0.27, b + 0.95] : [0.2, -0.2, b + 1]
    tube(
      m,
      [
        [s * 0.1, 0, b + 1.53],
        [s * 0.205, 0.01, b + 1.475],
        [s * 0.275, 0.025, b + 1.36],
        [s * 0.31, 0.04, b + 1.19],
        [s * 0.29, -0.09, b + 1.05],
        hand,
      ],
      i => [0.05, 0.088, 0.088, 0.074, 0.066, 0.05][i],
      fine ? 12 : 5,
      patina,
      true,
    )
    lump(m, hand, 0.05, patina, 1.1, 3, fine ? 9 : 5)
    if (fine)
      for (let i = 0; i < 4; i++)
        tube(
          m,
          [
            hand,
            [hand[0] + (i - 1.5) * 0.018, hand[1] - 0.05, hand[2] - 0.07],
            [hand[0] + (i - 1.5) * 0.022, hand[1] - 0.055, hand[2] - 0.11],
          ],
          0.011,
          5,
          patina,
          true,
        )
  }
  lathe(
    m,
    [0.31, -0.02, b + 0.86],
    [
      [0.19, 0],
      [0.19, 0.03],
      [0.1, 0.05],
      [0.09, 0.14],
      [0, 0.15],
    ],
    fine ? 12 : 5,
    patina,
  )
  // head, wig and collar
  lathe(
    m,
    [0, -0.02, b + 1.6],
    [
      [0.062, 0],
      [0.065, 0.07],
      [0.09, 0.12],
      [0.105, 0.2],
      [0.1, 0.28],
      [0.065, 0.345],
      [0, 0.365],
    ],
    fine ? 14 : 6,
    patina,
  )
  if (fine) {
    // brows, eyes, mouth and chin
    for (const s of [-1, 1]) {
      tube(
        m,
        [
          [s * 0.018, -0.118, b + 1.862],
          [s * 0.05, -0.112, b + 1.868],
          [s * 0.072, -0.085, b + 1.858],
        ],
        0.011,
        5,
        patina,
        true,
      )
      lump(m, [s * 0.036, -0.108, b + 1.838], 0.013, patina, 0.8, 2, 6)
    }
    tube(
      m,
      [
        [-0.03, -0.108, b + 1.742],
        [0, -0.118, b + 1.745],
        [0.03, -0.108, b + 1.742],
      ],
      0.009,
      5,
      patina,
      true,
    )
    lump(m, [0, -0.095, b + 1.705], 0.032, patina, 0.8, 4, 8)
    lathe(
      m,
      [0, 0.035, b + 1.67],
      [
        [0.06, 0],
        [0.12, 0.04],
        [0.125, 0.18],
        [0.1, 0.28],
        [0, 0.32],
      ],
      14,
      patina,
    )
    tube(
      m,
      [
        [0, -0.115, b + 1.84],
        [0, -0.148, b + 1.79],
        [0, -0.118, b + 1.775],
      ],
      0.016,
      5,
      patina,
    )
    for (const s of [-1, 1])
      for (const z of [1.7, 1.75, 1.8])
        tube(
          m,
          [
            [s * 0.105, -0.03, b + z],
            [s * 0.115, 0.05, b + z],
          ],
          0.03,
          6,
          patina,
          true,
        )
    for (let i = 0; i < 6; i++)
      lathe(
        m,
        [0.03, -0.168 + (i < 2 ? 0.012 : 0), b + 1.08 + i * 0.075],
        [
          [0.014, 0],
          [0.014, 0.02],
          [0, 0.022],
        ],
        6,
        patina,
      )
  }
  box(part.hit, [0, 0, 0], 1.12, 1.02, 2.5)
  return part
}

function table(fine: boolean): Part {
  const part = new Part(),
    m = part.m
  lathe(
    m,
    [0, 0, 0.72],
    [
      [0.36, 0],
      [0.36, 0.025],
      [0, 0.026],
    ],
    fine ? 18 : 7,
    white,
  )
  lathe(
    m,
    [0, 0, 0.2],
    [
      [0.025, 0],
      [0.025, 0.52],
    ],
    6,
    white,
  )
  if (fine)
    for (let i = 0; i < 4; i++)
      tube(
        m,
        [
          [0, 0, 0.32],
          [0.33 * Math.cos(i * 1.571), 0.33 * Math.sin(i * 1.571), 0.01],
        ],
        0.014,
        5,
        white,
      )
  box(part.hit, [0, 0, 0], 0.6, 0.6, 0.74)
  return part
}

function chair(tint: string, fine: boolean): Part {
  const part = new Part(),
    m = part.m,
    shell: Paint = { mat: 'paint', tint }
  box(m, [0, 0, 0.44], 0.42, 0.42, 0.03, 0, shell, true)
  tube(
    m,
    [
      [0, 0.2, 0.47],
      [0, 0.235, 0.6],
      [0, 0.27, 0.84],
    ],
    i => [0.02, 0.02, 0.02][i],
    4,
    shell,
  )
  m.face(
    [
      [-0.2, 0.215, 0.56],
      [0.2, 0.215, 0.56],
      [0.18, 0.28, 0.86],
      [-0.18, 0.28, 0.86],
    ],
    shell,
  )
  m.face(
    [
      [0.2, 0.235, 0.56],
      [-0.2, 0.235, 0.56],
      [-0.18, 0.3, 0.86],
      [0.18, 0.3, 0.86],
    ],
    shell,
  )
  if (fine)
    for (const x of [-1, 1])
      for (const y of [-1, 1])
        tube(
          m,
          [
            [x * 0.15, y * 0.14, 0.44],
            [x * 0.21, y * 0.21, 0],
          ],
          0.012,
          5,
          white,
        )
  return part
}

export default landmark({
  title: 'Street furniture around Johannisstraße and Pferdegasse',
  sources: [
    'DOP NRW',
    'https://commons.wikimedia.org/wiki/File:Muenster_Fuerstenberghaus_08.jpg',
    'https://commons.wikimedia.org/wiki/File:Blick_auf_das_Geomuseum_Münster.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_St.-Petri-Kirche_--_2014_--_6904.jpg',
  ],
  at: [0, 0],
  bearing: 180,
  z: Z,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      turn = (bearing: number) => Math.PI - (bearing * Math.PI) / 180
    const lamp = lantern(fine)
    for (const [x, y, z] of [
      [171.19, 99.2, 57.58],
      [175.33, 104.02, 57.71],
      [181.98, 122.65, 58.07],
      [187.27, 142.27, 58.4],
      [194.05, 165.35, 58.7],
      [199.12, 186.29, 59.01],
      [207.19, 207.29, 59.25],
      [213.24, 226.18, 59.32],
    ])
      out.put(lamp, [x, y, z - Z], turn(16))
    out.put(minister(fine), [186.3, 179.7, 59.38 - Z], turn(72))

    // Court of the Geomuseum: boulder in a ring of pebbles, tables, benches, notice pillar.
    const court = 58.8 - Z
    lathe(
      m,
      [165.6, 151.35, court - 0.1],
      [
        [1.75, 0],
        [1.75, 0.16],
        [1.6, 0.17],
      ],
      fine ? 28 : 9,
      { mat: 'metal', tint: '#6a4a3a' },
    )
    lathe(
      m,
      [165.6, 151.35, court],
      [
        [1.62, 0.05],
        [0, 0.07],
      ],
      fine ? 24 : 9,
      { mat: 'gravel', tint: '#a08d80' },
    )
    const R = fine ? 26 : 8,
      H = fine ? 11 : 4
    m.paint({ mat: 'rustic', tint: '#6e5748' })
    const stoneAt = (i: number, j: number): V3 => {
      const t = (i / (H - 1)) * 1.45,
        a = ((j % R) / R) * Math.PI * 2,
        k = 1 + 0.09 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 5 + t * 6) + 0.045 * Math.sin(a * 9 + t * 11)
      return [
        165.6 + Math.cos(t) ** 0.6 * 0.85 * k * Math.cos(a),
        151.35 + Math.cos(t) ** 0.6 * 1.25 * k * Math.sin(a),
        court + Math.sin(t) * 1.08 * (1 + 0.12 * Math.sin(a * 2 + 0.6)),
      ]
    }
    m.sheet(H, R + 1, (i, j) => {
      const p = stoneAt(i, j),
        n = [p[0] - 165.6, (p[1] - 151.35) * 0.6, (p[2] - court) * 0.9 + 0.05],
        l = Math.hypot(...n)
      return { p, n: [n[0] / l, n[1] / l, n[2] / l] as V3, u: j * 0.25, v: i * 0.2 }
    })
    box(out.hit, [165.6, 151.35, court], 1.6, 2.4, 1)
    const tb = table(fine),
      chairs = ['#c78a2c', '#a9c6d8', '#c9c1b8'].map(c => chair(c, fine))
    for (const [k, [x, y]] of [
      [160.7, 150.2],
      [161, 153.5],
      [167.8, 149.4],
      [168.2, 152.8],
      [171.1, 148.7],
      [172, 151.6],
    ].entries()) {
      out.put(tb, [x, y, court], 0)
      const n = [2, 2, 3, 3, 4, 2][k]
      for (let i = 0; i < n; i++) {
        const a = k * 1.3 + (i * 6.283) / n + 0.3 * Math.sin(k * 7 + i * 3)
        out.put(
          chairs[(k + i * 2) % 3],
          [x + 0.72 * Math.cos(a), y + 0.72 * Math.sin(a), court],
          a - Math.PI / 2 + Math.PI + 0.2 * Math.sin(i * 5 + k),
        )
      }
    }
    for (const [x, y, z] of [
      [171.5, 157.0, court],
      [168.6, 144.6, court],
    ]) {
      box(m, [x, y, z - 0.2], 3.4, 0.55, 0.6, -0.08, { mat: 'concrete', tint: '#c9c0b0' })
      box(m, [x - 0.4, y, z + 0.4], 2.3, 0.5, 0.05, -0.08, { mat: 'wood', tint: '#6b3f30' })
      box(out.hit, [x, y, z - 0.2], 3.4, 0.55, 0.65, -0.08)
    }
    box(m, [178.15, 154.05, court - 0.45], 0.42, 0.42, 1.95, 0, black)
    box(out.hit, [178.15, 154.05, court - 0.45], 0.42, 0.42, 1.95)
    lathe(
      m,
      [186.0, 149.15, court - 0.65],
      [
        [0.055, 0],
        [0.055, 1.05],
        [0, 1.06],
      ],
      8,
      black,
    )

    // Between the English department and the Geomuseum the court ends at a retaining wall: the ground steps up three metres. The edge
    // follows the foot of the step in the height data and the shadow line in the aerial picture. The railing is inferred from the drop.
    const edge: [number, number, number, number, number][] = [
      // foot x, y, crest x, y, height of the upper path
      [141.8, 131.8, 142, 136.3, 58.98],
      [146, 130.7, 146.2, 135, 59.36],
      [151, 128.9, 151.2, 134, 59.58],
      [157, 127.5, 157.3, 132.6, 59.7],
      [163, 126.7, 163.4, 131.6, 59.72],
      [167.7, 125.6, 168.4, 130, 59.68],
    ]
    const path: Paint = { mat: 'sett', tint: '#8a857b' }
    edge.forEach(([x, y, X, Y, z], i) => {
      const h = z - Z + 0.03
      if (i === 0)
        m.face(
          [
            [X, Y, 1],
            [x, y, 1],
            [x, y, h],
            [X, Y, h],
          ],
          sand,
        )
      if (i === edge.length - 1) {
        m.face(
          [
            [x, y, 1],
            [X, Y, 1],
            [X, Y, h],
            [x, y, h],
          ],
          sand,
        )
        return
      }
      const [u, v, U, V, w] = edge[i + 1],
        k = w - Z + 0.03
      m.face(
        [
          [x, y, 1],
          [u, v, 1],
          [u, v, k],
          [x, y, h],
        ],
        sand,
      )
      for (const mesh of [m, out.hit]) {
        mesh.face(
          [
            [x, y, h],
            [u, v, k],
            [U, V, k],
          ],
          path,
        )
        mesh.face(
          [
            [x, y, h],
            [U, V, k],
            [X, Y, h],
          ],
          path,
        )
      }
      prism(
        out.hit,
        [
          [x, y],
          [u, v],
          [u + 0.05, v + 0.25],
          [x + 0.05, y + 0.25],
        ],
        1,
        h + 1,
      )
      tube(
        m,
        [
          [x, y + 0.1, h + 0.04],
          [u, v + 0.1, k + 0.04],
        ],
        0.19,
        4,
        sand,
      )
      const n = Math.round(Math.hypot(u - x, v - y) / (fine ? 0.14 : 2)),
        at = (t: number, up: number): V3 => [x + (u - x) * t, y + 0.12 + (v - y) * t, h + (k - h) * t + up]
      for (const up of [0.3, 1.05]) tube(m, [at(0, up), at(1, up)], 0.022, 5, black)
      for (let j = 0; j < n; j++) tube(m, [at(j / n, 0.1), at(j / n, 1.05)], 0.011, 4, black)
    })

    // In front of St. Petri: weathered sandstone posts along the path and the parish board.
    const post = new Part()
    lathe(
      post.m,
      [0, 0, -0.3],
      [
        [0.17, 0],
        [0.16, 0.95],
        [0.13, 1.08],
        [0, 1.13],
      ],
      fine ? 10 : 5,
      sand,
    )
    box(post.hit, [0, 0, 0], 0.32, 0.32, 0.8)
    for (const [x, y] of [
      [59.4, 201.8],
      [57.8, 202.6],
      [56.8, 202.9],
      [55.2, 203.5],
      [53.6, 204],
    ])
      out.put(post, [x, y, 55.2 - Z], 0)
    const board = new Part()
    for (const x of [-0.62, 0.62])
      tube(
        board.m,
        [
          [x, 0, -0.2],
          [x, 0, 2.05],
        ],
        0.035,
        7,
        black,
        true,
      )
    box(board.m, [0, 0, 0.95], 1.24, 0.09, 1, 0, black, true)
    if (fine)
      for (const [x, w, h, c] of [
        [-0.36, 0.38, 0.55, '#d9d6cc'],
        [0.08, 0.36, 0.5, '#e6e2d6'],
        [0.43, 0.24, 0.36, '#c6cfd2'],
      ] as const)
        box(board.m, [x, -0.05, 1.2 + (0.55 - h) / 2], w, 0.012, h, 0, { mat: 'paint', tint: c })
    box(board.hit, [0, 0, 0], 1.3, 0.12, 2)
    out.put(board, [60, 198.3, 55.18 - Z], turn(315))
    return out
  },
})
