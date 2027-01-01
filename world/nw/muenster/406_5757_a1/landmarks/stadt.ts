// Pieces that stand on the street in front of the station, each once, its front to the south (−y), the ground at z = 0. Sizes come from photos in
// which a person, a kerb or a door stands beside them. Nothing carries the name or the sign of a company.
import { Part } from '../../../../../kit/landmark.ts'
import { Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, tube } from '../../../../../kit/shapes.ts'

const STEEL: Paint = { mat: 'metal', tint: '#8b9091' },
  GREY: Paint = { mat: 'paint', tint: '#85898a' },
  POLE: Paint = { mat: 'metal', tint: '#9ba0a0' },
  BLACK: Paint = { mat: 'paint', tint: '#1c1e1f' },
  HOUSING: Paint = { mat: 'paint', tint: '#1f2422' },
  WHITE: Paint = { mat: 'paint', tint: '#e0e0db' },
  RED: Paint = { mat: 'paint', tint: '#b3262a' },
  BLUE: Paint = { mat: 'paint', tint: '#1f5a9e' },
  BACK: Paint = { mat: 'paint', tint: '#a9adae' },
  CLEAR: Paint = { mat: 'plain', tint: '#dfe9e6' }

const south = (y = 0, z = 0) => new Face([0, y, z], [0, -1, 0]),
  north = (y = 0, z = 0) => new Face([0, y, z], [0, 1, 0]),
  /** A solid, invisible box to bump into. */
  hit = (out: Part, x: number, y: number, w: number, d: number, h: number) => {
    out.hit.solid = true
    box(out.hit, [x, y, -0.1], w, d, h + 0.1, 0, 'plain')
  },
  circle = (u: number, v: number, r: number, n = 24): V2[] =>
    Array.from({ length: n }, (_, i) => [u + Math.cos((i / n) * 6.2832) * r, v + Math.sin((i / n) * 6.2832) * r]),
  flat = (m: Mesh, f: Face, ring: readonly V2[], d: number, p: Paint, ...holes: (readonly V2[])[]) =>
    m.face(
      ring.map(q => f.at(q[0], q[1], d)),
      p,
      holes.map(h => h.map(q => f.at(q[0], q[1], d))),
    ),
  /** A pane one can look through from both sides. */
  glass = (out: Part, ring: readonly V3[]) => {
    out.clear.face(ring, CLEAR)
    out.clear.face([...ring].reverse(), CLEAR)
  },
  back = (m: Mesh, f: Face, ring: readonly V2[], d: number) => m.face(ring.map(q => f.at(q[0], q[1], d - 0.006)).reverse(), BACK)

// ---- waiting
/** A bus shelter: flat steel posts in a row behind the bench, a glass roof that reaches over the people, dots and a letter on the panes. */
export function shelter(length: number, name: string, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    n = Math.round(length / 1.75),
    step = length / n,
    [H, D] = [2.48, 1.75],
    dot: Paint = { mat: 'plain', tint: '#c9d0cd' }
  hit(out, 0, 0.05, length, 0.2, 2.5)
  for (let i = 0; i <= n; i++) {
    const x = -length / 2 + i * step
    box(m, [x, 0.05, 0], 0.07, 0.2, H, 0, GREY)
    // the arm that carries the roof, thinner towards its end
    prism2(m, x, [
      [0.16, H - 0.02],
      [0.16, H + 0.1],
      [-D, H + 0.24],
      [-D, H + 0.17],
    ])
    if (fine) box(m, [x, 0.05, 0], 0.16, 0.3, 0.02, 0, STEEL)
  }
  for (const [y, z] of [
    [-D, H + 0.17],
    [-0.75, H + 0.13],
    [0.12, H + 0.03],
  ])
    box(m, [0, y, z], length + 0.12, 0.07, 0.07, 0, GREY)
  const f = south(0.02)
  for (let i = 0; i < n; i++) {
    const [a, b] = [-length / 2 + i * step + 0.06, -length / 2 + (i + 1) * step - 0.06]
    glass(out, [
      [a - 0.05, 0.15, H + 0.12],
      [a - 0.05, -D - 0.05, H + 0.27],
      [b + 0.05, -D - 0.05, H + 0.27],
      [b + 0.05, 0.15, H + 0.12],
    ])
    glass(out, [f.at(a, 0.22), f.at(b, 0.22), f.at(b, 2.34), f.at(a, 2.34)])
    if (!fine) continue
    for (const v of [0.2, 2.34]) f.block(m, a, v, b, v + 0.035, -0.02, 0.02, GREY)
    // two rows of pale dots, so that nobody walks into the glass
    for (const v of [1.42, 1.53])
      for (let u = a + 0.08; u < b - 0.04; u += 0.11)
        for (const g of [f, north(0.02)]) flat(m, g, circle(g === f ? u : -u, v, 0.026, 6), 0.004, dot)
  }
  if (fine) {
    // seats of wooden slats on steel arms
    const [s0, s1] = [-length / 2 + 0.9, length / 2 - step - 0.4]
    for (const [y, z] of [
      [-0.5, 0.45],
      [-0.4, 0.45],
      [-0.3, 0.45],
      [-0.2, 0.46],
    ])
      box(m, [(s0 + s1) / 2, y, z], s1 - s0, 0.085, 0.03, 0, { mat: 'wood', tint: '#8d7656' }, true)
    for (let x = s0 + 0.5; x < s1; x += step) {
      box(m, [x, -0.25, 0.39], 0.05, 0.56, 0.05, 0, GREY, true)
      box(m, [x, -0.1, 0], 0.05, 0.05, 0.42, 0, GREY)
    }
    hit(out, (s0 + s1) / 2, -0.3, s1 - s0, 0.5, 0.45)
    // letters on the glass, readable from both sides
    for (const [x, b] of [
      [-length / 2 + step * 1.5, 180],
      [length / 2 - step * 1.5, 0],
    ])
      out.signs.push({ text: name, at: [x, b ? -0.004 : 0.044, 1.92], bearing: b, w: 0.5, h: 0.36, kind: 'letters', fg: '#dfe3e0' })
  }
  // the lit case with the plans, and a pane that keeps off the wind, at the end the buses come from
  for (const s of [-1, 1]) {
    const x = (s * length) / 2
    glass(out, [
      [x, 0, 0.22],
      [x, -1.15, 0.22],
      [x, -1.15, 2.3],
      [x, 0, 2.3],
    ])
    if (fine) for (const z of [0.2, 2.3]) box(m, [x, -0.57, z], 0.035, 1.15, 0.035, 0, GREY, true)
    box(m, [x, -1.15, 0], 0.06, 0.06, H + 0.1, 0, GREY)
  }
  box(m, [length / 2 - step / 2, -0.06, 0.95], step - 0.25, 0.1, 1.15, 0, GREY, true)
  const g = south(-0.11)
  g.panel(m, length / 2 - step + 0.19, 1.0, length / 2 - 0.19, 2.04, 0.008, { mat: 'paint', tint: '#dfe0da' })
  if (fine) {
    const q = random(name)
    for (let i = 0; i < 5; i++) {
      const u = length / 2 - step + 0.3 + (i % 3) * 0.42,
        v = 1.1 + Math.floor(i / 3) * 0.48
      g.panel(m, u, v, u + 0.34, v + 0.38, 0.016, { mat: 'paint', tint: q.pick(['#c8cfd4', '#e4d9a0', '#cfd8c9', '#d5c6c8', '#b9c7d4']) })
      for (let k = 0; k < 4; k++)
        g.panel(m, u + 0.03, v + 0.06 + k * 0.07, u + q.range(0.18, 0.31), v + 0.085 + k * 0.07, 0.024, { mat: 'paint', tint: '#6d7377' })
    }
  }
  return out
}
/** A plate 7 cm wide across x, its outline in y and z. */
function prism2(m: Mesh, x: number, ring: readonly V2[]) {
  const a = ring.map(([y, z]): V3 => [x + 0.03, y, z]),
    b = ring.map(([y, z]): V3 => [x - 0.03, y, z])
  const turn = ring.reduce((s, q, i) => s + q[0] * ring[(i + 1) % ring.length][1] - q[1] * ring[(i + 1) % ring.length][0], 0) > 0
  m.face(turn ? a : [...a].reverse(), GREY)
  m.face(turn ? [...b].reverse() : b, GREY)
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length
    m.face(turn ? [b[i], b[j], a[j], a[i]] : [a[i], a[j], b[j], b[i]], GREY)
  }
}

/** The tall column of a stop: its letter, a clock, the H, and when the next buses come. */
export function stele(name: string, lines: readonly (readonly [string, string, string])[], fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    [w, d, h] = [0.82, 0.3, 3.35],
    body: Paint = { mat: 'paint', tint: '#a5a49c' }
  prism(
    m,
    [
      [-w / 2, -d / 2 + 0.05],
      [-w / 2 + 0.06, -d / 2],
      [w / 2 - 0.06, -d / 2],
      [w / 2, -d / 2 + 0.05],
      [w / 2, d / 2 - 0.05],
      [w / 2 - 0.06, d / 2],
      [-w / 2 + 0.06, d / 2],
      [-w / 2, d / 2 - 0.05],
    ],
    0,
    h,
    body,
  )
  hit(out, 0, 0, w, d, h)
  if (!fine) return out
  for (const [f, bearing] of [
    [south(-d / 2), 180],
    [north(d / 2), 0],
  ] as const) {
    f.panel(m, -0.33, 1.42, 0.33, 2.5, 0.006, BLACK)
    f.panel(m, -0.35, 0.02, 0.35, 0.1, 0.006, { mat: 'paint', tint: '#6b6b66' })
    for (const v of [0.72, 1.36]) f.panel(m, -w / 2 + 0.07, v, w / 2 - 0.07, v + 0.008, 0.005, { mat: 'plain', tint: '#5f5f5b' })
    flat(m, f, circle(0.14, 3.02, 0.17, 24), 0.014, { mat: 'paint', tint: '#dddcd4' })
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.2832,
        [s, c] = [Math.sin(a), Math.cos(a)]
      flat(
        m,
        f,
        [
          [0.14 + s * 0.15 - c * 0.007, 3.02 + c * 0.15 + s * 0.007],
          [0.14 + s * 0.12 - c * 0.007, 3.02 + c * 0.12 + s * 0.007],
          [0.14 + s * 0.12 + c * 0.007, 3.02 + c * 0.12 - s * 0.007],
          [0.14 + s * 0.15 + c * 0.007, 3.02 + c * 0.15 - s * 0.007],
        ],
        0.022,
        BLACK,
      )
    }
    for (const [a, l, t] of [
      [1.1, 0.08, 0.016],
      [5.0, 0.12, 0.011],
    ]) {
      const [s, c] = [Math.sin(a), Math.cos(a)]
      flat(
        m,
        f,
        [
          [0.14 - c * t, 3.02 + s * t],
          [0.14 + s * l - c * t, 3.02 + c * l + s * t],
          [0.14 + s * l + c * t, 3.02 + c * l - s * t],
          [0.14 + c * t, 3.02 - s * t],
        ],
        0.03,
        BLACK,
      )
    }
    // the sign of every German stop
    flat(m, f, circle(0, 2.66, 0.115, 20), 0.014, { mat: 'paint', tint: '#dfc63a' }, circle(0, 2.66, 0.085, 20))
    flat(m, f, circle(0, 2.66, 0.085, 20), 0.014, { mat: 'paint', tint: '#1f6b3a' })
    const sign = (text: string, u: number, v: number, W: number, H: number, fg: string) =>
      out.signs.push({ text, at: f.at(u, v, 0.026), bearing, w: W, h: H, kind: 'letters', fg })
    sign('H', 0, 2.66, 0.1, 0.12, '#e9d24a')
    sign(name, -0.2, 3.04, 0.28, 0.24, '#26282a')
    lines.forEach(([no, to, min], i) => {
      const v = 2.38 - i * 0.16
      sign(no, -0.27, v, 0.08, 0.085, '#f0a020')
      sign(to, -0.03, v, 0.34, 0.08, '#f0a020')
      sign(min, 0.26, v, 0.1, 0.08, '#f0a020')
    })
    flat(m, f, circle(0, 1.28, 0.045, 14), 0.014, { mat: 'paint', tint: '#d7b62c' })
  }
  return out
}

// ---- light
/** A square column of light: pale glass above, grey metal below. */
export function light(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  box(m, [0, 0, 0], 0.22, 0.22, 2.75, 0, { mat: 'paint', tint: '#7f8484' })
  box(m, [0, 0, 2.77], 0.2, 0.2, 1.62, 0, { mat: 'lacquer', tint: '#dfe2dc' })
  if (fine) {
    for (const z of [2.74, 4.39]) box(m, [0, 0, z], 0.23, 0.23, 0.035, 0, STEEL, true)
    south(-0.11).panel(m, -0.07, 0.5, 0.07, 1.0, 0.006, { mat: 'paint', tint: '#747979' })
  }
  hit(out, 0, 0, 0.24, 0.24, 2.6)
  return out
}
/** The tall lamps of the square: a slim pole with four flat heads. */
export function mast(h: number, fine: boolean, heads = 4): Part {
  const out = new Part(),
    m = out.m
  lathe(
    m,
    [0, 0, 0],
    [
      [0.115, 0],
      [0.1, h * 0.35],
      [0.055, h],
      [0, h + 0.03],
    ],
    fine ? 10 : 5,
    POLE,
  )
  for (let i = 0; i < heads; i++) {
    const a = (i / heads) * 6.2832 + 0.4,
      [c, s] = [Math.cos(a), Math.sin(a)],
      at = (r: number, e: number, z: number): V3 => [c * r - s * e, s * r + c * e, h + z]
    tube(m, [at(0, 0, -0.05), at(0.35, 0, 0.05), at(0.62, 0, 0.07)], 0.028, fine ? 6 : 3, POLE)
    // a flat six-sided head
    const ring: [number, number][] = [
        [0.5, -0.13],
        [0.66, -0.2],
        [1.02, -0.2],
        [1.16, -0.08],
        [1.16, 0.08],
        [1.02, 0.2],
        [0.66, 0.2],
        [0.5, 0.13],
      ],
      head: Paint = { mat: 'paint', tint: '#6f7476' }
    m.face(
      ring.map(([r, e]) => at(r, e, 0.16)),
      head,
    )
    m.face(
      [...ring].reverse().map(([r, e]) => at(r, e, 0.06)),
      { mat: 'lacquer', tint: '#cfd4d0' },
    )
    ring.forEach(([r, e], k) => {
      const [R, E] = ring[(k + 1) % ring.length]
      m.face([at(r, e, 0.06), at(R, E, 0.06), at(R, E, 0.16), at(r, e, 0.16)], head)
    })
  }
  if (fine) {
    lathe(
      m,
      [0, 0, 0],
      [
        [0.15, 0],
        [0.15, 0.03],
        [0.12, 0.05],
      ],
      10,
      STEEL,
    )
    south(-0.1).block(m, -0.05, 0.55, 0.05, 0.95, 0, 0.012, { mat: 'metal', tint: '#8a8f90' })
  }
  hit(out, 0, 0, 0.24, 0.24, 2.6)
  return out
}

/** The lamp of the side streets: a grey pole, a funnel of milky glass and a flat hat. */
export function hat(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    n = fine ? 18 : 6
  lathe(
    m,
    [0, 0, 0],
    [
      [0.085, 0],
      [0.085, 1.1],
      [0.055, 1.18],
      [0.045, 4.85],
      [0, 4.86],
    ],
    fine ? 10 : 4,
    GREY,
  )
  lathe(
    m,
    [0, 0, 4.8],
    [
      [0.06, 0],
      [0.08, 0.05],
      [0.21, 0.42],
    ],
    n,
    { mat: 'lacquer', tint: '#dcdcd2' },
  )
  lathe(
    m,
    [0, 0, 5.2],
    [
      [0.2, 0.01],
      [0.4, 0.05],
      [0.41, 0.08],
      [0.1, 0.17],
      [0, 0.19],
    ],
    n,
    GREY,
  )
  hit(out, 0, 0, 0.2, 0.2, 2.6)
  return out
}

// ---- signals
type Lamp = readonly [tint: string, on: boolean]
const LAMPS: Record<string, readonly Lamp[]> = {
  red: [
    ['#e2382e', true],
    ['#4d3c14', false],
    ['#123822', false],
  ],
  green: [
    ['#45130f', false],
    ['#4d3c14', false],
    ['#37e08a', true],
  ],
  walk: [
    ['#45130f', false],
    ['#37e08a', true],
  ],
  stop: [
    ['#e2382e', true],
    ['#123822', false],
  ],
}
/** The housing with its lamps and hoods. */
function head(m: Mesh, f: Face, u: number, v: number, kind: keyof typeof LAMPS, fine: boolean, board = false) {
  const l = LAMPS[kind],
    H = l.length * 0.3 + 0.02
  if (board) f.block(m, u - 0.27, v - H / 2 - 0.1, u + 0.27, v + H / 2 + 0.1, -0.005, 0.01, { mat: 'paint', tint: '#dadad4' })
  f.block(m, u - 0.155, v - H / 2, u + 0.155, v + H / 2, 0.01, 0.2, HOUSING)
  l.forEach(([tint, on], i) => {
    const c = v + H / 2 - 0.16 - i * 0.3
    flat(m, f, circle(u, c, 0.1, fine ? 16 : 8), 0.209, { mat: on ? 'glow' : 'lacquer', tint })
    if (!fine) return
    // a hood over the upper half
    const arc = Array.from({ length: 8 }, (_, k): V2 => [u + Math.cos((k / 7) * 3.1416) * 0.118, c + Math.sin((k / 7) * 3.1416) * 0.118])
    for (let k = 0; k < 7; k++) {
      const [a, b] = [arc[k], arc[k + 1]],
        ring = [f.at(a[0], a[1], 0.2), f.at(b[0], b[1], 0.2), f.at(b[0], b[1], 0.37), f.at(a[0], a[1], 0.37)]
      m.face(ring, HOUSING)
      m.face([...ring].reverse(), HOUSING)
    }
  })
}
const disc = (m: Mesh, f: Face, v: number, r: number, p: Paint, d = 0.08) => {
  flat(m, f, circle(0, v, r), d, WHITE, circle(0, v, r * 0.94))
  flat(m, f, circle(0, v, r * 0.94), d, p)
  back(m, f, circle(0, v, r), d)
}
/** A post with signal heads: the front shows `a`, `b` stands a quarter turn to the right of it. */
export function signal(
  o: { h?: number; a: keyof typeof LAMPS; b?: keyof typeof LAMPS; sign?: 'walk' | 'bike' | 'none'; low?: boolean },
  fine: boolean,
): Part {
  const out = new Part(),
    m = out.m,
    h = o.h ?? 3.55,
    top = o.low ? 2.45 : 2.85
  lathe(
    m,
    [0, 0, 0],
    [
      [0.075, 0],
      [0.07, h],
      [0, h + 0.03],
    ],
    fine ? 10 : 5,
    POLE,
  )
  if (fine)
    lathe(
      m,
      [0, 0, 0],
      [
        [0.1, 0],
        [0.1, 0.34],
        [0.076, 0.4],
      ],
      10,
      POLE,
    )
  head(m, south(-0.1), 0, top, o.a, fine)
  if (o.b) head(m, new Face([0.1, 0, 0], [1, 0, 0]), 0, top, o.b, fine)
  const f = south(-0.02)
  if (o.sign === 'walk') {
    disc(m, f, h - 0.02, 0.29, BLUE)
    if (fine) figures(m, f, h - 0.02)
  }
  if (o.sign === 'bike') {
    disc(m, f, h - 0.02, 0.29, BLUE)
    if (fine) velo(m, f, h - 0.02)
  }
  // the yellow box one presses
  if (fine) south(-0.07).block(m, -0.05, 0.95, 0.05, 1.18, 0, 0.07, { mat: 'paint', tint: '#d8ad22' })
  hit(out, 0, 0, 0.2, 0.2, 2.6)
  return out
}
/** A grown-up with a child by the hand, as on the sign for footpaths. */
function figures(m: Mesh, f: Face, v: number) {
  const white = { mat: 'paint', tint: '#eceeee' } as const,
    one = (u: number, w: number, s: number) => {
      flat(m, f, circle(u, w + 0.34 * s, 0.05 * s, 10), 0.088, white)
      flat(
        m,
        f,
        [
          [u - 0.065 * s, w],
          [u + 0.065 * s, w],
          [u + 0.05 * s, w + 0.27 * s],
          [u - 0.05 * s, w + 0.27 * s],
        ],
        0.088,
        white,
      )
      flat(
        m,
        f,
        [
          [u - 0.06 * s, w - 0.22 * s],
          [u - 0.015 * s, w - 0.22 * s],
          [u - 0.01 * s, w - 0.008],
          [u - 0.06 * s, w - 0.008],
        ],
        0.088,
        white,
      )
      flat(
        m,
        f,
        [
          [u + 0.03 * s, w - 0.22 * s],
          [u + 0.075 * s, w - 0.22 * s],
          [u + 0.06 * s, w - 0.008],
          [u + 0.01 * s, w - 0.008],
        ],
        0.088,
        white,
      )
    }
  one(-0.05, v - 0.03, 0.55)
  one(0.1, v - 0.07, 0.34)
}
function velo(m: Mesh, f: Face, v: number) {
  const white = { mat: 'paint', tint: '#eceeee' } as const,
    s = 0.42,
    line = (a: V2, b: V2) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        [x, y] = [((a[1] - b[1]) / l) * 0.011, ((b[0] - a[0]) / l) * 0.011]
      flat(
        m,
        f,
        [
          [a[0] - x, a[1] - y],
          [b[0] - x, b[1] - y],
          [b[0] + x, b[1] + y],
          [a[0] + x, a[1] + y],
        ],
        0.088,
        white,
      )
    },
    q = (a: number, b: number): V2 => [a * s, v + b * s]
  for (const c of [-0.28, 0.28])
    for (let i = 0; i < 12; i++) {
      const p = (k: number) => q(c + Math.cos((k / 12) * 6.2832) * 0.19, -0.1 + Math.sin((k / 12) * 6.2832) * 0.19)
      line(p(i), p(i + 1))
    }
  for (const [a, b] of [
    [q(-0.28, -0.1), q(-0.1, 0.17)],
    [q(-0.1, 0.17), q(0.18, 0.17)],
    [q(0.18, 0.17), q(0, -0.1)],
    [q(0, -0.1), q(-0.28, -0.1)],
    [q(0, -0.1), q(-0.13, 0.25)],
    [q(0.28, -0.1), q(0.16, 0.28)],
    [q(0.16, 0.28), q(0.27, 0.28)],
  ] as [V2, V2][])
    line(a, b)
}
/** The mast that bends over the lanes to the left of whoever drives towards it: `reach` metres to −x. */
export function bow(reach: number, kind: keyof typeof LAMPS, sign: 'walk' | 'child' | 'none', fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    top = 5.75,
    r = 1.9,
    path: V3[] = [
      [0, 0, 0],
      [0, 0, top - r],
    ]
  for (let k = 1; k <= 7; k++) {
    const a = (k / 7) * 1.5
    path.push([-r * (1 - Math.cos(a)) * 1.25, 0, top - r + r * Math.sin(a)])
  }
  path.push([-reach, 0, top + 0.06])
  tube(m, path, i => (i < 2 ? 0.095 : Math.max(0.05, 0.088 - i * 0.004)), fine ? 10 : 5, POLE, true)
  if (fine)
    lathe(
      m,
      [0, 0, 0],
      [
        [0.13, 0],
        [0.13, 0.42],
        [0.1, 0.5],
      ],
      12,
      POLE,
    )
  head(m, south(-0.09), 0, 2.85, kind, fine)
  // the one at the end of the arm hangs beside it, on a white board
  head(m, south(-0.05), -reach - 0.1, top - 0.1, kind, fine, true)
  const f = south(-0.03)
  if (sign === 'walk') {
    disc(m, f, 3.95, 0.3, BLUE)
    if (fine) figures(m, f, 3.95)
    plate(m, f, 0, 3.5, 0.42, 0.24, WHITE)
  }
  if (sign === 'child') {
    triangle(m, f, 4.0)
    plate(m, f, 0, 3.47, 0.42, 0.2, WHITE)
  }
  hit(out, 0, 0, 0.24, 0.24, 2.6)
  return out
}
const plate = (m: Mesh, f: Face, u: number, v: number, w: number, h: number, p: Paint, d = 0.08) => {
  const r: V2[] = [
    [u - w / 2, v - h / 2],
    [u + w / 2, v - h / 2],
    [u + w / 2, v + h / 2],
    [u - w / 2, v + h / 2],
  ]
  flat(m, f, r, d, p)
  back(m, f, r, d)
}
function triangle(m: Mesh, f: Face, v: number) {
  const t = (s: number): V2[] => [
    [-0.45 * s, v - 0.26 * s],
    [0.45 * s, v - 0.26 * s],
    [0, v + 0.52 * s],
  ]
  flat(m, f, t(0.9), 0.08, RED, t(0.62))
  flat(m, f, t(0.62), 0.08, WHITE)
  back(m, f, t(0.9), 0.08)
}

// ---- signs
/** The end of the planted strip: a red and white arrow board, above it how fast one may drive. */
export function nose(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    f = south(-0.03)
  lathe(
    m,
    [0, 0, 0],
    [
      [0.038, 0],
      [0.038, 2.95],
      [0, 2.97],
    ],
    fine ? 8 : 4,
    POLE,
  )
  plate(m, f, 0, 0.75, 0.5, 0.75, WHITE, 0.03)
  for (const v of [0.47, 0.8])
    for (const s of [-1, 1]) {
      const r: V2[] = [
        [0, v + 0.16],
        [s * 0.24, v - 0.05],
        [s * 0.24, v + 0.1],
        [0, v + 0.31],
      ]
      flat(m, f, s > 0 ? r : [...r].reverse(), 0.038, RED)
    }
  flat(m, f, circle(0, 2.6, 0.3), 0.06, RED, circle(0, 2.6, 0.24))
  flat(m, f, circle(0, 2.6, 0.24), 0.06, WHITE)
  back(m, f, circle(0, 2.6, 0.3), 0.06)
  if (fine) out.signs.push({ text: '30', at: f.at(0, 2.6, 0.07), bearing: 180, w: 0.3, h: 0.24, kind: 'letters', fg: '#1c1c1c' })
  hit(out, 0, 0, 0.5, 0.15, 1.3)
  return out
}
/** No stopping, twice on one post: for the buses' sake. */
export function noStop(words: string, fine: boolean): Part {
  const out = new Part(),
    m = out.m
  lathe(
    m,
    [0, 0, 0],
    [
      [0.035, 0],
      [0.035, 2.75],
      [0, 2.77],
    ],
    fine ? 8 : 4,
    POLE,
  )
  const f = south(-0.03)
  flat(m, f, circle(0, 2.45, 0.28), 0.03, RED, circle(0, 2.45, 0.22))
  flat(m, f, circle(0, 2.45, 0.22), 0.03, BLUE)
  back(m, f, circle(0, 2.45, 0.28), 0.03)
  for (const k of [-1, 1]) {
    const [a, b] = [0.155, 0.02]
    flat(
      m,
      f,
      k > 0
        ? [
            [-a - b, 2.45 - a + b],
            [-a + b, 2.45 - a - b],
            [a + b, 2.45 + a - b],
            [a - b, 2.45 + a + b],
          ]
        : [
            [a - b, 2.45 - a - b],
            [a + b, 2.45 - a + b],
            [-a + b, 2.45 + a + b],
            [-a - b, 2.45 + a - b],
          ],
      0.038 + k * 0.0015,
      RED,
    )
  }
  plate(m, f, 0, 2.02, 0.42, 0.2, WHITE, 0.03)
  if (fine) out.signs.push({ text: words, at: f.at(0, 2.02, 0.038), bearing: 180, w: 0.36, h: 0.12, kind: 'letters', fg: '#1c1c1c' })
  hit(out, 0, 0, 0.1, 0.1, 2.2)
  return out
}
/** Boards one above the other that send cars to the car parks and the old town. */
export function boards(list: readonly (readonly [arrow: '↑' | '←' | '→', text: string])[], fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    h = 2.6 + list.length * 0.44
  lathe(
    m,
    [0, 0, 0],
    [
      [0.14, 0],
      [0.13, h + 0.3],
      [0, h + 0.33],
    ],
    fine ? 12 : 6,
    { mat: 'metal', tint: '#7e8283' },
  )
  list.forEach(([arrow, text], i) => {
    const v = h - i * 0.44
    box(m, [0, -0.21, v - 0.19], 1.75, 0.07, 0.38, 0, { mat: 'paint', tint: '#3a3d3e' }, true)
    const f = south(-0.246)
    f.panel(m, -0.85, v - 0.165, 0.85, v + 0.165, 0.006, { mat: 'paint', tint: '#dddcd5' })
    if (!fine) return
    const [x, ink] = [-0.66, { mat: 'paint', tint: '#26282a' } as const],
      turn = arrow === '↑' ? 0 : arrow === '←' ? 1.5708 : -1.5708,
      q = (a: number, b: number): V2 => [x + a * Math.cos(turn) - b * Math.sin(turn), v + a * Math.sin(turn) + b * Math.cos(turn)]
    flat(m, f, [q(-0.018, -0.11), q(0.018, -0.11), q(0.018, 0.03), q(-0.018, 0.03)], 0.014, ink)
    flat(m, f, [q(-0.07, 0.025), q(0.07, 0.025), q(0, 0.12)], 0.014, ink)
    out.signs.push({ text, at: f.at(0.14, v, 0.016), bearing: 180, w: 1.2, h: 0.15, kind: 'letters', fg: '#26282a' })
  })
  hit(out, 0, 0, 0.3, 0.3, 2.6)
  return out
}

// ---- things low down
/** A railing of steel tube that keeps people off the lanes, red and white foil round its corners. */
export function rail(length: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    h = 1.02,
    n = Math.max(1, Math.round(length / 2)),
    k = fine ? 8 : 4
  const x0 = -length / 2
  tube(
    m,
    [
      [x0, 0, 0],
      [x0, 0, h - 0.14],
      [x0 + 0.05, 0, h - 0.03],
      [x0 + 0.15, 0, h],
      [-x0 - 0.15, 0, h],
      [-x0 - 0.05, 0, h - 0.03],
      [-x0, 0, h - 0.14],
      [-x0, 0, 0],
    ],
    0.03,
    k,
    POLE,
  )
  tube(
    m,
    [
      [x0, 0, 0.55],
      [-x0, 0, 0.55],
    ],
    0.024,
    k,
    POLE,
  )
  for (let i = 1; i < n; i++)
    tube(
      m,
      [
        [x0 + (i * length) / n, 0, 0],
        [x0 + (i * length) / n, 0, h],
      ],
      0.028,
      k,
      POLE,
    )
  if (fine)
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const z = h - 0.2 - i * 0.1
        tube(
          m,
          [
            [s * -x0, 0, z - 0.1],
            [s * -x0, 0, z],
          ],
          0.0335,
          8,
          i % 2 ? WHITE : RED,
        )
        const u = -x0 - 0.2 - i * 0.12
        tube(
          m,
          [
            [s * (u - 0.12), 0, h],
            [s * u, 0, h],
          ],
          0.0335,
          8,
          i % 2 ? WHITE : RED,
        )
      }
  hit(out, 0, 0, length, 0.08, h)
  return out
}
/** A white cone with a ball on its tip, on a drum with slanting red and white foil. */
export function cone(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    n = fine ? 24 : 10,
    c: Paint = { mat: 'concrete', tint: '#dedcd4' }
  lathe(
    m,
    [0, 0, 0],
    [
      [0.47, 0],
      [0.47, 0.34],
    ],
    n,
    { mat: 'paint', tint: '#d8d7d0' },
  )
  lathe(
    m,
    [0, 0, 0.34],
    [
      [0.53, 0],
      [0.54, 0.05],
      [0.5, 0.08],
      [0.17, 0.43],
      [0.12, 0.52],
      [0.1, 0.56],
    ],
    n,
    c,
  )
  lathe(
    m,
    [0, 0, 0.88],
    [
      [0.05, 0],
      [0.11, 0.03],
      [0.14, 0.1],
      [0.14, 0.15],
      [0.1, 0.23],
      [0, 0.27],
    ],
    fine ? 14 : 7,
    c,
  )
  if (fine)
    for (let i = 0; i < 9; i++) {
      const at = (k: number, z: number): V3 => {
        const a = ((i + k) / 9) * 6.2832 + z * 1.3
        return [Math.cos(a) * 0.48, Math.sin(a) * 0.48, z]
      }
      for (let j = 0; j < 3; j++)
        for (let l = 0; l < 3; l++) {
          const [a, b] = [0.03 + l * 0.095, 0.03 + (l + 1) * 0.095]
          m.face([at(j / 6, a), at((j + 1) / 6, a), at((j + 1) / 6, b), at(j / 6, b)], RED)
        }
    }
  hit(out, 0, 0, 0.8, 0.8, 0.9)
  return out
}
/** A drum of washed gravel to sit on, a strip of warning foil round its rim. */
export function drum(fine: boolean): Part {
  const out = new Part(),
    n = fine ? 22 : 10
  lathe(
    out.m,
    [0, 0, 0],
    [
      [0.37, 0],
      [0.37, 0.54],
      [0.35, 0.57],
      [0, 0.57],
    ],
    n,
    { mat: 'concrete', tint: '#8f8a7d' },
  )
  if (fine)
    for (let i = 0; i < 20; i++) {
      const at = (k: number, z: number): V3 => [Math.cos(((i + k) / 20) * 6.2832) * 0.376, Math.sin(((i + k) / 20) * 6.2832) * 0.376, z]
      if (i % 7 < 5)
        out.m.face([at(0, 0.36), at(1, 0.36), at(1, 0.51), at(0, 0.51)], i % 7 === 0 || i % 7 === 4 ? RED : i % 7 === 2 ? RED : WHITE)
    }
  hit(out, 0, 0, 0.66, 0.66, 0.57)
  return out
}
/** An orange litter bin on a post of its own. */
export function bin(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    o: Paint = { mat: 'paint', tint: '#d4592a' }
  tube(
    m,
    [
      [0, 0.24, 0],
      [0, 0.24, 1.15],
    ],
    0.03,
    fine ? 8 : 4,
    POLE,
    true,
  )
  lathe(
    m,
    [0, 0, 0.38],
    [
      [0, 0],
      [0.18, 0.01],
      [0.215, 0.1],
      [0.23, 0.55],
      [0.23, 0.6],
    ],
    fine ? 16 : 8,
    o,
  )
  lathe(
    m,
    [0, 0, 0.98],
    [
      [0.235, 0],
      [0.225, 0.08],
      [0.12, 0.15],
      [0, 0.16],
    ],
    fine ? 16 : 8,
    { mat: 'paint', tint: '#b84a22' },
  )
  if (fine) south(-0.226).block(m, -0.12, 0.84, 0.12, 0.96, -0.02, 0.012, { mat: 'plain', tint: '#1a1817' })
  hit(out, 0, 0, 0.5, 0.5, 1.1)
  return out
}
/** A big dark bin that presses what is in it, with a panel for the sun on its lid. */
export function press(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    p: Paint = { mat: 'paint', tint: '#2f3639' }
  box(m, [0, 0, 0.04], 0.66, 0.7, 1.16, 0, p)
  m.face(
    [
      [-0.33, -0.35, 1.2],
      [0.33, -0.35, 1.2],
      [0.33, 0.35, 1.34],
      [-0.33, 0.35, 1.34],
    ],
    { mat: 'lacquer', tint: '#15181c' },
  )
  m.face(
    [
      [-0.33, 0.35, 1.2],
      [-0.33, 0.35, 1.34],
      [0.33, 0.35, 1.34],
      [0.33, 0.35, 1.2],
    ],
    p,
  )
  for (const s of [-1, 1]) {
    const r: V3[] = [
      [s * 0.33, -0.35, 1.2],
      [s * 0.33, 0.35, 1.2],
      [s * 0.33, 0.35, 1.34],
    ]
    m.face(s > 0 ? r : r.reverse(), p)
  }
  if (fine) {
    const f = south(-0.35)
    f.block(m, -0.22, 0.86, 0.22, 1.1, 0, 0.04, { mat: 'metal', tint: '#70777a' })
    f.panel(m, -0.18, 0.9, 0.18, 0.96, 0.046, { mat: 'plain', tint: '#101112' })
    f.panel(m, -0.25, 0.12, 0.25, 0.78, 0.007, { mat: 'paint', tint: '#3a4347' })
  }
  hit(out, 0, 0, 0.66, 0.7, 1.3)
  return out
}
/** A plan of the town in a wide frame on two posts. */
export function townPlan(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  for (const x of [-1, 1])
    tube(
      m,
      [
        [x, 0, 0],
        [x, 0, 2.15],
      ],
      0.045,
      fine ? 9 : 4,
      STEEL,
      true,
    )
  box(m, [0, 0, 0.75], 1.9, 0.12, 1.3, 0, { mat: 'paint', tint: '#9ea19d' }, true)
  for (const f of [south(-0.06), north(0.06)]) {
    f.panel(m, -0.88, 0.82, 0.88, 1.98, 0.006, { mat: 'paint', tint: '#dcdccf' })
    if (!fine) continue
    const q = random('plan')
    f.panel(m, -0.84, 0.86, 0.3, 1.92, 0.014, { mat: 'paint', tint: '#cfd6bd' })
    for (let i = 0; i < 26; i++) {
      const [u, v] = [q.range(-0.82, 0.12), q.range(0.88, 1.76)]
      f.panel(m, u, v, u + q.range(0.04, 0.16), v + q.range(0.03, 0.14), 0.022 + i * 0.0002, {
        mat: 'paint',
        tint: q.pick(['#d9b7a0', '#e6d8b4', '#b9c99c', '#c9c4bd', '#a9bfd0']),
      })
    }
    for (let i = 0; i < 9; i++)
      f.panel(m, 0.38, 1.82 - i * 0.1, 0.38 + q.range(0.2, 0.44), 1.85 - i * 0.1, 0.014, { mat: 'paint', tint: '#5d6265' })
  }
  hit(out, 0, 0, 2.1, 0.16, 2.1)
  return out
}
/** The lit sign on the roof of a taxi. */
export function taxi(z: number): Part {
  const out = new Part(),
    m = out.m
  prism(
    m,
    [
      [-0.24, -0.07],
      [0.24, -0.07],
      [0.24, 0.07],
      [-0.24, 0.07],
    ],
    z - 0.02,
    z + 0.11,
    { mat: 'lacquer', tint: '#e6c12e' },
  )
  for (const [f, b] of [
    [south(-0.07), 180],
    [north(0.07), 0],
  ] as const)
    out.signs.push({ text: 'TAXI', at: f.at(0, z + 0.045, 0.008), bearing: b, w: 0.34, h: 0.095, kind: 'letters', fg: '#1a1a1a' })
  return out
}
