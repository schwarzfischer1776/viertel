// The hedges on the strips between the carriageways: hornbeam planted in a row, cut by machine, thin at the foot. One sees single leaves, stems
// with daylight between them, and young shoots above the cut. The kit's hedge is a closed body, which is right for a garden but not here.
//
// MEASURED: lines from the survey and the aerial picture; height from two street photos against a parked car and the bicycles (0.85 to 1 m).
// ASSUMED: number of stems and leaves, by eye from the same photos.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, random, tube } from '../../../../../kit/shapes.ts'
import { walk } from './fahrbahn.ts'

const L = 1.2, // one piece of hedge
  KINDS = 9,
  OLD = ['#4c6a2b', '#557431', '#43602a', '#5e7d35'],
  YOUNG = ['#7f9f3f', '#8dab48', '#739539'],
  DRY = '#7a5f38',
  CORE = '#3a4a22',
  WOOD = { mat: 'bark' as const, tint: '#4b3f33' }

/** How far the leaves reach to the side at the height `v`, for a hedge `h` high. */
const girth = (v: number, h: number) => {
  const k = v / h
  return k < 0.25 ? 0.17 + k * 0.4 : k < 0.72 ? 0.27 + (k - 0.25) * 0.12 : 0.326 - Math.max(0, k - 0.8) * 0.75
}
/** A leaf: a lozenge, or a single triangle where nobody can tell (`whole` false). `n` is where it looks, `lit` the direction from which it takes its light. */
function leaf(m: Mesh, c: V3, n: V3, l: number, w: number, roll: number, k: number, lit: V3, whole: boolean, both: boolean) {
  const flat = Math.hypot(n[0], n[1]) || 1,
    t: V3 = [-n[1] / flat, n[0] / flat, 0],
    b: V3 = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]],
    [cs, sn] = [Math.cos(roll), Math.sin(roll)],
    at = (x: number, y: number): V3 => {
      const [p, q] = [x * cs - y * sn, x * sn + y * cs]
      return [c[0] + t[0] * p + b[0] * q, c[1] + t[1] * p + b[1] * q, c[2] + t[2] * p + b[2] * q]
    },
    ring = whole
      ? [at(0, -l / 2), at(w / 2, 0), at(0, l / 2), at(-w / 2, 0)]
      : [at(-w * 0.3, -l / 2), at(w * 0.62, -l * 0.08), at(-w * 0.2, l / 2)],
    shade = () => k
  m.face(ring, undefined, [], shade, lit)
  // its back is lit from its own side, and still a little from the sky
  if (both) m.face([...ring].reverse(), undefined, [], () => k * 0.8, [-n[0], -n[1], 0.95 - n[2]])
}

/** 1.2 m of hedge along x. Every kind has its own gaps and its own height. */
function piece(kind: number): Part {
  const out = new Part(),
    m = out.m,
    r = random(`hedge ${kind}`),
    thin = kind % 4 === 3, // here and there one looks right through
    h = 0.84 + 0.13 * r(),
    [p1, p2, p3] = [r() * 6.28, r() * 6.28, r() * 6.28],
    // the cut is straight, what grows is not
    top = (x: number) => h + 0.035 * Math.sin(x * 5.2 + p1) + 0.02 * Math.sin(x * 13 + p2),
    bulge = (x: number, v: number) => 1 + 0.16 * Math.sin(x * 7 + v * 5 + p3) + 0.1 * Math.sin(x * 17 - v * 9 + p1)
  m.solid = false
  // stems, two rows that lean a little, with a fork
  const twigs: [V3, V3][] = []
  for (let i = 0; i < 6; i++) {
    const x = -L / 2 + (i + 0.5) * (L / 6) + r.range(-0.04, 0.04),
      y = (i % 2 ? 1 : -1) * r.range(0.01, 0.09),
      up = r.range(0.5, 0.72),
      q: V3 = [x + r.range(-0.07, 0.07), y * 1.6, up],
      s = r.chance(0.5) ? 1 : -1,
      a = r.range(0.12, 0.3),
      fork: V3 = [x + (q[0] - x) * (a / up), y, a],
      tip: V3 = [x + s * r.range(0.08, 0.17), y + r.range(-0.14, 0.14), a + r.range(0.16, 0.3)]
    tube(m, [[x, y, -0.06], q], e => 0.011 - e * 0.004, 3, WOOD)
    tube(m, [fork, tip], 0.005, 3, WOOD)
    twigs.push([fork, tip], [[x, y, 0.16], q])
  }
  // the shade between the leaves. All kinds meet in the same section, so that it runs on from piece to piece; where the hedge is thin it is a rope
  {
    m.paint({ mat: 'foliage', tint: CORE })
    const rows = [0.3, 0.5, 0.72, 0.93],
      prof: (readonly [number, number])[] = [...rows.map(v => [-1, v] as const), ...[...rows].reverse().map(v => [1, v] as const)],
      cols = 6,
      f = m.verts
    for (const [i, [s, k]] of prof.entries())
      for (let c = 0; c <= cols; c++) {
        const x = -L / 2 + (c * L) / cols,
          mid = Math.sin((c / cols) * Math.PI), // 0 at both ends
          low = k < 0.4 ? mid * Math.min(0.13, r.range(-0.1, 0.14) + (thin ? 0.1 : 0)) : 0,
          v = k * (0.9 + (top(x) - 0.9) * mid) + low + (k > 0.9 ? mid * r.range(-0.05, 0.02) : 0),
          w = girth(v, 0.9) * (k > 0.9 ? 0.5 : k < 0.4 ? 0.34 : 0.74) * (1 - (thin ? 0.45 : 0) * mid) * (1 + mid * r.range(-0.2, 0.16))
        m.vert(x, s * w, v, 0, s * 0.72, 0.69, x, i * 0.2, k < 0.4 ? 0.45 : k < 0.6 ? 0.8 : 1)
      }
    for (let i = 0; i + 1 < prof.length; i++)
      for (let c = 0; c < cols; c++) {
        const a = f + i * (cols + 1) + c,
          d = a + cols + 1
        m.tri(a, a + 1, d)
        m.tri(a + 1, d + 1, d)
      }
  }
  // leaves
  const n = thin ? 330 : 440,
    list = Array.from({ length: n }, () => {
      const roof = r.chance(0.27),
        x = r.range(-L / 2 - 0.03, L / 2 + 0.03),
        H = top(x),
        // few below the knee, most in the upper half
        v = roof ? H - r() * 0.05 : H * (0.1 + 0.88 * Math.pow(r(), 0.72)),
        g = girth(v, h) * bulge(x, v),
        s = r.chance(0.5) ? 1 : -1,
        deep = Math.pow(r(), 1.7), // 0 at the outside
        y = roof ? r.range(-1, 1) * girth(H * 0.97, h) : s * g * (1 - 0.34 * deep)
      // low down there is no mass of leaves to hang in: each one sits on a twig
      if (!roof && v < H * 0.42) {
        const [a, b] = r.pick(twigs),
          t = r()
        return { roof, x: a[0] + (b[0] - a[0]) * t, v: a[2] + (b[2] - a[2]) * t, y: a[1] + (b[1] - a[1]) * t + s * 0.025, s, deep: 0.25 }
      }
      return { roof, x, v, y, s, deep }
    })
  const paints = [...OLD.map((c, i) => [c, i] as const), ...YOUNG.map((c, i) => [c, 4 + i] as const), [DRY, 7] as const],
    of = list.map(q => {
      const young = q.roof ? 0.6 : Math.max(0, (q.v / h - 0.72) * 0.9)
      return r.chance(0.035) ? 7 : r.chance(young) ? 4 + Math.floor(r() * 3) : Math.floor(r() * 4)
    })
  for (const [tint, i] of paints) {
    m.paint({ mat: 'foliage', tint })
    list.forEach((q, j) => {
      if (of[j] !== i) return
      const a = r.range(-0.9, 0.9),
        up = q.roof ? r.range(0.75, 1) : r.range(0.05, 0.75),
        side = Math.sqrt(1 - up * up),
        nn: V3 = q.roof ? [Math.cos(a * 3) * side, Math.sin(a * 3) * side, up] : [Math.sin(a) * side, Math.cos(a) * side * q.s, up],
        lit: V3 = q.roof ? [nn[0] * 0.5, nn[1] * 0.5 + 0.1 * q.s, 0.86] : [nn[0] * 0.6, q.s * 0.66, 0.62],
        l = r.range(0.066, 0.108),
        // it is dark inside and at the foot
        k = (1 - 0.5 * q.deep) * (0.62 + 0.38 * Math.min(1, (q.v / h) * 1.35)) * r.range(0.82, 1.1)
      leaf(
        m,
        [q.x, q.y, q.v],
        nn,
        l,
        l * r.range(0.6, 0.8),
        r.range(-1.1, 1.1),
        k,
        lit,
        j % 4 === 0,
        (q.v > h * 0.84 && j % 4 === 0) || (thin && j % 3 === 0),
      )
    })
  }
  // shoots that have grown since the cut
  for (let i = 0; i < 6; i++) {
    const x = r.range(-L / 2, L / 2),
      y = r.range(-0.2, 0.2),
      z0 = top(x) - 0.06,
      l = 0.07 + 0.2 * Math.pow(r(), 2),
      [dx, dy] = [r.range(-0.3, 0.3) * l, r.range(-0.3, 0.3) * l]
    tube(
      m,
      [
        [x, y, z0],
        [x + dx, y + dy, z0 + 0.06 + l],
      ],
      0.0028,
      3,
      { mat: 'bark', tint: '#6b5a3c' },
    )
    m.paint({ mat: 'foliage', tint: r.pick(YOUNG) })
    for (let k = 0; k < 2 + l * 18; k++) {
      const t = (k + 1) / (3 + l * 18),
        a = k * 2.4 + i,
        nn: V3 = [Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0.53]
      leaf(
        m,
        [x + dx * t + Math.cos(a) * 0.02, y + dy * t + Math.sin(a) * 0.02, z0 + 0.05 + (l + 0.03) * t],
        nn,
        r.range(0.034, 0.055),
        0.03,
        a,
        r.range(0.9, 1.1),
        [nn[0] * 0.5, nn[1] * 0.5, 0.85],
        false,
        true,
      )
    }
  }
  return out
}

/** A hedge along a line. From afar it is a low body with an uneven back. */
export function hedge(out: Part, line: readonly V2[], fine: boolean, seed: string) {
  const r = random(seed),
    s = [0]
  for (let i = 1; i < line.length; i++) s.push(s[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]))
  const all = s[s.length - 1],
    n = Math.max(1, Math.round(all / (fine ? L : 3.6))),
    at = (t: number): V2 => {
      let i = 1
      while (i < line.length - 1 && t > s[i]) i++
      const k = (t - s[i - 1]) / (s[i] - s[i - 1])
      return [line[i - 1][0] + (line[i][0] - line[i - 1][0]) * k, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * k]
    }
  for (let i = 0; i < n; i++) {
    const [a, b] = [at((i * all) / n), at(((i + 1) * all) / n)],
      [x, y] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      z = walk(x, y),
      turn = Math.atan2(b[1] - a[1], b[0] - a[0]),
      l = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (fine) {
      out.put(PIECES[Math.floor(r() * KINDS)], [x, y, z - r() * 0.05], turn + (r.chance(0.5) ? Math.PI : 0))
      if (i % 3 === 0) {
        const c = at(Math.min(all, ((i + 1.5) * all) / n)),
          m = Math.min(3, n - i)
        box(out.hit, [c[0], c[1], walk(c[0], c[1]) - 0.1], l * m, 0.5, 0.95, turn)
      }
    } else box(out.m, [x, y, z + 0.12], l + 0.1, 0.56, 0.72 + r() * 0.08, turn, { mat: 'foliage', tint: '#3f5523' })
  }
}
const PIECES = Array.from({ length: KINDS }, (_, i) => piece(i))
