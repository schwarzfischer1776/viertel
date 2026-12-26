// What grows wild here. The meadow on the forecourt is mown once a year: grasses and tall herbs, some of them in flower, thick enough to hide the ground.
// Ivy covers the strip between cycle path and footpath and climbs the chestnuts. A few pieces of each are grown and laid side by side, each turned another way.
// And the round hedge beside the sign, clipped only now and then, so that its shoulders are soft and twigs stand out of it.
import { Part } from '../../../../../kit/landmark.ts'
import { cross, unit, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { prism, random, tube, type Random } from '../../../../../kit/shapes.ts'
import { blade } from '../../../../../kit/shore.ts'

const leaf = (tint: string): Paint => ({ mat: 'foliage', tint }),
  GRASS = ['#4d5d2b', '#58692f', '#46582a', '#626f38', '#716f42'].map(leaf),
  HERB = ['#4d5f2c', '#586a33', '#62713a'].map(leaf),
  DRY = ['#6f6340', '#62573a'].map(leaf),
  HEADS = ['#bdb89f', '#a98d38', '#7d637d', '#8f8461'].map(leaf)
const TURN = 6.2832

/** An upright herb: a stalk with small leaves going up it, and on some a flat head of flowers. */
function herb(p: Part, x: number, y: number, h: number, r: Random) {
  const m = p.m,
    dir = r() * TURN,
    lean = r.range(0.02, 0.12)
  m.paint(r.chance(0.2) ? r.pick(DRY) : r.pick(HERB))
  blade(m, x, y, -0.05, h, dir, lean, 0.014)
  const n = 4 + Math.floor(r() * 3)
  for (let i = 0; i < n; i++) {
    const k = 0.28 + (i / n) * 0.6
    blade(
      m,
      x + Math.cos(dir) * lean * k * k,
      y + Math.sin(dir) * lean * k * k,
      h * k - 0.05,
      r.range(0.06, 0.11),
      dir + i * 2.4,
      r.range(0.09, 0.17),
      r.range(0.028, 0.05),
      0.3,
    )
  }
  if (!r.chance(0.42)) return
  const [X, Y, Z, R] = [x + Math.cos(dir) * lean, y + Math.sin(dir) * lean, h - 0.06, r.range(0.03, 0.055)],
    head = r.pick(HEADS)
  for (const [k, z] of [
    [1, 0],
    [0.6, 0.02],
  ])
    m.face(
      Array.from(
        { length: 6 },
        (_, i) => [X + Math.cos((i / 6) * TURN + z * 20) * R * k, Y + Math.sin((i / 6) * TURN + z * 20) * R * k, Z + z] as V3,
      ),
      head,
      [],
      undefined,
      [0, 0, 1],
    )
}
/** One square metre and a little more, so that neighbours reach into each other. */
function patch(seed: string, tall: number): Part {
  const p = new Part(),
    r = random(seed)
  for (let i = 0; i < 46; i++) {
    p.m.paint(r.chance(0.12) ? r.pick(DRY) : r.pick(GRASS))
    blade(
      p.m,
      r.range(-0.62, 0.62),
      r.range(-0.62, 0.62),
      -0.05,
      tall * r.range(0.32, 0.88),
      r() * TURN,
      r.range(0.08, 0.4),
      r.range(0.016, 0.034),
    )
  }
  for (let i = 0; i < 13; i++) herb(p, r.range(-0.6, 0.6), r.range(-0.6, 0.6), tall * r.range(0.62, 1.05), r)
  return p
}
const within = (x: number, y: number, ring: readonly V2[]) => {
  let c = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = [ring[i], ring[j]]
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c
  }
  return c
}
/** Fills `ring` with the meadow. `at` says where a point of the block lies in the landmark. */
export function meadow(out: Part, ring: readonly V2[], at: (x: number, y: number) => V3) {
  const r = random('meadow'),
    kinds = [0.86, 0.95, 0.78, 0.9].map((h, i) => patch(`meadow ${i}`, h)),
    xs = ring.map(q => q[0]),
    ys = ring.map(q => q[1])
  for (let y = Math.min(...ys); y < Math.max(...ys); y += 0.98)
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 0.98) {
      const [X, Y] = [x + r.range(0.2, 0.75), y + r.range(0.2, 0.75)]
      if (within(X, Y, ring)) out.put(r.pick(kinds), at(X, Y), r() * TURN)
    }
}
/** What grows at the foot of a post where no mower gets to. */
export function weeds(seed: string): Part {
  const p = new Part(),
    r = random(seed)
  for (let i = 0; i < 9; i++) {
    const a = r() * TURN
    p.m.paint(r.chance(0.35) ? r.pick(DRY) : r.pick(GRASS))
    blade(p.m, Math.cos(a) * 0.06, Math.sin(a) * 0.06, -0.02, r.range(0.07, 0.2), a, r.range(0.08, 0.2), r.range(0.012, 0.022))
  }
  return p
}
const IVY = ['#62803a', '#6f8f42', '#7d9c4c', '#55713a', '#92aa5c'].map(leaf),
  // on the trunks it stands in the shade of the crowns
  SHADED = ['#4f6a2e', '#5b7737', '#668240', '#47602b', '#748f49'].map(leaf),
  IVY_BODY = leaf('#4c6430'),
  CLOAK = leaf('#3a4d24')
/** One leaf of ivy: a kite of two triangles, folded a little along its middle. `n` is where it looks. */
function ivyLeaf(m: Mesh, c: V3, n: V3, dir: number, s: number, shade: number) {
  const h: V3 = [Math.cos(dir), Math.sin(dir), 0],
    d = h[0] * n[0] + h[1] * n[1],
    a = unit([h[0] - n[0] * d, h[1] - n[1] * d, -n[2] * d]),
    b = cross(n, a),
    at = (u: number, v: number, w: number): V3 => [
      c[0] + (a[0] * u + b[0] * v + n[0] * w) * s,
      c[1] + (a[1] * u + b[1] * v + n[1] * w) * s,
      c[2] + (a[2] * u + b[2] * v + n[2] * w) * s,
    ],
    f = m.verts
  // lit from the sky like the mass it is part of, not each like a mirror of its own
  const l = unit([n[0], n[1], n[2] + 0.6])
  for (const [u, v, w] of [
    [-0.45, 0, 0],
    [0, -0.48, -0.14],
    [0.55, 0, 0],
    [0, 0.48, -0.14],
  ]) {
    // prettier-ignore
    const p = at(u, v, w)
    m.vert(p[0], p[1], p[2], l[0], l[1], l[2], p[0], p[1], shade)
  }
  m.tri(f, f + 1, f + 2)
  m.tri(f, f + 2, f + 3)
}
/** A piece of the carpet, 1.15 m of a strip `w` wide that runs along x, about `H` high. */
export function ivy(seed: string, w: number, H = 0.36): Part {
  const p = new Part(),
    r = random(seed),
    n = Math.round((w + H) * 1.15 * 78),
    bump = [r.range(0, 6), r.range(0, 6)],
    // the pieces meet at their ends, so the humps die down there
    top = (x: number, v: number) =>
      (1 - Math.abs(v) ** 3) *
      H *
      (1 + (0.28 * Math.sin(x * 4 + bump[0]) + 0.2 * Math.sin(v * 5 + bump[1])) * Math.cos(Math.min(1, Math.abs(x) / 0.6) * 1.57))
  // a dark body under the leaves
  const X = [-0.6, -0.3, 0, 0.3, 0.6],
    V = [-1, -0.8, -0.45, 0, 0.45, 0.8, 1]
  for (let i = 0; i + 1 < X.length; i++)
    for (let k = 0; k + 1 < V.length; k++) {
      const q = (x: number, v: number): V3 => [x, (v * w) / 2, top(x, v) - 0.03]
      p.m.face([q(X[i], V[k]), q(X[i + 1], V[k]), q(X[i + 1], V[k + 1])], IVY_BODY)
      p.m.face([q(X[i], V[k]), q(X[i + 1], V[k + 1]), q(X[i], V[k + 1])], IVY_BODY)
    }
  for (let i = 0; i < n; i++) {
    const [x, v] = [r.range(-0.6, 0.6), r.range(-1, 1)],
      side = Math.abs(v) ** 3,
      z = Math.max(0.03, top(x, v) + r.range(-0.03, 0.08)),
      nrm = unit([r.range(-0.55, 0.55), Math.sign(v) * side * 1.3 + r.range(-0.5, 0.5), 1])
    p.m.paint(r.pick(IVY))
    ivyLeaf(p.m, [x, (v * w) / 2, z], nrm, r() * TURN, r.range(0.075, 0.13), 0.62 + 0.38 * Math.min(1, z / H))
  }
  // a few shoots of other things that come through it
  for (let i = 0; i < 5; i++) {
    p.m.paint(r.pick(GRASS))
    blade(
      p.m,
      r.range(-0.55, 0.55),
      r.range(-0.4, 0.4) * w,
      H * 0.3,
      H * 0.7 + r.range(0.1, 0.36),
      r() * TURN,
      r.range(0.05, 0.25),
      r.range(0.012, 0.03),
      0.4,
    )
  }
  return p
}
const PRIVET = ['#434f22', '#4c5927', '#55612c', '#3c491d', '#5c6732'].map(leaf),
  TWIG = ['#55532c', '#5b4f30'].map(leaf),
  PRIVET_BODY = leaf('#2c3819')
/** A round hedge of radius `R` and height `h`: a dark body, and small leaves all over it. */
export function bush(seed: string, R: number, h: number, long = 1): Part {
  const p = new Part(),
    r = random(seed),
    w = [r.range(0, 6), r.range(0, 6), r.range(0, 6)],
    /** A point of the outside: `a` round, `k` from the foot (0) over the shoulder (0.62) to the middle of the top (1). */
    at = (a: number, k: number, d = 0): V3 => {
      const up = Math.min(1, k / 0.62),
        // upright sides, a shoulder like a quarter of a circle, then almost flat
        t = Math.max(0, (up - 0.72) / 0.28) * 1.57,
        q = k < 0.62 ? 0.94 + 0.06 * Math.min(1, up / 0.4) - 0.14 * (1 - Math.cos(t)) : 0.86 * (1 - (k - 0.62) / 0.38),
        z = k < 0.62 ? 0.74 * Math.min(1, up / 0.72) + 0.2 * Math.sin(t) : 0.94 + 0.06 * Math.sin(Math.min(1, (k - 0.62) / 0.3) * 1.57),
        n = 1 + 0.035 * Math.sin(a * 3 + w[0]) + 0.025 * Math.sin(a * 7 + w[1] + z * 3) + 0.02 * Math.sin(a * 13 + z * 7 + w[2]),
        s = q * R * n + d * (k < 0.62 ? 1 : 0.25)
      return [Math.cos(a) * s, Math.sin(a) * s * long, z * h * (1 + 0.03 * Math.sin(a * 2 + q * 5 + w[1])) + (k < 0.62 ? 0 : d)]
    },
    out = (a: number, k: number): V3 => {
      const up = k < 0.45 ? 0.12 : k < 0.64 ? 0.12 + ((k - 0.45) / 0.19) * 1.9 : 4
      return unit([Math.cos(a), Math.sin(a), up])
    },
    N = 34,
    K = [0, 0.22, 0.44, 0.5, 0.56, 0.62, 0.72, 0.85, 1]
  for (let i = 0; i < N; i++)
    for (let j = 0; j + 1 < K.length; j++) {
      const [a, b] = [(i / N) * TURN, ((i + 1) / N) * TURN],
        q = [at(a, K[j], -0.05), at(b, K[j], -0.05), at(b, K[j + 1], -0.05), at(a, K[j + 1], -0.05)]
      p.m.face(j + 2 < K.length ? q : q.slice(0, 3), PRIVET_BODY)
    }
  const n = Math.round((2 * R * h * 0.62 + R * R * 0.7) * Math.PI * 520)
  for (let i = 0; i < n; i++) {
    const side = r.chance((2 * h * 0.85) / (2 * h * 0.85 + R)),
      a = r() * TURN,
      // evenly over the round top: more of it lies outside than in the middle
      k = side ? r.range(0.01, 0.62) : 1 - 0.38 * Math.sqrt(r()),
      long = r.chance(0.06),
      c = at(a, k, long ? r.range(0.07, 0.15) : r.range(-0.02, 0.07)),
      o = out(a, k)
    p.m.paint(long || r.chance(0.03) ? r.pick(TWIG) : r.pick(PRIVET))
    // the leaves lie in flat sprays one over the other, with dark gaps between them
    ivyLeaf(
      p.m,
      c,
      unit([o[0] + r.range(-0.6, 0.6), o[1] + r.range(-0.6, 0.6), o[2] + r.range(0.5, 1.6)]),
      r() * TURN,
      r.range(0.042, 0.066),
      (0.6 + 0.4 * Math.min(1, c[2] / (h * 0.8))) * r.range(0.85, 1),
    )
  }
  return p
}
/** Ivy that climbs a trunk of `R` metres to `h`, thick at the foot and thinner above, and leaves the side at `bare` free. */
export function climber(seed: string, R: number, h: number, bare: number): Part {
  const p = new Part(),
    r = random(seed),
    n = Math.round(h * 250)
  for (let i = 0; i < n; i++) {
    const k = r() ** 1.35,
      z = k * h,
      a = r() * TURN
    if (Math.cos(a - bare) > 0.97 - k * 0.85 && r.chance(0.9)) continue
    const q = R * (1.12 - 0.07 * Math.min(4, z)) + r.range(0.02, 0.12) * (1.2 - k)
    p.m.paint(r.pick(SHADED))
    ivyLeaf(
      p.m,
      [Math.cos(a) * q, Math.sin(a) * q, z],
      unit([Math.cos(a) + r.range(-0.4, 0.4), Math.sin(a) + r.range(-0.4, 0.4), r.range(0.1, 0.8)]),
      r() * TURN,
      r.range(0.08, 0.14),
      r.range(0.7, 1),
    )
  }
  return p
}
/** The trunk of an old chestnut with its fork, and the ivy that wraps it: up to `up` metres, and less far where it looks to `bare`. The kit grows crown and twigs above it. */
export function chestnut(seed: string, R: number, fork: number, up: number, bare: number): Part {
  const p = new Part(),
    r = random(seed),
    BARK: Paint = { mat: 'bark', tint: '#84766a' },
    sway = r() * TURN,
    axis = (z: number): V3 => {
      const lean = 0.035 * Math.sqrt(Math.max(0, z))
      return [Math.cos(sway + z * 0.5) * lean, Math.sin(sway + z * 0.5) * lean, z]
    },
    Z = [-0.25, 0.2, 0.7, 1.6, 2.8, fork - 0.5, fork + 0.15],
    W = [1.5, 1.22, 1.06, 1, 0.98, 1.05, 0.8]
  tube(p.m, Z.map(axis), i => W[i] * R, 14, BARK)
  // four or five limbs as thick as trees, that rise steeply from one place
  const n = r.chance(0.5) ? 4 : 5
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TURN + sway + r.range(-0.25, 0.25),
      out = r.range(0.85, 1.5),
      at = (q: number, z: number): V3 => [Math.cos(a) * q, Math.sin(a) * q, fork + z],
      thick = R * r.range(0.4, 0.52)
    tube(
      p.m,
      [at(R * 0.42, -0.6), at(R * 0.72, 0.1), at(R + out * 0.3, 1.1), at(R + out * 0.62, 2.6), at(R + out, 5.2)],
      i => thick * [1.05, 1, 0.86, 0.72, 0.4][i],
      8,
      BARK,
    )
  }
  // ivy: a dark body, ragged at the top, with leaves all over it
  const K = 18,
    high = Array.from({ length: K }, (_, i) => {
      const a = (i / K) * TURN,
        open = Math.max(0, Math.cos(a - bare))
      return up * (1 - 0.72 * open ** 2) * r.range(0.78, 1.05)
    }),
    ring = (i: number, k: number): V3 => {
      const a = (i / K) * TURN,
        z = high[i % K] * k,
        q = R * (z < 0.7 ? 1.5 - 0.6 * z : 1.06) + 0.075 * (1 - k ** 3) + 0.005,
        o = axis(Math.max(0, z))
      return [o[0] + Math.cos(a) * q, o[1] + Math.sin(a) * q, z - (k ? 0 : 0.1)]
    }
  for (let i = 0; i < K; i++)
    for (const [k0, k1] of [
      [0, 0.3],
      [0.3, 0.7],
      [0.7, 1],
    ]) {
      // prettier-ignore
      p.m.face([ring(i, k0), ring(i + 1, k0), ring(i + 1, k1)], CLOAK)
      p.m.face([ring(i, k0), ring(i + 1, k1), ring(i, k1)], CLOAK)
    }
  const mean = high.reduce((s, h) => s + h, 0) / K
  for (let i = 0, count = Math.round(mean * TURN * R * 150); i < count; i++) {
    const a = r() * TURN,
      h = high[Math.floor((a / TURN) * K) % K],
      // single shoots run ahead of the rest
      k = r.chance(0.07) ? r.range(1, 1.2) : r() ** 0.9,
      z = k * h,
      o = axis(z),
      q = R * (z < 0.7 ? 1.5 - 0.6 * z : 1.06) + 0.075 * Math.max(0, 1 - k ** 3) + r.range(0.01, 0.07)
    p.m.paint(r.pick(SHADED))
    ivyLeaf(
      p.m,
      [o[0] + Math.cos(a) * q, o[1] + Math.sin(a) * q, z],
      unit([Math.cos(a) + r.range(-0.4, 0.4), Math.sin(a) + r.range(-0.4, 0.4), r.range(0.1, 0.8)]),
      r() * TURN,
      r.range(0.09, 0.16),
      r.range(0.72, 1),
    )
  }
  prism(
    p.hit,
    Array.from({ length: 8 }, (_, i): V2 => [Math.cos((i / 8) * TURN) * R * 1.05, Math.sin((i / 8) * TURN) * R * 1.05]),
    -0.2,
    fork,
  )
  return p
}
