// What the mower leaves standing beside the path to the IT centre, read off the photo of April 2025: long grass at the foot of the stele, a carpet of nettles
// east of the round hedge with a few dandelions in it, a row of purple dead nettles where the mower turned, herbs and one bigger plant at the foot of the low
// wall, and tufts of old grass that hang over its top. A low, lumpy body carries the green; what stands out of it is grown in a few pieces, laid side by side,
// each turned another way.
import { Part } from '../../../../../kit/landmark.ts'
import { unit, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { random, type Random } from '../../../../../kit/shapes.ts'
import { blade } from '../../../../../kit/shore.ts'

const leaf = (tint: string): Paint => ({ mat: 'foliage', tint }),
  GRASS = ['#5b6b31', '#647637', '#546430', '#6b7a3e'].map(leaf),
  STRAW = ['#7d7147', '#6d6240', '#8a7a50'].map(leaf),
  NETTLE = ['#3e4d27', '#46562d', '#364422', '#4f6136'].map(leaf),
  PURPLE = ['#4b4038', '#574a42', '#4a4b32'].map(leaf),
  ROSETTE = ['#4f642e', '#5a6f36'].map(leaf),
  LAUREL = ['#3b5023', '#475e2a', '#546d32'].map(leaf),
  /** The mass under them, from its rim, where it takes the tone of the lawn, to its middle. */ RIM = [0x7f, 0x94, 0x4b],
  MASS = { grass: [0x57, 0x66, 0x35], nettle: [0x31, 0x40, 0x20], row: [0x3c, 0x39, 0x2b] },
  BLOOM: Paint = { mat: 'paint', tint: '#c8960c' }
const TURN = 6.2832

/** One leaf, a kite of two triangles seen from above: from its stalk outwards, its tip `up` over it. */
function flat(m: Mesh, [x, y, z]: V3, dir: number, long: number, wide: number, up: number) {
  const [c, s, f] = [Math.cos(dir), Math.sin(dir), m.verts]
  for (const [u, v, w] of [[0, 0, 0], [0.45, -1, 0.6], [1, 0, 1], [0.45, 1, 0.6]]) m.vert(x + c * long * u - s * wide * v, y + s * long * u + c * wide * v, z + up * w, c * 0.4, s * 0.4, 0.8, u, v, u ? 1 : 0.6) // prettier-ignore
  m.tri(f, f + 1, f + 2)
  m.tri(f, f + 2, f + 3)
}
/** Tussocks and single blades, half a metre across: `n` blades. */
function tufts(seed: string, tall: number, dry: number, n: number): Part {
  const p = new Part(),
    r = random(seed)
  for (let i = 0; i < n; i++) {
    const a = r() * TURN,
      k = i % 3,
      [x, y] = [[-0.11, 0.05], [0.13, -0.08], [r.range(-0.28, 0.28), r.range(-0.28, 0.28)]][k], // prettier-ignore
      d = k < 2 ? r.range(0.01, 0.07) : 0
    p.m.paint(r.chance(dry) ? r.pick(STRAW) : r.pick(GRASS))
    blade(
      p.m,
      x + Math.cos(a) * d,
      y + Math.sin(a) * d,
      -0.04,
      tall * r.range(0.5, 1.05),
      a,
      tall * r.range(0.25, 0.8),
      r.range(0.009, 0.018),
    )
  }
  return p
}
/** The top of a shoot: leaves in pairs, each pair across the one below it, smaller towards the tip. */
function shoot(m: Mesh, x: number, y: number, z: number, h: number, r: Random, low: readonly Paint[], top: readonly Paint[], pairs = 3) {
  const dir = r() * TURN
  for (let k = 0; k < pairs; k++) {
    m.paint(r.pick(k + 1 < pairs ? low : top))
    for (const s of [0, 1]) flat(m, [x, y, z + (h * (k + 0.4)) / pairs], dir + k * 1.571 + s * 3.1416 + r.range(-0.35, 0.35), r.range(0.055, 0.085) * (1.2 - k * 0.22), r.range(0.02, 0.028) * (1.2 - k * 0.22), r.range(-0.012, 0.02)) // prettier-ignore
  }
}
const carpet = (seed: string, tall: number, n: number, reach: number, low = NETTLE, top = NETTLE, stalk = false): Part => {
  const p = new Part(),
    r = random(seed)
  for (let i = 0; i < n; i++) {
    const [x, y, h] = [r.range(-reach, reach), r.range(-reach, reach), tall * r.range(0.6, 1.1)]
    if (stalk) (p.m.paint(r.pick(top)), blade(p.m, x, y, -0.03, h, r() * TURN, 0.02, 0.006))
    shoot(p.m, x, y, 0, h, r, low, top, stalk ? 4 : 3)
  }
  return p
}
/** A flat rosette, with or without yellow heads on short stalks. */
function rosette(seed: string, heads: number): Part {
  const p = new Part(),
    r = random(seed)
  for (let i = 0; i < 9; i++) {
    p.m.paint(r.pick(ROSETTE))
    flat(p.m, [0, 0, 0.012], (i / 9) * TURN + r.range(-0.3, 0.3), r.range(0.09, 0.16), r.range(0.015, 0.024), r.range(0.02, 0.07))
  }
  for (let i = 0; i < heads; i++) {
    const [x, y, z] = [r.range(-0.07, 0.07), r.range(-0.07, 0.07), r.range(0.06, 0.13)]
    p.m.paint(ROSETTE[0])
    blade(p.m, x * 0.4, y * 0.4, 0, z, Math.atan2(y, x), Math.hypot(x, y) * 0.6, 0.004)
    for (const [k, up] of [[1, 0], [0.62, 0.009]]) p.m.face(Array.from({ length: 7 }, (_, n): V3 => [x + Math.cos((n / 7) * TURN) * 0.021 * k, y + Math.sin((n / 7) * TURN) * 0.021 * k, z + up]), BLOOM, [], undefined, [0, 0, 1]) // prettier-ignore
  }
  return p
}
/** The bigger plant at the wall: seven stems with long shining leaves. */
function laurel(): Part {
  const p = new Part(),
    r = random('laurel')
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TURN + r.range(-0.3, 0.3),
      out = r.range(0.04, 0.2),
      h = r.range(0.2, 0.36)
    p.m.paint(r.pick(PURPLE))
    blade(p.m, 0, 0, -0.03, h, a, out, 0.007)
    for (let k = 0; k < 9; k++) {
      const t = 0.3 + k * 0.085
      p.m.paint(r.pick(LAUREL))
      flat(
        p.m,
        [Math.cos(a) * out * t * t, Math.sin(a) * out * t * t, h * t],
        a + k * 2.4,
        r.range(0.09, 0.14),
        r.range(0.02, 0.03),
        r.range(-0.03, 0.04),
      )
    }
  }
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
/** Where a line given by its corners stands at `x`. */
const level = (line: readonly V2[], x: number) => {
  let i = 1
  while (i + 1 < line.length && line[i][0] < x) i++
  const [a, b] = [line[i - 1], line[i]]
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])
}
/** Where the mower turned, and the edge of the footpath. */
const LINE: V2[] = [[84.6, 156.6], [86.2, 155], [87.3, 154.1], [88.5, 153.4], [89.8, 152.8], [91.6, 151.7], [94, 150.4], [97, 149]], // prettier-ignore
  EDGE: V2[] = [[82.75, 143.8], [86, 144.7], [90, 145.78], [94, 147.07], [97.6, 148.2]] // prettier-ignore
/** How far a place lies inside (below 0) or outside the round hedge, in metres. */
const hedge = (x: number, y: number) => (Math.hypot((x - 85.35) / 2.93, (y - 149) / 3.3) - 1) * 3.1
const ease = (d: number, over: number) => Math.max(0, Math.min(1, d / over)) ** 0.7
/** How high the mass stands over the lawn and its tint. Long grass round the stele, bare earth south of the hedge, nettles east of it, a low ridge along the line. */
function mass(x: number, y: number): [h: number, tint: string, nettles: boolean] {
  const d = hedge(x, y),
    line = level(LINE, x) - y,
    // the earth between the two has ragged ends
    west = 85.8 + 0.22 * Math.sin(y * 5.1) + 0.12 * Math.sin(y * 13 + 1),
    east = 87.9 + 0.3 * Math.sin(y * 4.3 + 2) + 0.12 * Math.sin(y * 11),
    rim = Math.min(ease(y - level(EDGE, x), 0.22), ease(x - 82.86, 0.25), ease(line + 0.1, 0.4)),
    lump = 1 + 0.3 * Math.sin(x * 5.3 + y * 2.1) * Math.sin(y * 4.7 - x * 1.3) + 0.22 * Math.sin(x * 11 + 2) * Math.sin(y * 9.4 + 1),
    each = {
      grass: Math.max(0.15 * ease(west - x, 0.7) * ease(147.6 - y, 0.8), 0.07 * ease(x - east, 0.6) * ease(96.5 - x, 3)),
      nettle: 0.2 * ease(x - east, 0.6) * ease(2.7 - d, 1) * ease(152.2 - y, 0.8),
      row: 0.17 * ease(0.32 - Math.abs(line - 0.1), 0.16) * ease(x - 84.6, 0.4) * ease(92.6 - x, 1.5),
    },
    h = Math.max(each.grass, each.nettle, each.row) * rim * lump - 0.015,
    // the kinds run into each other, and all of them into the lawn
    sum = each.grass ** 2 + each.nettle ** 2 + each.row ** 2 + 1e-9,
    k = ease(h, 0.05),
    tint = [0, 1, 2].map(i => Math.round(RIM[i] * (1 - k) + (k * (MASS.grass[i] * each.grass ** 2 + MASS.nettle[i] * each.nettle ** 2 + MASS.row[i] * each.row ** 2)) / sum)) // prettier-ignore
  return [h, '#' + tint.map(v => v.toString(16).padStart(2, '0')).join(''), each.nettle > each.grass && each.nettle > each.row]
}

/** `at` turns a place of the block and a height over the lawn into one of the landmark. */
export function hem(out: Part, at: (x: number, y: number, up?: number) => V3) {
  const r = random('hem'),
    long = [0, 1, 2].map(i => tufts(`long ${i}`, 0.2, 0.04, 26)),
    short = [0, 1, 2, 3].map(i => tufts(`short ${i}`, 0.12, 0.12, 14)),
    old = [0, 1, 2].map(i => tufts(`old ${i}`, 0.17, 0.55, 20)),
    nettles = [0, 1, 2, 3].map(i => carpet(`nettles ${i}`, 0.1, 12, 0.26)),
    herbs = [0, 1, 2].map(i => carpet(`foot ${i}`, 0.15, 3, 0.05, ROSETTE, NETTLE, true)),
    purple = [0, 1, 2].map(i => carpet(`purple ${i}`, 0.17, 4, 0.13, NETTLE, PURPLE, true)),
    blooms = [rosette('bloom a', 2), rosette('bloom b', 1), rosette('bloom c', 3)],
    plain = [rosette('plain a', 0), rosette('plain b', 0)],
    /** Lays pieces over a field: `pick` says which one lies at a place and how high, or none. */
    sow = (ring: readonly V2[], step: number, pick: (x: number, y: number) => [Part, number] | undefined) => {
      const [xs, ys] = [0, 1].map(k => ring.map(q => q[k]))
      for (let y = Math.min(...ys); y < Math.max(...ys); y += step)
        for (let x = Math.min(...xs); x < Math.max(...xs); x += step) {
          const [X, Y] = [x + r() * step, y + r() * step],
            p = within(X, Y, ring) ? pick(X, Y) : undefined
          if (p) out.put(p[0], at(X, Y, p[1]), r() * TURN)
        }
    }
  // the mass, on a grid of a quarter of a metre
  const S = 0.25,
    up = (x: number, y: number) => mass(x, y)[0],
    corner = (x: number, y: number) => {
      const [h, tint] = mass(x, y),
        n = unit([(up(x - 0.1, y) - up(x + 0.1, y)) * 4, (up(x, y - 0.1) - up(x, y + 0.1)) * 4, 1]),
        p = at(x, y, h)
      out.m.paint(leaf(tint))
      return out.m.vert(p[0], p[1], p[2], n[0], n[1], n[2], x, y, 0.7 + Math.min(0.3, Math.max(0, h) * 3))
    }
  for (let y = 143.75; y < 156.75; y += S)
    for (let x = 82.75; x < 97; x += S) {
      if (hedge(x + S / 2, y + S / 2) < -0.4 || Math.max(up(x, y), up(x + S, y), up(x, y + S), up(x + S, y + S)) <= 0) continue
      const f = out.m.verts
      for (const [a, b] of [[0, 0], [S, 0], [S, S], [0, S]]) corner(x + a, y + b) // prettier-ignore
      out.m.tri(f, f + 1, f + 2)
      out.m.tri(f, f + 2, f + 3)
    }
  // what stands out of it, between footpath, hedge and mowing line
  sow([...EDGE, ...[...LINE].reverse(), [83.6, 153.5], [82.8, 150]], 0.44, (x, y) => {
    const [h, , nettle] = mass(x, y)
    if (hedge(x, y) < 0.05) return
    if (nettle && h > 0.03) return [r.pick(nettles), h - 0.02]
    if (x < 86 && y < 147.4) return [r.pick(long), Math.max(0, h - 0.03)]
    if (x < 87.9 && y < 147) return r.chance(0.45) ? [r.pick([...short, ...plain, ...herbs]), 0] : undefined
    return r.chance(x > 92 ? (98 - x) / 8 : 0.6) ? [r.pick(short), Math.max(0, h)] : undefined
  }) // prettier-ignore
  for (let i = 0; i < 5; i++) {
    const [a, b] = [LINE[i], LINE[i + 1]],
      n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.13)
    for (let k = 0; k < n; k++) out.put(r.pick(purple), at(a[0] + ((b[0] - a[0]) * (k + r())) / n + r.range(-0.1, 0.1), a[1] + ((b[1] - a[1]) * (k + r())) / n + r.range(-0.12, 0.12)), r() * TURN) // prettier-ignore
  }
  for (const [x, y, k] of [[88.6, 146.9, 2], [88.85, 147.2, 0], [88.4, 146.5, 1], [89.7, 146.5, 0], [89.9, 146.8, 1], [83.5, 146.9, 1], [96.3, 148.6, 0]]) out.put(blooms[k], at(x, y, Math.max(0, up(x, y)) + 0.08), r() * TURN) // prettier-ignore
  // the lawn behind the low wall gets rough towards it, and old grass hangs over it
  sow([[75.4, 142.9], [77.75, 143.2], [77.8, 151.4], [76, 151]], 0.4, x => (r.chance((x - 75.2) / 2.9) ? [r.pick(short), 0] : undefined)) // prettier-ignore
  for (let y = 143.25; y < 149.5; y += r.range(0.18, 0.4)) out.put(r.pick(old), at(77.86 + r.range(-0.08, 0.04), y, 0.02), r() * TURN)
  // at the foot of the wall, on the side of the path
  for (const y of [143.45, 144.08, 144.49, 145.07, 145.34, 145.89, 146.91, 148.37, 148.9]) out.put(r.pick(y > 145 && y < 147 ? herbs : [...herbs, ...plain]), at(78.4, y, -0.01), r() * TURN) // prettier-ignore
  for (const [y, k] of [[144.71, 0], [147.3, 2]]) out.put(blooms[k], at(78.5, y), r() * TURN) // prettier-ignore
  out.put(laurel(), at(78.52, 147.95), 0.4)
}
