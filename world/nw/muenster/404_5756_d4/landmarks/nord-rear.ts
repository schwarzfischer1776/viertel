// The yard side of Scharnhorststraße 28 to 38a: flat dormers as wide as the house or nearly, a roof terrace at the corner, balconies.
//
// MEASURED: places, depths and heights from the surface model (a point every metre, so 0.5 m) and the aerial picture. GUESSED: the windows in
// them and the railings. No free photo shows this side.
import type { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import { line, windows, ZINC } from './fronts.ts'
import { plaster, rails, sash, TAR } from './haus.ts'
import { flat, walls } from './west-waende.ts'

/** A box on the back of a house: from u0 to u1 along its front, from `near` to `far` metres behind it, up to `top`. */
export type Kasten = {
  u0: number
  u1: number
  near: number
  far: number
  low: number
  top: number
  wall?: Paint
  /** Middles of its windows, from the left as seen from the yard, and their lower edge above `low`. */ at?: readonly number[]
  sill?: number
  w?: number
  h?: number
  /** One can stand on it. */ rail?: boolean
}
/** What most flat dormers here are hung with, as at the front of no. 36. */
const SLATE: Paint = { mat: 'roof-slate', tint: '#575b5e' }
const STEEL: Paint = { mat: 'metal', tint: '#8d9194' }

/** `z`: zero of the front `f`. */
export function kasten(out: Part, f: Face, z: number, o: Kasten, fine: boolean) {
  const at = (u: number, d: number): V2 => [f.at(u, 0, -d)[0], f.at(u, 0, -d)[1]],
    ring = [at(o.u0, o.near), at(o.u0, o.far), at(o.u1, o.far), at(o.u1, o.near)],
    wall = o.wall ?? (o.low < 1 ? plaster('#a3a19b') : SLATE),
    reveal = o.wall || o.low < 1 ? wall : plaster('#b9b7b0')
  walls(
    out,
    ring,
    z,
    o.low,
    o.top,
    wall,
    fine,
    // the side towards the yard is the one from corner 1 to corner 2
    { 1: { list: () => (o.at ?? []).flatMap(u => windows(sash(o.w ?? 1.1, o.h ?? 1.25, reveal, { deep: 0.1, seed: Math.round(u * 7) }), fine)(u, o.low + (o.sill ?? 0.9))) }, 3: { off: true } }, // prettier-ignore
  )
  flat(out, ring, z + o.top, { deck: o.rail ? { mat: 'paving', tint: '#9c988e' } : TAR, rim: o.rail ? plaster('#c9c8c2') : ZINC, h: o.rail ? 0.3 : 0.12, w: 0.25, over: 0.06, drop: 0.08 }, fine) // prettier-ignore
  if (o.rail) {
    const { f: g, L } = line(ring[2], ring[1], z)
    rails(out.m, g, 0.1, L - 0.1, -(o.far - o.near) + 0.3, -0.06, o.top + 0.28, 0.75, STEEL, fine)
  }
}
/** Balconies one above the other on the wall `back` metres behind the front. */
export function stack(
  out: Part,
  f: Face,
  z: number,
  u0: number,
  u1: number,
  back: number,
  deep: number,
  v: readonly number[],
  fine: boolean,
) {
  const at = (u: number): V2 => [f.at(u, 0, -back)[0], f.at(u, 0, -back)[1]],
    { f: g, L } = line(at(u1), at(u0), z)
  for (const h of v) {
    g.block(out.m, 0, h - 0.16, L, h, 0, deep, { mat: 'concrete', tint: '#a5a29a' })
    rails(out.m, g, 0.03, L - 0.03, 0, deep, h, 1, STEEL, fine)
  }
  if (fine) for (const u of [0.1, L - 0.1]) g.block(out.m, u - 0.05, -0.4, u + 0.05, Math.max(...v), deep - 0.12, deep - 0.02, STEEL)
}
