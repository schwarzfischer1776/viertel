// The east side of Körnerstraße: no. 3, a slab of about 1970 in white and grey bands with long balconies, and the cream flats of about 2000
// that turn round the corner as no. 7 and Scharnhorststraße 18, with a slanting attic of zinc under a wide flat roof.
//
// MEASURED: outlines, ridge and roof heights from the survey and the surface model. No. 3 from three frames of the drive of 21 May 2026 (two
// solved by hand, 7 px), no. 7 from three (one solved to 2 px), no. 18 from a frame of 2023 and one of 2017: about 15 cm along the street,
// 20 cm in height. The balconies to the yard stand where the aerial picture and the surface model show them. The windows of the yards, the
// lake end of no. 3 and the left third of no. 18, which a chestnut hides, are a guess.
import type { Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'
import { bar, bump, flank, foot, gap, gridAt, letters, line, overhang, pipe, plate, recess, rect, skin, windows, ZINC, type P3, type Win } from './fronts.ts' // prettier-ignore
import { border, plaster, sash, WHITE, type Row } from './haus.ts'
import { balconies, GUTTER, hip, seams, side, steps, Z } from './koerner-reihe.ts'
import { box, shift } from './plain.ts'

const at = (f: Face, u: number, d: number): V2 => [f.at(u, 0, d)[0], f.at(u, 0, d)[1]],
  FRAME: Paint = { mat: 'paint', tint: WHITE }

// ---------------------------------------------------------------- Körnerstraße 3
const LIGHT: Paint = { mat: 'paint', tint: '#e6ebf3' },
  BAND: Paint = { mat: 'paint', tint: '#a5a6a9' },
  FOOT: Paint = { mat: 'paint', tint: '#999a9d' },
  FLOOR = 2.82,
  /** Sills of the three full storeys, and where the grey bands between them lie. */ SILL = [2.65, 2.65 + FLOOR, 2.65 + 2 * FLOOR],
  STRIP = 10.95,
  HIGH = 12.42
/** A wall in bands, with windows at `us` and the attic's ribbon of narrow lights between white piers along [from, to]. */
function banded(out: Part, f: Face, u0: number, u1: number, us: readonly number[], ribbons: readonly V2[], fine: boolean, seed: number) {
  const m = out.m,
    wide = [0, 1, 2].map(k => windows(sash(2.25, 1.32, LIGHT, { sashes: [0.5, 0.5], deep: 0.27, e: 0.08, seed: seed + k, sill: { mat: 'metal', tint: '#b9bcbd' } }), fine)), // prettier-ignore
    holes: Opening[] = SILL.flatMap((v, k) => us.map((u, i) => wide[(i + k) % 3](u, v)))
  for (const [a, b] of ribbons) holes.push(gap(a, STRIP + 0.02, b, HIGH - 0.04))
  skin(out, f, rect(u0, -0.9, u1, HIGH + 0.1), LIGHT, holes, fine, 0, 0)
  bump(out, f, u0, -0.9, u1, HIGH)
  f.block(m, u0, -0.9, u1, 1.72, 0, 0.012, FOOT)
  for (const v of SILL) f.block(m, u0 - 0.012, v + 1.4, u1 + 0.012, v + 2.6, 0, 0.014, BAND)
  for (const [a, b] of ribbons) {
    const n = Math.round((b - a) / 1.12),
      p = (b - a) / n,
      g = shift(f, -0.28),
      low = windows({ w: 0.6, h: 1.18, frame: WHITE, e: 0.055, deep: 0.02, side: LIGHT, sill: null, seed: seed + 5 }, fine)
    skin(out, g, rect(a, STRIP, b, HIGH), LIGHT, Array.from({ length: n }, (_, i) => low(a + (i + 0.5) * p, STRIP + 0.08)), fine, 0, 0) // prettier-ignore
    for (let i = 0; i <= n; i++) {
      const [x, y] = [Math.max(a, a + i * p - 0.16), Math.min(b, a + i * p + 0.16)]
      f.block(m, x, STRIP + 0.02, y, HIGH - 0.04, -0.28, 0.012, LIGHT)
    }
    f.block(m, a, STRIP - 0.05, b, STRIP + 0.02, -0.28, 0.04, { mat: 'metal', tint: '#8d9192' })
    f.block(m, a, HIGH - 0.06, b, HIGH + 0.02, -0.28, 0.02, { mat: 'paint', tint: '#a9b69b' })
  }
  if (!fine) return
  foot(out, f, u1 - u0, 0.4)
  // joints between the panels
  const thin: Paint = { mat: 'plain', tint: '#77756f' }
  SILL.forEach((v, k) => {
    for (const u of steps(u0 + 2.1 - k * 0.3, u1 - 1.4, 2.3)) f.block(m, u - 0.006, v + 1.4, u + 0.006, v + 2.6, 0.012, 0.0155, thin)
    for (const u of us) for (const x of [u - 1.7, u + 1.8]) if (x > u0 && x < u1) f.block(m, x - 0.005, v - 0.2, x + 0.005, v + 1.4, 0, 0.003, thin) // prettier-ignore
  })
}
export function no3(fine: boolean) {
  const out = new Part(),
    m = out.m,
    A: V2 = [162.2, 172.3],
    B: V2 = [182.1, 137.6],
    { f, L } = line(A, B, Z),
    BACK = -20.2,
    [b0, b1] = [9.25, 30.8],
    DEEP = 0.9,
    OUT = 0.5,
    FLOORS = [0, 1, 2].map(k => 4.55 + k * FLOOR),
    frame: Paint = { mat: 'paint', tint: '#8f9492' },
    pale: Paint = { mat: 'paint', tint: '#e3e6e9' },
    steel: Paint = { mat: 'paint', tint: '#66736b' }
  banded(out, f, 0, b0, [2.95, 6.7], [[0.35, 9.15]], fine, 60)
  banded(out, f, b1, L, [33.3, 37.05], [[30.9, 39.65]], fine, 64)
  // ---- behind the balconies the wall stands back
  const g = shift(f, -DEEP),
    doors = [0, 1, 2].map(k => windows(sash(0.92, 2.15, pale, { deep: 0.16, sill: null, seed: 70 + k }), fine)),
    peep = windows(sash(0.55, 0.85, pale, { deep: 0.16, sill: null, seed: 75 }), fine),
    flats = [0, 1, 2, 3, 4].map(i => b0 + i * 4.31),
    holes: Opening[] = []
  flats.forEach((p, i) => {
    FLOORS.forEach((v, k) => {
      if (k < 2) for (const [j, x] of [1.15, 3.3].entries()) holes.push(doors[(i + j + k) % 3](p + x, v + 0.04))
      else for (const x of [0.85, 2.1, 3.3]) holes.push(peep(p + x, v + 1.02))
    })
    if (i !== 2) for (const x of [1.15, 3.3]) if (p + x < 17 || p + x > 22.2) holes.push(doors[i % 3](p + x, 1.78))
  })
  skin(out, g, rect(b0, -0.9, b1, 13), pale, holes, fine, 0, 0)
  for (const [u, k] of [
    [b0, 'right'],
    [b1, 'left'],
  ] as const) {
    // prettier-ignore
    const q = flank(f, u, -DEEP, 0, k)
    skin(out, q.f, rect(0, -0.9, DEEP, 13), pale, [], false, 0, 0)
  }
  // ---- slabs, parapets of pale panels, posts with a pane of glass between the flats
  const slab: Paint = { mat: 'paint', tint: '#b9bbb7' },
    panel: Paint = { mat: 'paint', tint: '#d3d7da' },
    n = 20
  for (const v of FLOORS) {
    f.block(m, b0, v - 0.2, b1, v, -DEEP, OUT - 0.03, slab)
    f.block(out.hit, b0, v - 0.2, b1, v + 0.9, OUT - 0.1, OUT, 'plain')
    for (let i = 0; i < (fine ? n : 1); i++) {
      const p = (b1 - b0) / (fine ? n : 1),
        u = b0 + i * p
      f.block(m, u + 0.012, v + 0.02, u + p - 0.012, v + 0.9, OUT - 0.02, OUT + 0.01, panel)
    }
    for (const u of [b0, b1 - 0.03]) f.block(m, u, v + 0.02, u + 0.03, v + 0.9, 0, OUT, panel)
    if (!fine) continue
    // the underside is boarded lengthwise
    for (const d of steps(-DEEP + 0.15, OUT - 0.1, 0.16))
      f.block(m, b0, v - 0.205, b1, v - 0.2, d - 0.007, d + 0.007, { mat: 'plain', tint: '#83847f' })
    f.block(m, b0, v + 0.9, b1, v + 0.93, OUT - 0.035, OUT + 0.02, { mat: 'metal', tint: '#9a9fa1' })
    for (let i = 0; i <= n; i++) f.block(m, b0 + ((b1 - b0) * i) / n - 0.012, v - 0.06, b0 + ((b1 - b0) * i) / n + 0.012, v + 0.9, OUT - 0.05, OUT - 0.02, steel) // prettier-ignore
  }
  f.block(m, b0, -0.9, b1, 1.72, -DEEP, 0, FOOT)
  for (const [x, y] of [
    [b0, 17.3],
    [22.1, b1],
  ]) {
    // prettier-ignore
    f.block(m, x, 1.74, y, 2.55, -0.04, 0.01, panel)
    if (fine) f.block(m, x, 2.55, y, 2.59, -0.05, 0.02, { mat: 'metal', tint: '#9a9fa1' })
  }
  if (fine)
    for (const p of flats.slice(1))
      for (const v of [1.74, ...FLOORS]) {
        if (v < 2 && p > 17 && p < 22.3) continue
        const q = f.at(p, v, 0)
        tube(m, [q, [q[0], q[1], q[2] + 2.62]], 0.035, 8, steel)
        const w = flank(f, p, -DEEP, 0, 'left').f,
          pts: [number, number][] = [[0, 0.15], [DEEP - 0.05, 0.15], [DEEP - 0.05, 1.62], [0, 1.95]] // prettier-ignore
        for (const d of [0.01, -0.01]) m.face((d > 0 ? pts : [...pts].reverse()).map(q => w.at(q[0], v + q[1], d)), { mat: 'paint', tint: '#a8b3ae' }) // prettier-ignore
        bar(m, w, [0, v + 1.95], [DEEP - 0.04, v + 1.62], 0.03, -0.02, 0.02, steel)
      }
  // ---- the green porch under its hanging white roof
  const [e0, e1, D] = [17.5, 21.8, 2.0],
    green: Paint = { mat: 'paint', tint: '#9dbd93' },
    h = shift(f, D),
    sag = (u: number, d: number) => 3.68 + 0.47 * ((u - 19.7) / 2.5) ** 2 - (D + 0.8 - d) * 0.06,
    roofLine = steps(e1, e0, 0.55),
    low = 0.35
  const inner = recess(out, h, 18.15, low + 0.1, 21.1, 3.2, 0.9, frame, { mat: 'concrete', tint: '#85837d' })
  if (fine) {
    const door = gridAt({ w: 2.95, h: 2.75, cols: [[0.95, [[0, 'leaf']]], [0.55, [[0, 'solid']]], [0, [[0, 'leaf']]]], frame, fill: { mat: 'metal', tint: '#a9adad' }, side: frame, deep: 0.02, e: 0.07 }, fine)(0, 0) // prettier-ignore
    out.on(inner, door.part, 0, 0, 0.03)
    for (let k = 0; k < 8; k++) inner.block(m, 1.0, 1.15 + k * 0.085, 1.45, 1.22 + k * 0.085, 0.01, 0.05, { mat: 'metal', tint: '#c3c6c6' })
    border(m, h, 18.15, low + 0.1, 21.1, 3.2, 0.09, frame, 0.02, 0)
    letters(out, h, 19.65, 3.4, 0.26, 0.32, '3', '#f4f5f2', 0.03)
  }
  skin(out, h, [[e0, -0.4], [e1, -0.4], ...roofLine.map((u): V2 => [u, sag(u, D)])], green, [gap(18.15, low + 0.1, 21.1, 3.2)], fine, 0, 0) // prettier-ignore
  bump(out, h, e0, -0.4, e1, 3.2)
  for (const [u, k] of [
    [e0, 'left'],
    [e1, 'right'],
  ] as const) {
    // prettier-ignore
    const q = flank(f, u, -DEEP, D, k),
      [a, b] = k === 'left' ? [sag(u, -DEEP), sag(u, D)] : [sag(u, D), sag(u, -DEEP)]
    skin(out, q.f, [[0, -0.4], [q.L, -0.4], [q.L, b], [0, a]], green, [], fine, 0, 0) // prettier-ignore
    bump(out, q.f, 0, -0.4, q.L, 3)
    if (fine) seams(m, q.f, steps(0.3, q.L - 0.3, 0.3), -0.2, Math.min(a, b) - 0.02, -0.018, { mat: 'paint', tint: '#7c9a73' })
  }
  if (fine)
    for (const u of steps(17.77, 21.55, 0.27))
      h.block(m, u - 0.008, u > 18.05 && u < 21.2 ? 3.3 : -0.2, u + 0.008, sag(u, D) - 0.02, 0, 0.006, { mat: 'paint', tint: '#7c9a73' })
  const lid = steps(17.15, 22.25, fine ? 0.34 : 1.3)
  for (let i = 0; i + 1 < lid.length; i++) {
    const [a, b] = [lid[i], lid[i + 1]],
      q: P3[] = [[a, D + 0.8, sag(a, D + 0.8)], [b, D + 0.8, sag(b, D + 0.8)], [b, 0.1, sag(b, 0.1)], [a, 0.1, sag(a, 0.1)]] // prettier-ignore
    plate(m, f, q, { mat: 'roof-flat', tint: '#8f9290' }, { mat: 'paint', tint: '#dcdedb' }, true, 0.07)
  }
  // ---- the other three sides
  const P = at(f, L, BACK),
    Q = at(f, 0, BACK),
    lake = line(Q, A, Z),
    south = line(B, P, Z),
    yard = line(P, Q, Z)
  banded(out, lake.f, 0, lake.L, [3.2, 7.6, 12.6, 17], [[0.35, lake.L - 0.35]], fine, 80)
  banded(out, south.f, 0, south.L, [3.2, 7.6, 12.6, 17], [[0.35, south.L - 0.35]], fine, 84)
  banded(
    out,
    yard.f,
    0,
    yard.L,
    [3, 6.75, 11, 15, 19, 23, 27, 31, 33.9, 37].filter((_, i) => i !== 8),
    [[0.35, yard.L - 0.35]],
    fine,
    88,
  )
  // ---- a low roof of grey-green sheet metal with a very wide eaves
  // dull, or the south hip turns white in the sun
  const sheet: Paint = { mat: 'paint', tint: '#6d7670' },
    white: Paint = { mat: 'paint', tint: '#cfcfca' },
    OVER = 1.15,
    LOW = 12.5
  hip(out, f, [0, L, 0, BACK], { low: LOW, over: OVER, from: 8.95, to: 31.6, d: -10, top: 15.55, tile: sheet, edge: GUTTER }, fine)
  overhang(out, [Q, A, B, P, Q], Z + LOW - 0.06, OVER, 0, white, fine, { mat: 'metal', tint: '#6a7073' }, GUTTER)
  box(m, f, 16.4, 21.1, -15.1, -10.4, 13.8, 16.8, plaster('#a7a8a4'), GUTTER)
  if (!fine) return out
  // skylights and short stacks where the aerial picture shows them
  const roofAt = (u: number, d: number) => LOW + Math.min((Math.min(-d, d - BACK) + OVER) * 0.2735, (Math.min(u, L - u) + OVER) * 0.302)
  for (const [u, d] of [[7.1, -16.4], [11.6, -10.6], [14.5, -10.6], [24.8, -10.5], [28.8, -10.6]]) box(m, f, u - 0.4, u + 0.4, d - 0.4, d + 0.4, roofAt(u, d) - 0.2, roofAt(u, d) + 0.16, steel, { mat: 'paint', tint: '#c3c8c8' }, 0.06) // prettier-ignore
  for (const [u, d] of [
    [9.2, -7.5],
    [9.2, -13.0],
    [18.1, -8.0],
    [22.3, -8.2],
    [22.6, -12.7],
    [31.3, -12.7],
    [31.2, -7.6],
  ]) {
    // prettier-ignore
    box(m, f, u - 0.35, u + 0.35, d - 0.6, d + 0.6, roofAt(u, d) - 0.3, roofAt(u, d) + 0.7, { mat: 'brick', tint: '#8d7f78' }, { mat: 'paint', tint: '#a9aba9' }, 0.06)
  }
  for (const u of [b0 - 0.05, b1 + 0.08]) {
    const q = (v: number, d: number, x = u) => f.at(x, v, d)
    tube(m, [q(12.35, OVER + 0.08, u - 0.5), q(12.1, OVER - 0.1, u - 0.35), q(11.4, 0.12), q(0.3, 0.12)], 0.05, 8, {
      mat: 'paint',
      tint: '#8f9394',
    })
  }
  return out
}

// ---------------------------------------------------------------- Körnerstraße 7 and Scharnhorststraße 18
// The same cream on two streets: no. 7 looks west and lies in shade for most of the day, no. 18 takes the sun. One tint would be mud here or
// snow there.
const CREAM = plaster('#e6d2b0'),
  OCHRE = plaster('#dcc096'),
  /** The windowless north end has gone grey. */ WEATHERED = plaster('#c4b8a4'),
  SUNNY = plaster('#a89e8a'),
  SUNNY_STAIR = plaster('#a69679'),
  EDGE = plaster('#e8e8e8'),
  LINE = plaster('#c0908a'),
  METAL: Paint = { mat: 'paint', tint: '#7d858a' },
  RIB: Paint = { mat: 'paint', tint: '#697175' },
  ATTIC = 10.15,
  ROOF = 12.3,
  LEAN = 0.62,
  LEVELS = [2.45, 5.1, 7.75],
  pane = (w: number, h: number, more: Partial<Win> = {}): Win => sash(w, h, EDGE, { deep: 0.24, e: 0.08, seed: 90, sill: { mat: 'metal', tint: '#c9cbca' }, ...more }) // prettier-ignore
/** The strip of a stair that runs up through the eaves, between two pale lines on each side. */
function stair(out: Part, f: Face, u0: number, u1: number, c: number, low: number, fine: boolean, p = OCHRE) {
  const m = out.m,
    [d0, d1, top] = [c - 0.62, c + 0.63, low + 2.15],
    w = windows(pane(0.88, 1.3, { room: 'hall' }), fine),
    v = [4.15, 6.82, 9.5],
    g = shift(f, 0.03)
  skin(out, f, rect(u0, -0.8, u1, ROOF + 0.05), p, [...v.map(y => w(c, y)), gap(d0, low, d1, top)], fine, 0.03, 0.1) // prettier-ignore
  entry(out, g, c, d0, d1, low, top, fine)
  for (const u of [u0, u1]) {
    g.block(m, u - 0.14, -0.8, u + 0.14, ROOF + 0.02, -0.5, 0.012, EDGE)
    for (const x of [u - 0.16, u + 0.12]) g.block(m, x, -0.8, x + 0.04, ROOF + 0.02, 0, 0.018, LINE)
  }
  if (!fine) return
  for (const y of v) border(m, g, c - 0.44, y, c + 0.44, y + 1.3, 0.07, EDGE, 0.015)
}
/** The door under a pane of glass that hangs on four rods. */
function entry(out: Part, g: Face, c: number, d0: number, d1: number, low: number, top: number, fine: boolean) {
  const m = out.m,
    steel: Paint = { mat: 'metal', tint: '#9ca1a3' },
    yellow = plaster('#bb9f68'),
    q = low + 2.55
  g.block(m, c - 1.15, q, c + 1.15, q + 0.03, 0, 1.05, { mat: 'paint', tint: '#a9b7b8' })
  if (!fine) {
    g.panel(m, d0, low, d1, top, 0.02, FRAME)
    return
  }
  const strip = (): [number, 'solid' | 'glass'][] => [[0.35, 'solid'], [0, 'glass'], [0.12, 'solid']], // prettier-ignore
    leaf = gridAt({ w: d1 - d0, h: top - low, cols: [[0, strip()], [0, strip()], [0, strip()], [0.3, strip()]], frame: FRAME, side: yellow, deep: 0.02, e: 0.09 }, fine)(0, 0), // prettier-ignore
    back = recess(out, g, d0, low, d1, top, 0.16, yellow, { mat: 'concrete', tint: '#85837d' })
  out.on(back, leaf.part, 0, 0, 0.03)
  border(m, g, d0, low, d1, top, 0.17, yellow, 0.06, 0)
  g.block(m, d0 - 0.2, -0.3, d1 + 0.2, low, 0, 0.5, { mat: 'concrete', tint: '#8c8a84' })
  g.block(out.hit, d0 - 0.2, -0.3, d1 + 0.2, low, 0, 0.5, 'plain')
  for (const u of [c - 0.85, c + 0.85]) {
    tube(m, [g.at(u, q + 0.72, 0), g.at(u, q + 0.05, 0.95)], 0.012, 5, steel)
    tube(m, [g.at(u, q + 0.72, 0), g.at(u + (u < c ? 0.5 : -0.5), q + 0.05, 0.95)], 0.012, 5, steel)
    g.block(m, u - 0.05, q + 0.67, u + 0.05, q + 0.77, 0, 0.03, steel)
  }
}
/** The slanting zinc of the attic from u0 to u1 with upright windows in it: [middle, width]. */
function attic(out: Part, f: Face, u0: number, u1: number, list: readonly (readonly [number, number])[], fine: boolean) {
  const m = out.m,
    V = ATTIC + 0.1,
    back = (v: number) => (-LEAN * (v - V)) / (ROOF - V)
  m.face([f.at(u0, V, 0), f.at(u1, V, 0), f.at(u1, ROOF, -LEAN), f.at(u0, ROOF, -LEAN)], METAL)
  f.block(m, u0, ATTIC - 0.04, u1, V, -0.05, 0.14, RIB)
  for (const [c, w] of list) {
    const [a, b] = [c - w / 2 - 0.17, c + w / 2 + 0.17],
      [lo, hi] = [V + 0.12, ROOF - 0.12],
      o = windows({ w, h: 1.32, sashes: w > 1.1 ? [0.5, 0.5] : [1], frame: WHITE, e: 0.08, deep: 0.05, side: METAL, sill: null, seed: 97 }, fine) // prettier-ignore
    skin(out, f, rect(a, lo, b, hi), METAL, [o(c, lo + 0.14)], fine, -0.03, 0)
    for (const [u, turn] of [
      [a, 1],
      [b, 0],
    ] as const) {
      // prettier-ignore
      const q = [f.at(u, lo, -0.03), f.at(u, hi, -0.03), f.at(u, hi, back(hi)), f.at(u, lo, back(lo))]
      m.face(turn ? q : q.reverse(), METAL)
    }
    f.block(m, a - 0.08, hi, b + 0.08, hi + 0.06, -LEAN, 0.06, RIB)
  }
  if (!fine) return
  for (const u of steps(u0 + 0.05, u1 - 0.05, 0.5)) {
    if (list.some(([c, w]) => Math.abs(u - c) < w / 2 + 0.2)) continue
    tube(m, [f.at(u, V, 0.01), f.at(u, ROOF, 0.01 - LEAN)], 0.011, 4, RIB)
  }
}
/** A terrace beside the attic: a zinc parapet and beams over it that hold no roof. */
function terrace(out: Part, f: Face, u0: number, u1: number, deep: number, end: 'left' | 'right', fine: boolean) {
  const m = out.m,
    beam: Paint = { mat: 'metal', tint: '#5f666a' },
    e = end === 'left' ? u0 : u1,
    k = end === 'left' ? 1 : -1
  m.face([f.at(u0, ATTIC, 0), f.at(u1, ATTIC, 0), f.at(u1, ATTIC, -deep), f.at(u0, ATTIC, -deep)], { mat: 'roof-flat', tint: '#77787a' })
  f.block(m, u0, ATTIC - 0.06, u1, ATTIC + 0.78, -0.16, 0.07, METAL)
  f.block(m, Math.min(e, e + k * 0.2), ATTIC - 0.06, Math.max(e, e + k * 0.2), ATTIC + 0.78, -deep, 0, METAL)
  if (fine) seams(m, f, steps(u0 + 0.1, u1 - 0.1, 0.5), ATTIC, ATTIC + 0.76, 0.07, RIB)
  const x = e + k * 0.45
  f.block(m, u0 + 0.1, 11.68, u1, 11.98, -0.75, -0.5, beam)
  f.block(m, Math.min(x, x + k * 0.16), 11.68, Math.max(x, x + k * 0.16), 11.98, -deep + 0.3, -0.5, beam)
  f.block(m, Math.min(x, x + k * 0.12), ATTIC, Math.max(x, x + k * 0.12), 11.7, -0.7, -0.58, beam)
  if (fine) for (const u of steps(u0 + 1.3, u1 - 0.9, 1.05)) f.block(m, u - 0.04, 11.72, u + 0.04, 11.92, -deep + 0.3, -0.7, beam)
}
/** The wide flat roof: white underneath, its edge in dark sheet metal. */
const flat = (m: Mesh, f: Face, u0: number, u1: number, d0: number, d1: number) => {
  f.block(m, u0, ROOF, u1, ROOF + 0.05, d0, d1, { mat: 'paint', tint: '#cfcdc6' })
  box(m, f, u0, u1, d0, d1, ROOF + 0.05, ROOF + 0.3, RIB, { mat: 'roof-flat', tint: '#5d6265' }, 0.04)
}
const white = (out: Part, f: Face, rows: readonly Row[], fine: boolean) => {
  if (fine) for (const r of rows) for (const v of r.v) for (const u of r.at) border(out.m, f, u - r.o.w / 2, v, u + r.o.w / 2, v + r.o.h, 0.07, EDGE, 0.015, 0.03) // prettier-ignore
}
/** Floors of the balconies to the yard, and the doors that open on them. */
const FLOORS = [1.6, 4.25, 6.9],
  BALCONY = pane(1.7, 2.1, { sashes: [0.5, 0.5], sill: null, seed: 97 })
export function no7(fine: boolean) {
  const out = new Part(),
    A: V2 = [183.5, 130.8],
    B: V2 = [196.9, 107],
    BACK = -10,
    rows: Row[] = [
      { o: pane(2.2, 1.35, { sashes: [0.5, 0.5] }), at: [2.35, 11.85, 15.65, 25.1], v: LEVELS },
      { o: pane(0.88, 1.35, { seed: 93 }), at: [5.05, 9.15, 18.35, 22.4], v: LEVELS },
    ],
    { f, L } = side(out, A, B, ATTIC, CREAM, rows, fine, [gap(5.85, -0.7, 8.5, ATTIC - 0.02), gap(19.05, -0.7, 21.8, ATTIC - 0.02)]), // the stairs are walls of their own
    yard: Row[] = [
      { o: pane(1.6, 1.35, { sashes: [0.5, 0.5], seed: 94 }), at: [2.5, 6, 19], v: LEVELS },
      { o: BALCONY, at: [12, 15.2, 23.5], v: FLOORS },
    ],
    right: Row[] = [{ o: pane(0.9, 1.35, { seed: 95 }), at: [5.9], v: LEVELS }]
  white(out, f, rows, fine)
  side(out, at(f, 0, BACK), A, ATTIC, WEATHERED, [], fine)
  const rear = side(out, at(f, L, BACK), at(f, 0, BACK), ATTIC, CREAM, yard, fine)
  balconies(out, rear.f, [10, 17.1, 1.8], FLOORS, fine)
  balconies(out, rear.f, [21.2, 25.9, 1.5], FLOORS, fine)
  const south = side(out, B, at(f, L, BACK), ATTIC, CREAM, right, fine)
  white(out, south.f, right, fine)
  stair(out, f, 5.85, 8.5, 7.17, 0.75, fine)
  stair(out, f, 19.05, 21.8, 20.38, 0.85, fine)
  // ---- the attic: zinc between the stairs and round the south end, a terrace at the north end
  attic(out, f, 8.6, 18.95, [[9.25, 0.85], [11.5, 0.9], [15.3, 1.45], [18.2, 0.85]], fine) // prettier-ignore
  attic(out, f, 21.95, L, [[22.5, 0.85], [24.6, 1.4]], fine) // prettier-ignore
  attic(out, south.f, 0, south.L, [[5.85, 0.9]], fine) // prettier-ignore
  const back = line(at(f, L, BACK), at(f, 5.85, BACK), Z)
  attic(out, back.f, 0, back.L, [[3, 1.4], [8, 1.4], [13, 1.4], [18, 1.4]], fine) // prettier-ignore
  const wall = flank(f, 5.85, BACK, 0, 'left')
  skin(out, wall.f, rect(0, ATTIC, wall.L, ROOF), plaster('#8f8f8b'), [windows(pane(1.6, 1.9), fine)(4.5, ATTIC + 0.1)], fine, 0, 0)
  terrace(out, f, 0, 5.75, 9.8, 'left', fine)
  flat(out.m, f, 5.3, L + 1, BACK - 0.6, 1.05)
  if (!fine) return out
  // the gutter's pipe crosses the eaves, lies on the zinc and goes down through a hopper
  const zinc: Paint = { mat: 'paint', tint: '#70777a' },
    lead = (u: number, x: number) => {
      tube(out.m, [f.at(x, ROOF + 0.05, 0.95), f.at(x - 0.25, ROOF - 0.12, 0.8), f.at(u - 0.7, ROOF - 0.35, -0.42), f.at(u - 0.1, ATTIC + 0.25, 0.1)], 0.045, 7, zinc) // prettier-ignore
      f.block(out.m, u - 0.16, ATTIC - 0.32, u + 0.16, ATTIC, 0, 0.24, zinc)
      pipe(out, f, u, ATTIC - 0.25, 0.7, 0.12, zinc)
    }
  lead(13.75, 14.6)
  f.block(out.m, 0.12, ATTIC - 0.42, 0.44, ATTIC - 0.06, 0, 0.24, zinc)
  pipe(out, f, 0.28, ATTIC - 0.35, 0.65, 0.12, zinc)
  f.block(out.m, L - 0.36, ATTIC - 0.42, L - 0.04, ATTIC - 0.06, 0, 0.24, zinc)
  pipe(out, f, L - 0.2, ATTIC - 0.35, 0.75, 0.12, zinc)
  for (const c of [7.17, 20.38]) letters(out, shift(f, 0.03), c + 1, 2.4, 0.2, 0.24, '7', '#5d5145', 0.02)
  return out
}

export function no18(fine: boolean) {
  const out = new Part(),
    A: V2 = [206.6, 105.4],
    B: V2 = [222.9, 113.7],
    BACK = -10.3,
    glazed = gridAt({ w: 2.2, h: 1.85, cols: [[0, [[0.4, 'glass'], [0, 'glass']]], [0, [[0.4, 'glass'], [0, 'glass']]]], frame: FRAME, e: 0.085, deep: 0.24, side: EDGE, sill: { mat: 'metal', tint: '#c9cbca' }, room: 'home', seed: 99 }, fine), // prettier-ignore
    rows: Row[] = [
      { o: pane(2.2, 1.35, { sashes: [0.5, 0.5] }), at: [3.5], v: LEVELS },
      { o: pane(0.95, 1.35, { seed: 93 }), at: [6.85, 12.0], v: LEVELS },
    ],
    { f, L } = side(out, A, B, ATTIC, SUNNY, rows, fine, [...LEVELS.map(v => glazed(14.8, v - 0.5)), gap(7.95, -0.7, 10.5, ATTIC - 0.02)]) // prettier-ignore
  white(out, f, rows, fine)
  if (fine) for (const v of LEVELS) border(out.m, f, 14.8, v - 0.5, 17, v + 1.35, 0.07, EDGE, 0.015, 0.03)
  const west: Row[] = [{ o: pane(0.9, 1.35, { seed: 95 }), at: [3.1], v: LEVELS }],
    left = side(out, at(f, 0, BACK), A, ATTIC, SUNNY, [], fine)
  white(out, left.f, [], fine)
  side(out, B, at(f, L, BACK), ATTIC, SUNNY, west, fine)
  const rear = side(out, at(f, L, BACK), at(f, 0, BACK), ATTIC, SUNNY, [{ o: pane(1.6, 1.35, { sashes: [0.5, 0.5], seed: 96 }), at: [6, 9.3], v: LEVELS }, { o: BALCONY, at: [2.5, 12.5], v: FLOORS }], fine) // prettier-ignore
  balconies(out, rear.f, [0.8, 4.3, 1.9], FLOORS, fine)
  balconies(out, rear.f, [10.7, 14.4, 1.75], FLOORS, fine)
  stair(out, f, 7.95, 10.5, 9.3, 0.72, fine, SUNNY_STAIR)
  attic(out, f, 0, 7.85, [[3.5, 1.4], [6.85, 0.85]], fine) // prettier-ignore
  attic(out, f, 10.6, 16.5, [[12, 0.85], [14.6, 1.4]], fine) // prettier-ignore
  const wall = flank(f, 16.5, BACK, 0, 'right')
  skin(out, wall.f, [[0.0, ATTIC], [wall.L, ATTIC], [wall.L, ROOF], [LEAN, ROOF]], METAL, [], fine, 0, 0) // prettier-ignore
  const back = line(at(f, 16.5, BACK), at(f, 0, BACK), Z)
  attic(out, back.f, 0, back.L, [[3, 1.4], [8, 1.4]], fine) // prettier-ignore
  const over = line(at(f, 0, BACK), A, Z)
  attic(out, over.f, 0, over.L, [], fine)
  out.m.face([f.at(16.5, ATTIC, 0), f.at(L, ATTIC, 0), f.at(L, ATTIC, BACK), f.at(16.5, ATTIC, BACK)], { mat: 'roof-flat', tint: '#77787a' }) // prettier-ignore
  f.block(out.m, 16.5, ATTIC - 0.06, L, ATTIC + 0.4, -0.16, 0.07, METAL)
  f.block(out.m, L - 0.16, ATTIC - 0.06, L + 0.07, ATTIC + 0.4, BACK, 0, METAL)
  flat(out.m, f, -1, 17.1, BACK - 0.6, 1.05)
  if (!fine) return out
  const zinc: Paint = { mat: 'paint', tint: '#70777a' }
  tube(out.m, [f.at(17, ROOF + 0.05, 0.9), f.at(16.85, ROOF - 0.15, 0.7), f.at(16.6, ROOF - 0.5, -0.1), f.at(16.9, ATTIC + 0.3, 0.12), f.at(17.9, ATTIC + 0.02, 0.15)], 0.045, 7, zinc) // prettier-ignore
  f.block(out.m, 17.85, ATTIC - 0.5, 18.25, ATTIC - 0.08, 0, 0.26, zinc)
  pipe(out, f, 18.05, ATTIC - 0.4, 0.45, 0.12, zinc)
  letters(out, shift(f, 0.03), 10.3, 2.35, 0.3, 0.22, '18', '#5d5145', 0.02)
  return out
}
