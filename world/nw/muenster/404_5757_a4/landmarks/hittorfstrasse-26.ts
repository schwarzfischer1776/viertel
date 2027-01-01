// Hittorfstraße 26: a strict house of brown clinker (about 1910) with double and triple windows behind stone mullions, flat strips of brick
// between them and a tiled mansard with three round white dormers.
//
// MEASURED: outline and roof from the survey and the surface model; the front on a photo of 2019 taken almost square to it, about 5 cm.
// LEFT OUT: the reliefs between the floors, on the strips and over the door. Whoever made them is not named anywhere, so the stones are plain.
import type { Opening } from '../../../../../kit/classical.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import {
  BARE,
  body,
  box2,
  bump,
  chimney,
  clinker,
  foot,
  gap,
  grid,
  house,
  line,
  number,
  odd,
  pipe,
  recess,
  rect,
  roofOver,
  skin,
  windows,
  type Win,
} from './fronts.ts'
import { bow, cutout, roundDormer, trim } from './stuck.ts'

const Z = 62.41,
  { f } = line([156.83, 67.42], [162.75, 57.85], Z),
  R = 10.36,
  TINT = '#6f5f58',
  BRICK = clinker(TINT),
  MIXED = ['#54403b', '#7f5f56', '#604842', '#876a60'] as const,
  STONE: Paint = { mat: 'stone', tint: '#a8a294' },
  PALE: Paint = { mat: 'stone', tint: '#b3aa92' },
  TILE: Paint = { mat: 'roof-tile', tint: '#853c2d' },
  WHITE: Paint = { mat: 'paint', tint: '#deded9' },
  DARK: Paint = { mat: 'paint', tint: '#3a3633' }

/** Windows side by side in one frame of stone, its mullions set with a row of beads. `cols`: openings from u to u. */
function bank(
  m: Mesh,
  f: Face,
  cols: readonly V2[],
  v0: number,
  v1: number,
  fine: boolean,
  more: Partial<Win> = {},
): { shut: (n: number) => Opening[] } {
  const a = cols[0][0] - 0.21,
    b = cols[cols.length - 1][1] + 0.21
  if (fine) {
    f.block(m, a, v0 - 0.2, b, v0, 0, 0.05, STONE)
    f.block(m, a, v1, b, v1 + 0.26, 0, 0.05)
    f.block(m, a, v1 + 0.26, b, v1 + 0.31, 0, 0.08)
    const posts: V2[] = [[a, cols[0][0]], ...cols.slice(1).map((c, i): V2 => [cols[i][1], c[0]]), [cols[cols.length - 1][1], b]]
    for (const [p, q] of posts) {
      f.block(m, p, v0, q, v1, -0.12, 0.05, STONE)
      // beads along both edges that face a window
      for (const e of [p, q])
        if (e !== a && e !== b)
          for (let v = v0 + 0.08; v < v1 - 0.05; v += 0.11)
            f.block(m, e === p ? e : e - 0.035, v, e === p ? e + 0.035 : e, v + 0.055, 0.05, 0.075)
    }
  } else f.panel(m, a, v0 - 0.2, b, v1 + 0.3, 0.015, STONE)
  return {
    shut: n =>
      cols.map(([p, q]) =>
        windows(
          {
            w: q - p,
            h: v1 - v0,
            sashes: [1],
            light: 0.62,
            bars: [1, 1],
            frame: '#ecebe7',
            e: 0.055,
            deep: 0.16,
            side: STONE,
            sill: null,
            shutter: '#dcddd9',
            ...more,
          },
          fine,
        )((p + q) / 2, v0, n),
      ),
  }
}

export function no26(fine: boolean) {
  const p = (u: number, d: number): V2 => [f.at(u, 0, d)[0], f.at(u, 0, d)[1]],
    out = house(
      body(
        'h26',
        f,
        box2(0.04, 0, R, -14.6),
        roofOver(
          [0.04, R, 0, -14.6],
          [
            { v: 9.2, in: [0, 0, 0, 0] },
            { v: 9.75, in: [0.32, 0.32, 0.32, 0.32] },
            { v: 12.65, in: [0.92, 0.92, 0.92, 0.92] },
            { v: 16.2, in: [4.3, 4.6, 4, 4] },
          ],
          { from: 4.2, to: 6.2, d: -7.2, v: 16.35 },
        ),
      ),
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: TILE,
        eave: 0.02,
        verge: 0,
        floors: 2,
        lift: 1.7,
        ground: 3.5,
        storey: 3.6,
        wear: 0.9,
        win: { frame: '#e9e9e4', w: 1.1, h: 2, sashes: 2, transom: 0.7, bars: [1, 1] },
      },
      [[p(0.04, 0), p(R, 0)]],
      fine,
    ),
    m = out.m,
    T: readonly V2[] = [
      [1.27, 1.85],
      [2.03, 2.89],
      [3.07, 3.65],
    ],
    D: readonly V2[] = [
      [5.7, 6.46],
      [6.72, 7.52],
    ],
    S: readonly V2[] = [[9.06, 9.53]],
    up = [
      bank(m, f, T, 6.18, 8.26, fine),
      bank(m, f, D, 6.14, 8.2, fine),
      bank(m, f, S, 6.08, 8.1, fine, { bars: [2, 3], lights: [2, 2] }),
    ],
    low = [bank(m, f, T, 2.34, 4.56, fine), bank(m, f, D, 2.34, 4.54, fine), bank(m, f, S, 3.45, 4.5, fine, { light: 0 })],
    cell = windows(
      {
        w: 0.95,
        h: 0.72,
        sashes: [0.5, 0.5],
        lattice: [0.18, 0.28],
        frame: '#3c3d3c',
        e: 0.04,
        deep: 0.16,
        side: STONE,
        sill: null,
        room: 'dark',
      },
      fine,
    ),
    // the door under its round arch
    C = 9.53,
    H = 0.55,
    SP = 2.34,
    arch: V2[] = [
      [C - H, 0.3],
      [C + H, 0.3],
      ...bow(C - H, C + H, H * 0.999, 10)
        .reverse()
        .map(([u, d]): V2 => [u, SP + d]),
    ],
    holes = [
      ...up[0].shut(0),
      ...up[1].shut(0),
      ...up[2].shut(0),
      ...low[0].shut(0.86),
      ...low[1].shut(0),
      ...low[2].shut(0),
      cell(2.5, 0.32),
      cell(6.6, 0.32),
      fine ? cutout(arch) : gap(C - H, 0.3, C + H, SP + 0.5),
    ]
  skin(out, f, rect(0.04, -0.6, R, 9.2), BRICK, holes, fine, 0, 0.35)
  bump(out, f, 0.04, -0.6, R, 9)
  // strips of brick, a square stone at the head of each
  for (const [a, b] of [
    [0.06, 0.6],
    [4.36, 4.84],
    [8.44, 8.86],
    [9.86, 10.3],
  ]) {
    f.block(m, a, a > 8 ? 3.25 : 1.62, b, 8.35, 0, 0.055, BRICK)
    f.block(m, a + 0.02, 8.35, b - 0.02, 8.82, 0, 0.06, PALE)
    f.block(m, a, 8.82, b, 8.88, 0, 0.06, BRICK)
    if (fine) f.block(m, a + 0.09, 8.42, b - 0.09, 8.75, 0.06, 0.085, PALE)
  }
  if (fine) {
    odd(out, f, [0.6, 1.7, 4.36, 8.7], holes, 0.22, MIXED)
    odd(out, f, [4.84, 1.7, 8.44, 8.7], holes, 0.22, MIXED)
    for (const u of [1.55, 2.47, 3.4, 5.78, 6.7, 7.6, 9.44]) {
      f.block(m, u - 0.28, 5.1, u + 0.28, 5.68, 0, 0.03, PALE)
      f.block(m, u - 0.2, 5.18, u + 0.2, 5.6, 0.03, 0.045, PALE)
    }
    f.block(m, 0.04, 1.42, 8.66, 1.62, 0, 0.07, STONE)
    for (const u of [2.5, 6.6])
      for (const [a, b, c, d] of [
        [-0.65, 0.12, -0.475, 1.24],
        [0.475, 0.12, 0.65, 1.24],
        [-0.65, 1.04, 0.65, 1.24],
        [-0.65, 0.12, 0.65, 0.32],
      ])
        f.block(m, u + a, b, u + c, d, 0, 0.05, STONE)
    // portal
    const back = recess(out, f, C - H, 0.3, C + H, SP + H, 0.55, STONE, { mat: 'stone', tint: '#8f8c84' })
    out.on(
      back,
      grid(
        {
          w: 2 * H,
          h: 2.05,
          cols: [[0, [[0, 'wood']]]],
          frame: { mat: 'wood', tint: '#3c231b' },
          e: 0.07,
          deep: -0.02,
          side: STONE,
          door: { mat: 'wood', tint: '#43271e' },
          leaf: 'panels',
          room: 'hall',
          hand: 1,
        },
        true,
      ),
      0,
      0,
      0,
    )
    back.block(m, 0, 2.05, 2 * H, 2.2, 0, 0.12, STONE)
    back.panel(m, 0, 2.2, 2 * H, SP + H - 0.3, 0.05, PALE)
    frameArch(m, f, C, SP, H, 0.34)
    f.block(m, C - 0.95, 0, C + 0.95, 0.3, 0, 0.42, { mat: 'stone', tint: '#96928a' })
    number(out, f, 8.26, 2.62, '26')
    foot(out, f, 8.6, 0.5)
    pipe(out, f, 10.42, 9, 0, 0.3, DARK)
  }
  // cornice: teeth under a slab of pale stone
  trim(
    out,
    f,
    [
      [0.04, 0],
      [R, 0],
    ],
    8.88,
    [
      [0, 0],
      [0.06, 0.02],
      [0.08, 0.1],
      [0.32, 0.13],
      [0.36, 0.25],
      [0.36, 0.3],
      [0, 0.32],
    ],
    STONE,
    fine,
  )
  if (fine) for (let u = 0.1; u < R - 0.06; u += 0.095) f.block(m, u, 8.93, u + 0.05, 9.0, 0, 0.27, STONE)
  trim(
    out,
    f,
    [
      [0.04, 0],
      [R, 0],
    ],
    9.16,
    [
      [0.34, 0],
      [0.38, -0.03],
      [0.46, -0.02],
      [0.5, 0.05],
      [0.5, 0.14],
      [0.3, 0.16],
    ],
    DARK,
    fine,
  )
  for (const u of [2.5, 5.24, 7.92])
    roundDormer(
      out,
      f,
      {
        u,
        w: 1.36,
        v0: 9.95,
        v1: 12.15,
        back: v => -0.32 - (v - 9.75) * 0.207,
        front: WHITE,
        cheek: { mat: 'roof-slate', tint: '#45413f' },
        e: 0.22,
      },
      fine,
    )
  // the tiles reach over the cornice
  {
    const q = (u: number, v: number, d: number) => f.at(u, v, d)
    m.face([q(-0.3, 9.24, 0.4), q(R + 0.3, 9.24, 0.4), q(R, 9.62, -0.24), q(0.04, 9.62, -0.24)], TILE)
    m.face([q(-0.3, 9.24, 0.4), q(0.04, 9.62, -0.24), q(0.04, 9.24, -0.24)], TILE)
  }
  // the narrow piece towards no. 24
  f.block(m, R, -0.6, 11.22, 9.1, -14, -0.12, BRICK)
  f.block(m, R, 9.1, 11.26, 9.22, -14, -0.06, { mat: 'concrete', tint: '#8f8a80' })
  f.block(out.hit, R, -0.6, 11.22, 9.1, -14, -0.12, 'plain')
  const turn = Math.atan2(f.t[1], f.t[0])
  for (const [u, d] of [
    [0.7, -6],
    [9.7, -7.4],
  ]) {
    const [x, y] = f.at(u, 0, d)
    chimney(out, x, y, Z + 12.5, Z + 17, 0.95, 0.55, turn, clinker('#604c48'))
  }
  return out
}
/** Jambs and arch of the portal in stone, with a beaded edge. */
function frameArch(m: Mesh, f: Face, c: number, sp: number, r: number, e: number) {
  const n = 14,
    at = (i: number, k: number, d: number) => f.at(c + Math.cos((i / n) * Math.PI) * k, sp + Math.sin((i / n) * Math.PI) * k, d)
  // square head with the arch cut out
  for (let i = 0; i < n; i++) {
    const s = (j: number): V2 => {
      const a = (j / n) * Math.PI,
        [x, y] = [Math.cos(a), Math.sin(a)],
        k = Math.min((r + e) / Math.max(1e-6, Math.abs(x)), (r + 0.3) / Math.max(1e-6, y))
      return [c + x * k, sp + y * k]
    }
    const [p, q] = [s(i), s(i + 1)]
    m.face([at(i, r, 0.06), f.at(p[0], p[1], 0.06), f.at(q[0], q[1], 0.06), at(i + 1, r, 0.06)], STONE)
    m.face([at(i, r, -0.5), at(i, r, 0.06), at(i + 1, r, 0.06), at(i + 1, r, -0.5)], STONE)
    m.face([at(i, r + 0.13, 0.085), at(i, r + 0.2, 0.085), at(i + 1, r + 0.2, 0.085), at(i + 1, r + 0.13, 0.085)], STONE)
  }
  for (const s of [-1, 1]) f.block(m, Math.min(c + s * r, c + s * (r + e)), 0, Math.max(c + s * r, c + s * (r + e)), sp, 0, 0.06, STONE)
  f.block(m, c - r - e, sp + r + 0.24, c + r + e, sp + r + 0.32, 0, 0.1, STONE)
}
