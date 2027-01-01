// The two garages between Hittorfstraße 21a and 23. The one beside 21a has piers of bright red brick under a beam of concrete, with an edge of
// dark green metal and stonecrop on its roof; the one of 23 is dark brick like the house, with two leaves of ochre boards laid slantwise.
//
// MEASURED: the front of both on a photo of 2019 and on a frame of the drive of 2026, whose cameras are solved: the two agree within 0.3 m along
// the street and 0.1 m in height. The survey knows only the garage of 23, its depth is from there.
// ASSUMED: the depth of the other, which no picture shows.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { line } from './fronts.ts'
import { on } from './street.ts'

const Z = 62.36,
  DEEP = 5.4,
  RED: Paint = { mat: 'brick', tint: '#7f4539' },
  DARK: Paint = { mat: 'brick', tint: '#654239' },
  BEAM: Paint = { mat: 'concrete', tint: '#a5a092' },
  EDGE: Paint = { mat: 'metal', tint: '#2f4740' },
  SHUTTER: Paint = { mat: 'metal', tint: '#2a3634' },
  OCHRE: Paint = { mat: 'wood', tint: '#a97a34' },
  FRAME: Paint = { mat: 'paint', tint: '#a8843c' },
  GROOVE: Paint = { mat: 'paint', tint: '#5f431c' },
  STONE: Paint = { mat: 'stone', tint: '#8d877b' }

/** Grooves of boards that rise to the right (`up` 1) or to the left (-1), within a leaf. */
function slant(out: Part, f: ReturnType<typeof line>['f'], u0: number, u1: number, top: number, up: number, d: number) {
  const w = u1 - u0,
    G = 0.012
  for (let v = 0.1 - w; v < top; v += 0.155) {
    // where the groove enters and leaves the leaf
    const a = Math.max(0, -v),
      b = Math.min(w, top - v)
    if (b - a < 0.05) continue
    const at = (q: number): V2 => [up > 0 ? u0 + q : u1 - q, v + q],
      [p, q] = up > 0 ? [at(a), at(b)] : [at(b), at(a)]
    out.m.face([f.at(p[0], p[1], d), f.at(q[0], q[1], d), f.at(q[0], q[1] + G, d), f.at(p[0], p[1] + G, d)], GROOVE)
  }
}

export function garages(fine: boolean): Part {
  const out = new Part()
  {
    const { f, L } = line(on(50.03, -11.2), on(53.1, -11.2), Z),
      m = out.m
    f.block(m, 0, -0.3, L, 2.74, -DEEP, -0.5, RED)
    f.block(m, 0, -0.3, 0.56, 2.34, -0.5, 0, RED)
    f.block(m, L - 0.36, -0.3, L, 2.34, -0.5, 0, RED)
    f.block(m, -0.02, 2.34, L + 0.02, 2.74, -0.5, 0.06, BEAM)
    f.block(m, -0.03, 2.74, L + 0.03, 2.8, -DEEP - 0.03, 0.1, EDGE)
    m.face([f.at(0.04, 2.805, 0.03), f.at(L - 0.04, 2.805, 0.03), f.at(L - 0.04, 2.805, 0.03 - DEEP), f.at(0.04, 2.805, 0.03 - DEEP)], { mat: 'soil', tint: '#6b4a3c' }) // prettier-ignore
    f.block(m, 0.56, 0, L - 0.36, 2.34, -0.5, -0.44, SHUTTER)
    if (fine)
      for (let v = 0.12; v < 2.3; v += 0.115) f.block(m, 0.57, v, L - 0.37, v + 0.014, -0.44, -0.432, { mat: 'metal', tint: '#1b2322' })
    f.block(out.hit, 0, -0.3, L, 2.74, -DEEP, 0)
  }
  const { f, L } = line(on(53.1, -11.08), on(55.84, -11.08), Z),
    [a, b, top] = [0.42, L - 0.4, 2.2],
    m = out.m
  f.block(m, 0, -0.3, L, 2.48, -DEEP, -0.14, DARK)
  f.block(m, 0, -0.3, a, 2.48, -0.14, 0, DARK)
  f.block(m, b, -0.3, L, 2.48, -0.14, 0, DARK)
  f.block(m, a, top, b, 2.48, -0.14, 0, DARK)
  f.block(m, -0.02, 2.48, L + 0.03, 2.54, -DEEP - 0.03, 0.05, STONE)
  m.face([f.at(0.1, 2.545, -0.1), f.at(L - 0.1, 2.545, -0.1), f.at(L - 0.1, 2.545, 0.1 - DEEP), f.at(0.1, 2.545, 0.1 - DEEP)], { mat: 'roof-flat', tint: '#5d5a54' }) // prettier-ignore
  f.block(m, a, 0, b, top, -0.14, -0.1, OCHRE)
  for (const [u0, v0, u1, v1] of [[a, 0, a + 0.09, top], [b - 0.09, 0, b, top], [a, top - 0.1, b, top]] as const) f.block(m, u0, v0, u1, v1, -0.1, -0.03, FRAME) // prettier-ignore
  if (fine) {
    const mid = (a + b) / 2
    slant(out, f, a + 0.09, mid - 0.01, top - 0.1, 1, -0.096)
    slant(out, f, mid + 0.01, b - 0.09, top - 0.1, -1, -0.096)
    f.block(m, mid - 0.01, 0, mid + 0.01, top - 0.1, -0.1, -0.094, GROOVE)
    // the top course stands on end
    for (let u = 0.02; u < L - 0.05; u += 0.083)
      f.block(m, u, 2.25, u + 0.07, 2.47, 0, 0.006, { mat: 'paint', tint: Math.round(u / 0.083) % 3 ? '#4f332d' : '#5c3b33' })
  }
  f.block(out.hit, 0, -0.3, L, 2.48, -DEEP, 0)
  return out
}
