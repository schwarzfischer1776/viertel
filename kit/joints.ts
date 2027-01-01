// Where decks meet: footbridges are mapped in pieces, and every piece brings its own railings. This says which stretches of them stay, so that one
// can walk from one piece onto the next and nobody falls where nothing goes on.
import type { V3 } from './mesh.ts'
import { mitres } from './shapes.ts'

/** A middle line with heights, and half the width. */
export type Deck = { p: V3[]; w: number }
/** What is between two pieces that meet at an angle: a triangle that fills the outer corner, its first point where the middle lines meet. */
export type Corner = { deck: number; at: [V3, V3, V3] }

/** How far inside the edge of a deck its railing stands. */
export const INSET = 0.08
/** What somebody walks up without jumping, a little less than `STEP` in engine/walker.ts. More than that between two decks, and both keep their rails. */
const STEP = 0.3
/** Ends this close together are one place. */
const SAME = 0.25
/** A remnant of a rail shorter than this is none, and neither is a gap in one that nobody fits through. */
const BIT = 0.12,
  BODY = 0.7
/** A piece that goes this far beyond the edge of the deck it meets, and no further, ends there. */
const PAST = 1.5
/** Over how many metres a piece comes to the height of the one it ends on. */
const EASE = 3
/** How far two decks that lie on each other stay apart, or the two surfaces would flicker. */
const APART = 0.02
/** So far beyond its end a piece looks for what comes next. */
const AHEAD = 0.1

const between = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  apart = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1]),
  level = (a: number, b: number) => Math.abs(a - b) <= STEP
/** How far a place is from a middle line, and how high the line is there. */
function nearest(p: V3[], x: number, y: number) {
  let [d, z] = [1e9, p[0][2]]
  for (let k = 1; k < p.length; k++) {
    const [a, b] = [p[k - 1], p[k]],
      [dx, dy] = [b[0] - a[0], b[1] - a[1]],
      q = between(a, b, Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)))),
      h = Math.hypot(q[0] - x, q[1] - y)
    if (h < d) [d, z] = [h, q[2]]
  }
  return { d, z }
}
/** Somewhere to walk, seen from above, and how high it is there. */
type Floor = { ring: V3[]; box: number[]; z: (x: number, y: number) => number }
const floor = (ring: V3[], z: Floor['z']): Floor => {
  const [x, y] = [0, 1].map(k => ring.map(q => q[k]))
  return { ring, z, box: [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)] }
}
const on = (f: Floor, q: V3) => {
  const [x, y, z] = q
  if (x < f.box[0] || y < f.box[1] || x > f.box[2] || y > f.box[3]) return false
  let c = false
  for (let i = 0, j = f.ring.length - 1; i < f.ring.length; j = i++) {
    const [a, b] = [f.ring[i], f.ring[j]]
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c
  }
  return c && level(f.z(x, y), z)
}
/** What is left of a line where it does not cross any of these floors. A line that meets none of them comes back as it is. */
function outside(line: V3[], floors: Floor[], also: (q: V3) => boolean = () => false): V3[][] {
  const [x, y] = [0, 1].map(k => line.map(q => q[k])),
    near = floors.filter(
      f => Math.min(...x) <= f.box[2] && Math.max(...x) >= f.box[0] && Math.min(...y) <= f.box[3] && Math.max(...y) >= f.box[1],
    ),
    /** Pieces of the line, one after the other, and whether they are free of all floors. */ parts: {
      run: V3[]
      stays: boolean
      long: number
    }[] = []
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]],
      [dx, dy, L] = [b[0] - a[0], b[1] - a[1], apart(a, b)],
      cuts = new Set([0, 1])
    // where it crosses an edge, and now and then in between, because heights change on the way
    for (let k = 1, n = Math.ceil(L * 2); k < n; k++) cuts.add(k / n)
    for (const { ring } of near)
      for (let k = 0, j = ring.length - 1; k < ring.length; j = k++) {
        const [c, d] = [ring[j], ring[k]],
          [ex, ey] = [d[0] - c[0], d[1] - c[1]],
          det = dx * ey - dy * ex
        if (Math.abs(det) < 1e-9) continue
        const t = ((c[0] - a[0]) * ey - (c[1] - a[1]) * ex) / det,
          u = ((c[0] - a[0]) * dy - (c[1] - a[1]) * dx) / det
        if (t > 0 && t < 1 && u >= 0 && u <= 1) cuts.add(t)
      }
    const at = [...cuts].sort((p, q) => p - q)
    for (let k = 1; k < at.length; k++) {
      const mid = between(a, b, (at[k - 1] + at[k]) / 2),
        stays = !near.some(f => on(f, mid)) && !also(mid),
        end = at[k] === 1 ? b : between(a, b, at[k]),
        long = (at[k] - at[k - 1]) * L,
        last = parts.at(-1)
      if (last?.stays === stays) {
        // only corners and ends count, or a rail would get a post at every place that was looked at
        if (at[k - 1] === 0) last.run.push(end)
        else last.run[last.run.length - 1] = end
        last.long += long
      } else parts.push({ run: [at[k - 1] === 0 ? a : between(a, b, at[k - 1]), end], stays, long })
    }
  }
  // what two heights that come near each other leave open for a hand's breadth is closed again, by joining the rail on both sides of it
  const first = parts.findIndex(p => p.stays),
    last = parts.findLastIndex(p => p.stays),
    shut = parts.map((p, i) => !p.stays && p.long < (i > first && i < last ? BODY : BIT))
  if (parts.every((p, i) => p.stays || shut[i])) return first < 0 ? [] : [line]
  const runs: { run: V3[]; long: number }[] = []
  parts.forEach((p, i) => {
    if (!p.stays) return
    const before = runs.at(-1)
    if (before && shut[i - 1]) {
      before.run.push(...p.run.slice(1))
      before.long += p.long
    } else runs.push({ run: p.run, long: p.long })
  })
  return runs.filter(r => r.long > BIT).map(r => r.run)
}

/** Heights come from a laser scan, and where decks meet they can be a little apart. A piece that ends on the middle of another goes up or down to it, and
 *  is there before it reaches its edge. Where a path runs half on the deck of a road, the path lies on top. Every line that has nothing to change
 *  comes back as it is. */
export function eased(decks: Deck[]): V3[][] {
  const lines = decks.map(({ p, w }) => {
    const roads = decks.filter(o => o.w > w)
    if (!roads.length) return p
    const up = p.map(q => {
      const under = roads.map(o => ({ o, ...nearest(o.p, q[0], q[1]) })).filter(n => n.d < n.o.w + w && Math.abs(n.z - q[2]) < 0.1)
      return Math.max(q[2], ...under.map(n => n.z + APART))
    })
    return up.every((z, i) => z === p[i][2]) ? p : p.map((q, i): V3 => [q[0], q[1], up[i]])
  })
  decks.forEach((_, i) => {
    for (const last of [false, true]) {
      const q = last ? lines[i] : [...lines[i]].reverse(),
        end = q[q.length - 1],
        long = q.reduce((s, c, k) => s + (k ? apart(c, q[k - 1]) : 0), 0)
      let [by, edge] = [0, 0]
      decks.forEach((o, j) => {
        if (j === i || [o.p[0], o.p[o.p.length - 1]].some(c => apart(c, end) < SAME)) return
        const n = nearest(o.p, end[0], end[1])
        if (n.d < o.w - INSET && Math.abs(n.z - end[2]) < 2 * STEP) [by, edge] = [n.z - end[2], o.w]
      })
      by -= Math.sign(by) * APART
      if (Math.abs(by) < 0.05) continue
      const from = Math.min(edge + EASE, long / 2),
        full = Math.min(edge, from / 2),
        out: V3[] = []
      let left = long
      q.forEach((c, k) => {
        const was = left
        if (k) left -= apart(c, q[k - 1])
        for (const at of [from, full])
          if (k && was > at + 0.01 && left < at - 0.01) {
            const m = between(q[k - 1], c, (was - at) / (was - left))
            out.push([m[0], m[1], m[2] + (at === full ? by : 0)])
          }
        out.push([c[0], c[1], c[2] + by * Math.max(0, Math.min(1, (from - left) / (from - full)))])
      })
      lines[i] = last ? out : out.reverse()
    }
  })
  return lines
}

/** For every deck the railings that stay, left and right and across an end that hangs over nothing, and the corners to fill. `ground` is the height of
 *  the land, or null where the block ends and nobody knows.
 *
 *  A block sees only its own pieces, those that begin in it. One of the block next door that goes straight on needs nothing, because ends are open.
 *  Where one joins from the side, the railing stays closed, and where one turns off, nobody fills the corner: that takes a survey that names it. */
export function railings(decks: Deck[], ground: (x: number, y: number) => number | null): { rails: V3[][][]; corners: Corner[] } {
  const side = decks.map(({ p, w }) => {
      const off = mitres(
        p.map(q => [q[0], q[1]] as const),
        false,
      )
      return [-1, 1].map(e => p.map((q, i): V3 => [q[0] + off[i][0] * (w - INSET) * e, q[1] + off[i][1] * (w - INSET) * e, q[2]]))
    }),
    floors = decks.map(({ p }, i) => floor([...side[i][0], ...[...side[i][1]].reverse()], (x, y) => nearest(p, x, y).z)),
    hangs = (q: V3) => {
      const g = ground(q[0], q[1])
      return g !== null && q[2] - g > STEP
    },
    rails: V3[][][] = decks.map((_, i) =>
      side[i].flatMap(l =>
        outside(
          l,
          floors.filter((_, j) => j !== i),
        ),
      ),
    ),
    /** Both ends of every deck: the place, the way on from there, and a place left or right of it, seen along that way. */
    ends = decks.flatMap(({ p, w }, i) =>
      [0, p.length - 1].map(k => {
        const at = p[k],
          from = p[k ? k - 1 : 1],
          L = apart(at, from) || 1,
          t = [(at[0] - from[0]) / L, (at[1] - from[1]) / L],
          to = (left: number, on = 0): V3 => [at[0] - t[1] * left + t[0] * on, at[1] + t[0] * left + t[1] * on, at[2]]
        return { i, at, t, w, to, /** Sides on which a corner goes on: right, left. */ filled: [false, false] }
      }),
    ),
    meeting = ends.map(a => ends.filter(b => b !== a && apart(a.at, b.at) < SAME && level(a.at[2], b.at[2]))),
    corners: Corner[] = []
  // two pieces that go on into each other at an angle leave the outer corner open
  for (const [k, a] of ends.entries())
    for (const e of [-1, 1]) {
      // the next piece on this side, going around the place, and how far it turns from straight on, to the left
      let next: (typeof ends)[number] | undefined,
        turn = -9
      for (const b of meeting[k]) {
        const q = e * Math.atan2(a.t[1] * b.t[0] - a.t[0] * b.t[1], -(a.t[0] * b.t[0] + a.t[1] * b.t[1]))
        if (q > turn) [next, turn] = [b, q]
      }
      // every pair is found from both of its pieces, and counts once
      if (!next || turn > -0.1 || turn < -2.9 || ends.indexOf(next) < k) continue
      const b = next,
        [c, d] = [a.to(a.w * e), b.to(-b.w * e)]
      if (!hangs(between(a.at, between(c, d, 0.5), 1.1))) continue
      corners.push({ deck: a.i, at: e > 0 ? [a.at, d, c] : [a.at, c, d] })
      a.filled[e > 0 ? 1 : 0] = b.filled[e > 0 ? 0 : 1] = true
      const others = floors.filter((_, j) => j !== a.i && j !== b.i)
      rails[a.i].push(...outside([a.to((a.w - INSET) * e), b.to(-(b.w - INSET) * e)], others))
    }
  // an end that belongs to a joint is closed where neither another piece nor the ground goes on
  for (const [k, a] of ends.entries()) {
    const others = floors.filter((_, j) => j !== a.i)
    if (!meeting[k].length && !others.some(f => endsOn(a, f))) continue
    const [right, left] = a.filled.map(f => (f ? 0 : a.w - INSET))
    if (right + left < SAME) continue
    for (const r of outside([a.to(-right, AHEAD), a.to(left, AHEAD)], others, q => !hangs(q)))
      if (apart(r[0], r[r.length - 1]) > SAME) rails[a.i].push(r.map((q): V3 => [q[0] - a.t[0] * AHEAD, q[1] - a.t[1] * AHEAD, q[2]]))
  }
  return { rails, corners }
}
/** Whether a piece ends on another deck or just beyond it. */
const endsOn = (a: { at: V3; t: number[] }, f: Floor) => {
  for (let s = 0; s <= PAST; s += 0.1) if (on(f, [a.at[0] - a.t[0] * s, a.at[1] - a.t[1] * s, a.at[2]])) return true
  return false
}
