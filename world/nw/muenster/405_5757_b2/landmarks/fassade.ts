// What makes a front of this street look built: frames that stand out of the glass, roller shutters in their boxes, upright bricks over
// every opening, sills and cellar windows. Sizes read from "Aegidiistraße 51, 1" and "54 + 55" (GeorgDerReisende): a lintel is one
// brick high (0.24 m), a brick and its joint 0.082 m wide, a shutter box 0.2 m, a sill 0.06 m.
//
// Everything is drawn round an opening in the middle of its foot, like the windows of the kit.
import { front, holeOf, type Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { facing } from './teile.ts'

type Sheet = Part['m']
/** The brick of the fifties along the street: crimson with purple and brown pieces between pale joints. */
export const ZIEGEL: Paint = { mat: 'brick', tint: '#80473f' }
const MORTAR: Paint = { mat: 'plaster', tint: '#8d8276' },
  STONES: Paint[] = ['#59302b', '#4b2a2a', '#633930', '#432a2b'].map(tint => ({ mat: 'paint', tint }))

/** Row of upright bricks over an opening from u0 to u1, its foot at v. */
export function sturz(m: Sheet, f: Face, u0: number, u1: number, v: number, h = 0.24, stones = STONES, joint = MORTAR) {
  const n = Math.max(3, Math.round((u1 - u0) / 0.082)),
    w = (u1 - u0) / n
  f.panel(m, u0, v, u1, v + h, 0.008, joint)
  for (let i = 0; i < n; i++) {
    const a = u0 + i * w
    f.panel(
      m,
      a + 0.006,
      v + 0.006,
      a + w - 0.006,
      v + h - 0.008,
      0.016,
      stones[(i * 7 + Math.floor(Math.abs(u0) * 5 + v * 3)) % stones.length],
    )
  }
}

export type Fenster = Partial<Pick<WindowLook, 'sashes' | 'bars' | 'transom' | 'frame' | 'room' | 'arch' | 'fw'>> & {
  w: number
  h: number
  deep?: number
  reveal: Paint
  /** Height of a fixed light under the sashes. */ low?: number
  /** Roller shutter: how much of the opening it covers, 0 shows only its box; left out, there is none. */ shut?: number
  /** Colour of the shutter and its box. */ blade?: string
  /** Box of the shutter in front of the wall above the opening instead of in it. */ proudBox?: boolean
  /** Flat frame round the opening: paint, width, how far it stands out. */ around?: [Paint, number, number]
  sill?: Paint | null
  /** Upright bricks above. */ lintel?: boolean
}
/** An ordinary window with its frame, shutter, sill and lintel. */
export function fenster(fine: boolean, o: Fenster): (u: number, v: number) => Opening {
  const { w, h } = o,
    deep = o.deep ?? 0.12,
    arch = o.arch ?? 0,
    frame = o.frame ?? '#ebe9e2',
    white: Paint = { mat: 'paint', tint: frame },
    blade: Paint = { mat: 'paint', tint: o.blade ?? '#aca99e' },
    part = new Part(),
    m = part.m,
    f = front(),
    low = o.low ?? 0,
    sashes = o.sashes ?? 1,
    look = (ww: number, hh: number, s: number): WindowLook => ({
      w: ww,
      h: hh,
      sill: 0,
      sashes: s,
      transom: o.transom ?? 0,
      bars: o.bars ?? [1, 1],
      frame,
      fw: o.fw ?? 0.075,
      deep: 0,
      arch,
      room: o.room ?? 'home',
    }),
    [A, pw, pd] = o.around ?? [null, 0, 0],
    seed = (w * 7.3 + h * 3.1 + sashes) % 1,
    d = fine ? -deep : 0.03
  if (low) {
    part.panes.add(f, -w / 2, 0, w / 2, low, d, { ...look(w, low, arch ? sashes : 1), bars: [1, 1], transom: 0, arch: 0 }, seed)
    part.panes.add(f, -w / 2, low, w / 2, h, d, look(w, h - low, sashes), seed)
  } else part.panes.add(f, -w / 2, 0, w / 2, h, d, look(w, h, sashes), seed)
  const box = 0.2,
    shut = o.shut ?? 0
  if (!fine) {
    if (A) {
      f.panel(m, -w / 2 - pw, 0, -w / 2, h, 0.03, A)
      f.panel(m, w / 2, 0, w / 2 + pw, h, 0.03, A)
      f.panel(m, -w / 2 - pw, h, w / 2 + pw, h + pw, 0.03, A)
    }
    if (shut) f.panel(m, -w / 2, h - Math.max(box, shut * h), w / 2, h, 0.04, blade)
  } else {
    const a = w / 2,
      ring = arch
        ? Array.from({ length: 9 }, (_, i): V2 => [a - (w * i) / 8, h - arch * (1 - Math.sqrt(Math.max(0, 1 - (1 - i / 4) ** 2)))])
        : ([
            [a, h],
            [-a, h],
          ] as V2[])
    // the sides of the opening
    facing(m, [f.at(-a, 0, 0), f.at(-a, 0, -deep), f.at(-a, h - arch, -deep), f.at(-a, h - arch, 0)], [1, 0, 0], o.reveal)
    facing(m, [f.at(a, 0, 0), f.at(a, 0, -deep), f.at(a, h - arch, -deep), f.at(a, h - arch, 0)], [-1, 0, 0], o.reveal)
    for (let i = 0; i + 1 < ring.length; i++)
      facing(m, [f.at(...ring[i], 0), f.at(...ring[i], -deep), f.at(...ring[i + 1], -deep), f.at(...ring[i + 1], 0)], [0, 0, -1], o.reveal)
    facing(m, [f.at(-a, 0, 0), f.at(-a, 0, -deep), f.at(a, 0, -deep), f.at(a, 0, 0)], [0, 0, 1], o.sill ?? o.reveal)
    // blind frame, posts between the sashes, the bar over the fixed light
    const t = 0.05,
      g = -deep + 0.05
    if (!arch) f.block(m, -a, h - t, a, h, -deep, g, white)
    f.block(m, -a, 0, a, t, -deep, g, white)
    f.block(m, -a, t, -a + t, h - arch - t, -deep, g, white)
    f.block(m, a - t, t, a, h - arch - t, -deep, g, white)
    for (let i = 1; i < sashes; i++)
      f.block(m, -a + (w * i) / sashes - 0.045, low || t, -a + (w * i) / sashes + 0.045, h - t, -deep, g, white)
    if (low) f.block(m, -a + t, low - 0.05, a - t, low + 0.05, -deep, g, white)
    if (o.shut !== undefined) {
      const z = o.proudBox ? h : h - box
      f.block(m, -a + (o.proudBox ? -0.05 : 0), z, a + (o.proudBox ? 0.05 : 0), z + box, -deep, o.proudBox ? 0.13 : -0.02, blade)
      // slats lie a little over each other, so each throws its own line of shade
      const foot = h - shut * h,
        n = Math.round((z - foot) / 0.055)
      for (let i = 0; i < n; i++) {
        const v = z - ((i + 1) * (z - foot)) / n,
          b = z - (i * (z - foot)) / n
        m.face([f.at(-a + 0.02, v, -0.045), f.at(a - 0.02, v, -0.045), f.at(a - 0.02, b, -0.06), f.at(-a + 0.02, b, -0.06)], blade)
      }
      if (n) f.block(m, -a + 0.02, foot - 0.03, a - 0.02, foot, -0.07, -0.04, blade)
    }
    if (A) {
      f.block(m, -a - pw, 0, -a, h - (arch ? arch : 0), 0, pd, A)
      f.block(m, a, 0, a + pw, h - (arch ? arch : 0), 0, pd, A)
      if (arch)
        for (let i = 0; i + 1 < ring.length; i++) {
          const k = (q: V2): V2 => [q[0] * (1 + pw / a), h - arch + (q[1] - h + arch) * (1 + pw / arch)],
            [p, q, r, s] = [ring[i], ring[i + 1], k(ring[i + 1]), k(ring[i])]
          facing(m, [f.at(...p, pd), f.at(...q, pd), f.at(...r, pd), f.at(...s, pd)], [0, -1, 0], A)
          facing(m, [f.at(...s, 0), f.at(...s, pd), f.at(...r, pd), f.at(...r, 0)], [0, 0, 1], A)
        }
      else f.block(m, -a - pw, h, a + pw, h + pw, 0, pd, A)
      if (o.sill === null) f.block(m, -a - pw, -pw, a + pw, 0, 0, pd, A)
    }
    if (o.sill) f.block(m, -a - pw - 0.05, -0.07, a + pw + 0.05, 0, -0.02, 0.06 + pd, o.sill)
    if (o.lintel) sturz(m, f, -a - pw - 0.12, a + pw + 0.12, h + (A && !arch ? pw : 0) + 0.01)
  }
  return (u, v) => ({ u, v, part, ring: holeOf(w, h, arch) })
}
/** A cellar window with its iron grille, set into the foot of a wall. */
export function keller(m: Sheet, f: Face, u: number, v: number, w: number, h: number, frame: Paint, lintel = true) {
  f.panel(m, u - w / 2, v, u + w / 2, v + h, 0.02, { mat: 'metal', tint: '#2c2e30' })
  for (const s of [-1, 1]) f.block(m, u + (s * w) / 2 - 0.03, v, u + (s * w) / 2 + 0.03, v + h, 0, 0.035, frame)
  f.block(m, u - w / 2, v + h - 0.03, u + w / 2, v + h + 0.03, 0, 0.035, frame)
  for (let x = 1; x * 0.12 < w; x++) f.block(m, u - w / 2 + x * 0.12 - 0.006, v, u - w / 2 + x * 0.12 + 0.006, v + h, 0.02, 0.035, frame)
  if (lintel) sturz(m, f, u - w / 2 - 0.1, u + w / 2 + 0.1, v + h + 0.04)
}
/** Flat band on a sloping line, as a verge: from (u0, v0) to (u1, v1), `h` high across the slope and `d` proud of the wall. */
export function ortgang(m: Sheet, f: Face, a: V2, b: V2, h: number, d: number, p: Paint, back = -0.25) {
  const at = (q: V2, v: number, k: number) => f.at(q[0], q[1] + v, k)
  facing(m, [at(a, -h, d), at(b, -h, d), at(b, 0, d), at(a, 0, d)], f.n, p)
  facing(m, [at(a, 0, d), at(b, 0, d), at(b, 0, back), at(a, 0, back)], [0, 0, 1], p)
  facing(m, [at(a, -h, d), at(b, -h, d), at(b, -h, 0), at(a, -h, 0)], [0, 0, -1], p)
}
/** Stone verge of a gable: bands on both slopes, kneelers at the feet and, if asked for, a short pillar on the peak. */
export function giebelrand(m: Sheet, f: Face, left: V2, peak: V2, right: V2, p: Paint, post = 0, kneel = 0.7) {
  const up = 0.3,
    B = -0.32
  for (const [q, s] of [
    [left, -1],
    [right, 1],
  ] as const) {
    ortgang(m, f, [q[0], q[1] + up], [peak[0], peak[1] + up], 0.46, 0.07, p, B)
    // its back stands above the tiles
    facing(
      m,
      [f.at(q[0], q[1] - 0.1, B), f.at(peak[0], peak[1] - 0.1, B), f.at(peak[0], peak[1] + up, B), f.at(q[0], q[1] + up, B)],
      [-f.n[0], -f.n[1], 0],
      p,
    )
    if (kneel) {
      const [a, b] = s < 0 ? [q[0] - 0.04, q[0] + 0.38] : [q[0] - 0.38, q[0] + 0.04]
      f.block(m, a, q[1] - 0.45, b, q[1] + kneel, B, 0.09, p)
      f.block(m, a - 0.03, q[1] + kneel, b + 0.03, q[1] + kneel + 0.08, B - 0.03, 0.12, p)
    }
  }
  if (post) f.block(m, peak[0] - 0.22, peak[1] - 0.2, peak[0] + 0.22, peak[1] + post, B - 0.06, 0.1, p)
}
