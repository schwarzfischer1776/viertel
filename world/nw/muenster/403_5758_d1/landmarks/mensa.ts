// The Mensa on the ring: a concrete building of the seventies with two concrete stair towers to Domagkstraße and dark-blue bands in the north, and
// round its southern half a glass skin of the nineties that hangs over the ground floor, with white ledges, a belt of louvres and solar sheds on top.
// Measured: outline and heights from survey and surface model. The skin and the entrance come from a photo of April 2025 whose camera was solved
// together with the building (17 points, off by 5 pixels of 1287 in the middle): ledges at 69.35, 71.40 and 73.50 m above sea level, edge of the
// roof at 75.68 m, a post every 3.63 m, the doors right behind the line of the glass. Towers, blue bands and the lower skin between the eastern
// towers are from pictures of November 2021, roof and solar panels from the aerial picture and an oblique photo of 2014.
import { plantBed } from '../../../../../kit/beds.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, mitres, prism, random, sweep, tube, type Random } from '../../../../../kit/shapes.ts'
import {
  barrier,
  bars,
  bicycles,
  DARKSTEEL,
  far,
  JOINT,
  LAMP,
  panels,
  plate,
  quad,
  railing,
  side,
  steps,
  STEEL,
  strip,
  stroke,
  type Coat,
} from './teile.ts'

const RAW: Coat = { mat: 'plaster', tint: '#858a8b', uv: 0.7 },
  PALE: Coat = { mat: 'plaster', tint: '#a9adad', uv: 0.7 },
  BLUE: Coat = { mat: 'paint', tint: '#22345f' },
  BACK: Coat = { mat: 'lacquer', tint: '#3d5fae' },
  WHITE: Coat = { mat: 'paint', tint: '#b9bebf' },
  SHEET: Coat = { mat: 'paint', tint: '#b2b7b8' },
  GREY: Coat = { mat: 'paint', tint: '#858d91' },
  GRAVEL: Coat = { mat: 'gravel', tint: '#8b8378' },
  TAR: Coat = { mat: 'roof-flat', tint: '#6d6f6d' },
  SLAT: Coat = { mat: 'paint', tint: '#3a3b3c' },
  SLABS: Coat = { mat: 'paving', tint: '#74716d', uv: 1.2 },
  LOW = 69.35,
  MIDDLE = 71.4,
  HIGH = 73.5,
  BAY = 3.63,
  RIM = 75.68,
  ROOF = 75.15,
  DOORS = 64.74

/** How much longer than its wall a line `d` in front of it is at both ends: a corner that sticks out adds `d`, one that goes in takes it away. */
function reach(path: readonly V2[], i: number, d: number): [number, number] {
  const turn = (k: number) => {
    if (k <= 0 || k >= path.length - 1) return 0
    const [a, b, c] = [path[k - 1], path[k], path[k + 1]]
    return Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]))
  }
  return [turn(i) * d, turn(i + 1) * d]
}
/** The skin: glass between white ledges with a belt of louvres on top, and a little behind it the real front with its blue bands. South and west have
 *  one such storey, between the eastern towers a second, lower one hangs below it. `from` is the first post, counted along the first wall. */
function skin(out: Part, path: readonly V2[], r: Random, fine: boolean, two = false, from = 0) {
  const m = out.m,
    off = mitres(path, false),
    inner = path.map((q, i) => [q[0] - off[i][0] * 1.6, q[1] - off[i][1] * 1.6] as V2),
    // [foot, ledge, ledge below the louvres, top] of every storey
    storeys = [...(two ? [[64.45, 66, 67.6, LOW - 0.02]] : []), [LOW, MIDDLE, HIGH, RIM - 0.3]]
  // ledges and the edge of the roof run through all corners
  for (const st of storeys)
    for (const z of st.slice(0, 3)) {
      const k = z === st[0] ? 0.46 : 0.4
      sweep(
        m,
        path,
        fine
          ? [
              [-0.1, -0.1],
              [k - 0.03, -0.03],
              [k, -0.01],
              [k, 0.09],
              [k - 0.03, 0.11],
              [-0.1, 0.1],
            ]
          : [
              [-0.1, -0.1],
              [k, 0],
              [k, 0.12],
              [-0.1, 0.12],
            ],
        z,
        WHITE,
      )
    }
  sweep(
    m,
    path,
    [
      [-0.2, -0.32],
      [0.9, -0.3],
      [0.96, -0.26],
      [0.96, -0.1],
      [0.9, -0.07],
      [-1.6, 0.06],
      [-1.6, -0.5],
    ],
    RIM,
    WHITE,
  )
  for (let i = 0; i + 1 < path.length; i++) {
    const f = side(path[i], path[i + 1]),
      g = side(inner[i], inner[i + 1]),
      l = far(path[i], path[i + 1]),
      li = far(inner[i], inner[i + 1]),
      n = Math.max(1, Math.round(l / BAY)),
      us = from && l > 20 ? [0, ...steps(from, from + BAY * 12, 12).filter(u => u > 1 && u < l - 1), l] : steps(0, l, n)
    for (const [A, B, C, D] of storeys) {
      if (!fine) {
        m.face(quad(f, 0, A, l, C), { mat: 'lacquer', tint: '#6f8796' })
        m.face(quad(f, 0, C, l, D, 0.3), { mat: 'paint', tint: '#4d5356' })
        continue
      }
      for (const [z0, z1] of [
        [A + 0.1, B - 0.1],
        [B + 0.1, C - 0.1],
      ])
        for (let k = 0; k + 1 < us.length; k++) out.clear.face(quad(f, us[k] + 0.012, z0, us[k + 1] - 0.012, z1), 'plain')
      us.forEach((u, k) => {
        if (k === us.length - 1 && i + 2 < path.length) return // the next wall brings the post of the corner
        f.block(m, u - 0.06, A, u + 0.06, D, -0.36, -0.16, STEEL)
        f.block(m, u - 0.014, A + 0.1, u + 0.014, D, -0.06, 0.008, WHITE)
        // brackets under the ledges
        if (k) for (const z of [B, C]) m.face([f.at(u, z - 0.28, -0.14), f.at(u, z - 0.08, 0.3), f.at(u, z - 0.02, -0.14)], STEEL)
      })
      // louvres: blades that lean outwards with their front edge in the light, held by white uprights
      const [e0, e1] = reach(path, i, 0.36),
        blades = Math.round((D - C - 0.1) / 0.19)
      for (let k = 0; k < blades; k++) {
        const z = C + 0.24 + (k * (D - C - 0.2)) / blades,
          a = -e0,
          b = l + e1,
          q = (u: number, h: number, d: number) => f.at(u, z + h, d)
        m.face([q(a, 0, 0.4), q(b, 0, 0.4), q(b, 0.12, 0.25), q(a, 0.12, 0.25)], SLAT)
        m.face([q(b, -0.01, 0.4), q(a, -0.01, 0.4), q(a, 0.105, 0.24), q(b, 0.105, 0.24)], { ...SLAT, k: 0.7 })
        m.face([q(a, -0.022, 0.405), q(b, -0.022, 0.405), q(b, 0.006, 0.405), q(a, 0.006, 0.405)], { mat: 'paint', tint: '#5f6465' })
      }
      // what stands behind them lies in the dark
      m.face(quad(f, 0, C + 0.1, l, D, 0.02), { mat: 'paint', tint: '#1d2022' })
      for (const u of us) f.block(m, u - 0.025, C + 0.1, u + 0.025, D, 0.2, 0.42, { ...WHITE, k: 0.9 })
      // behind the glass: the floor of the gangway, a cable rail, and the front proper
      const post = steps(0.05, li - 0.05, Math.max(2, Math.round(li / 1.2)))
      m.face(quad(g, 0, A + 0.1, li, A + 1.02), { ...PALE, tint: '#cfcabb' })
      m.face(quad(g, 0, A + 1.02, li, A + 1.28, 0.02), BACK)
      for (let k = 0; k + 1 < post.length; k++)
        m.face(quad(g, post[k], A + 1.28, post[k + 1], B + 1.1, -0.05), { mat: 'lacquer', tint: '#5b78b2', k: r.range(0.9, 1.08) })
      for (const u of post) g.block(m, u - 0.025, A + 1.28, u + 0.025, B + 1.1, -0.06, 0.02, { mat: 'paint', tint: '#8d979b' })
      m.face(quad(g, 0, B + 1.1, li, C + 0.1, 0.02), BACK)
      // seen from the street the upper row of glass shows this high up, and in it the sky
      m.face(quad(g, 0, C + 0.1, li, D + 0.1), { ...BACK, k: 1.12 })
      for (const z of [0.42, 0.62, 0.82]) tube(m, [f.at(0, A + z, -0.42), f.at(l, A + z, -0.42)], 0.008, 3, STEEL)
      tube(m, [f.at(0, A + 1, -0.42), f.at(l, A + 1, -0.42)], 0.024, 6, WHITE)
      const at = (q: V2): V3 => [q[0], q[1], A + 0.09]
      m.face([at(path[i]), at(path[i + 1]), at(inner[i + 1]), at(inner[i])], { mat: 'metal', tint: '#8f9596' })
    }
  }
}

/** A stair tower of raw concrete: four ribbons of window that run round the outer corners, and a roof that steps down to the street. `s` is +1 for
 *  the two towers in the east, −1 for the one in the west; x counts from the house outwards. */
function stairs(
  out: Part,
  o: { x: number; y0: number; y1: number; w: number; s: 1 | -1; ground: number; sills: readonly number[]; door: boolean },
  r: Random,
  fine: boolean,
) {
  const m = out.m,
    X = (a: number) => o.x + o.s * a,
    { w } = o,
    [HI, LO] = [74.35, 72.2],
    H = 1.12,
    IN = 0.15,
    W0 = w - 1.75,
    bottom = o.ground - 0.4,
    // the two faces that look north and south; u counts from the house outwards on both
    flank = (y: number, n: -1 | 1) => {
      const put = (ring: V2[], p: Paint, d = 0) => {
        const q = ring.map(([a, z]) => [X(a), y + n * d, z] as V3)
        m.face(n * o.s < 0 ? q : q.reverse(), p)
      }
      const coat = () => ({ ...RAW, k: r.range(0.95, 1.03) })
      const cuts = [bottom, ...o.sills.map(z => z - 0.1), HI]
      // the solid part beside the house, one lift of concrete above the other
      for (let i = 0; i + 1 < cuts.length; i++) {
        const [z0, z1] = [cuts[i] + (i ? 0.01 : 0), cuts[i + 1] - (i + 2 < cuts.length ? 0.01 : 0)]
        if (i + 2 < cuts.length)
          put(
            [
              [0, z0],
              [W0, z0],
              [W0, z1],
              [0, z1],
            ],
            coat(),
          )
        else
          put(
            [
              [0, z0],
              [W0, z0],
              [W0, LO],
              [w * 0.64, LO],
              [w * 0.64, LO + 0.35],
              [1.5, HI],
              [0, HI],
            ] as V2[],
            coat(),
          )
        if (fine && i)
          put(
            [
              [0, cuts[i] - 0.05],
              [W0, cuts[i] - 0.05],
              [W0, cuts[i] + 0.05],
              [0, cuts[i] + 0.05],
            ],
            JOINT,
            -0.012,
          )
      }
      // the outer part falls into bands between the ribbons
      const ends = [bottom, ...o.sills.flatMap(z => [z, z + H]), LO]
      for (let i = 0; i < ends.length; i += 2)
        put(
          [
            [W0, ends[i]],
            [w, ends[i]],
            [w, ends[i + 1]],
            [W0, ends[i + 1]],
          ],
          coat(),
        )
      for (const z of o.sills) {
        if (!fine) {
          put(
            [
              [W0, z],
              [w, z],
              [w, z + H],
              [W0, z + H],
            ],
            { mat: 'paint', tint: '#3a444b' },
          )
          continue
        }
        const f = n * o.s < 0 ? new Face([X(0), y, 0], [0, n, 0]) : new Face([X(w), y, 0], [0, n, 0]),
          u = (a: number) => (n * o.s < 0 ? a : w - a),
          [u0, u1] = [Math.min(u(W0), u(w - 0.02)), Math.max(u(W0), u(w - 0.02))]
        out.panes.add(
          f,
          u0 + 0.1,
          z + 0.1,
          u1 - 0.06,
          z + H - 0.1,
          -IN,
          {
            w: 1.6,
            h: H - 0.2,
            sill: 0,
            sashes: 1,
            transom: 0,
            bars: [1, 1],
            frame: '#3b444a',
            fw: 0.07,
            deep: 0.1,
            arch: 0,
            room: 'hall',
          },
          r(),
        )
        // a deep steel frame, a hand proud of the concrete below
        for (const [a, b, c, d] of [
          [u0 - 0.04, z - 0.1, u1 + 0.02, z + 0.1],
          [u0 - 0.04, z + H - 0.1, u1 + 0.02, z + H + 0.02],
          [u(W0) - 0.06, z, u(W0) + 0.06, z + H],
        ])
          f.block(m, a, b, c, d, -IN - 0.02, 0.035, { mat: 'paint', tint: '#454e54' })
      }
    }
  flank(o.y0, -1)
  flank(o.y1, 1)
  // ---- the outer face: ribbons from corner to corner
  const f = o.s > 0 ? side([X(w), o.y0], [X(w), o.y1]) : side([X(w), o.y1], [X(w), o.y0]),
    l = o.y1 - o.y0,
    ends = [bottom, ...o.sills.flatMap(z => [z, z + H]), LO]
  for (let i = 0; i < ends.length; i += 2) {
    m.face(quad(f, 0, ends[i], l, ends[i + 1]), { ...RAW, k: r.range(0.96, 1.03) })
    if (fine && i)
      m.face([f.at(0, ends[i], -IN - 0.05), f.at(l, ends[i], -IN - 0.05), f.at(l, ends[i], 0), f.at(0, ends[i], 0)], { ...RAW, k: 0.8 })
  }
  for (const z of o.sills) {
    if (!fine) {
      m.face(quad(f, 0, z, l, z + H), { mat: 'paint', tint: '#3a444b' })
      continue
    }
    const us = steps(0.05, l - 0.05, 5)
    strip(out, f, us, z + 0.06, z + H - 0.05, { room: 'hall', frame: '#566067', fw: 0.045 }, r, true, -IN, null)
    for (const u of us) f.block(m, u - 0.035, z, u + 0.035, z + H, -IN - 0.02, -0.06, { mat: 'paint', tint: '#5d676d' })
    f.block(m, 0, z - 0.03, l, z + 0.06, -IN - 0.02, 0.03, { mat: 'paint', tint: '#454e54' })
    m.face([f.at(l, z + H, -IN), f.at(0, z + H, -IN), f.at(0, z + H, 0), f.at(l, z + H, 0)].reverse(), { ...RAW, k: 0.75 })
    out.stain('sill', f, 0.1, z - 1.2, l - 0.1, z - 0.04, 0.35)
  }
  if (fine) out.stain('ledge', f, 0.05, LO - 0.9, l - 0.05, LO, 0.5)
  // ---- roof: a light over the stairs next to the house, a slope, and gravel behind a low edge
  const roof = (a0: number, z0: number, a1: number, z1: number, p: Paint) => {
    const q: V3[] = [
      [X(a0), o.y0, z0],
      [X(a1), o.y0, z1],
      [X(a1), o.y1, z1],
      [X(a0), o.y1, z0],
    ]
    m.face(o.s > 0 ? q : q.reverse(), p)
  }
  roof(0, HI, 1.5, HI, { mat: 'lacquer', tint: '#d5d9d8' })
  roof(1.5, HI, w * 0.64, LO + 0.35, TAR)
  roof(w * 0.64, LO - 0.05, w, LO - 0.05, GRAVEL)
  const step: V3[] = [
    [X(w * 0.64), o.y0, LO - 0.05],
    [X(w * 0.64), o.y1, LO - 0.05],
    [X(w * 0.64), o.y1, LO + 0.35],
    [X(w * 0.64), o.y0, LO + 0.35],
  ]
  m.face(o.s > 0 ? step : step.reverse(), TAR)
  if (fine)
    for (const [a, b] of [
      [
        [X(w), o.y0],
        [X(w), o.y1],
      ],
      [
        [X(w * 0.64), o.y0],
        [X(w), o.y0],
      ],
      [
        [X(w * 0.64), o.y1],
        [X(w), o.y1],
      ],
    ] as [V2, V2][])
      box(m, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, LO - 0.06], Math.abs(a[0] - b[0]) + 0.14, Math.abs(a[1] - b[1]) + 0.14, 0.14, 0, SHEET)
  const mid = X(w / 2)
  box(out.hit, [mid, (o.y0 + o.y1) / 2, bottom], w, l, LO - bottom)
  if (o.door && fine) {
    const d = new Face([X(w), o.y1, 0], [0, 1, 0]),
      u = w - 1.3
    d.block(m, u - 0.52, o.ground - 0.05, u + 0.52, o.ground + 2.12, 0, 0.03, { mat: 'paint', tint: '#47555f' })
    d.block(m, u - 0.46, o.ground, u + 0.46, o.ground + 2.06, 0.03, 0.045, { mat: 'paint', tint: '#3f5261' })
    d.block(m, u + 0.3, o.ground + 1, u + 0.42, o.ground + 1.05, 0.045, 0.1, STEEL)
    lathe(
      m,
      [X(w - u - 0) + 0, o.y1 + 0.06, o.ground + 2.5],
      [
        [0, -0.11],
        [0.1, -0.08],
        [0.12, 0],
        [0.1, 0.08],
        [0, 0.11],
      ],
      10,
      LAMP,
    )
  }
}

type Hole = readonly [u0: number, z0: number, u1: number, z1: number, n: number]
/** The northern half: pale concrete belts, between them dark-blue fields with windows, set back by a hand. */
function belts(out: Part, f: Face, l: number, low: number, upper: readonly Hole[], lower: readonly Hole[], r: Random, fine: boolean) {
  const m = out.m,
    us = steps(0, l, Math.max(1, Math.round(l / 3.6))),
    IN = -0.14
  for (const [z0, z1] of [
    [73.35, RIM - 0.06],
    [68.3, 70],
    [low, 65],
  ] as V2[]) {
    panels(m, f, us, [z0, z1], PALE, r, fine)
    if (!fine) continue
    m.face([f.at(0, z1, 0), f.at(l, z1, 0), f.at(l, z1, IN), f.at(0, z1, IN)], { ...PALE, k: 0.95 })
    m.face([f.at(0, z0, IN), f.at(l, z0, IN), f.at(l, z0, 0), f.at(0, z0, 0)], { ...PALE, k: 0.8 })
    out.stain('ledge', f, 0.1, z0, l - 0.1, z1, 0.45)
  }
  f.block(m, 0, RIM - 0.06, l, RIM + 0.02, -0.4, 0.05, SHEET)
  for (const [z0, z1, holes] of [
    [70, 73.35, upper],
    [65, 68.3, lower],
  ] as [number, number, readonly Hole[]][]) {
    m.face(quad(f, 0, z0, l, z1, IN), BLUE, fine ? holes.map(h => quad(f, h[0], h[1], h[2], h[3], IN)) : [])
    for (const h of holes) {
      if (!fine) {
        m.face(quad(f, h[0], h[1], h[2], h[3], IN + 0.1), { mat: 'paint', tint: '#70808a' })
        continue
      }
      const cols = steps(h[0], h[2], h[4])
      strip(out, f, cols, h[1], h[3], { room: 'office', frame: '#99a3a6', fw: 0.05, transom: 0 }, r, true, IN - 0.05, null)
      for (const u of cols) f.block(m, u - 0.03, h[1], u + 0.03, h[3], IN - 0.06, IN + 0.05, { mat: 'paint', tint: '#929da1' })
      for (const z of [h[1], h[3]]) f.block(m, h[0], z - 0.03, h[2], z + 0.03, IN - 0.06, IN + 0.05, { mat: 'paint', tint: '#929da1' })
    }
    // seams of the blue sheets
    if (fine)
      for (const u of steps(0, l, Math.round(l / 1.2)).slice(1, -1))
        if (!holes.some(h => u > h[0] - 0.02 && u < h[2] + 0.02 && h[3] - h[1] > 2))
          m.face(
            quad(f, u - 0.006, z0, u + 0.006, Math.min(z1, ...holes.filter(h => u > h[0] && u < h[2]).map(h => h[1] - 0.04)), IN + 0.006),
            { mat: 'paint', tint: '#172545' },
          )
  }
}

/** One solar panel on its stand, tilted to the south. */
function solar(): Part {
  const p = new Part(),
    c = Math.cos(0.42),
    s = Math.sin(0.42),
    q = (x: number, t: number, d = 0): V3 => [x, t * c - d * s, 0.18 + t * s + d * c]
  p.m.face([q(-0.82, 0), q(0.82, 0), q(0.82, 1), q(-0.82, 1)], { mat: 'paint', tint: '#b9bec0' })
  p.m.face([q(-0.79, 0.03, 0.006), q(0.79, 0.03, 0.006), q(0.79, 0.97, 0.006), q(-0.79, 0.97, 0.006)], { mat: 'lacquer', tint: '#33475c' })
  p.m.face([q(0.82, 1), q(0.82, 0), q(-0.82, 0), q(-0.82, 1)], { mat: 'paint', tint: '#8a8f90' })
  for (const x of [-0.6, 0.6]) {
    p.m.face(
      [
        [x, 0, 0],
        [x, 0.95, 0],
        [x, 0.92, 0.55],
      ],
      STEEL,
    )
    p.m.face(
      [
        [x, 0, 0],
        [x, 0.92, 0.55],
        [x, 0.95, 0],
      ],
      STEEL,
    )
  }
  return p
}
/** A north-light shed: glass to the north, solar cells on the long slope, a steep apron of concrete to the south, white frames at both ends. */
function shed(m: Mesh, y: number, fine: boolean) {
  const [A, B] = [-2.75, 40.7],
    top = 77.9,
    low = 77.22,
    prof: V2[] = [
      [y, ROOF - 0.1],
      [y, top],
      [y - 4.95, low],
      [y - 6.35, ROOF - 0.1],
    ],
    at = (x: number, k: number): V3 => [x, prof[k][0], prof[k][1]]
  m.face([at(B, 0), at(A, 0), at(A, 1), at(B, 1)], { mat: 'lacquer', tint: '#5c6c74' })
  m.face([at(A, 2), at(B, 2), at(B, 1), at(A, 1)], SHEET)
  m.face([at(A, 3), at(B, 3), at(B, 2), at(A, 2)], { mat: 'roof-flat', tint: '#85867e' })
  for (const [x, s] of [
    [A, -1],
    [B, 1],
  ]) {
    const ring = [at(x, 0), at(x, 3), at(x, 2), at(x, 1)]
    m.face(s > 0 ? [...ring].reverse() : ring, { ...PALE, tint: '#c4c4bd' })
    // the white frame stands a little over slope and apron
    if (fine)
      for (const [p, q] of [
        [1, 2],
        [2, 3],
      ])
        tube(
          m,
          [
            [x + s * 0.02, prof[p][0], prof[p][1] + 0.06],
            [x + s * 0.02, prof[q][0], prof[q][1] + 0.06],
          ],
          0.13,
          4,
          WHITE,
          true,
        )
  }
  const n = 50,
    rows = 5,
    u0 = -1.55,
    du = (39.25 - u0) / n,
    on = (x: number, t: number): V3 => [x, y - 4.95 + 4.85 * t + 0.05, low + (top - low) * ((4.85 * t + 0.05) / 4.95) + 0.2]
  if (!fine) return m.face([on(u0, 0), on(39.25, 0), on(39.25, 1), on(u0, 1)], { mat: 'lacquer', tint: '#5b7183' })
  m.face([on(u0 - 0.04, 0), on(39.29, 0), on(39.29, 1), on(u0 - 0.04, 1)], { mat: 'paint', tint: '#c2c7c8' })
  m.face([[u0 - 0.04, on(0, 0)[1], on(0, 0)[2] - 0.1], [39.29, on(0, 0)[1], on(0, 0)[2] - 0.1], on(39.29, 0), on(u0 - 0.04, 0)], {
    mat: 'paint',
    tint: '#8a8f90',
  })
  for (let i = 0; i < n; i++)
    for (let k = 0; k < rows; k++) {
      const q = [
        on(u0 + du * i + 0.02, k / rows + 0.006),
        on(u0 + du * (i + 1) - 0.02, k / rows + 0.006),
        on(u0 + du * (i + 1) - 0.02, (k + 1) / rows - 0.006),
        on(u0 + du * i + 0.02, (k + 1) / rows - 0.006),
      ]
      m.face(
        q.map(p => [p[0], p[1], p[2] + 0.03] as V3),
        { mat: 'lacquer', tint: '#3d5368', k: 0.9 + ((i * 7 + k * 13) % 10) * 0.022 },
      )
    }
}

/** The low wing with the café in front of the glass: pale square sheets, openings behind brown blades, and a blue stair with little windows. */
function wing(out: Part, r: Random, fine: boolean) {
  const m = out.m,
    Z = 60.3,
    [X0, X1, X2, X3, Y0] = [0.35, 17.1, 20, 22.1, -5.6],
    PANEL: Coat = { mat: 'metal', tint: '#bcc2c6' },
    SEAM: Coat = { mat: 'paint', tint: '#4b5053' },
    STAIR: Coat = { mat: 'plaster', tint: '#42547b' },
    f = side([X0, Y0], [X1, Y0]),
    top = 68.75,
    HEAD = 68.8,
    band = 67.1,
    sill = 64.95,
    l = X1 - X0
  const holes: [number, number, number, number][] = [
    [2.1, sill, 3.4, band],
    [4.6, sill, 7, band],
    [8.2, sill, 10.6, band],
    [11.8, sill, 14.2, band],
    [15, sill, 16.3, band],
  ]
  panels(m, f, steps(0, l, 14), [Z, 61.9, 63.4, sill, band, 67.93, top], PANEL, r, fine, holes, false, SEAM)
  for (const h of holes) {
    strip(
      out,
      f,
      steps(h[0], h[2], h[2] - h[0] > 2 ? 2 : 1),
      h[1],
      h[3],
      { room: 'shop', frame: '#33383c', fw: 0.06 },
      r,
      fine,
      -0.2,
      PANEL,
    )
    if (!fine) continue
    for (let k = 0; k < 8; k++)
      f.block(m, h[0] - 0.1, h[1] + 0.12 + k * 0.23, h[2] + 0.1, h[1] + 0.155 + k * 0.23, 0.1, 0.2, { mat: 'wood', tint: '#6b4a35' })
    for (const u of [h[0] + 0.15, (h[0] + h[2]) / 2, h[2] - 0.15]) f.block(m, u - 0.012, h[1] + 0.02, u + 0.012, h[3], 0.08, 0.105, STEEL)
  }
  if (fine)
    for (let u = 1; u < l; u += 1.19) {
      f.block(m, u - 0.02, band + 0.14, u + 0.02, band + 0.17, 0, 0.22, STEEL)
      f.block(m, u - 0.09, band + 0.1, u + 0.09, band + 0.2, 0.2, 0.3, SHEET)
    }
  const w = side([X0, 0], [X0, Y0])
  panels(m, w, steps(0, -Y0, 5), [Z, 61.9, 63.4, sill, band, 67.93, top], PANEL, r, fine, [], false, SEAM)
  // the blue stair: taller, two rows of small windows, a roof of dark blue sheet that rises to the house
  const b = side([X1, Y0 - 0.45], [X2, Y0 - 0.45]),
    small: [number, number, number, number][] = [62.1, 64.2, 66.3].flatMap(z =>
      [0.55, 1.75].map(u => [u, z, u + 0.58, z + 0.95] as [number, number, number, number]),
    )
  m.face(quad(b, 0, Z, X2 - X1, 69.3), STAIR, fine ? small.map(h => quad(b, h[0], h[1], h[2], h[3])) : [])
  for (const h of small) strip(out, b, [h[0], h[2]], h[1], h[3], { room: 'dark', frame: '#20262c', fw: 0.05 }, r, fine, -0.16, STAIR)
  for (const [x, s] of [
    [X1, -1],
    [X2, 1],
  ]) {
    const ring: V3[] = [
      [x, Y0 - 0.45, Z],
      [x, 0, Z],
      [x, 0, 70.4],
      [x, Y0 - 0.45, 69.3],
    ]
    m.face(s > 0 ? ring : ring.reverse(), x === X2 ? BLUE : STAIR)
  }
  m.face(
    [
      [X1 - 0.08, Y0 - 0.55, 69.32],
      [X2 + 0.08, Y0 - 0.55, 69.32],
      [X2 + 0.08, 0, 70.44],
      [X1 - 0.08, 0, 70.44],
    ],
    BLUE,
  )
  if (fine) box(m, [(X1 + X2) / 2, Y0 - 0.5, 69.18], X2 - X1 + 0.2, 0.16, 0.15, 0, SHEET, true)
  // the eastern head, next to the bridge
  const e = side([X2, Y0], [X3, Y0]),
    s = side([X3, Y0], [X3, -2.1])
  panels(m, e, [0, X3 - X2], [Z, 61.9, 63.4, sill, band, 67.93, HEAD], PANEL, r, fine, [], false, SEAM)
  const pane: [number, number, number, number][] = [[1.25, 65.3, 2.35, 67.08]],
    END = -2.1
  panels(m, s, [0, 1.15, 2.45, END - Y0], [Z, 61.9, 63.4, 65.2, 67.1, 67.93, HEAD], PANEL, r, fine, pane, false, SEAM)
  // behind the sheets a pier of the house in white plaster
  m.face(
    [
      [X3, END, Z],
      [X3, 0.1, Z],
      [X3, 0.1, LOW - 0.1],
      [X3, END, LOW - 0.1],
    ],
    PALE,
  )
  m.face(
    [
      [X3 - 0.5, END, HEAD - 0.1],
      [X3, END, HEAD - 0.1],
      [X3, END, LOW - 0.1],
      [X3 - 0.5, END, LOW - 0.1],
    ],
    PALE,
  )
  for (const h of pane) {
    strip(out, s, [h[0], h[2]], h[1], h[3], { room: 'office', frame: '#3d4449', fw: 0.05 }, r, fine, -0.18, PANEL)
    if (fine) {
      for (let k = 0; k < 7; k++)
        s.block(m, h[0] - 0.02, 65.86 + k * 0.195, h[2] + 0.35, 65.885 + k * 0.195, 0.12, 0.28, { mat: 'wood', tint: '#a0693c' })
      for (const u of [h[0] + 0.3, h[2] - 0.02]) {
        tube(m, [s.at(u, 65.7, 0.2), s.at(u, 67.5, 0.2)], 0.014, 5, STEEL)
        s.block(m, u - 0.1, 67.3, u + 0.06, 67.45, 0, 0.03, SHEET)
        tube(m, [s.at(u, 67.38, 0), s.at(u, 67.38, 0.2)], 0.014, 5, STEEL)
      }
    }
  }
  for (const [a, c, z] of [
    [X0, X1, top],
    [X2, X3, HEAD],
  ]) {
    m.face(
      [
        [a, Y0, z - 0.2],
        [c, Y0, z - 0.2],
        [c, 0, z - 0.2],
        [a, 0, z - 0.2],
      ],
      TAR,
    )
    if (fine) {
      box(m, [(a + c) / 2, Y0 + 0.12, z - 0.22], c - a + 0.06, 0.3, 0.26, 0, SHEET)
      box(m, [a + (a === X0 ? 0.12 : 0) + (a === X2 ? c - a - 0.12 : 0), Y0 / 2, z - 0.22], 0.3, -Y0, 0.26, 0, SHEET)
    }
  }
  box(out.hit, [(X0 + X3) / 2, Y0 / 2, Z], X3 - X0, -Y0, top - Z)
  box(out.hit, [(X1 + X2) / 2, Y0 - 0.22, Z], X2 - X1, 0.46, 9)
  out.signs.push({ text: 'café am ring', kind: 'letters', at: f.at(6.2, 69.25, 0.02), bearing: 180, w: 4.6, h: 0.75, fg: '#2f6fb5' })
  if (fine) for (const u of [4, 6.2, 8.4]) tube(m, [f.at(u, 68.6, -0.05), f.at(u, 69.6, -0.05)], 0.025, 4, STEEL)
}

/** The way in: four glazed doors right under the overhang, grey sheets with blue stripes beside them, a black board on the beam. */
function entrance(out: Part, r: Random, fine: boolean) {
  const m = out.m,
    [A, B, Y] = [22.1, 30.07, 0.1],
    f = side([A, Y], [B, Y], DOORS),
    HEAD = 3.36,
    BEAM = 68.18,
    FR: Coat = { mat: 'paint', tint: '#7d878b' },
    CEIL = LOW - 0.1
  // the flank towards the terrace
  m.face(
    [
      [B, Y, 64],
      [B, 7.2, 64],
      [B, 7.2, CEIL],
      [B, Y, CEIL],
    ],
    PALE,
  )
  if (!fine) {
    m.face(quad(f, 0, -0.1, B - A, CEIL - DOORS), { mat: 'paint', tint: '#4b5358' })
    return box(m, [(A + B) / 2, -0.15, BEAM], B - A, 0.44, CEIL - BEAM, 0, PALE, true)
  }
  // the beam with the board, and two brackets that carry the gangway above
  box(m, [(A + B) / 2 + 0.05, -0.12, BEAM], B - A + 0.1, 0.44, CEIL - BEAM, 0, { ...PALE, k: 0.96 }, true)
  box(m, [25.8, -0.39, BEAM + 0.02], 4.95, 0.1, 0.72, 0, { mat: 'lacquer', tint: '#16181a' }, true)
  out.signs.push({ text: 'mensa am ring', kind: 'letters', at: [25.8, -0.45, 68.72], bearing: 180, w: 2.6, h: 0.27, fg: '#e9c04a' })
  // the names of the houses inside: five white plates
  for (let i = 0; i < 5; i++) {
    const x = 23.62 + i * 0.93
    m.face(
      [
        [x, -0.446, BEAM + 0.08],
        [x + 0.64, -0.446, BEAM + 0.08],
        [x + 0.64, -0.446, BEAM + 0.3],
        [x, -0.446, BEAM + 0.3],
      ],
      { mat: 'paint', tint: '#d9dcdd' },
    )
  }
  for (const x of [22.25, 29.3]) {
    const q = (y: number, z: number, d: number): V3 => [x + d, y, z]
    for (const d of [-0.28, 0.28]) {
      const ring = [q(-0.34, CEIL, d), q(-0.34, CEIL - 0.34, d), q(-1, CEIL - 0.12, d), q(-1, CEIL, d)]
      m.face(d > 0 ? ring : [...ring].reverse(), PALE)
    }
    m.face([q(-0.34, CEIL - 0.34, -0.28), q(-1, CEIL - 0.12, -0.28), q(-1, CEIL - 0.12, 0.28), q(-0.34, CEIL - 0.34, 0.28)].reverse(), {
      ...PALE,
      k: 0.92,
    })
    m.face([q(-1, CEIL - 0.12, -0.28), q(-1, CEIL - 0.12, 0.28), q(-1, CEIL, 0.28), q(-1, CEIL, -0.28)], PALE)
  }
  // a walkway of perforated sheet under the glass
  m.face(
    [
      [A, -0.34, CEIL - 0.01],
      [B, -0.34, CEIL - 0.01],
      [B, -1.08, CEIL - 0.01],
      [A, -1.08, CEIL - 0.01],
    ],
    { mat: 'metal', tint: '#787d7e' },
  )
  // doors: light, leaf, leaf, light, leaf, leaf, light
  const cols = [22.88, 23.68, 24.66, 25.62, 26.08, 27.06, 28.06, 28.82].map(x => x - A),
    a = cols[0],
    leaf = [1, 2, 4, 5]
  for (let i = 0; i + 1 < cols.length; i++) {
    const [u0, u1] = [cols[i], cols[i + 1]],
      cut = leaf.includes(i) ? [0.03, 1.01, 2.25] : [0.03, 2.25]
    for (let k = 0; k + 1 < cut.length; k++) out.clear.face(quad(f, u0 + 0.05, cut[k], u1 - 0.05, cut[k + 1], -0.09), 'plain')
    for (const u of [u0 + 0.06, u1 - 0.06]) f.block(m, u - 0.03, 0.02, u + 0.03, 2.25, -0.11, -0.07, FR)
    if (leaf.includes(i)) {
      f.block(m, u0 + 0.03, 0.97, u1 - 0.03, 1.05, -0.11, -0.07, FR)
      f.block(m, u0 + 0.03, 0.02, u1 - 0.03, 0.14, -0.11, -0.07, FR)
      if (i === 1 || i === 5)
        tube(
          m,
          [f.at(i === 1 ? u1 - 0.28 : u0 + 0.28, 0.1, -0.02), f.at(i === 1 ? u1 - 0.28 : u0 + 0.28, 2.2, -0.02)],
          0.02,
          8,
          { mat: 'metal', tint: '#c3c7c8' },
          true,
        )
      const u = i % 3 === 1 ? u1 - 0.12 : u0 + 0.12
      f.block(m, u - 0.02, 1.07, u + 0.02, 1.2, -0.08, -0.03, STEEL)
    } else m.face(quad(f, u0 + 0.22, 1.5, u0 + 0.42, 1.7, -0.06), { mat: 'paint', tint: '#dadcd8' })
  }
  for (const u of [cols[2] + 0.42, cols[5] - 0.5]) m.face(quad(f, u, 1.32, u + 0.17, 1.52, -0.06), { mat: 'paint', tint: '#c8393a' })
  for (const u of cols) f.block(m, u - 0.05, 0, u + 0.05, HEAD, -0.14, 0.01, FR)
  const end = cols[cols.length - 1]
  for (const [v0, v1] of [
    [2.25, 2.38],
    [2.88, 2.95],
    [HEAD - 0.06, HEAD + 0.02],
  ])
    f.block(m, a, v0, end, v1, -0.14, 0.015, FR)
  const third = [a, 24.66 - A, 26.95 - A, end]
  for (const [v0, v1] of [
    [2.38, 2.88],
    [2.95, 3.3],
  ])
    for (let i = 0; i < 3; i++) out.clear.face(quad(f, third[i] + 0.05, v0, third[i + 1] - 0.05, v1, -0.09), 'plain')
  for (const u of third.slice(1, -1)) f.block(m, u - 0.05, 2.25, u + 0.05, HEAD, -0.14, 0.02, FR)
  // grey sheets on both sides, with the blue stripe and the blue foot
  for (const [u0, u1] of [
    [0, a - 0.05],
    [end + 0.05, B - A],
  ])
    for (const [v0, v1, p] of [
      [0, 0.8, { ...BLUE, tint: '#40588f' }],
      [0.82, 2.08, GREY],
      [2.1, 2.31, BLUE],
      [2.33, 2.86, GREY],
      [2.88, HEAD + 0.1, GREY],
    ] as [number, number, Paint][])
      m.face(quad(f, u0 + 0.006, v0, u1 - 0.006, v1, -0.02), p)
  // the lobby behind the doors: a dark floor, a second row of doors, a few lamps
  const DEEP = 4.2,
    INNER: Coat = { mat: 'plaster', tint: '#5d5c58' },
    wall = (u: number, s: 1 | -1) => {
      const q = [f.at(u, 0, -0.14), f.at(u, 0, -DEEP), f.at(u, HEAD + 0.1, -DEEP), f.at(u, HEAD + 0.1, -0.14)]
      m.face(s > 0 ? q : q.reverse(), INNER)
    }
  wall(a - 0.05, 1)
  wall(end + 0.05, -1)
  for (const [u0, u1] of [
    [0, a - 0.05],
    [end + 0.05, B - A],
  ])
    m.face(quad(f, u0, -0.1, u1, HEAD + 0.1, -0.16), DARKSTEEL)
  m.face([f.at(a - 0.05, 0.005, -0.14), f.at(end + 0.05, 0.005, -0.14), f.at(end + 0.05, 0.005, -DEEP), f.at(a - 0.05, 0.005, -DEEP)], {
    mat: 'stone',
    tint: '#55524c',
  })
  m.face(
    [
      f.at(a - 0.05, HEAD + 0.05, -DEEP),
      f.at(end + 0.05, HEAD + 0.05, -DEEP),
      f.at(end + 0.05, HEAD + 0.05, -0.14),
      f.at(a - 0.05, HEAD + 0.05, -0.14),
    ],
    INNER,
  )
  m.face(quad(f, a - 0.05, 0, end + 0.05, HEAD + 0.1, -DEEP), { mat: 'lacquer', tint: '#22282b' })
  for (const u of steps(a, end, 6)) f.block(m, u - 0.04, 0, u + 0.04, HEAD, -DEEP, -DEEP + 0.06, { mat: 'paint', tint: '#555e62' })
  f.block(m, a, 2.2, end, 2.3, -DEEP, -DEEP + 0.06, { mat: 'paint', tint: '#555e62' })
  for (const u of [1.9, 3.75, 5.6])
    for (const d of [-1.3, -2.9])
      m.face(
        [
          f.at(u - 0.6, HEAD + 0.04, d - 0.06),
          f.at(u + 0.6, HEAD + 0.04, d - 0.06),
          f.at(u + 0.6, HEAD + 0.04, d + 0.06),
          f.at(u - 0.6, HEAD + 0.04, d + 0.06),
        ],
        LAMP,
      )
  // letter boxes, a show case, a pipe, lamps in the ceiling
  f.block(m, 0.42, 0.95, 0.7, 1.85, -0.02, 0.08, SHEET)
  for (let k = 0; k < 6; k++) m.face(quad(f, 0.45, 1 + k * 0.14, 0.67, 1.1 + k * 0.14, 0.085), { mat: 'paint', tint: '#9aa0a2' })
  const show = side([22.2, -0.95], [22.72, -0.95], DOORS)
  show.block(m, 0, 0, 0.52, 1.95, -0.12, 0, { mat: 'paint', tint: '#4a68ac' })
  m.face(quad(show, 0.05, 1, 0.47, 1.88, 0.006), { mat: 'paint', tint: '#e4e6e2' })
  m.face(quad(show, 0.05, 0.1, 0.47, 0.92, 0.006), { mat: 'paint', tint: '#dfe2e0' })
  tube(
    m,
    [
      [29.02, -0.05, DOORS],
      [29.02, -0.4, DOORS + 3.3],
      [29.02, -0.4, CEIL - 0.1],
    ],
    0.022,
    5,
    STEEL,
  )
}
/** The five letters of "mensa" after the photo of the entrance, in millimetres: of each the outline with its holes, then the same a little smaller for
 *  the blue front inside the pale edge. */
// prettier-ignore
const LETTERS: number[][][][] = [
  [[[189, 0, 190, 2, 190, 288, 193, 328, 202, 359, 215, 384, 234, 403, 256, 414, 284, 418, 312, 413, 333, 401, 351, 383, 364, 357, 372, 326, 375, 288, 375, 1, 564, 0, 565, 288, 568, 328, 577, 359, 590, 384, 609, 403, 631, 414, 659, 418, 687, 413, 708, 401, 726, 383, 739, 357, 747, 326, 750, 288, 750, 1, 939, 0, 940, 330, 938, 364, 934, 392, 927, 418, 917, 441, 904, 462, 889, 481, 872, 497, 852, 511, 830, 521, 807, 529, 781, 533, 749, 535, 649, 517, 594, 484, 551, 445, 546, 443, 541, 444, 529, 462, 514, 481, 497, 497, 477, 511, 455, 521, 432, 529, 406, 533, 374, 535, 274, 517, 219, 484, 203, 470, 199, 468, 194, 469, 191, 473, 190, 529, 1, 530, 0, 1]], [[177, 13, 177, 289, 180, 331, 190, 365, 206, 393, 228, 415, 254, 427, 286, 431, 318, 425, 343, 410, 363, 389, 377, 361, 385, 327, 388, 288, 388, 14, 551, 13, 552, 289, 555, 331, 565, 365, 581, 393, 603, 415, 629, 427, 661, 431, 693, 425, 718, 410, 738, 389, 752, 361, 760, 327, 763, 288, 763, 14, 926, 13, 927, 330, 926, 363, 921, 389, 915, 413, 905, 435, 894, 455, 880, 472, 864, 487, 846, 499, 826, 509, 803, 516, 779, 521, 750, 522, 653, 505, 602, 474, 556, 433, 551, 431, 543, 430, 533, 434, 505, 472, 489, 487, 471, 499, 451, 509, 428, 516, 404, 521, 375, 522, 278, 505, 227, 474, 209, 458, 204, 456, 196, 455, 191, 456, 184, 461, 181, 464, 178, 473, 177, 516, 14, 517, 13, 14]]],
  [[[1363, -10, 1397, -5, 1431, 4, 1463, 16, 1494, 31, 1523, 49, 1549, 69, 1572, 93, 1592, 118, 1598, 128, 1430, 157, 1412, 135, 1388, 116, 1375, 109, 1361, 104, 1347, 101, 1332, 100, 1318, 101, 1304, 104, 1290, 110, 1277, 117, 1253, 137, 1233, 163, 1218, 194, 1212, 212, 1212, 217, 1215, 221, 1220, 222, 1635, 222, 1638, 234, 1640, 266, 1638, 296, 1632, 327, 1622, 357, 1609, 386, 1592, 413, 1572, 438, 1548, 461, 1522, 482, 1493, 500, 1463, 515, 1430, 527, 1397, 535, 1362, 540, 1327, 542, 1292, 540, 1258, 535, 1224, 526, 1192, 514, 1161, 499, 1132, 481, 1106, 461, 1083, 437, 1063, 412, 1046, 385, 1032, 356, 1023, 326, 1017, 296, 1015, 264, 1017, 233, 1023, 203, 1033, 173, 1046, 144, 1063, 117, 1083, 92, 1107, 69, 1133, 48, 1162, 30, 1192, 15, 1225, 3, 1258, -5, 1293, -10, 1327, -12], [1221, 312, 1216, 314, 1213, 318, 1213, 323, 1225, 353, 1243, 382, 1265, 405, 1278, 414, 1291, 421, 1305, 426, 1319, 429, 1334, 430, 1348, 429, 1362, 426, 1376, 420, 1389, 413, 1413, 393, 1433, 367, 1448, 336, 1453, 322, 1453, 317, 1450, 313, 1445, 312]], [[1362, 3, 1395, 8, 1427, 16, 1458, 28, 1488, 42, 1515, 59, 1540, 79, 1562, 101, 1576, 118, 1436, 143, 1420, 125, 1394, 105, 1379, 97, 1364, 91, 1348, 88, 1331, 87, 1315, 88, 1299, 92, 1284, 98, 1268, 107, 1242, 129, 1221, 157, 1205, 190, 1199, 212, 1199, 217, 1202, 224, 1205, 228, 1211, 233, 1220, 235, 1625, 235, 1627, 266, 1625, 295, 1619, 324, 1610, 352, 1597, 379, 1581, 405, 1562, 429, 1540, 451, 1514, 471, 1487, 488, 1458, 503, 1426, 514, 1394, 522, 1361, 527, 1327, 529, 1293, 527, 1260, 522, 1228, 514, 1197, 502, 1167, 488, 1140, 471, 1115, 451, 1093, 429, 1073, 405, 1057, 379, 1045, 351, 1035, 323, 1030, 294, 1028, 264, 1030, 235, 1036, 206, 1045, 178, 1058, 151, 1074, 125, 1093, 101, 1115, 79, 1141, 59, 1168, 42, 1197, 27, 1229, 16, 1261, 8, 1294, 3, 1327, 1], [1449, 300, 1217, 300, 1212, 301, 1205, 306, 1203, 310, 1200, 318, 1201, 327, 1214, 360, 1234, 391, 1258, 416, 1272, 425, 1287, 433, 1302, 439, 1318, 442, 1335, 443, 1351, 442, 1367, 438, 1382, 432, 1398, 423, 1424, 401, 1445, 373, 1461, 340, 1466, 322, 1466, 317, 1463, 310, 1460, 306, 1454, 301]]],
  [[[1919, 0, 1920, 2, 1920, 288, 1924, 328, 1935, 359, 1953, 384, 1977, 403, 2007, 414, 2043, 418, 2080, 414, 2110, 402, 2133, 383, 2151, 357, 2161, 326, 2165, 288, 2165, 1, 2354, 0, 2355, 330, 2353, 364, 2349, 392, 2342, 418, 2332, 441, 2319, 462, 2304, 481, 2287, 497, 2267, 511, 2245, 521, 2222, 529, 2196, 533, 2164, 535, 2004, 517, 1949, 484, 1933, 470, 1929, 468, 1924, 469, 1921, 473, 1920, 529, 1731, 530, 1730, 1]], [[1907, 13, 1907, 290, 1912, 332, 1925, 367, 1945, 395, 1973, 415, 2005, 427, 2045, 431, 2085, 426, 2118, 412, 2144, 390, 2163, 361, 2174, 327, 2178, 288, 2178, 14, 2341, 13, 2342, 330, 2341, 363, 2336, 389, 2330, 413, 2320, 435, 2309, 455, 2295, 472, 2279, 487, 2261, 499, 2241, 509, 2218, 516, 2194, 521, 2165, 522, 2008, 504, 1957, 474, 1939, 458, 1934, 456, 1926, 455, 1921, 456, 1914, 461, 1911, 464, 1908, 473, 1907, 516, 1744, 517, 1743, 14]]],
  [[[2722, -6, 2755, 1, 2787, 12, 2818, 26, 2845, 44, 2870, 67, 2889, 94, 2902, 125, 2907, 152, 2904, 186, 2897, 209, 2890, 222, 2872, 248, 2850, 270, 2824, 288, 2796, 303, 2765, 314, 2733, 322, 2699, 327, 2645, 329, 2624, 332, 2605, 338, 2588, 344, 2574, 352, 2559, 365, 2556, 369, 2557, 374, 2570, 388, 2582, 395, 2597, 402, 2616, 408, 2636, 412, 2658, 414, 2680, 414, 2702, 411, 2723, 407, 2775, 388, 2842, 375, 2866, 498, 2804, 511, 2782, 520, 2751, 530, 2717, 536, 2683, 540, 2649, 539, 2614, 536, 2581, 529, 2549, 518, 2518, 504, 2491, 486, 2466, 463, 2447, 436, 2434, 405, 2429, 378, 2432, 344, 2439, 321, 2446, 308, 2464, 282, 2486, 260, 2512, 242, 2540, 227, 2571, 216, 2603, 208, 2637, 203, 2691, 201, 2712, 198, 2731, 192, 2748, 186, 2762, 178, 2777, 165, 2780, 161, 2779, 156, 2766, 142, 2754, 135, 2739, 128, 2720, 122, 2700, 118, 2678, 116, 2656, 116, 2634, 119, 2613, 123, 2595, 129, 2567, 141, 2481, 155, 2460, 32, 2532, 19, 2554, 10, 2585, 0, 2619, -6, 2646, -9, 2687, -9]], [[2720, 7, 2752, 14, 2783, 24, 2811, 37, 2837, 54, 2860, 75, 2878, 100, 2890, 129, 2894, 153, 2891, 183, 2885, 204, 2879, 215, 2862, 240, 2842, 260, 2818, 277, 2791, 291, 2762, 301, 2730, 309, 2698, 314, 2643, 316, 2621, 320, 2600, 325, 2582, 333, 2565, 342, 2548, 359, 2545, 363, 2543, 371, 2544, 376, 2548, 384, 2563, 399, 2577, 407, 2594, 414, 2613, 420, 2635, 425, 2658, 427, 2682, 426, 2705, 424, 2727, 419, 2778, 400, 2832, 390, 2851, 488, 2799, 499, 2778, 508, 2747, 517, 2716, 524, 2683, 527, 2649, 526, 2616, 523, 2584, 516, 2553, 506, 2525, 493, 2499, 476, 2476, 455, 2458, 430, 2446, 401, 2442, 377, 2445, 347, 2451, 326, 2457, 315, 2474, 290, 2494, 270, 2518, 253, 2545, 239, 2574, 229, 2606, 221, 2638, 216, 2693, 214, 2715, 210, 2736, 205, 2754, 197, 2771, 188, 2788, 171, 2791, 167, 2793, 159, 2792, 154, 2788, 146, 2773, 131, 2759, 123, 2742, 116, 2723, 110, 2701, 105, 2678, 103, 2654, 103, 2631, 106, 2609, 111, 2590, 117, 2563, 128, 2492, 140, 2475, 43, 2538, 31, 2558, 22, 2589, 13, 2621, 6, 2647, 4, 2687, 4]]],
  [[[3184, -9, 3208, -6, 3231, 0, 3254, 7, 3275, 16, 3306, 34, 3315, 37, 3320, 37, 3324, 33, 3325, 29, 3325, 1, 3514, 0, 3515, 339, 3508, 373, 3499, 397, 3486, 419, 3471, 440, 3452, 459, 3431, 477, 3407, 493, 3381, 507, 3353, 519, 3324, 528, 3293, 535, 3261, 539, 3230, 540, 3198, 539, 3166, 535, 3135, 528, 3106, 519, 3078, 507, 3052, 493, 3028, 477, 3007, 459, 2990, 441, 3081, 405, 3084, 406, 3104, 417, 3133, 427, 3165, 432, 3197, 432, 3229, 427, 3258, 416, 3283, 401, 3303, 382, 3317, 359, 3324, 335, 3324, 330, 3321, 326, 3316, 325, 3160, 326, 3136, 325, 3112, 322, 3089, 316, 3066, 309, 3045, 300, 3026, 289, 3008, 277, 2992, 262, 2978, 247, 2966, 230, 2957, 213, 2950, 195, 2946, 176, 2945, 157, 2946, 139, 2951, 120, 2957, 102, 2967, 85, 2978, 68, 2992, 53, 3008, 39, 3026, 26, 3046, 16, 3067, 6, 3089, -1, 3113, -6, 3136, -9, 3160, -10], [3229, 87, 3194, 88, 3163, 97, 3138, 111, 3126, 124, 3119, 139, 3117, 153, 3120, 168, 3128, 181, 3140, 194, 3165, 208, 3196, 216, 3229, 217, 3261, 211, 3288, 198, 3302, 186, 3312, 173, 3316, 158, 3316, 143, 3311, 129, 3301, 116, 3287, 105, 3259, 92]], [[3183, 4, 3206, 7, 3228, 12, 3249, 19, 3269, 28, 3303, 47, 3316, 50, 3321, 49, 3328, 46, 3336, 37, 3338, 29, 3338, 14, 3501, 13, 3502, 338, 3495, 370, 3487, 391, 3475, 412, 3461, 431, 3444, 450, 3423, 467, 3401, 482, 3376, 495, 3349, 507, 3321, 515, 3291, 522, 3260, 526, 3230, 527, 3199, 526, 3169, 522, 3139, 515, 3111, 506, 3084, 495, 3059, 482, 3036, 466, 3013, 446, 3081, 419, 3099, 429, 3131, 440, 3165, 445, 3199, 445, 3233, 439, 3265, 427, 3292, 410, 3314, 389, 3330, 363, 3337, 335, 3337, 330, 3334, 322, 3331, 318, 3320, 313, 3160, 313, 3137, 312, 3114, 309, 3092, 304, 3071, 297, 3051, 288, 3033, 278, 3016, 266, 3001, 253, 2988, 239, 2977, 224, 2969, 208, 2963, 191, 2959, 175, 2958, 157, 2959, 141, 2963, 124, 2969, 107, 2978, 92, 2988, 76, 3001, 62, 3016, 49, 3033, 37, 3052, 27, 3072, 19, 3093, 12, 3115, 7, 3137, 4, 3160, 3], [3231, 74, 3190, 75, 3156, 85, 3129, 103, 3115, 119, 3106, 137, 3104, 156, 3109, 174, 3118, 191, 3133, 205, 3161, 221, 3195, 229, 3232, 230, 3267, 223, 3297, 208, 3313, 194, 3324, 177, 3329, 158, 3328, 139, 3321, 121, 3309, 106, 3292, 93, 3262, 80]]],
]
/** "mensa" in thick blue letters, 0.53 m high without ascenders, on two thin rails in front of the glass. */
function word(m: Mesh, f: Face, fine: boolean) {
  const H = 0.53,
    BLUE: Coat = { mat: 'lacquer', tint: '#2f62dc' },
    RIM: Coat = { mat: 'lacquer', tint: '#bcc4ca' }
  if (!fine) return m.face(quad(f, 0, 0.05, 3.5, H - 0.05, 0.14), BLUE)
  for (const letter of LETTERS) {
    const [edge, front] = letter.map(rings => rings.map(q => q.flatMap((_, i) => (i % 2 ? [] : [[q[i] / 1000, q[i + 1] / 1000] as V2]))))
    const put = (rings: V2[][], d: number, p: Paint) => {
      const [ring, ...holes] = rings.map(q => q.map(([u, v]) => f.at(u, v, d)))
      m.face(ring, p, holes)
    }
    put(edge, 0.155, RIM)
    put(front, 0.159, BLUE)
    for (const q of edge)
      q.forEach((a, i) => {
        const b = q[(i + 1) % q.length]
        m.face([f.at(a[0], a[1], 0), f.at(b[0], b[1], 0), f.at(b[0], b[1], 0.155), f.at(a[0], a[1], 0.155)], { ...RIM, tint: '#8f979d' })
      })
  }
}
/** The gate between bridge and terrace: a quarter circle of galvanised mesh beside a frame of steel tubes. */
function gate(m: Mesh, x: number, y: number, z: number) {
  const R = 1.75,
    W = 0.95,
    at = (u: number, v: number): V3 => [x + u, y, z + v],
    arc = Array.from({ length: 11 }, (_, i) => at(W + Math.sin((i / 10) * (Math.PI / 2)) * R, Math.cos((i / 10) * (Math.PI / 2)) * R + 0.1))
  tube(m, [at(0, 0), at(0, R + 0.1), ...arc], 0.022, 5, STEEL)
  tube(m, [at(W, 0), at(W, R + 0.1)], 0.022, 5, STEEL)
  tube(m, [at(0, 0.1), at(W + R, 0.1)], 0.022, 5, STEEL)
  for (let u = 0.09; u < W + R; u += 0.09) {
    const h = u < W ? R : Math.sqrt(Math.max(0, R * R - (u - W) ** 2))
    if (h > 0.1) tube(m, [at(u, 0.1), at(u, 0.1 + h)], 0.0035, 3, STEEL)
  }
  for (let v = 0.2; v < R + 0.1; v += 0.09) tube(m, [at(0, v), at(W + Math.sqrt(Math.max(0, R * R - (v - 0.1) ** 2)), v)], 0.0035, 3, STEEL)
}

export default landmark({
  title: 'Mensa am Ring',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Eingang_zur_Mensa_am_Ring.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Mensa_II_und_Mathematisches_Institut_--_2014_--_8257.jpg',
    'https://www.mapillary.com/app/?pKey=129218882867560',
    'https://www.mapillary.com/app/?pKey=601888434398336',
    'https://www.mapillary.com/app/?pKey=741374968743449',
    'Geobasis NRW: DOP10, DOM1, DGM1, building outlines',
  ],
  // the south-west corner of the old building; its long sides lean 2.15 degrees to the east
  at: [56.96, 95.86],
  bearing: 182.15,
  z: 0,
  build({ fine }) {
    const out = new Part(),
      { m, hit } = out,
      r = random('mensa'),
      // glass line: round the south from tower to tower, a piece in the north-west, a piece between the eastern towers
      south: V2[] = [
        [-8.05, 25.2],
        [-8.05, -0.65],
        [31.65, -0.65],
        [31.65, 6.2],
        [45.95, 6.2],
        [45.95, 19.2],
      ],
      west: V2[] = [
        [0, 39.5],
        [-8.05, 39.5],
        [-8.05, 34],
      ],
      east: V2[] = [
        [45.95, 25.8],
        [45.95, 48],
      ],
      whole: V2[] = [
        [-8.05, -0.65],
        [31.65, -0.65],
        [31.65, 6.2],
        [45.95, 6.2],
        [45.95, 48],
        [45, 48],
        [45, 66.7],
        [0, 66.7],
        [0, 39.5],
        [-8.05, 39.5],
      ]
    // along the south wall the posts stand at x = 22.17 + 3.63 k
    skin(out, south, r, fine, false, 1.18)
    skin(out, west, r, fine)
    skin(out, east, r, fine, true)
    // ---- floor of the overhang and roof, each one plate, so that no light leaks through
    plate(m, whole, LOW - 0.27, LOW - 0.06, { mat: 'plaster', tint: '#8f8d86' }, PALE, { ...PALE, k: 0.92 })
    m.face(
      whole.map(q => [q[0], q[1], ROOF] as V3),
      GRAVEL,
    )
    if (fine)
      m.face(
        [...whole].reverse().map(q => [q[0], q[1], ROOF - 0.25] as V3),
        PALE,
      )
    if (fine) {
      // beams under the overhang
      for (let x = 2; x < 31; x += 4.8) if (x < 22) box(m, [x, -0.25, LOW - 0.6], 0.38, 0.7, 0.36, 0, PALE, true)
      for (let y = 1.6; y < 39; y += 4.8) if (y < 24.5 || y > 35) box(m, [-3.9, y, LOW - 0.66], 7.9, 0.38, 0.42, 0, PALE, true)
      for (let y = 27; y < 48; y += 4.8) box(m, [45.5, y, 64.1], 0.9, 0.38, 0.28, 0, PALE, true)
    }
    // ---- towers
    const sills = [61.85, 64.49, 67.13, 69.77]
    stairs(out, { x: 45, y0: 19.2, y1: 25.85, w: 6.87, s: 1, ground: 58.95, sills, door: true }, r, fine)
    stairs(out, { x: 45, y0: 47.98, y1: 54.6, w: 6.87, s: 1, ground: 59.45, sills, door: true }, r, fine)
    stairs(out, { x: -6.1, y0: 25.2, y1: 34, w: 8, s: -1, ground: 62.25, sills: sills.slice(1), door: false }, r, fine)
    // ---- the northern half
    const EAST = side([45, 54.6], [45, 66.7]),
      NORTH = side([45, 66.7], [0, 66.7]),
      WEST = side([0, 66.7], [0, 39.5])
    belts(
      out,
      EAST,
      12.1,
      63.3,
      [[0.3, 72.5, 11.8, 73.3, 10]],
      [
        [0.3, 67.45, 11.8, 68.2, 10],
        [0.3, 65.75, 11.8, 67.2, 10],
      ],
      r,
      fine,
    )
    belts(
      out,
      NORTH,
      45,
      63.3,
      [
        [1, 71.1, 7.2, 73.25, 5],
        [7.5, 72.5, 27.4, 73.3, 16],
      ],
      [
        [0.3, 67.45, 7.5, 68.2, 6],
        [0.3, 65.75, 7.5, 67.2, 6],
        [8.8, 67.2, 27.4, 68.1, 15],
        [32.4, 66.1, 44.4, 68.1, 10],
      ],
      r,
      fine,
    )
    belts(
      out,
      WEST,
      27.2,
      62.9,
      [
        [8.2, 71.1, 13.2, 73.2, 6],
        [13.9, 71.1, 18.2, 73.2, 5],
      ],
      [[0.5, 66.3, 26.5, 68.1, 21]],
      r,
      fine,
    )
    panels(m, side([0, 66.7], [0, 39.5], 0), steps(0, 27.2, 8), [60.5, 62.9], RAW, r, fine)
    if (fine) panels(m, side([17.1, 66.7], [0, 66.7], 0), steps(0, 17.1, 5), [58, 60.9, 63.3], RAW, r, fine)
    // below everything one closed body of concrete down into the ground, so that nobody looks under the house
    const core: V2[] = [
      [0.06, 0.06],
      [22.16, 0.06],
      [22.16, 2.66],
      [44.94, 2.66],
      [44.94, 25.74],
      [41.24, 25.74],
      [41.24, 48.06],
      [44.94, 48.06],
      [44.94, 57.94],
      [30.94, 57.94],
      [30.94, 66.64],
      [0.06, 66.64],
    ]
    prism(m, core, 57.3, 64.15, { ...RAW, k: 0.9 })
    // a thick dark floor over the delivery yard: the sun must not shine through to the wall under it
    if (fine)
      prism(
        m,
        [
          [0.4, 27],
          [45.5, 27],
          [45.5, 47.5],
          [44.6, 47.8],
          [44.6, 66.2],
          [0.4, 66.2],
        ],
        64.2,
        65.2,
        { mat: 'plaster', tint: '#2a2b2b' },
      )
    // ---- ground floor in the south: the recess with the doors, the terrace beside it
    entrance(out, r, fine)
    wing(out, r, fine)
    const back = side([30.07, 7.2], [45, 7.2]),
      bl = 14.93,
      CEIL = LOW - 0.2
    if (fine) {
      const wins: [number, number, number, number][] = [
        [1.6, 67.25, 4.9, 68.2],
        [5.8, 67.25, 9.1, 68.2],
        [10, 67.25, 13.3, 68.2],
      ]
      m.face(
        quad(back, 0, 64.4, bl, CEIL),
        GREY,
        wins.map(h => quad(back, h[0], h[1], h[2], h[3])),
      )
      for (const h of wins)
        strip(out, back, steps(h[0], h[2], 3), h[1], h[3], { room: 'dark', frame: '#59636a', fw: 0.05 }, r, true, -0.1, GREY)
      back.block(m, 0, 68.36, bl, 68.64, 0, 0.03, BLUE)
      for (const u of [0.9, 4.6, 7.4, 10.4, 13.6])
        lathe(
          m,
          back.at(u, 66.95, 0.07),
          [
            [0, -0.14],
            [0.12, -0.1],
            [0.15, 0],
            [0.12, 0.1],
            [0, 0.14],
          ],
          12,
          { mat: 'paint', tint: '#cfc9b4' },
        )
      for (let u = 1.2; u < bl; u += 1.2) m.face(quad(back, u - 0.006, 64.5, u + 0.006, 67.2, 0.004), DARKSTEEL)
      for (const z of [65.8, 67.1]) m.face(quad(back, 0, z, bl, z + 0.012, 0.004), DARKSTEEL)
    } else m.face(quad(back, 0, 64.4, bl, CEIL), GREY)
    // terrace: slabs, a heavy parapet of pale concrete with plants in it, tubes on top, the ends of its beams in a row below
    const T: V2[] = [
      [30.07, -0.05],
      [45.1, -0.05],
      [45.1, 7.2],
      [30.07, 7.2],
    ]
    plate(m, T, 64.3, DOORS, { mat: 'paving', tint: '#8d8880' }, PALE, RAW)
    hit.face(T.map(q => [q[0], q[1], DOORS] as V3))
    for (const [a, b] of [
      [
        [30.07, -0.05],
        [45.1, -0.05],
      ],
      [
        [45.1, -0.05],
        [45.1, 7.2],
      ],
    ] as [V2, V2][]) {
      const f = side(a, b),
        l = far(a, b),
        r0 = a[1] === b[1] ? 2.9 : 0 // the gate stands before the first piece
      f.block(m, 0, 63.95, l, 65.3, -0.16, 0.06, { ...PALE, tint: '#c9c8c1' })
      f.block(m, 0, 63.7, l, 63.97, -0.5, -0.1, { ...RAW, k: 0.85 })
      if (fine) {
        f.block(m, 0.1, DOORS, l - 0.6, 65.24, -0.78, -0.68, PALE)
        m.face([f.at(0.1, 65.14, -0.68), f.at(0.1, 65.14, -0.16), f.at(l - 0.6, 65.14, -0.16), f.at(l - 0.6, 65.14, -0.68)], 'soil')
        for (let u = 0.9; u < l; u += 1.2) f.block(m, u - 0.11, 64.05, u + 0.11, 64.3, 0, 0.16, { ...RAW, k: 0.9 })
        for (let u = 2.9; u < l; u += 2.9) m.face(quad(f, u - 0.01, 63.96, u + 0.01, 65.28, 0.064), JOINT)
        out.stain('ledge', f, 0.1, 64, l - 0.1, 65.25, 0.6)
      }
      railing(m, [f.at(r0, 65.3, -0.02), f.at(l, 65.3, -0.02)], { h: 0.48, gap: 2.2, levels: 0, r: 0.032 }, fine)
      barrier(hit, a, b, 63.9, 65.75)
    }
    if (fine) {
      gate(m, 30.15, -0.2, DOORS)
      // rosemary and other low evergreens in the trough; the kit plants only at positive places, so the bed grows 50 m further on
      const bed = new Part(),
        grow = (x0: number, y0: number, x1: number, y1: number) =>
          plantBed(
            bed.m,
            {
              of: 'leaves',
              h: 0.42,
              p: [
                [x0, y0],
                [x1, y0],
                [x1, y1],
                [x0, y1],
              ],
            },
            () => 65.12,
            r,
            () => true,
            () => {},
          )
      for (let k = 0; k < 2; k++) {
        grow(80.1, 50.02, 94.6, 50.82)
        grow(94.25, 50.5, 95.05, 56.6)
      }
      out.put(bed, [-50, -50, 0])
      // the steel post with the sun sails' winch, long tables with benches
      box(m, [33.2, 0.9, DOORS], 0.2, 0.2, 3.6, 0, DARKSTEEL)
      box(m, [33.5, 0.9, DOORS], 0.06, 0.14, 3.6, 0, DARKSTEEL)
      for (const [x, y] of [
        [33.4, 3],
        [36.4, 3.1],
        [39.4, 2.9],
        [42.4, 3.1],
        [34.6, 5.3],
        [37.8, 5.2],
        [41, 5.4],
      ]) {
        box(m, [x, y, DOORS + 0.7], 2, 0.7, 0.05, 0, { mat: 'wood', tint: '#8a6a4c' })
        for (const d of [-0.62, 0.62]) box(m, [x, y + d, DOORS + 0.42], 2, 0.28, 0.05, 0, { mat: 'wood', tint: '#8a6a4c' })
        for (const u of [-0.75, 0.75]) {
          box(m, [x + u, y, DOORS], 0.06, 0.6, 0.7, 0, DARKSTEEL)
          for (const d of [-0.62, 0.62]) box(m, [x + u, y + d, DOORS], 0.05, 0.22, 0.42, 0, DARKSTEEL)
        }
        box(hit, [x, y, DOORS], 2, 1.5, 0.7)
      }
    }
    // the foot of the house below terrace and bridge
    const foot = side([22.1, 2.6], [45, 2.6])
    panels(m, foot, steps(0, 22.9, 6), [57.9, 60.4, 62.4, 64.3], { ...RAW, k: 0.9 }, r, fine, [
      [12, 60.9, 14.4, 62.2],
      [17, 60.9, 19.4, 62.2],
    ])
    if (fine) for (const u of [12, 17]) strip(out, foot, steps(u, u + 2.4, 3), 60.9, 62.2, { room: 'dark', frame: '#4d565b' }, r, true)
    panels(m, side([45, 2.6], [45, 19.2]), steps(0, 16.6, 5), [57.9, 60.4, 62.4, 64.3], { ...RAW, k: 0.95 }, r, fine)
    panels(m, side([45, 7.2], [45, 19.2]), steps(0, 12, 4), [64.3, 66.2, 67.9, CEIL], { ...RAW, k: 0.97 }, r, fine, [
      [1.2, 64.9, 10.8, 67.6],
    ])
    if (fine) {
      const f = side([45, 7.2], [45, 19.2])
      m.face(quad(f, 1.2, 64.9, 10.8, 67.6, -0.25), { mat: 'paint', tint: '#23282b' })
      for (let z = 65; z < 67.6; z += 0.16)
        m.face([f.at(1.2, z, 0.02), f.at(10.8, z, 0.02), f.at(10.8, z + 0.11, -0.08), f.at(1.2, z + 0.11, -0.08)], SLAT)
      for (const u of steps(1.2, 10.8, 4)) f.block(m, u - 0.04, 64.9, u + 0.04, 67.6, -0.2, 0.05, STEEL)
    }
    // ---- between the eastern towers the ground floor steps back behind columns: bicycles, glass, a row of concrete blocks to sit on
    const G = 59.6,
      IN = 41.3,
      SOF = 64.3,
      hall = side([IN, 25.8], [IN, 48], 0)
    // a belt of concrete between the columns and the glass
    panels(m, side([45, 25.8], [45, 48]), steps(0, 22.2, 6), [SOF - 1, SOF + 0.2], PALE, r, fine)
    m.face(
      [
        [IN, 48, SOF],
        [45, 48, SOF],
        [45, 25.8, SOF],
        [IN, 25.8, SOF],
      ],
      { ...PALE, k: 0.85 },
    )
    m.face(
      [
        [IN, 25.8, G],
        [45.6, 25.8, G],
        [45.6, 48, G],
        [IN, 48, G],
      ],
      { mat: 'paving', tint: '#8c8880' },
    )
    hit.face([
      [IN, 25.8, G],
      [45.6, 25.8, G],
      [45.6, 48, G],
      [IN, 48, G],
    ])
    if (fine) {
      m.face(quad(hall, 0, G, 22.2, G + 0.75), { ...RAW, k: 0.9 })
      m.face(quad(hall, 0, G + 3.9, 22.2, SOF), { ...RAW, k: 0.85 })
      // a dark beam under the ceiling and a dark joint in the corner: there a sliver of sun would slip past the floor above
      for (const q of [quad(hall, 0, SOF - 0.5, 22.2, SOF, 0.03), quad(hall, 0, G, 0.28, SOF, 0.03)])
        m.face(q, { mat: 'plain', tint: '#050606' })
      m.face(
        [
          [IN, 25.83, SOF],
          [IN + 0.3, 25.83, SOF],
          [IN + 0.3, 25.83, G],
          [IN, 25.83, G],
        ],
        { mat: 'plain', tint: '#050606' },
      )
      strip(
        out,
        hall,
        steps(0.1, 22.1, 16),
        G + 0.75,
        G + 3.9,
        { room: 'hall', frame: '#39434a', fw: 0.06, bars: [1, 3] },
        r,
        true,
        -0.1,
        null,
      )
      for (let y = 27.4; y < 48; y += 4.8) {
        box(m, [44.65, y, G - 0.3], 0.46, 0.46, SOF - G + 0.3, 0, PALE)
        box(hit, [44.65, y, G - 0.3], 0.46, 0.46, SOF - G + 0.3)
      }
      for (let y = 28.5; y < 47; y += 4.8) box(m, [43, y, SOF - 0.1], 0.16, 1.5, 0.09, 0, LAMP, true)
      for (let i = 0; i < 8; i++) {
        const h = 0.42 + (i % 2) * 0.13
        box(m, [46.9, 28.2 + i * 1.22, G - 0.5], 0.5, 1.16, h + 0.42, 0, { ...RAW, tint: '#8c8d80' })
      }
      box(hit, [46.9, 32.5, G - 0.5], 0.5, 9.9, 0.95)
    } else m.face(quad(hall, 0, G, 22.2, SOF), { mat: 'paint', tint: '#2b3135' })
    for (const y of [25.8, 48])
      m.face(
        y < 30
          ? [
              [IN, y, SOF],
              [45, y, SOF],
              [45, y, G],
              [IN, y, G],
            ]
          : [
              [IN, y, G],
              [45, y, G],
              [45, y, SOF],
              [IN, y, SOF],
            ],
        RAW,
      )
    // ---- the loading bay in the north-east corner
    const LB = 59.45,
      LS = 63.3,
      [bx, by] = [31, 58]
    m.face(
      [
        [bx, 66.7, LS],
        [45, 66.7, LS],
        [45, by, LS],
        [bx, by, LS],
      ],
      { ...PALE, k: 0.8 },
    )
    m.face(
      [
        [bx, by, LB],
        [45.2, by, LB],
        [45.2, 66.9, LB],
        [bx, 66.9, LB],
      ],
      { mat: 'asphalt-old', tint: '#6b6b68' },
    )
    hit.face([
      [bx, by, LB],
      [45.2, by, LB],
      [45.2, 66.9, LB],
      [bx, 66.9, LB],
    ])
    const dock = side([45, by], [bx, by])
    m.face(quad(dock, 0, LB - 0.3, 14, LS), { ...RAW, k: 0.85 })
    m.face(
      [
        [bx, 66.7, LS],
        [bx, by, LS],
        [bx, by, LB - 0.3],
        [bx, 66.7, LB - 0.3],
      ],
      { ...RAW, k: 0.85 },
    )
    panels(m, side([45, 54.6], [45, 58.2]), [0, 3.6], [57.9, 60.6, 63.3], RAW, r, fine)
    if (fine) {
      for (const u of [1.2, 5.2, 9.2]) {
        dock.block(m, u, LB + 0.9, u + 3.2, LB + 3.3, 0, 0.05, { mat: 'paint', tint: '#a3a9aa' })
        for (let k = 0; k < 11; k++) m.face(quad(dock, u + 0.02, LB + 1.1 + k * 0.2, u + 3.18, LB + 1.115 + k * 0.2, 0.055), DARKSTEEL)
      }
      dock.block(m, 0, LB, 14, LB + 0.9, 0, 1.4, RAW)
      box(hit, [38, by + 0.7, LB], 14, 1.4, 0.9)
      for (const [x, y] of [
        [44.6, 66.3],
        [40, 66.3],
        [35.4, 66.3],
        [44.6, 62],
      ]) {
        box(m, [x, y, LB - 0.3], 0.42, 0.42, LS - LB + 0.3, 0, PALE)
        box(hit, [x, y, LB - 0.3], 0.42, 0.42, LS - LB + 0.3)
      }
      for (const x of [33, 37.5, 42]) box(m, [x, 62.4, LS - 0.1], 1.5, 0.16, 0.09, 0, LAMP, true)
      // the blue awning over the gate
      const aw = (x: number, d: number, z: number): V3 => [x, 66.7 + d, z]
      m.face([aw(44.2, 1.5, 62.75), aw(33, 1.5, 62.75), aw(33, 0.02, 63.55), aw(44.2, 0.02, 63.55)], BLUE)
      m.face([aw(33, 1.5, 62.72), aw(44.2, 1.5, 62.72), aw(44.2, 0.02, 63.5), aw(33, 0.02, 63.5)], BLUE)
      m.face([aw(44.2, 1.5, 62.45), aw(33, 1.5, 62.45), aw(33, 1.5, 62.76), aw(44.2, 1.5, 62.76)], BLUE)
    }
    // ---- north: the flat annex, the stair house with its slits, and the tall box of the kitchen's air plant on the roof
    const annex: V2[] = [
      [17.1, 66.6],
      [30.6, 66.6],
      [30.6, 71.3],
      [28.5, 71.3],
      [28.5, 74.4],
      [17.1, 74.3],
    ]
    prism(m, annex, 58.9, 64.75, RAW, TAR)
    prism(hit, annex, 58.9, 64.75)
    const north = (x: number, y: number, w: number, d: number, top: number, n: number) => {
      const ring: V2[] = [
        [x, y],
        [x + w, y],
        [x + w, y + d],
        [x, y + d],
      ]
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % 4]
        panels(m, side(a, b), steps(0, far(a, b), Math.max(1, Math.round(far(a, b) / 2.4))), steps(59, top, 6), PALE, r, fine && i !== 0)
      })
      m.face(
        ring.map(q => [q[0], q[1], top - 0.15] as V3),
        TAR,
      )
      box(hit, [x + w / 2, y + d / 2, 59], w, d, top - 59)
      const f = side([x, y + d], [x, y])
      if (fine)
        for (let k = 0; k < n; k++) strip(out, f, [1.1, 1.5], 63.2 + k * 2.64, 64.8 + k * 2.64, { room: 'dark' }, r, true, 0.01, null)
    }
    north(13.2, 66.7, 3.9, 5.8, 78.1, 5)
    north(13.2, 72.5, 3.9, 1.8, 75.5, 0)
    const plant: V2[] = [
      [13.2, 47],
      [31, 47],
      [31, 66.55],
      [13.2, 66.55],
    ]
    plant.forEach((a, i) => {
      const b = plant[(i + 1) % 4],
        f = side(a, b),
        l = far(a, b)
      panels(
        m,
        f,
        steps(0, l, Math.round(l / 1.2)),
        [ROOF - 0.1, 78.6],
        { mat: 'paint', tint: '#b4b7b4' },
        r,
        fine,
        i % 2 === 0 || i === 1 ? [[l - 5, 75.9, l - 1.4, 77.9]] : [],
      )
      if (fine && (i % 2 === 0 || i === 1)) {
        m.face(quad(f, l - 5, 75.9, l - 1.4, 77.9, -0.2), { mat: 'paint', tint: '#1f2427' })
        for (let z = 75.95; z < 77.85; z += 0.17)
          m.face([f.at(l - 5, z, 0.015), f.at(l - 1.4, z, 0.015), f.at(l - 1.4, z + 0.13, -0.09), f.at(l - 5, z + 0.13, -0.09)], SLAT)
      }
    })
    sweep(
      m,
      plant,
      [
        [0.05, -0.12],
        [0.05, 0.06],
        [-0.35, 0.06],
        [-0.35, -0.3],
      ],
      78.6,
      SHEET,
      true,
    )
    m.face(
      plant.map(q => [q[0], q[1], 78.45] as V3),
      GRAVEL,
    )
    // ---- roof: sheds, solar panels, the cooling plant with its slanting lid, pipes
    for (const y of [36.35, 29.17, 21.99, 14.81]) shed(m, y, fine)
    const rows: [x: number, y: number, z: number, n: number][] = [
      [-5.3, 8.1, ROOF, 21],
      [-5.3, 6.1, ROOF, 21],
      [1.8, 41.9, ROOF, 6],
      [1.8, 44, ROOF, 6],
      [1.8, 46, ROOF, 6],
      [1.8, 48, ROOF, 5],
      [12.6, 42, ROOF, 6],
      [12.6, 44.2, ROOF, 6],
      [24, 42.2, ROOF, 5],
      [24, 44.3, ROOF, 5],
      [33.8, 42.5, ROOF, 6],
      [33.8, 44.6, ROOF, 6],
      [35.4, 46.8, ROOF, 5],
      [37.1, 48.9, ROOF, 4],
      [38.7, 51, ROOF, 3],
      [40.3, 53, ROOF, 2],
      [15, 48.6, 78.45, 4],
      [23.3, 48.8, 78.45, 5],
      [23.3, 50.9, 78.45, 5],
      [23.3, 53, 78.45, 5],
      [23.3, 55.1, 78.45, 5],
      [23.3, 57.2, 78.45, 5],
      [15, 55, 78.45, 4],
      [15, 57.2, 78.45, 4],
      [15, 59.4, 78.45, 9],
      [15, 61.6, 78.45, 9],
      [15, 63.8, 78.45, 9],
    ]
    const one = fine ? solar() : null
    // a strip of panels leans on the inner edge of the white rim
    for (const [a, b] of [
      [
        [-6, 1.05],
        [30.2, 1.05],
      ],
      [
        [33.4, 7.9],
        [44.2, 7.9],
      ],
    ] as [V2, V2][]) {
      const n = Math.round((b[0] - a[0]) / 1.25)
      for (let i = 0; i < n; i++) {
        const [x0, x1] = [a[0] + ((b[0] - a[0]) * i) / n + 0.03, a[0] + ((b[0] - a[0]) * (i + 1)) / n - 0.03]
        m.face(
          [
            [x0, a[1] - 0.1, 75.82],
            [x1, a[1] - 0.1, 75.82],
            [x1, a[1] + 0.72, 76.3],
            [x0, a[1] + 0.72, 76.3],
          ],
          { mat: 'lacquer', tint: '#4a6580' },
        )
        if (fine)
          m.face(
            [
              [x0, a[1] + 0.72, 76.3],
              [x0, a[1] + 0.72, 75.2],
              [x1, a[1] + 0.72, 75.2],
              [x1, a[1] + 0.72, 76.3],
            ]
              .reverse()
              .map(q => [q[0], q[1], q[2]] as V3),
            STEEL,
          )
      }
    }
    for (const [x, y, z, n] of rows) {
      if (one) for (let i = 0; i < n; i++) out.put(one, [x + 0.82 + i * 1.67, y, z])
      else
        m.face(
          [
            [x, y, z + 0.18],
            [x + n * 1.67, y, z + 0.18],
            [x + n * 1.67, y + 0.91, z + 0.6],
            [x, y + 0.91, z + 0.6],
          ],
          { mat: 'lacquer', tint: '#4a6074' },
        )
    }
    const hut: V2[] = [
      [5, 51.2],
      [9.8, 51.2],
      [9.8, 56.4],
      [5, 56.4],
    ]
    prism(m, hut, ROOF, 77.1, SHEET, false)
    m.face(
      [
        [4.6, 50.9, 77.55],
        [10.2, 50.9, 77.05],
        [10.2, 56.7, 77.05],
        [4.6, 56.7, 77.55],
      ],
      { mat: 'metal', tint: '#7e9090' },
    )
    if (fine) {
      m.face(
        [
          [4.6, 56.7, 77.5],
          [10.2, 56.7, 77],
          [10.2, 50.9, 77],
          [4.6, 50.9, 77.5],
        ],
        SHEET,
      )
      m.face(
        [
          [4.6, 50.9, 77.5],
          [10.2, 50.9, 77],
          [10.2, 50.9, 77.05],
          [4.6, 50.9, 77.55],
        ],
        SHEET,
      )
      for (const [x, y, w, d, h] of [
        [2, 54.5, 1.9, 1, 0.8],
        [2, 52.6, 1.9, 1, 0.8],
        [11.3, 52, 1.5, 0.8, 1.1],
        [11.3, 54, 1.5, 0.8, 1.1],
      ]) {
        box(m, [x, y, ROOF + 0.12], w, d, h, 0, { mat: 'paint', tint: '#cdd0ce' })
        for (const s of w > 1.6 ? [-0.45, 0.45] : [0])
          lathe(
            m,
            [x + s, y, ROOF + 0.12 + h],
            [
              [0.34, 0],
              [0.34, 0.06],
              [0.28, 0.06],
              [0.28, 0.01],
              [0, 0.01],
            ],
            14,
            DARKSTEEL,
          )
      }
      for (const [x, y, h] of [
        [6.5, 42.8, 0.9],
        [20, 40.3, 0.6],
        [38.5, 38.8, 0.7],
        [-6.2, 20, 0.5],
        [44, 30, 0.6],
        [44, 12, 0.5],
        [33, 50, 1.1],
      ])
        lathe(
          m,
          [x, y, ROOF],
          [
            [0.11, 0],
            [0.11, h],
            [0.2, h + 0.02],
            [0.2, h + 0.12],
            [0, h + 0.2],
          ],
          10,
          STEEL,
        )
      box(m, [41.5, 38.4, ROOF], 0.9, 0.7, 1, 0, SHEET)
      box(m, [43, 38.4, ROOF], 0.9, 0.7, 1, 0, SHEET)
      tube(
        m,
        [
          [13.6, 47.4, 78.6],
          [13.6, 47.4, 82.6],
        ],
        0.03,
        5,
        STEEL,
      )
    }
    // ---- west: a gangway at the height of the bridge, on round columns, and the wall behind it
    const way: V2[] = [
      [-7.9, -1.2],
      [0, -1.2],
      [0, 46.5],
      [-7.3, 46.5],
      [-7.3, 34],
      [-6.2, 34],
      [-6.2, 25.2],
      [-7.9, 25.2],
    ]
    plate(m, way, 64.5, 64.92, { mat: 'paving', tint: '#938f86' }, PALE, { ...RAW, k: 0.85 })
    hit.face(way.map(q => [q[0], q[1], 64.92] as V3))
    const inner = side([0, 39.5], [0, -0.1])
    if (fine) {
      const wins: [number, number, number, number][] = [1, 8.2, 15.4, 22.6, 29.8].map(u => [u, 65.9, u + 4.6, 67.6])
      m.face(
        quad(inner, 0, 64.9, 39.6, CEIL),
        GREY,
        wins.map(h => quad(inner, h[0], h[1], h[2], h[3])),
      )
      for (const h of wins) strip(out, inner, steps(h[0], h[2], 4), h[1], h[3], { room: 'hall', frame: '#59636a' }, r, true, -0.1, GREY)
      inner.block(m, 0, 67.75, 39.6, 67.98, 0, 0.03, BLUE)
    } else m.face(quad(inner, 0, 64.9, 39.6, CEIL), GREY)
    panels(m, inner, steps(0, 39.6, 7), [60.6, 64.5], { ...RAW, k: 0.85 }, r, fine)
    for (const y of [0.6, 7.2, 14.4, 21.6, 37, 45.5]) {
      const h = y < 40 ? LOW - 0.2 : 64.6
      lathe(
        m,
        [-7.2, y, 61],
        [
          [0.21, 0],
          [0.21, h - 61],
        ],
        fine ? 14 : 5,
        PALE,
      )
      box(hit, [-7.2, y, 61], 0.42, 0.42, h - 61)
    }
    for (const q of [
      [
        [-7.85, 25.1],
        [-7.85, -1.1],
      ],
      [
        [-0.1, 46.4],
        [-7.2, 46.4],
        [-7.2, 34.1],
      ],
    ] as V2[][]) {
      railing(
        m,
        q.map(p => [p[0], p[1], 64.92] as V3),
        { h: 1.05, gap: 2.4, bars: 0.14 },
        fine,
      )
      for (let i = 0; i + 1 < q.length; i++) barrier(hit, q[i], q[i + 1], 64.5, 66)
    }
    // ---- the two bridges from Einsteinstraße: slabs on a concrete deck, grey rails of flat bars
    for (const [x0, x1, ya, yb, y1, z0] of [
      [22.9, 29.9, -12.55, -11.05, 0.1, 64.765],
      [-6.1, -0.9, -15.55, -15.1, -1.2, 64.72],
    ]) {
      const z1 = x0 > 0 ? DOORS : 64.92,
        q: V3[] = [
          [x0, ya, z0],
          [x1, yb, z0],
          [x1, y1, z1],
          [x0, y1, z1],
        ]
      m.face(q, SLABS)
      // a strip of steel over the joint between path and bridge
      if (fine)
        m.face(
          [
            [x0, ya, z0 + 0.006],
            [x1, yb, z0 + 0.006],
            [x1, yb + 0.22, z0 + 0.006],
            [x0, ya + 0.22, z0 + 0.006],
          ],
          { mat: 'metal', tint: '#8d9293' },
        )
      hit.face(q)
      m.face(
        [...q].reverse().map(p => [p[0], p[1], p[2] - 0.55] as V3),
        { ...RAW, k: 0.85 },
      )
      for (const [x, s] of [
        [x0, -1],
        [x1, 1],
      ]) {
        const y0 = s < 0 ? ya : yb
        const ring: V3[] = [
          [x, y0, z0 - 0.55],
          [x, y1, z1 - 0.55],
          [x, y1, z1 + 0.1],
          [x, y0, z0 + 0.1],
        ]
        m.face(s > 0 ? ring : ring.reverse(), { ...PALE, tint: '#9b9b94' })
        const e = y1 > 0 ? (s > 0 ? -0.5 : -1.1) : y1
        bars(m, [x - s * 0.06, y0 + 0.2, z0], [x - s * 0.06, e, z1], fine)
        barrier(hit, [x - s * 0.06, y0 + 0.2], [x - s * 0.06, e], z0 - 0.3, z0 + 1.15)
      }
    }
    // bicycles stand along both rails, and a white line keeps the way to the doors free
    if (fine) {
      const near = bicycles(8, 12, 2)
      let k = 0
      for (const [x, s] of [
        [23.95, 1],
        [28.85, -1],
      ])
        for (let y = s > 0 ? -11.9 : -10.4; y < (s > 0 ? -2.2 : -0.9); y += r.range(0.55, 0.95)) {
          if (r.chance(0.12)) continue
          const b = near[k++ % near.length]
          out.put(b, [x + r.range(-0.08, 0.08), y, 64.735], (s * Math.PI) / 2 + r.range(-0.22, 0.22) + (r.chance(0.3) ? Math.PI : 0))
        }
      for (const q of [
        [24.9, -7.4, 25.02, -2.3],
        [24.2, -2.42, 25.02, -2.3],
      ])
        m.face(
          [
            [q[0], q[1], 64.738],
            [q[2], q[1], 64.738],
            [q[2], q[3], 64.738],
            [q[0], q[3], 64.738],
          ],
          { mat: 'paint', tint: '#cfcdc6' },
        )
    }
    // the fill beside the doors between bridge and walls
    for (const [x0, x1] of [
      [22.1, 22.9],
      [29.9, 30.15],
    ]) {
      const q: V3[] = [
        [x0, -2.1, DOORS],
        [x1, -2.1, DOORS],
        [x1, 0.1, DOORS],
        [x0, 0.1, DOORS],
      ]
      m.face(q, SLABS)
      hit.face(q)
      m.face(
        [...q].reverse().map(p => [p[0], p[1], p[2] - 0.5] as V3),
        RAW,
      )
    }
    // ---- the name on the glass: blue letters, a green ring that is open to the left
    word(m, side([25.86, -0.78], [29.4, -0.78], 70.17), fine)
    const ringAt = (a: number, q: number, d: number): V3 => [28.98 + Math.cos(a) * q, -0.78 - d, 70.52 + Math.sin(a) * q],
      N = fine ? 36 : 8,
      GREEN: Paint = { mat: 'lacquer', tint: '#5cbf45' }
    for (let i = 0; i < N; i++) {
      const [a, b] = [i, i + 1].map(k => -2.68 + (k / N) * 5.32),
        [p, q] = [0.5, 0.77]
      m.face([ringAt(a, p, 0.14), ringAt(a, q, 0.14), ringAt(b, q, 0.14), ringAt(b, p, 0.14)], GREEN)
      if (!fine) continue
      m.face([ringAt(a, q, 0.14), ringAt(a, q, 0), ringAt(b, q, 0), ringAt(b, q, 0.14)], { mat: 'paint', tint: '#a8adab' })
      m.face([ringAt(a, p, 0), ringAt(a, p, 0.14), ringAt(b, p, 0.14), ringAt(b, p, 0)], { mat: 'paint', tint: '#a8adab' })
    }
    // "am ring" in white on the upper right of the ring, each letter drawn with a pen
    if (fine)
      [
        [
          [
            [0, 0.1],
            [0.08, 0.1],
            [0.08, 0],
          ],
          [
            [0.08, 0.06],
            [0, 0.05],
            [0, 0],
            [0.08, 0],
          ],
        ], // a
        [
          [
            [0, 0],
            [0, 0.1],
            [0.06, 0.1],
            [0.06, 0],
          ],
          [
            [0.06, 0.1],
            [0.12, 0.1],
            [0.12, 0],
          ],
        ], // m
        [],
        [
          [
            [0, 0],
            [0, 0.1],
            [0.05, 0.1],
          ],
        ], // r
        [
          [
            [0, 0],
            [0, 0.1],
          ],
          [
            [0, 0.13],
            [0, 0.15],
          ],
        ], // i
        [
          [
            [0, 0],
            [0, 0.1],
            [0.07, 0.1],
            [0.07, 0],
          ],
        ], // n
        [
          [
            [0.08, 0],
            [0, 0],
            [0, 0.1],
            [0.08, 0.1],
            [0.08, -0.05],
            [0, -0.05],
          ],
        ], // g
      ].reduce((u, pens, i) => {
        for (const p of pens)
          for (let k = 0; k + 1 < p.length; k++) {
            const [a, b] = [p[k], p[k + 1]],
              l = Math.hypot(b[0] - a[0], b[1] - a[1]),
              n = [(-(b[1] - a[1]) / l) * 0.009, ((b[0] - a[0]) / l) * 0.009],
              on = (x: number, y: number) => ringAt(1.42 - (u + x) / 0.63, 0.585 + y, 0.146)
            m.face(
              [on(a[0] - n[0], a[1] - n[1]), on(b[0] - n[0], b[1] - n[1]), on(b[0] + n[0], b[1] + n[1]), on(a[0] + n[0], a[1] + n[1])],
              { mat: 'paint', tint: '#eef2ec' },
            )
          }
        return u + [0.115, 0.155, 0.05, 0.085, 0.035, 0.105, 0.1][i]
      }, 0)
    if (fine)
      for (const z of [70.22, 70.68])
        tube(
          m,
          [
            [25.7, -0.8, z],
            [29.2, -0.8, z],
          ],
          0.022,
          4,
          WHITE,
        )
    // ---- what you bump into
    const body = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number) =>
      box(hit, [(x0 + x1) / 2, (y0 + y1) / 2, z0], x1 - x0, y1 - y0, z1 - z0)
    body(0, 0, 22.1, 66.7, 58.5, ROOF)
    body(22.1, 2.6, 30.07, 66.7, 58.5, ROOF)
    body(22.1, 0.1, 30.07, 2.6, 64.4, ROOF)
    body(22.1, 2.6, 45, 7.2, 57.9, 64.2)
    body(30.07, 7.2, 41.3, 58, 58.5, ROOF)
    body(41.3, 7.2, 45, 25.8, 58, ROOF)
    body(41.3, 48, 45, 58, 58, ROOF)
    for (const [x0, y0, x1, y1] of [
      [-8.05, -0.65, 0, 39.5],
      [0, -0.65, 31.65, 6.2],
      [30.07, 6.2, 45.95, 7.2],
      [41.3, 25.8, 45.95, 48],
      [30.85, 58, 45, 66.7],
    ]) {
      const ring: V2[] = [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ]
      const z = x1 === 45 ? 63.3 : y0 === 25.8 ? 64.4 : LOW - 0.27
      prism(hit, ring, z, ROOF)
      hit.face([...ring].reverse().map(q => [q[0], q[1], z] as V3))
    }
    return out
  },
})
