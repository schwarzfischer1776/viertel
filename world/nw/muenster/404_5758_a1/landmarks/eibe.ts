// The great yew at the pavement of Einsteinstraße. The kit stretches a yew of 2.4 m, so that at this size its twigs grow as long as a man and lie on the
// ground. So its crown is built by hand: body from the official surface model, twigs like those of the fir, nothing hanging into the way of those who
// walk under it (Mapillary 2025, camera j-bay2 in NOTES.md: the lowest twigs are 3 m over the pavement).
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { random, tube } from '../../../../../kit/shapes.ts'
import { spray, unit } from './tanne.ts'

/** Height of the crown in decimetres, one number a metre, west to east; rows from south to north. The first stands 6.3 m west and 8.6 m south of the trunk. */
const CROWN = [
    [0, 0, 0, 17, 39, 45, 49, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 15, 43, 60, 65, 49, 32, 33, 0, 0, 0, 0, 0],
    [0, 20, 52, 61, 60, 69, 69, 59, 65, 59, 0, 0, 0, 0],
    [0, 61, 75, 76, 75, 83, 77, 67, 70, 76, 50, 20, 0, 0],
    [21, 58, 76, 75, 77, 82, 88, 80, 79, 72, 67, 50, 17, 0],
    [46, 64, 66, 79, 76, 75, 76, 83, 79, 70, 56, 47, 37, 0],
    [41, 59, 77, 84, 95, 96, 86, 86, 81, 83, 57, 58, 54, 4],
    [37, 67, 81, 101, 109, 110, 98, 96, 92, 95, 67, 66, 61, 20],
    [10, 34, 61, 88, 104, 105, 115, 102, 93, 85, 73, 70, 65, 30],
    [0, 39, 68, 84, 100, 103, 116, 103, 102, 85, 86, 77, 67, 30],
    [5, 28, 56, 74, 96, 100, 106, 96, 91, 90, 83, 73, 64, 20],
    [0, 13, 44, 70, 74, 91, 95, 90, 90, 86, 74, 72, 40, 0],
    [0, 0, 19, 37, 62, 72, 83, 79, 71, 72, 69, 28, 0, 0],
    [0, 0, 0, 0, 33, 37, 65, 61, 58, 62, 59, 19, 0, 0],
  ],
  WEST = -6.3,
  SOUTH = -8.6,
  /** Middle of the crown, seen from the foot of the trunk. */ MID: V3 = [0.2, -1.6, 5.2],
  ROUND = 40,
  STEPS = 18,
  BARK: Paint = { mat: 'bark', tint: '#5b4438' },
  GREENS = ['#8ba868', '#7d9a5c', '#97b272', '#82a069', '#77935a', '#8ca366'],
  /** This year's twigs. */ FRESH = '#a9bc78'

/** Height of the crown over a place, smoothed over its neighbours. */
function top(x: number, y: number) {
  const [u, v] = [x - WEST, y - SOUTH],
    at = (i: number, j: number) => {
      let [s, n] = [0, 0]
      for (const [a, b, w] of [[0, 0, 4], [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1]]) (s += w * (CROWN[j + b]?.[i + a] ?? 0), n += w) // prettier-ignore
      return s / n / 10
    },
    [i, j] = [Math.floor(u), Math.floor(v)],
    [f, g] = [u - i, v - j]
  return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g
}
/** Height of its lowest twigs: over the pavement south of the wall people pass under them, over the lawn they hang lower. */
function under(x: number, y: number) {
  const south = 1.5 + x * 0.4545 - y * 0.891 - 3,
    t = Math.min(1, Math.max(0, (south + 1.4) / 1.6))
  return 1.5 + 1.35 * t * t * (3 - 2 * t)
}
const ray = (a: number, e: number): V3 => [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)],
  from = (d: V3, s: number): V3 => [MID[0] + d[0] * s, MID[1] + d[1] * s, MID[2] + d[2] * s]
/** The body of the crown: how far it reaches from its middle, by bearing and height angle. */
function body() {
  const raw = Array.from({ length: STEPS + 1 }, (_, j) =>
    Array.from({ length: ROUND }, (_, i) => {
      const d = ray((i / ROUND) * Math.PI * 2, (j / STEPS - 0.5) * Math.PI)
      let s = 0.6
      for (; s < 9; s += 0.05) {
        const [x, y, z] = from(d, s),
          h = top(x, y)
        if (z > h || h < 2.6 || z < under(x, y)) break
      }
      return s
    }),
  )
  return raw.map((row, j) =>
    row.map((s, i) => {
      if (j === 0 || j === STEPS) return row.reduce((a, b) => a + b, 0) / ROUND
      return (s * 4 + row[(i + 1) % ROUND] + row[(i + ROUND - 1) % ROUND] + raw[j - 1][i] + raw[j + 1][i]) / 8
    }),
  )
}

export function yew(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    r = random('eibe'),
    far = body(),
    angle = (i: number) => (i / ROUND) * Math.PI * 2,
    lift = (j: number) => (j / STEPS - 0.5) * Math.PI,
    /** The dark inside, so that no sky shows between the twigs. From afar it is the whole tree. */
    hull = (k: number, every: number, zones: readonly [number, number, Paint][]) => {
      const cols = ROUND / every,
        /** A triangle with a lining a hand above or below it. The kit's light would take a closed crown for a body in the air and darken all around it;
         *  what is thinner than 30 cm lets the light by. */
        line = (a: number, b: number, c: number) => {
          m.tri(a, b, c)
          const [p, q, o] = [a, b, c].map(i => [0, 1, 2].map(k => m.pos[i * 3 + k])),
            [e, g] = [q, o].map(w => w.map((v, k) => v - p[k])),
            up = e[0] * g[1] - e[1] * g[0],
            steep = Math.abs(up) < 0.64 * Math.hypot(up, e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2])
          if (!fine || steep) return
          const [t, u, v] = [p, o, q].map(w => m.vert(w[0], w[1], w[2] - Math.sign(up) * 0.2, 0, 0, -Math.sign(up), w[0], w[1], 0.3))
          m.tri(t, u, v)
        }
      // a material belongs to a point, not to a face: where two zones meet, each has its own row of points
      for (const [start, to, paint] of zones) {
        m.paint(paint)
        const f = m.verts
        for (let j = start; j <= to; j += every)
          for (let i = 0; i <= cols; i++) {
            const c = (i % cols) * every,
              d = ray(angle(c), lift(j)),
              q = from(
                d,
                far[j][c] *
                  k *
                  (1 + Math.sin((j / STEPS) * Math.PI) * (0.05 * Math.sin(c * 1.9 + j * 2.7) + 0.035 * Math.sin(c * 0.83 - j * 1.7))),
              ),
              n = unit([d[0], d[1], d[2] + 0.2])
            m.vert(q[0], q[1], q[2], n[0], n[1], n[2], (i * every) / 2.2, j / 1.7, (0.55 + (0.3 * j) / STEPS) * (1 + 0.22 * Math.sin(c * 2.6 + j * 1.3) * Math.sin(j * 2.1 - c * 0.9))) // prettier-ignore
          }
        for (let j = start; j < to; j += every)
          for (let i = 0; i < cols; i++) {
            const a = f + ((j - start) / every) * (cols + 1) + i,
              b = a + cols + 1
            if (j) line(a, a + 1, b + 1)
            if (j < STEPS - every) line(a, b + 1, b)
          }
      }
    }
  if (!fine) {
    hull(1, 2, [[0, STEPS, { mat: 'foliage', tint: '#5a6f42' }]])
    tube(m, [[0, 0, -0.3], [0.1, -0.5, 2.6]], () => 0.34, 5, BARK) // prettier-ignore
    return p
  }
  // below the widest part the needles thin out, further in one sees bare twigs
  hull(0.86, 1, [
    [0, 5, { mat: 'forest', tint: '#4d4a35' }],
    [5, 8, { mat: 'forest', tint: '#56683c' }],
    [8, STEPS, { mat: 'foliage', tint: '#66804c' }],
  ])
  // four stems that part near the ground, boughs that carry the crown out over the wall
  for (const [x, y, w] of [[0.5, 0.35, 0.21], [-0.75, 0.2, 0.2], [0.35, -0.8, 0.23], [-0.2, -0.3, 0.26]]) tube(m, [[x * 0.18, y * 0.18, -0.3], [x * 0.45, y * 0.45, 0.8], [x * 1.1, y * 1.2, 2.1], [x * 2, y * 2.4, 4.2]], i => w * [1.3, 1, 0.8, 0.6][i], 9, BARK) // prettier-ignore
  for (let i = 0; i < 13; i++) {
    const a = angle((i / 13) * ROUND + r.range(-0.8, 0.8)),
      s = far[7][Math.round((a / Math.PI / 2) * ROUND + ROUND) % ROUND] * r.range(0.7, 0.86),
      [ex, ey] = [MID[0] + Math.cos(a) * s, MID[1] + Math.sin(a) * s],
      z = under(ex, ey) + r.range(0.45, 0.9),
      b = r.range(1.7, 2.6)
    tube(m, [[Math.cos(a) * 0.35, Math.sin(a) * 0.35 - 0.3, b], [ex * 0.45, ey * 0.45, b + (z - b) * 0.75 + 0.15], [ex, ey, z]], q => [0.085, 0.06, 0.025][q], 6, BARK) // prettier-ignore
  }
  // tufts of twigs all over the body, more or less upright: on top they stand up, at the sides they lean out, below they hang a little
  for (let j = 0; j < STEPS; j++)
    for (let i = 0; i < ROUND; i++) {
      const e = lift(j + 0.5),
        R = far[j][i],
        want = (((R * Math.PI) / STEPS) * R * Math.cos(e) * Math.PI * 2 / ROUND) * (e < -0.4 ? 5.4 : 5) // prettier-ignore
      for (let n = Math.floor(want + r()); n > 0; n--) {
        const d = ray(angle(i + r()), lift(j + r())),
          low = e < -0.4,
          at = from(d, R * (low ? r.range(0.86, 0.94) : r.range(0.82, 0.92))),
          flat = Math.hypot(d[0], d[1]) + 0.01,
          v = unit(low ? [d[0] / flat + r.range(-0.7, 0.7), d[1] / flat + r.range(-0.7, 0.7), r.range(-0.42, 0.12)] : [d[0] + r.range(-0.45, 0.45), d[1] + r.range(-0.45, 0.45), d[2] * 0.7 + 0.38 + r.range(-0.3, 0.3)]), // prettier-ignore
          l = r.range(0.45, 0.85) * (r.chance(0.12) ? 1.35 : 1),
          roll = r.range(-1, 1),
          s0 = unit([v[1], -v[0], 0.0001]),
          n0 = unit([s0[1] * v[2] - s0[2] * v[1], s0[2] * v[0] - s0[0] * v[2], s0[0] * v[1] - s0[1] * v[0]]),
          up = unit([n0[0] * Math.cos(roll) + s0[0] * Math.sin(roll), n0[1] * Math.cos(roll) + s0[1] * Math.sin(roll), n0[2] * Math.cos(roll) + s0[2] * Math.sin(roll)]), // prettier-ignore
          across = unit([v[1] * up[2] - v[2] * up[1], v[2] * up[0] - v[0] * up[2], v[0] * up[1] - v[1] * up[0]]),
          paint: Paint = { mat: 'foliage', tint: r.chance(0.1) ? FRESH : r.pick(GREENS) },
          // from below one sees the detailed side; only low down at the pavement both
          plain = at[2] > 4 || at[1] > 1,
          step = at[2] < 5 ? 0.095 : 0.15,
          k = r.range(0.72, 1.12)
        spray(m, r, at, v, up, l, step, 0.14 * l, k, paint, plain)
        for (const side of [1, -1]) {
          const w = r.range(0.45, 0.8),
            q = l * r.range(0.08, 0.35)
          spray(m, r, [at[0] + v[0] * q, at[1] + v[1] * q, at[2] + v[2] * q], unit([v[0] + across[0] * side * w, v[1] + across[1] * side * w, v[2] + across[2] * side * w]), up, l * r.range(0.5, 0.7), step, 0.11 * l, k * 0.95, paint, plain) // prettier-ignore
        }
      }
    }
  const post: V3 = [-0.35, -0.45, 0]
  p.hit.paint('stone')
  tube(p.hit, [[0, post[1] * 0.4, -0.3], [0, post[1], 3.2]], () => 0.45, 7, BARK) // prettier-ignore
  return p
}
