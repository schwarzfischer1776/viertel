// Scharnhorststraße 40: a large brick office house of the 1990s on the bend of the street. Two wings stand back to back, each under a steep
// roof of pale zinc behind a parapet, and between the two ridges lies a flat well with the machines.
//
// MEASURED: the outline from the survey; every step of the roof from the surface model (profiles every metre, 10 to 20 cm) and the aerial
// picture; the street front from the ride of 21 May 2026 and a photo of 20 August 2023 by its proportions: 15 cm along the street, 15 cm in
// height. The gable to Richard-Schirrmann-Weg from frames 22 to 26 of the same ride, 20 cm, down to the second floor and as far as its
// middle. GUESSED: the other half and the foot of that gable, and the walls to the west and to the yard, in the same windows.
import type { Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, tube } from '../../../../../kit/shapes.ts'
import { bar, bump, clinker, coping, foot, gap, gridAt, line, pipe, recess, rect, roofWindow, skin, type Grid } from './fronts.ts'
import { flat, hang, seams } from './west-waende.ts'

const Z = 57.5,
  TINT = '#5f4341',
  BRICK = clinker(TINT),
  SIDE = clinker('#4e3836'),
  FRAME: Paint = { mat: 'paint', tint: '#dddeda' },
  SILL: Paint = { mat: 'paint', tint: '#d5d5d0' },
  ROOF: Paint = { mat: 'metal', tint: '#c3c3be' },
  SEAM: Paint = { mat: 'metal', tint: '#5f6364' },
  EDGE: Paint = { mat: 'metal', tint: '#cbcac5' },
  CLAD: Paint = { mat: 'metal', tint: '#858d90' },
  GUTTER: Paint = { mat: 'metal', tint: '#565b5e' },
  PIPE: Paint = { mat: 'paint', tint: '#575c60' },
  TROUGH: Paint = { mat: 'roof-flat', tint: '#77756f' },
  // heights over Z: top of the brick, trough behind it, foot of the slope, ridge, floor of the well
  [WALL, LOW, MID, TOP, WELL] = [11.1, 10.95, 12.8, 17.6, 16.2],
  // depths: the wall of zinc behind the trough, the foot of the slope, the ridge
  [S1, S2, S3] = [1.85, 3.3, 6.55],
  A: V2 = [13.1, 15.4],
  B: V2 = [30.8, 27.8]

const win = (h: number, more: Partial<Grid> = {}): Grid => ({
  w: 0.94,
  h,
  cols: [[0, [[0, 'glass']]], [0, [[0, 'glass']]]], // prettier-ignore
  frame: FRAME,
  e: 0.07,
  deep: 0.13,
  side: SIDE,
  sill: SILL,
  ledge: [0.04, 0.07, 0.02],
  room: 'office',
  seed: h,
  ...more,
})

/** The window in the zinc of a gable: one large pane over a low pair. */
const ATTIC: Grid = { ...win(2.25), w: 1.05, cols: [[0, [[0.72, 'glass'], [0, 'glass']]]], deep: 0.26, side: CLAD, sill: CLAD, seed: 9 } // prettier-ignore

export function no40(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    { f, L } = line(A, B, Z),
    /** A point by its place along the front, its depth behind it and its height. */
    P = (u: number, s: number, v: number): V3 => f.at(u, v, -s),
    /** The east end is cut off at an angle. */
    end = (s: number) => L + (27.1 - L) * (s / 12.9),
    up = hang(win(1.55), fine),
    tall = hang(win(2.4, { sill: undefined, ledge: undefined }), fine),
    small = hang(win(1.5), fine)
  out.hit.solid = true

  // ---- the street front
  const axes = [0, 1, 2, 3].flatMap(k => [1.4, 2.87, 4.34].map(u => u + k * 5.26)),
    door = gap(0.5, 0.15, 4.45, 2.78)
  skin(out, f, rect(0, -1.2, L, WALL), BRICK, [...up(axes, [4.57, 7.68]), ...tall(axes.slice(3), [0.36]), door], fine, 0, 0.14)
  bump(out, f, 0, -1.2, 0.5, WALL)
  bump(out, f, 4.45, -1.2, L, WALL)
  bump(out, f, 0.5, 2.78, 4.45, WALL)
  {
    const b = recess(out, f, 0.5, 0.15, 4.45, 2.78, 1.5, BRICK, { mat: 'stone', tint: '#8f8c84' }, { mat: 'plaster', tint: '#c9c8c2' })
    out.hit.face([b.at(0, 0), b.at(3.95, 0), b.at(3.95, 2.63), b.at(0, 2.63)], 'plain')
    b.panel(m, 0, 0, 3.95, 2.63, 0.0, BRICK)
    out.on(b, gridAt({ w: 2.35, h: 2.5, cols: [[1.15, [[2.1, 'wood'], [0, 'glass']]], [0, [[0.5, 'glass'], [0.5, 'glass'], [0.5, 'glass'], [0.5, 'glass'], [0, 'glass']]]], frame: FRAME, door: { mat: 'paint', tint: '#d9dad6' }, e: 0.08, deep: -0.03, side: FRAME, leaf: 'flat', room: 'hall', seed: 4 }, fine)(0, 0).part, 1.1, 0) // prettier-ignore
    if (fine) {
      // six small panes in the door, letter boxes beside it
      for (let i = 0; i < 6; i++) b.block(m, 1.36 + (i % 3) * 0.17, 1.55 + (i > 2 ? 0.17 : 0), 1.46 + (i % 3) * 0.17, 1.65 + (i > 2 ? 0.17 : 0), 0.0, 0.055, { mat: 'lacquer', tint: '#2c3034' }) // prettier-ignore
      b.block(m, 3.5, 0.95, 3.85, 1.55, 0, 0.09, { mat: 'metal', tint: '#b4b7b8' })
      for (const v of [1.1, 1.25, 1.4]) b.block(m, 3.5, v - 0.005, 3.85, v + 0.005, 0, 0.095, { mat: 'paint', tint: '#6f7375' })
    }
    // a round step leads up to it
    const ring: V2[] = Array.from({ length: fine ? 17 : 7 }, (_, i) => {
      const t = (i / (fine ? 16 : 6)) * Math.PI
      return [2.5 - Math.cos(t) * 2.35, Math.sin(t) * 1.75]
    })
    const stone: Paint = { mat: 'concrete', tint: '#a8a399' }
    m.face([...ring].reverse().map(([u, d]) => f.at(u, 0.15, d)), stone) // prettier-ignore
    for (let i = 0; i + 1 < ring.length; i++) {
      const [p, q] = [ring[i], ring[i + 1]]
      m.face([f.at(p[0], -0.3, p[1]), f.at(q[0], -0.3, q[1]), f.at(q[0], 0.15, q[1]), f.at(p[0], 0.15, p[1])], stone)
    }
    f.block(out.hit, 0.6, -0.3, 4.4, 0.15, 0, 1.3, 'plain')
    // the roof over it: a thin sheet of metal, bent like a wing, that hangs on two rods
    const dark: Paint = { mat: 'metal', tint: '#6d7478' },
      n = fine ? 12 : 4,
      at = (i: number): V2 => {
        const t = (i / n) * 2 - 1
        return [2.55 + t * 2.75, 3.2 - 0.22 * t * t]
      }
    for (let i = 0; i < n; i++) {
      const [p, q] = [at(i), at(i + 1)]
      m.face([f.at(...p, 1.25), f.at(...q, 1.25), f.at(...q, 0), f.at(...p, 0)], dark)
      m.face([f.at(...p, 0), f.at(...q, 0), f.at(...q, 1.25), f.at(...p, 1.25)].map((c): V3 => [c[0], c[1], c[2] - 0.05]), dark) // prettier-ignore
      m.face([f.at(p[0], p[1] - 0.07, 1.25), f.at(q[0], q[1] - 0.07, 1.25), f.at(q[0], q[1] + 0.02, 1.25), f.at(p[0], p[1] + 0.02, 1.25)], EDGE) // prettier-ignore
    }
    for (const u of [1.3, 3.8]) tube(m, [f.at(u, 3.2, 1.05), f.at(u, 4.05, 0.02)], 0.02, 6, { mat: 'paint', tint: '#c4c6c5' })
  }
  if (fine) {
    foot(out, f, L)
    // two courses of brick stand out above the ground floor
    for (const v of [3.3, 3.46]) f.block(m, 5.2, v, L, v + 0.075, 0, 0.03, clinker('#563c3a'))
    f.block(m, 0, 3.46, 5.2, 3.535, 0, 0.03, clinker('#563c3a'))
    // the board with the names of the offices, left empty
    f.block(m, 4.55, 0.35, 5.35, 2.95, 0.04, 0.1, { mat: 'metal', tint: '#8d9497' })
    for (const u of [4.62, 4.98]) for (let v = 1.05; v < 2.2; v += 0.24) f.block(m, u, v, u + 0.3, v + 0.17, 0.1, 0.108, { mat: 'paint', tint: '#c9cbc9' }) // prettier-ignore
    for (const u of [10.85, 16.1]) {
      pipe(out, f, u, WALL - 0.05, 0.1, 0.1, PIPE)
      f.block(m, u - 0.075, WALL - 0.2, u + 0.075, WALL - 0.02, 0, 0.16, PIPE)
    }
    for (const u of [3.6, 8.1, 13.4, 18.65]) f.block(m, u - 0.1, 10.1, u + 0.1, 10.28, 0, 0.02, { mat: 'metal', tint: '#85837d' })
  }

  // ---- the other walls, and the profile of the roof in the gables
  const gable = (w: number, at = S3): V2[] => [[0, WALL], [S1 - 0.35, WALL], [S1 - 0.35, MID + 0.15], [S2, MID + 0.15], [at, TOP + 0.12], [w - S2, MID + 0.15], [w - S1 + 0.35, MID + 0.15], [w - S1 + 0.35, WALL], [w, WALL]], // prettier-ignore
    side = (a: V2, b: V2, top: readonly V2[], list: (L: number) => Opening[], from = 0, attic = 0, low = -1.8) => {
      const s = line(a, b, Z),
        M = MID + 0.15,
        // the brick ends level above the eaves; what is left under the slope is clad with zinc
        brick = top.map(([u, v]): V2 => [u, Math.min(v, M)])
      // `from`: a plain piece at a sharp corner, where the dark sheet behind a wall would come out on the other side
      if (from) s.f.panel(m, 0, low, from, WALL, 0, BRICK)
      skin(out, s.f, [[from, low], [s.L, low], ...[...brick].reverse().map(([u, v]): V2 => [Math.max(from, u), v])], BRICK, list(s.L), fine, 0, 0.14) // prettier-ignore
      bump(out, s.f, 0, low, s.L, WALL)
      if (fine) foot(out, s.f, s.L)
      // a strip of zinc lies on every wall
      brick.forEach((p, i) => {
        const q = brick[i + 1]
        if (!q || q[0] - p[0] < 0.05) return
        coping(out, s.f, [p, q], -0.36, 0.05, 0.07, EDGE)
        // the stubs beside the gutters are as thick as the wall
        if (p[1] >= M && top[i][1] <= M && top[i + 1][1] <= M) s.f.block(m, p[0], WALL, q[0], M, -0.36, -0.004, BRICK)
      })
      const hi = top.map((c, k) => (c[1] > M + 0.01 ? k : -1)).filter(k => k >= 0)
      if (!hi.length) return
      const [k0, k1] = [hi[0], hi[hi.length - 1]],
        roof = top.slice(Math.max(0, k0 - 1), k1 + 2),
        pane: V2[] = [[roof[0][0], M], [roof[roof.length - 1][0], M], ...[...roof].reverse().filter(c => c[1] > M + 0.01)], // prettier-ignore
        high = (u: number) => {
          const k = Math.max(1, roof.findIndex(c => c[0] >= u)),
            [[x0, y0], [x1, y1]] = [roof[k - 1], roof[k]] // prettier-ignore
          return y0 + ((y1 - y0) * (u - x0)) / (x1 - x0)
        }
      // `attic`: where the ridge ends, with a window deep in the zinc and a round vent over it
      skin(out, s.f, pane, CLAD, attic ? [gridAt(ATTIC, fine)(attic - 0.45, 13.58)] : [], fine, -0.04, 0)
      for (let k = 1; k < roof.length; k++) bar(m, s.f, [roof[k - 1][0], roof[k - 1][1] - 0.1], [roof[k][0], roof[k][1] - 0.1], 0.18, -0.4, 0.05, EDGE)
      if (!fine) return
      // the standing seams
      for (let u = pane[0][0] + 0.4; u < pane[1][0] - 0.2; u += 0.53) {
        const over = attic && u > attic - 0.5 && u < attic + 0.65,
          v1 = high(u) - 0.12
        if (v1 < M + 0.25) continue
        s.f.block(m, u - 0.012, M + 0.07, u + 0.012, over ? 13.55 : v1, -0.04, -0.012, CLAD)
        if (over) s.f.block(m, u - 0.012, 15.86, u + 0.012, v1, -0.04, -0.012, CLAD)
      }
      if (!attic) return
      s.f.block(m, attic + 0.045, 13.66, attic + 0.105, 14.3, -0.24, -0.18, FRAME)
      const vent = (e: number, d: number, p: Paint) =>
        m.face(Array.from({ length: 20 }, (_, k) => s.f.at(attic + 0.08 + e * Math.cos((k * Math.PI) / 10), 16.63 + e * Math.sin((k * Math.PI) / 10), d)), p) // prettier-ignore
      vent(0.33, -0.01, CLAD)
      vent(0.29, -0.005, { mat: 'paint', tint: '#3b3d3e' })
    },
    q = (u: number, s: number): V2 => [f.at(u, 0, -s)[0], f.at(u, 0, -s)[1]],
    level = (l: number): V2[] => [[0, WALL], [l, WALL]] // prettier-ignore
  // the gable to Richard-Schirrmann-Weg: blank brick, and in its middle the glazed stairs, which widen to a band of windows below the zinc
  {
    const l = 14.02,
      k = l / 12.9,
      top = gable(12.9).map(([s, v]): V2 => [s * k, v]),
      band = (flip: boolean) => {
        const cols: Grid['cols'] = [[1.0, [[0, 'glass']]], [0, [[0, 'solid']]]] // prettier-ignore
        return gridAt({ ...win(1.72), w: 1.76, cols: flip ? [...cols].reverse().map((c, i): Grid['cols'][number] => [i ? 1.0 : 0, c[1]]) : cols, fill: FRAME }, fine) // prettier-ignore
      },
      pane: Grid['cols'][number] = [0, [[1.93, 'glass'], [0.9, 'solid'], [2.2, 'glass'], [0.9, 'solid'], [2.2, 'glass'], [0.9, 'solid'], [0.95, 'glass'], [0, 'glass']]], // prettier-ignore
      s = line(B, q(27.1, 12.9), Z),
      // the three pieces share one opening in the shape of a T: as three, side by side, they would leave slivers of brick
      glazed = (): Opening => {
        const part = new Part(),
          g = new Face([0, 0, 0], [0, -1, 0]),
          tall = gridAt({ ...win(11.65), w: 0.86, cols: [pane, pane], fill: FRAME, room: 'hall' }, fine)
        for (const o of [band(false)(0, 9.93), tall(1.76, 0), band(true)(2.62, 9.93)]) part.on(g, o.part, o.u, o.v)
        return { u: 5.0, v: 1.3, part, ring: (h, u, v) => [[1.76, 0], [2.62, 0], [2.62, 9.93], [4.38, 9.93], [4.38, 11.65], [0, 11.65], [0, 9.93], [1.76, 9.93]].map(([a, b]) => h.at(u + a, v + b)) } // prettier-ignore
      }
    side(B, q(27.1, 12.9), top, () => [glazed()], 0, 7.11)
    // posts cover the joints between the three pieces
    if (fine) for (const u of [6.76, 7.62]) s.f.block(m, u - 0.035, 11.23, u + 0.035, 12.95, -0.2, -0.06, FRAME)
  }
  side(q(27.1, 12.9), q(19.55, 12.9), level(7.55), () => [...small([1.6, 3.4, 5.2], [1.45, 4.6, 7.7])], 0.16)
  side(q(19.55, 12.9), q(19.4, 19.9), [[0, TOP - 0.5], ...gable(12.9, 6.35).filter(p => p[0] >= 6).map(([s, v]): V2 => [s - 5.9, v])], () => small([2.4, 4.6], [1.45, 4.6, 7.7])) // prettier-ignore
  side(q(19.4, 19.9), q(-7.05, 19.9), level(26.45), () => small([1.6, 3.1, 4.6, 7.2, 8.7, 10.2, 12.8, 14.3, 15.8, 18.4, 19.9, 21.4, 24, 25.3].slice(0, 13), [1.45, 4.6, 7.7])) // prettier-ignore
  side(q(-7.05, 19.9), q(-7.05, 7), gable(12.9), () => small([2.2, 4.6, 8.3, 10.7], [1.45, 4.6, 7.7]), 0, 6.4)
  side(q(-7.05, 7), q(0, 7), level(7.05), () => small([1.5, 3.5, 5.5], [1.45, 4.6, 7.7]))
  side(q(0, 7), A, [[0, TOP - 0.45], ...gable(13.1).filter(p => p[0] <= 7).map(([s, v]): V2 => [7 - s, v]).reverse()], () => small([1.9, 4.9], [1.45, 4.6, 7.7])) // prettier-ignore
  coping(out, f, level(L), -0.4, 0.06, 0.1, EDGE)
  // the gutter hangs in front of the wall of zinc: from the street a dark line between the coping and the slope
  tube(m, [P(0.3, S1 - 0.14, MID - 0.08), P(end(S1) - 0.3, S1 - 0.14, MID - 0.08)], 0.06, fine ? 8 : 4, GUTTER)
  // blinds of white slats, let down as on the day of the photo
  if (fine) {
    const blind = (h: number) => {
      const p = new Part(),
        g = line([0, 0], [1, 0], 0).f
      for (let v = -0.06; v > -h; v -= 0.075) p.m.face([g.at(-0.42, v - 0.05, 0), g.at(0.42, v - 0.05, 0), g.at(0.42, v, -0.03), g.at(-0.42, v, -0.03)], SILL) // prettier-ignore
      g.block(p.m, -0.42, -h - 0.03, 0.42, -h, -0.04, 0.005, SILL)
      return p
    }
    const [whole, most, some] = [blind(1.4), blind(1.1), blind(0.55)]
    axes.forEach((u, i) => {
      const k = [whole, most, most, whole, most, whole, whole, some, null, most, whole, null][i]
      if (k) out.on(f, k, u, 4.57 + 1.55, -0.07)
    })
    for (const [i, k] of [[2, whole], [3, some], [9, some]] as const) out.on(f, k, axes[i], 7.68 + 1.55, -0.07) // prettier-ignore
    for (const [i, k] of [[6, most], [7, whole], [9, most]] as const) out.on(f, k, axes[i], 0.36 + 2.4, -0.07) // prettier-ignore
  }

  // ---- the roof: trough, wall of zinc, flat strip, slope
  const plane = (pts: V3[], p: Paint, ribs?: [V3, V3]) => {
      m.face(pts, p)
      if (fine && ribs) seams(m, pts, ribs[0], ribs[1], 0.58, SEAM)
    },
    // one long side: `s` turns a distance from the eaves into a depth, `l` and `r` say where the plane ends at that depth
    half = (s: (k: number) => number, l: (d: number) => number, r: (d: number) => number, back: boolean, ridge = S3) => {
      const strip = (k0: number, v0: number, k1: number, v1: number, p: Paint, ribs = false) => {
        const [d0, d1] = [s(k0), s(k1)],
          ring: V3[] = [P(l(d0), d0, v0), P(r(d0), d0, v0), P(r(d1), d1, v1), P(l(d1), d1, v1)]
        plane(back ? [...ring].reverse() : ring, p, ribs ? [ring[0], ring[1]] : undefined)
      }
      strip(0.3, LOW, S1, LOW, TROUGH)
      strip(S1, LOW, S1 + 0.001, MID - 0.12, ROOF)
      strip(S1 - 0.1, MID - 0.12, S1 - 0.1 + 0.001, MID, EDGE)
      strip(S1 - 0.1, MID, S2, MID + 0.08, ROOF, true)
      strip(S2, MID + 0.08, ridge, TOP, ROOF, true)
    },
    zero = () => 0
  half(k => k, zero, end, false)
  half(k => 12.9 - k, () => 19.55, end, true, 12.9 - S3) // prettier-ignore
  half(k => 19.9 - k, () => -7.05, () => 19.5, true, 19.9 - 13.35) // prettier-ignore
  half(k => 7 + k, () => -7.05, zero, false, 6.35) // prettier-ignore
  // the valley between the two ridges
  const V = 10.0,
    DEEP = 13.4
  plane([P(0, S3, TOP), P(19.55, S3, TOP), P(19.55, V, DEEP), P(0, V, DEEP)], ROOF, [P(0, S3, TOP), P(19.55, S3, TOP)])
  plane([P(0, V, DEEP), P(0, 13.35, TOP), P(19.55, 13.35, TOP), P(19.55, V, DEEP)].reverse(), ROOF, [P(0, V, DEEP), P(19.55, V, DEEP)])
  // the gable walls that look into it
  const inner = (pts: V3[]) => m.face(pts, BRICK)
  inner([P(19.5, 9.5, MID), P(19.5, 13.4, MID - 2), P(19.5, 13.4, TOP), P(19.5, V, DEEP)])
  inner([P(0, S3, TOP), P(0, 7.0, LOW), P(0, V, LOW), P(0, V, DEEP)])
  for (const [u0, u1, s] of [
    [0, 1, S3],
    [0, 1, 13.35],
  ] as const) {
    // prettier-ignore
    const [a, b] = s === S3 ? [u0, end(S3)] : [-7.05, 19.5 * u1]
    tube(m, [P(a, s, TOP), P(b, s, TOP)], 0.06, fine ? 6 : 4, { mat: 'metal', tint: '#5d6265' })
  }
  // the well: a flat roof between the slopes, with lights and machines
  {
    const c = [P(3, 7.6, WELL), P(17.2, 7.6, WELL), P(17.2, 12.3, WELL), P(3, 12.3, WELL)]
    m.face(c, TROUGH)
    for (const [u, flip] of [
      [3, false],
      [17.2, true],
    ] as const) {
      // prettier-ignore
      const t = [P(u, 12.3, WELL), P(u, 7.6, WELL), P(u, V, DEEP)]
      m.face(flip ? t.reverse() : t, ROOF)
    }
    const turn = Math.atan2(B[1] - A[1], B[0] - A[0])
    for (const [x, y, w, h] of [
      [18.1, 31.1, 1.3, 0.5],
      [19.5, 31.5, 0.9, 0.9],
      [20.3, 32.8, 0.7, 0.5],
      [14.5, 28.3, 1.2, 0.5],
      [15.5, 29.4, 0.7, 0.8],
      [13.4, 26.3, 1.2, 0.5],
      [10.1, 26.0, 1.1, 0.5],
      [11.5, 25.0, 0.9, 0.5],
    ])
      // prettier-ignore
      box(m, [x, y, Z + WELL], w, w, h, turn, { mat: 'paint', tint: '#cfd1cf' })
  }
  const tan = (TOP - MID - 0.08) / (S3 - S2),
    eave = MID + 0.08 - S2 * tan
  for (const [u, s] of [[10.5, 3.75], [12.5, 3.75], [17.75, 3.75], [7.0, 3.75]].slice(0, 3)) roofWindow(out, f, u, s, eave, tan, 0.95, 1.2) // prettier-ignore

  // ---- the low glazed room at the back
  {
    const ring: V2[] = [[9.2, 37.0], [7.2, 39.9], [10.7, 43.7], [15.5, 45.7], [17.5, 42.8]] // prettier-ignore
    ring.forEach((b, i) => {
      if (i === 4) return
      const s = line(ring[(i + 1) % 5], b, Z),
        n = Math.max(2, Math.round(s.L / 1.2))
      skin(out, s.f, rect(0, -1.8, s.L, 3.5), BRICK, [gridAt(win(2.5, { w: s.L - 0.4, cols: Array.from({ length: n }, () => [0, [[2.0, 'glass'], [0, 'glass']]] as Grid['cols'][number]), sill: undefined, ledge: undefined }), fine)(0.2, 0.6)], fine, 0, 0.1) // prettier-ignore
      bump(out, s.f, 0, -1.8, s.L, 3.5)
    })
    flat(out, ring, Z + 3.6, { deck: TROUGH, rim: EDGE, h: 0.15, w: 0.3, over: 0.25, drop: 0.14 }, fine)
  }
  return out
}
