// The great fir at Hittorfstraße 62. The kit's conifers let their boughs hang down to the knees of those who walk beside them, and at this size their
// needles look like fern. So it is built by hand: height and outline from the laser model, the free trunk and the flat, feathery boughs from the street
// picture 1255451519856437 of Mapillary.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V3 } from '../../../../../kit/mesh.ts'
import { lathe, random, tube, type Random } from '../../../../../kit/shapes.ts'

/** Top of the tree, and where the lowest boughs leave the trunk. */
const TOP = 28.3,
  LOW = 3.35,
  BARK: Paint = { mat: 'bark', tint: '#4b4038' },
  GREENS = ['#75966a', '#6b8b63', '#80a16c', '#70906c', '#799964'],
  /** This year's shoots. */ FRESH = '#a0bd76',
  /** How far the lowest boughs over the pavement sink: people walk under them. */ FLAT = 0.05,
  FINE = 3.2
/** How far the boughs reach whose tips are this high (laser model: 7.3 m near the ground, 5 m at 18 m, 3.2 m at 24 m). */
const reach = (z: number) => 7.35 * Math.max(0, 1 - (z - 2) / (TOP - 2)) ** 0.44

export const unit = ([x, y, z]: V3): V3 => {
  const l = Math.hypot(x, y, z) || 1
  return [x / l, y / l, z / l]
}
/** A spray of needles from p along d, `l` long: a closed frond with a serrated edge. `n` is its upper side. High up, where nobody looks down on it
 *  from nearby, a plain outline is enough for that side. */
export function spray(
  m: Mesh,
  r: Random,
  p: V3,
  d: V3,
  n: V3,
  l: number,
  step: number,
  wide: number,
  k: number,
  paint: Paint,
  plain: boolean,
) {
  const s = unit([d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]]),
    teeth = Math.max(2, Math.round(l / step)),
    sag = (t: number) => -0.1 * l * t * t,
    at = (u: number, v: number, w: number): V3 => [
      p[0] + d[0] * u + s[0] * v + n[0] * w,
      p[1] + d[1] * u + s[1] * v + n[1] * w,
      p[2] + d[2] * u + s[2] * v + n[2] * w,
    ],
    half = (t: number) => wide * Math.min(1, 0.4 + t * 2.4) * (1 - t ** 2.2 * 0.7),
    // lit like the mass of the crown, not each like a mirror of its own
    top = unit([n[0] + d[0] * 0.35, n[1] + d[1] * 0.35, n[2] + 0.15]),
    under = unit([d[0] - n[0] * 0.5, d[1] - n[1] * 0.5, -n[2] * 0.5]),
    // the picture of leaves three times as small as elsewhere: needles, not blotches, for those who stand under the tree
    put = (q: V3, N: V3, shade: number) => m.vert(q[0], q[1], q[2], N[0], N[1], N[2], (q[0] + q[2] * 0.4) * FINE, q[1] * FINE, shade),
    spine = Array.from({ length: teeth + 2 }, (_, i) => at((l * Math.min(i, teeth + 0.4)) / teeth, 0, sag(i / teeth))),
    tips = [1, -1].map(side =>
      Array.from({ length: teeth }, (_, i) => {
        const t = (i + 0.4) / teeth,
          w = half(t) * r.range(0.85, 1.12)
        return at(l * t + w * 1.25, side * w, sag(t) - w * 0.2)
      }),
    )
  m.paint(paint)
  for (const up of plain ? [false] : [false, true]) {
    const f = m.verts
    for (const [i, q] of spine.entries()) put(q, up ? top : under, k * (0.65 + (0.2 * i) / teeth))
    for (const row of tips) for (const q of row) put(q, up ? top : under, k * 0.95)
    for (let i = 0; i < teeth; i++) {
      // each shoot starts on the spine as wide as two, so that they overlap
      const [a, b, x, y] = [f + i, f + i + 2, f + teeth + 2 + i, f + 2 * teeth + 2 + i]
      if (up) (m.tri(a, x, b), m.tri(a, b, y))
      else (m.tri(a, b, x), m.tri(a, y, b))
    }
  }
  if (!plain) return
  const g = m.verts
  for (const [t, v] of [[0, 0], [0.4, 0.8], [0.8, 0.75], [1.06, 0], [0.8, -0.75], [0.4, -0.8]]) put(at(l * t, half(t) * v, sag(t) + 0.004), top, k * (0.8 + 0.25 * t)) // prettier-ignore
  for (const [a, b, c] of [[0, 1, 5], [1, 4, 5], [1, 2, 4], [2, 3, 4]]) m.tri(g + a, g + b, g + c) // prettier-ignore
}
/** One bough along x: it sinks from the trunk and lifts its tip. `drop` is how far it sinks, as a share of its length. */
function bough(seed: string, l: number, drop: number, fine: 0 | 1 | 2): Part {
  const p = new Part(),
    r = random(seed),
    z = (s: number) => l * drop * (-2 * s + 1.25 * s * s),
    bend = r.range(-0.05, 0.05),
    at = (s: number): V3 => [l * s, l * bend * s * s, z(s)],
    gap = Math.min([0.36, 0.46, 0.6][fine], 0.1 + l * 0.11),
    n = Math.max(2, Math.round((l * 0.84) / gap))
  tube(p.m, [at(0), at(0.45), at(0.92)], i => 0.012 + (0.012 + l * 0.0085) * (1 - i / 2), 4, BARK) // prettier-ignore
  for (let i = 0; i < n; i++)
    for (const side of [1, -1]) {
      const s = Math.min(0.97, 0.14 + (0.84 * (i + (side > 0 ? 0.25 : 0.75))) / n),
        full = s < 0.36 ? 0.3 + (0.7 * (s - 0.12)) / 0.24 : 1 - ((s - 0.36) / 0.64) ** 1.4 * 0.8,
        w = Math.max(0.22, l * 0.34 * full * r.range(0.82, 1.15)),
        a = side * r.range(0.8, 1.05) * (1 - 0.35 * s),
        tilt = drop === FLAT ? r.range(-0.16, 0.3) : drop < 0.1 ? r.range(-0.6, 0.35) : r.range(-0.5, 0.04),
        slope = 2 * drop * (1.25 * s - 1),
        d = unit([Math.cos(a), Math.sin(a), slope * Math.cos(a) + tilt]),
        up = unit([-d[2] * d[0], -d[2] * d[1], 1 - d[2] * d[2]]),
        // near the trunk hardly any light arrives
        k = (0.42 + 0.58 * Math.min(1, s * 1.25)) * r.range(0.85, 1.12)
      spray(
        p.m,
        r,
        at(s),
        d,
        up,
        w,
        [0.17, 0.27, 0.36][fine] * (s < 0.34 ? 1.7 : 1),
        Math.max(0.11, w * [0.2, 0.23, 0.27][fine]),
        k,
        {
          mat: 'foliage',
          tint: r.chance(0.1) ? FRESH : r.pick(GREENS),
        },
        fine === 2,
      )
    }
  spray(
    p.m,
    r,
    at(0.8),
    unit([1, bend, 0.05]),
    [0, 0, 1],
    l * 0.24,
    [0.17, 0.27, 0.36][fine],
    l * 0.05 + 0.06,
    1,
    {
      mat: 'foliage',
      tint: r.pick(GREENS),
    },
    fine === 2,
  )
  return p
}
/** The fir, its foot in the origin. `path` is the bearing in radians (counter-clockwise from x) on which people pass: there no bough hangs lower than 2.2 m. */
export function fir(fine: boolean, path: number): Part {
  const p = new Part(),
    r = random('fir')
  if (!fine) {
    // from afar: a trunk and a dozen skirts with ragged hems, darker than the needles because no bough shades another here
    lathe(p.m, [0, 0, -0.3], [[0.62, 0], [0.45, 4], [0.05, TOP - 1]], 6, BARK) // prettier-ignore
    const N = 13
    for (let i = 0; i < N; i++) {
      const z = 2.6 + ((TOP - 3.4) * i) / N,
        R = reach(z),
        h = Math.min(((TOP - 3.4) / N) * 2.1, TOP - z)
      for (let k = 0; k < 16; k++) {
        const a = [k, k + 0.5, k + 1].map(q => ((q + i * 0.4) / 16) * Math.PI * 2),
          rim = R * r.range(0.88, 1.08),
          q = (b: number, s: number, up: number): V3 => [Math.cos(b) * s, Math.sin(b) * s, z + up]
        p.m.face([q(a[0], R * 0.72, 0.5), q(a[1], rim, 0), q(a[2], R * 0.72, 0.5), q(a[1], R * 0.12, h)], {
          mat: 'foliage',
          tint: GREENS[(i + k) % 5],
          k: 0.48,
        })
      }
    }
    lathe(p.m, [0, 0, TOP - 3.6], [[0.9, 0], [0, 3.6]], 6, { mat: 'foliage', tint: GREENS[0], k: 0.48 }) // prettier-ignore
    return p
  }
  lathe(p.m, [0, 0, -0.35], [[1.02, 0], [0.86, 0.4], [0.7, 0.9], [0.62, 2], [0.55, 4.5], [0.42, 11], [0.24, 19], [0.09, 26], [0.02, TOP + 0.3]], 16, BARK) // prettier-ignore
  lathe(p.hit, [0, 0, -0.3], [[0.66, 0], [0.62, 3.4]], 8, BARK) // prettier-ignore
  const kept = new Map<string, Part>(),
    of = (l: number, drop: number, fine: 0 | 1 | 2) => {
      const q = Math.max(0.6, Math.round(l / 0.45) * 0.45),
        key = `${fine} ${q.toFixed(2)} ${drop} ${Math.floor(r() * (fine === 2 ? 2 : 3))}`
      if (!kept.has(key)) kept.set(key, bough(key, q, drop, fine))
      return kept.get(key)!
    }
  let turn = 0
  for (let z = LOW; z < TOP - 0.5; z += z < 8 ? 0.5 : z < 19 ? 0.6 : z < 24 ? 0.46 : 0.34) {
    const up = (z - LOW) / (TOP - LOW),
      n = up < 0.8 ? 7 : 6
    for (let k = 0; k < n; k++) {
      const a = turn + ((k + r.range(-0.2, 0.2)) / n) * Math.PI * 2,
        over = Math.cos(a - path) > 0.2,
        // the lowest ones sink most, those near the top rise
        drop = z < 5 && over ? FLAT : up < 0.4 ? 0.16 : up < 0.7 ? 0.08 : up < 0.88 ? -0.1 : -0.4,
        l = (reach(z - drop * 4) + up * 0.35) * r.range(0.84, 1.08)
      p.put(of(l, drop, z < 6 ? 0 : z < 15 ? 1 : 2), [0, 0, z + r.range(-0.18, 0.18)], a)
    }
    turn += 2.39996 / 1.7
  }
  return p
}
