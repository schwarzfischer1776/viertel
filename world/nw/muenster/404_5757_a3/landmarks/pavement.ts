// The pavement before the hedge between Hittorfstraße 6 and 8. The survey measures the ground every two metres, and there the edge of the higher gardens
// has run out over the pavement as a hump of 30 cm. On the pictures of 2026 the slabs lie even and the wall and the hedge beside them run straight. Ground
// cannot be dug away here, so the hollows on both sides of the hump are filled by up to a hand, and wall and hedge follow the new line.
import { Part } from '../../../../../kit/landmark.ts'
import type { V3 } from '../../../../../kit/mesh.ts'
import { random } from '../../../../../kit/shapes.ts'
import { ground } from './plans.ts'
import { on } from './street.ts'

const S0 = -86.4,
  S1 = -60,
  T0 = 2.97, // behind the kerb
  T1 = 5.12,
  /** The kit lays pavements this much over the surveyed ground. */ LIFT = 0.06,
  STEP = 0.6,
  N = Math.round((S1 - S0) / STEP),
  soil = (s: number, t: number) => {
    const [x, y] = on(s, t)
    return ground(x, y) + LIFT
  },
  /** The line along the wall: a string stretched over the humps, then eased. */
  LINE = (() => {
    const z = Array.from({ length: N + 1 }, (_, i) => soil(S0 + i * STEP, T1)),
      taut = z.map((v, i) => {
        let top = v
        for (let a = 0; a < i; a++) for (let b = i + 1; b <= N; b++) top = Math.max(top, z[a] + ((z[b] - z[a]) * (i - a)) / (b - a))
        return top
      })
    return taut.map((v, i) => {
      const near = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(d => taut[Math.min(N, Math.max(0, i + d))]),
        ease = near.reduce((a, b) => a + b, 0) / near.length
      return i === 0 || i === N ? v : Math.max(z[i], ease)
    })
  })()
/** Height of the even pavement at its wall, in metres above the sea. */
export const even = (s: number) => {
  const k = Math.min(N - 1e-6, Math.max(0, (s - S0) / STEP)),
    i = Math.floor(k)
  return LINE[i] + (LINE[i + 1] - LINE[i]) * (k - i)
}

export function evenPavement(out: Part) {
  const rows = 8,
    top = (s: number, t: number) => {
      const k = (t - T0) / (T1 - T0)
      return Math.max(soil(s, t) + 0.004, soil(s, T0) * (1 - k) + even(s) * k + 0.006)
    }
  out.m.paint({ mat: 'paving', tint: '#58544f' })
  out.m.sheet(
    rows,
    N + 1,
    (r, c) => {
      const s = S0 + c * STEP,
        t = T0 + ((T1 - T0) * r) / (rows - 1),
        [x, y] = on(s, t)
      return { p: [x, y, top(s, t)], n: [0, 0, 1], u: s, v: t }
    },
    true,
  )
  for (let c = 0; c < N; c += 2) {
    const [a, b] = [S0 + c * STEP, Math.min(S1, S0 + (c + 2) * STEP)],
      at = (s: number, t: number): V3 => [...on(s, t), top(s, t)]
    out.hit.face([at(a, T0), at(a, T1), at(b, T1), at(b, T0)], 'plain')
  }
}

/** A clipped hedge like the kit's, or ivy on a wall, that stands on `base` instead of the surveyed ground: from s0 to s1 along `t`, `w` thick, `h` high. */
export function evenHedge(out: Part, s0: number, s1: number, t: number, w: number, h: number, fine: boolean, base = even, foot = 0.3) {
  const q = random(`hedge ${s0}`),
    n = Math.max(2, Math.round((s1 - s0) / (fine ? 0.55 : 2.2)) + 1),
    prof = [[-0.5, -foot], [-0.52, h * 0.45], [-0.5, h * 0.86], [-0.4, h * 0.985], [0, h], [0.4, h * 0.985], [0.5, h * 0.86], [0.5, -foot]].map(([d, v]) => [d * w, v]), // prettier-ignore
    wild = Array.from({ length: n }, () => prof.map(() => (q() - 0.5) * (fine ? 0.11 : 0))),
    up = prof.map(() => 0),
    at = (r: number, c: number): V3 => {
      const s = s0 + ((s1 - s0) * c) / (n - 1),
        [x, y] = on(s, t + prof[r][0] + wild[c][r])
      return [x, y, base(s) + prof[r][1] + (r && r < prof.length - 1 ? wild[c][(r + 3) % prof.length] * 0.7 : 0)]
    }
  for (let r = 1; r < prof.length; r++) up[r] = up[r - 1] + Math.hypot(prof[r][0] - prof[r - 1][0], prof[r][1] - prof[r - 1][1])
  out.m.paint({ mat: 'foliage', tint: '#32401f' })
  out.m.sheet(
    prof.length,
    n,
    (r, c) => {
      const rise = r > 2 && r < 5 + 1 ? 0.9 : 0.1,
        side = (prof[r][0] < 0 ? -1 : 1) * Math.sqrt(1 - rise * rise)
      return { p: at(r, c), n: [0.8503 * side, 0.5263 * side, rise], u: ((s1 - s0) * c) / (n - 1), v: up[r] }
    },
    true,
  )
  for (const c of [0, n - 1]) {
    const ring = prof.map((_, r) => at(r, c))
    out.m.face(c ? ring : ring.reverse())
  }
  for (const d of [-w / 2, w / 2]) {
    const [p, r] = [on(s0, t + d), on(s1, t + d)],
      wall: V3[] = [[...p, base(s0) - foot], [...r, base(s1) - foot], [...r, base(s1) + h], [...p, base(s0) + h]] // prettier-ignore
    out.hit.face(d > 0 ? wall : [...wall].reverse(), 'plain')
  }
}
