// Körnerstraße 2, the white villa at the corner of Bismarckallee: tall windows with small panes between dark green shutters, a stair that
// stands forward up to the eaves, a red hipped roof with dormers in grey zinc. In front of it white pillars, iron bars and a low dark wall.
//
// MEASURED: outline and ridge from the survey, eaves from the surface model, both street fronts from the drive of 21 May 2026 with three
// cameras solved together (2 px): about 10 cm along the wall, 20 cm in height. The pillars stand where the aerial picture shows their pale
// caps, checked from two photos. South side and yard are a guess: they repeat the windows
// of the front; balconies and dormers at the back stand where the aerial picture and the surface model show them.
import type { Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, tube } from '../../../../../kit/shapes.ts'
import {
  bar,
  bump,
  chimney,
  clinker,
  curb,
  fence,
  flank,
  foot,
  gridAt,
  IRON,
  leaf,
  letters,
  line,
  overhang,
  pipe,
  rect,
  shutters,
  skin,
  step,
  windows,
  wing,
  type Slope,
  type Win,
} from './fronts.ts'
import { plaster, RED, vent, WHITE } from './haus.ts'
import { balconies, GUTTER, hip, seams, steps, Z } from './koerner-reihe.ts'
import { ground } from './plans.ts'

const WALL = plaster('#cccbc6'),
  PALE = plaster('#d6d5d0'),
  GREEN: Paint = { mat: 'paint', tint: '#1c2522' },
  STONE: Paint = { mat: 'stone', tint: '#8b766c' },
  SILL: Paint = { mat: 'stone', tint: '#8f8b85' },
  SHEET: Paint = { mat: 'metal', tint: '#7c8a91' },
  SEAM: Paint = { mat: 'metal', tint: '#66737a' },
  LID: Paint = { mat: 'paint', tint: '#dcdbd6' },
  V = [2.4, 5.72, 9.05],
  W = 1.13,
  H = 1.92
/** Small panes: two above the rail, two by two below it. */
const TALL: Win = { w: W, h: H, light: 0.62, lights: [2, 1], bars: [2, 2], frame: WHITE, e: 0.05, deep: 0.3, side: PALE, sill: SILL, ledge: [0.06, 0.05, 0.07], seed: 41 } // prettier-ignore
/** A louvred shutter. Its slats stand upright: leaning ones catch the low sun along the street and turn grey. */
function louvred(w: number, h: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    e = 0.065
  m.solid = false
  if (!fine) {
    f.panel(m, 0, 0, w, h, 0.05, GREEN)
    return out
  }
  f.block(m, 0, 0, w, h, 0.012, 0.023, GREEN)
  for (const [a, b, c, d] of [[0, 0, w, e], [0, h - e, w, h], [0, e, e, h - e], [w - e, e, w, h - e]]) f.block(m, a, b, c, d, 0.023, 0.045, GREEN) // prettier-ignore
  f.panel(m, e, e, w - e, h - e, 0.0235, { mat: 'plain', tint: '#0c100f' })
  const n = Math.round((h - 2 * e) / 0.072),
    s = (h - 2 * e) / n
  for (let i = 0; i < n; i++) f.panel(m, e, e + (i + 0.2) * s, w - e, e + (i + 0.8) * s, 0.036, GREEN)
  return out
}
/** The axes of one wall with their shutters and the thin stones above. `french`: the axis whose upper windows go down to the floor. */
function axes(out: Part, f: Face, us: readonly number[], fine: boolean, french: readonly number[] = []): Opening[] {
  const kinds = [41, 45, 52].map(seed => windows({ ...TALL, seed }, fine)),
    door = windows({ ...TALL, h: H + 0.55, bars: [2, 3], seed: 47 }, fine),
    [short, long] = [H, H + 0.55].map(h => louvred(0.58, h + 0.04, fine))
  return us.flatMap((u, i) =>
    V.map((v, k) => {
      const low = french.includes(i) && k > 0
      shutters(out, f, u - W / 2, u + W / 2, low ? v - 0.57 : v - 0.02, low ? long : short, 0.58, 0, 0.03, 0.03)
      f.block(out.m, u - W / 2 - 0.13, v + H + 0.07, u + W / 2 + 0.13, v + H + 0.15, 0, 0.09, STONE)
      if (low && fine) {
        for (const y of [0.1, 0.85]) bar(out.m, f, [u - W / 2, v - 0.55 + y], [u + W / 2, v - 0.55 + y], 0.025, -0.06, -0.035, IRON)
        for (const x of steps(u - W / 2 + 0.06, u + W / 2 - 0.06, 0.11))
          bar(out.m, f, [x, v - 0.45], [x, v + 0.3], 0.014, -0.055, -0.04, IRON)
      }
      return low ? door(u, v - 0.55) : kinds[(i * 2 + k) % 3](u, v)
    }),
  )
}
/** A dormer clad in standing zinc under a small hipped roof with a wide white eaves. */
function dormer(out: Part, f: Face, s: Slope, u0: number, u1: number, panes: number, fine: boolean) {
  const d = -0.25,
    foot = s.eave - d * s.tan,
    v = 14.35,
    over = 0.6,
    top = 15.45,
    c = (u0 + u1) / 2,
    w = u1 - u0 - 0.66,
    glass = windows({ w, h: 0.84, sashes: Array.from({ length: panes }, () => 1 / panes), frame: WHITE, e: 0.06, deep: 0.07, side: SHEET, sill: null, seed: 50 + panes }, fine), // prettier-ignore
    low = v - over * ((top - v) / (c - u0))
  wing(out, f, s, { u0, u1, d, v, top, hip: 1.4, over, wall: SHEET, tile: RED, soffit: GUTTER, gutter: GUTTER }, fine)
  skin(out, f, rect(u0, foot - 0.1, u1, v), SHEET, [glass(c, foot + 0.02)], fine, d, 0)
  // the eaves are boxed in: level white boards and a white edge
  const back = -(v - s.eave) / s.tan
  f.block(out.m, u0 - over + 0.03, low - 0.07, u1 + over - 0.03, low - 0.02, back, d + over - 0.02, LID)
  if (!fine) return
  f.block(out.m, u0 - over + 0.01, low - 0.07, u1 + over - 0.01, low + 0.1, d + over - 0.03, d + over, LID)
  const g = new Face(f.at(0, 0, d), f.n, f.t)
  seams(out.m, g, steps(u0 + 0.02, u1 - 0.02, 0.42), foot + 0.92, low - 0.08, 0, SEAM)
  seams(out.m, g, [u0 + 0.02, u0 + 0.28, u1 - 0.28, u1 - 0.02], foot, low - 0.08, 0, SEAM)
  for (const k of ['left', 'right'] as const) {
    const q = flank(f, k === 'left' ? u0 : u1, back, d, k)
    for (let x = 0.4; x < q.L - 0.1; x += 0.42) {
      const z = s.eave - (k === 'left' ? back + x : d - x) * s.tan
      q.f.block(out.m, x - 0.012, z, x + 0.012, low - 0.08, 0, 0.03, SEAM)
    }
  }
}

export function no2(fine: boolean) {
  const out = new Part(),
    A: V2 = [143.9, 155.9],
    B: V2 = [129.4, 181.1],
    C: V2 = [119.4, 175.3],
    D: V2 = [133.9, 150.2],
    TOP = 11.56,
    { f, L } = line(A, B, Z),
    sheet = (a: V2, b: V2, us: readonly number[], french: readonly number[] = []) => {
      const q = line(a, b, Z)
      skin(out, q.f, rect(0, -0.9, q.L, TOP), WALL, axes(out, q.f, us, fine, french), fine, 0, 0.25)
      bump(out, q.f, 0, -0.9, q.L, TOP)
      if (fine) foot(out, q.f, q.L, 0.5)
      return q
    },
    slot = windows({ w: 0.36, h: 1.26, frame: WHITE, e: 0.05, deep: 0.3, side: PALE, sill: SILL, ledge: [0.05, 0.05, 0.07], room: 'hall' }, fine), // prettier-ignore
    slots = [9.15, 17.08, 20.0]
  // ---- the front on Körnerstraße
  const holes = axes(out, f, [3.1, 6.87, 10.6, 18.55, 22.3, 26.05], fine)
  for (const u of slots)
    for (const v of V) {
      holes.push(slot(u, v + 0.66))
      f.block(out.m, u - 0.27, v + H + 0.07, u + 0.27, v + H + 0.15, 0, 0.09, STONE)
    }
  skin(out, f, rect(0, -0.9, L, TOP), WALL, holes, fine, 0, 0.25)
  bump(out, f, 0, -0.9, L, TOP)
  if (fine) foot(out, f, L, 0.5)
  // the stair
  const [p0, p1, d] = [12.6, 16.65, 0.75],
    g = new Face(f.at(0, 0, d), f.n, f.t),
    frame: Paint = { mat: 'paint', tint: '#cfd2d3' },
    six: [number, 'glass'][] = [[0, 'glass'], [0, 'glass'], [0, 'glass']], // prettier-ignore
    big = gridAt({ w: 1.8, h: 2.05, cols: [[0, six], [0, six]], frame, e: 0.045, deep: 0.28, side: PALE, sill: SILL, ledge: [0.06, 0.06, 0.07], room: 'hall' }, fine), // prettier-ignore
    two: [number, 'glass'][] = [[0, 'glass'], [0, 'glass']], // prettier-ignore
    wide = gridAt({ w: 2.5, h: 1.85, cols: [[0.62, two], [0, two], [0, two], [0.62, two]], frame: { mat: 'paint', tint: WHITE }, e: 0.07, deep: 0.28, side: PALE, sill: SILL, ledge: [0.06, 0.06, 0.07], room: 'hall' }, fine), // prettier-ignore
    mid = (p0 + p1) / 2
  skin(out, f, rect(p0, -0.9, p1, TOP), WALL, [wide(mid - 1.25, 2.45), big(mid - 0.9, 5.72), big(mid - 0.9, 9.0)], fine, d, 0.15)
  for (const k of ['left', 'right'] as const) {
    const q = flank(f, k === 'left' ? p0 : p1, 0, d, k)
    skin(out, q.f, rect(0, -0.9, q.L, TOP), WALL, [], fine, 0, 0)
  }
  step(out, f, [p0, -0.9], [p1, -0.9], d, 0, WALL)
  bump(out, g, p0, -0.9, p1, TOP)
  // ---- the other sides
  const lake = sheet(B, C, [2.8, 5.95, 9.1], [1]),
    yard = sheet(C, D, [3.1, 6.9, 10.6, 14.5, 18.5, 22.3, 26.0], [1, 4, 5]),
    south = sheet(D, A, [2.5, 5.75, 9.0])
  // ---- the roof: level white boards, a white edge, a dark gutter
  const LOW = 11.66,
    OVER = 0.93,
    depth = -11.55
  overhang(out, [D, A, B, C, D], Z + LOW - 0.13, OVER, 0, LID, fine, LID, GUTTER)
  const s = hip(
    out,
    f,
    [0, L, 0, depth],
    { low: LOW, over: OVER, from: 5.6, to: 23.5, d: -5.78, top: 17.25, tile: RED, edge: GUTTER },
    fine,
  )
  for (const [a, b, n] of [[3.7, 6.6, 3], [8.0, 10.05, 2], [13.2, 16.05, 3], [19.15, 21.2, 2], [22.5, 25.5, 3]] as const) dormer(out, f, s.front, a, b, n, fine) // prettier-ignore
  dormer(out, lake.f, s.right, 4.2, 7.4, 3, fine)
  dormer(out, south.f, s.left, 4.2, 7.3, 3, fine)
  for (const [a, b, n] of [[3.27, 8.47, 5], [12.97, 16.47, 3], [20.47, 25.82, 5]] as const) dormer(out, yard.f, s.back, a, b, n, fine) // prettier-ignore
  // two stacks of balconies, where the aerial picture shows their slabs
  for (const [a, b] of [[3.1, 10.2], [16.6, 24.6]] as const) balconies(out, yard.f, [a, b, 2.5], [5.0, 8.33], fine) // prettier-ignore
  for (const u of [9.5, 20.3]) {
    const q = f.at(u, 0, -6.6)
    chimney(out, q[0], q[1], Z + 15.8, Z + 18, 0.9, 0.55, Math.atan2(f.t[1], f.t[0]), clinker('#7a463b'), fine ? 2 : 0)
  }
  garden(out, f, fine)
  if (!fine) return out
  for (const u of [0.18, 28.65]) pipe(out, f, u, LOW - 0.1, 0.2, OVER + 0.07, { mat: 'paint', tint: '#6f7678' })
  pipe(out, lake.f, 11.35, LOW - 0.1, 0.1, OVER + 0.07, { mat: 'paint', tint: '#6f7678' })
  for (const u of [3.1, 6.9, 22.3, 26]) vent(out.m, f, u, 0.75, 0.8, 0.4, GUTTER)
  return out
}

/** The front wall along both streets. `u` and `d` are measured on the front, Körnerstraße first. */
function garden(out: Part, f: Face, fine: boolean) {
  const at = (u: number): V2 => [f.at(u, 0, 5.72)[0], f.at(u, 0, 5.72)[1]],
    white = plaster('#cfcfcb'),
    dark = clinker('#3c3839'),
    slab: Paint = { mat: 'concrete', tint: '#5f6163' },
    iron: Paint = { mat: 'paint', tint: '#34383a' },
    H = 1.86,
    turn = Math.atan2(f.t[1], f.t[0]),
    // pillars along Körnerstraße, then round the corner along Bismarckallee
    street = [0, 4.2, 8.4].map(at),
    north = [16.5, 20.5, 24.6, 28.5].map(at),
    alley: V2[] = [[130.5, 184.6], [126.9, 183.1], [123.4, 180.95], [119.7, 178.85], [116.0, 176.8], [112.5, 174.9]] // prettier-ignore
  const post = (p: V2, t: number, w: number, dd = w) => {
    const z = ground(p[0], p[1])
    box(out.m, [p[0], p[1], z - 0.3], w + 0.03, dd + 0.03, 0.75, t, dark, true)
    box(out.m, [p[0], p[1], z + 0.45], w, dd, H - 0.52, t, white)
    box(out.m, [p[0], p[1], z + H - 0.07], w + 0.14, dd + 0.14, 0.08, t, slab, true)
    box(out.hit, [p[0], p[1], z - 0.3], w, dd, H + 0.3, t)
  }
  /** Low wall with bars on it between two pillars, a post with a ball in the middle. */
  const field = (a: V2, b: V2) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      k = 0.3 / l,
      mix = (t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
      [p, q, m] = [mix(k), mix(1 - k), mix(0.5)]
    curb(out, [p, q], 0.26, 0.42, dark, dark, fine, 0.01)
    fence(out, [p, q], { h: 1.66, base: 0.47, kind: 'spears', p: iron, pitch: 0.145, thick: 0.017, post: 99 }, fine)
    if (!fine) return
    const z = ground(m[0], m[1])
    box(out.m, [m[0], m[1], z + 0.45], 0.05, 0.05, 1.3, turn, iron, true)
    lathe(out.m, [m[0], m[1], z + 1.74], [[0.02, 0], [0.05, 0.03], [0.06, 0.06], [0.045, 0.1], [0, 0.125]], 8, iron) // prettier-ignore
  }
  for (const p of [...street, ...north]) post(p, turn, 0.52)
  alley.forEach((p, i) => {
    const q = alley[Math.min(i + 1, alley.length - 1)],
      o = alley[Math.min(i, alley.length - 2)]
    post(p, Math.atan2(q[1] - o[1], q[0] - o[0]) || turn, 0.52)
  })
  // the broad pillar at the gate carries the letter boxes, the one on the other side the number
  const B = f.at(12.15, 0, 5.52)
  post([B[0], B[1]], turn, 0.92, 0.86)
  const run = [...street, [f.at(11.95, 0, 5.72)[0], f.at(11.95, 0, 5.72)[1]] as V2]
  for (let i = 0; i + 1 < run.length; i++) field(run[i], run[i + 1])
  const rest = [...north, ...alley]
  for (let i = 0; i + 1 < rest.length; i++) field(rest[i], rest[i + 1])
  // ---- the gate: two leaves of bars
  const gate = new Face(f.at(0, 0, 5.62), f.n, f.t),
    [g0, g1] = [12.68, 16.18],
    low = ground(...at(14.4)) - Z
  out.hit.face([gate.at(g0, low), gate.at(g1, low), gate.at(g1, low + 1.5), gate.at(g0, low + 1.5)], 'plain')
  if (!fine) return
  for (const [a, b] of [
    [g0, 14.42],
    [14.45, g1],
  ]) {
    // prettier-ignore
    for (const v of [0.1, 0.16, 1.42]) bar(out.m, gate, [a, low + v], [b, low + v], 0.035, -0.02, 0.02, iron)
    for (const u of [a + 0.02, b - 0.02]) bar(out.m, gate, [u, low + 0.05], [u, low + 1.6], 0.04, -0.02, 0.02, iron)
    for (const u of steps(a + 0.13, b - 0.13, 0.13)) bar(out.m, gate, [u, low + 0.1], [u, low + 1.6], 0.016, -0.008, 0.008, iron)
  }
  tube(out.m, [gate.at(14.55, low + 0.95, 0.07), gate.at(14.68, low + 0.95, 0.07)], 0.012, 6, { mat: 'metal', tint: '#b9bcbd' }, true)
  const z = ground(B[0], B[1]) - Z,
    box2 = flank(f, 12.15 + 0.46, 5.09, 5.95, 'right'),
    steel: Paint = { mat: 'metal', tint: '#a9adaf' }
  for (let i = 0; i < 2; i++)
    for (let k = 0; k < 6; k++) {
      const [u, v] = [0.1 + i * 0.34, z + 0.55 + k * 0.17]
      box2.f.block(out.m, u, v, u + 0.32, v + 0.155, 0, 0.02, steel)
      box2.f.block(out.m, u + 0.03, v + 0.11, u + 0.29, v + 0.13, 0.02, 0.022, { mat: 'plain', tint: '#3a3d3f' })
    }
  const face = new Face(f.at(0, 0, 5.95), f.n, f.t)
  face.block(out.m, 12.0, z + 1.05, 12.14, z + 1.45, 0, 0.015, steel)
  for (let k = 0; k < 4; k++)
    face.block(out.m, 12.05, z + 1.12 + k * 0.08, 12.09, z + 1.15 + k * 0.08, 0.015, 0.022, { mat: 'plain', tint: '#2f3133' })
  const plate = new Face(f.at(0, 0, 5.72 + 0.26), f.n, f.t),
    zz = ground(...at(16.5)) - Z
  plate.block(out.m, 16.36, zz + 1.1, 16.64, zz + 1.5, 0, 0.015, { mat: 'metal', tint: '#6f7477' })
  letters(out, plate, 16.5, zz + 1.3, 0.16, 0.22, '2', '#1d1f21', 0.022)
}
