// Mensa am Aasee: the low white wing towards the lake. Its front steps twice: 31 cm back after the first three windows, 60 cm forward
// again before the last ones. On it lies the roof terrace, tiled black and white, behind a rail of steel and glass.
//
// MEASURED: the three pieces of the front laid flat with the nine cameras named in mensa-glas.ts (n26a 13, 15, 17, 20, 23), two pictures
// for each, which agree to 2 to 8 cm; how far they step from the width of the sides one sees at a slant. Ramp, stairs and railings stand
// free before the wall and were measured there and reckoned back, to about 15 cm. The terrace: aerial picture and surface model.
import type { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { type Face, tube } from '../../../../../kit/shapes.ts'
import { bar, bump, DARK, gap, grid, recess, rect, skin, step, type Win, windows } from './fronts.ts'
import { dim, P, Q, STEEL, wall, ZERO } from './mensa-glas.ts'
import { ground } from './plans.ts'

const WHITE: Paint = { mat: 'plaster', tint: '#e0dde3' },
  SAND: Paint = { mat: 'dressed', tint: '#a98f6d' },
  SLAB: Paint = { mat: 'stone', tint: '#b19a78' },
  DIM: Paint = { mat: 'concrete', tint: '#5f5d59' },
  TREAD: Paint = { mat: 'concrete', tint: '#54534f' },
  COPING: Paint = { mat: 'metal', tint: '#8a8378' },
  FLOOR = 63

const lamp = (out: Part, f: Face, u: number, v: number) => {
  // a short tube of steel that shines up and down the wall
  tube(out.m, [f.at(u, v - 0.1, 0.1), f.at(u, v + 0.1, 0.1)], 0.055, 8, { mat: 'metal', tint: '#a8acac' }, true)
  f.block(out.m, u - 0.03, v - 0.03, u + 0.03, v + 0.03, 0, 0.07, STEEL)
}
/** A strip of wall with its plinth, its openings and the metal on its top. */
function piece(
  out: Part,
  a: V2,
  b: V2,
  top: number,
  list: Parameters<typeof skin>[4],
  plinth: readonly (readonly [number, number, number, Paint])[],
  fine: boolean,
) {
  const { f, L } = wall(a, b, ZERO),
    m = out.m
  skin(out, f, rect(0, 0.9, L, top), WHITE, list, fine, 0, 0.45)
  for (const [u0, u1, v, p] of plinth) f.block(m, u0, -0.5, u1, v, -0.05, 0.035, p)
  f.block(m, -0.03, top, L + 0.03, top + 0.035, -0.4, 0.045, COPING)
  f.panel(m, 0, top - 0.02, L, top, 0.046, { mat: 'metal', tint: '#6f695f' })
  bump(out, f, 0, -0.5, L, top)
  return f
}
/** Rail of bright steel on short brackets, sheets of glass below it. */
function rail(out: Part, a: V2, b: V2, top: number, high: number, fine: boolean) {
  const { f, L } = wall(a, b, ZERO),
    m = out.m,
    n = Math.round(L / 1.45)
  tube(m, [f.at(0, high, -0.24), f.at(L, high, -0.24)], fine ? 0.028 : 0.04, fine ? 8 : 4, { mat: 'metal', tint: '#d2d5d5' }, true)
  for (let i = 0; fine && i <= n; i++) {
    const u = Math.min(L - 0.03, Math.max(0.03, (i * L) / n))
    m.paint({ mat: 'paint', tint: '#70757a' })
    // a plate that narrows towards the rail
    for (const e of [-0.006, 0.006]) {
      const q = [f.at(u + e, top, -0.1), f.at(u + e, top, -0.34), f.at(u + e, high - 0.02, -0.3), f.at(u + e, high - 0.02, -0.18)]
      m.face(e < 0 ? q : q.reverse())
    }
    if (i < n) {
      const w = ((i + 1) * L) / n
      out.clear.face(
        [
          f.at(u + 0.05, top + 0.05, -0.27),
          f.at(w - 0.05, top + 0.05, -0.27),
          f.at(w - 0.05, high - 0.07, -0.27),
          f.at(u + 0.05, high - 0.07, -0.27),
        ],
        {
          mat: 'plain',
          tint: '#c4d2ce',
        },
      )
    }
  }
}

export function wing(out: Part, fine: boolean) {
  const m = out.m
  m.solid = false
  m.wear = 0.35 // the render is fresh and clean
  const win = (h: number, w = 1.27): Win => ({
      w,
      h,
      sashes: [0.5, 0.5],
      light: 1.02,
      frame: '#d3d3ce',
      e: 0.045,
      deep: 0.27,
      side: { mat: 'plaster', tint: '#d6d5d0' },
      sill: SLAB,
      ledge: [0.06, 0.16, 0.04],
      room: 'dark',
    }),
    hung = (h: number) => {
      const o = windows(win(h), fine)
      return (u: number, v: number) => (fine ? dim(o(u, v)) : o(u, v))
    },
    e = hung(2.87),
    c = hung(2.78),
    w = hung(2.66),
    door = fine ? dim : <T>(o: T) => o,
    EAST = 5.6,
    MID = 5.56,
    WEST = 5.43

  // ---- first piece, next to the foyer
  const f1 = piece(
    out,
    [0, 0],
    [8.8, -0.3],
    EAST,
    [e(1.97, 1.08), e(4.37, 1.08), e(6.73, 1.08)],
    [
      [0, 7.35, 0.9, DIM],
      [7.35, 8.8, 1.06, SAND],
    ],
    fine,
  )
  // its narrow side beside the glass, which stands a foot behind it
  const side = wall([0, 0.6], [0, 0], ZERO)
  side.f.panel(m, 0, 0.9, side.L, EAST, 0, WHITE)
  side.f.panel(m, 0, -0.5, side.L, 0.9, 0.03, DIM)
  const turn = wall([8.8, -0.3], [8.8, 0], ZERO)
  turn.f.panel(m, 0, 0.3, turn.L, EAST, 0, WHITE)

  // ---- the middle, with the portal and the ramp
  const u0 = 0.98,
    u1 = 2.32,
    sill = 0.97,
    f2 = piece(
      out,
      [8.8, 0],
      [25.3, 0],
      MID,
      [gap(u0, sill, u1, 4), c(5.11, 1.06), c(8.6, 1.06), c(12.12, 1.06), c(15.6, 1.06)],
      [
        [0, u0, 1.02, SAND],
        [u1, 16.5, 1.02, SAND],
      ],
      fine,
    )
  f2.panel(m, u0, 4.02, u1, MID - 0.06, 0.012, { mat: 'plaster', tint: '#85847f' })
  if (fine) {
    const back = recess(out, f2, u0, sill, u1, 4, 1.15, { mat: 'plaster', tint: '#55534f' }, TREAD)
    out.on(
      back,
      dim({
        part: grid(
          {
            w: u1 - u0,
            h: 4 - sill,
            cols: [
              [
                0.22,
                [
                  [2.2, 'glass'],
                  [0, 'glass'],
                ],
              ],
              [
                0,
                [
                  [2.2, 'leaf'],
                  [0, 'glass'],
                ],
              ],
            ],
            frame: DARK,
            e: 0.05,
            deep: 0.04,
            side: DARK,
            room: 'dark',
            hand: -1,
          },
          fine,
        ),
      }).part,
      0,
      0,
    )
  } else f2.panel(m, u0, sill, u1, 4, 0.02, { mat: 'plain', tint: '#242424' })
  ramp(out, f2, sill, fine)

  // ---- the last piece, and the door beside the glass box
  const f3 = piece(
    out,
    [25.3, -0.62],
    [35.5, -0.66],
    WEST,
    [
      w(2.33, 1.08),
      w(5, 1.08),
      door({
        u: 7.04,
        v: 1.06,
        part: grid(
          {
            w: 1.25,
            h: 2.69,
            cols: [
              [
                0,
                [
                  [2.15, 'leaf'],
                  [0, 'glass'],
                ],
              ],
            ],
            frame: { mat: 'paint', tint: '#b9bab5' },
            e: 0.07,
            deep: 0.27,
            side: { mat: 'plaster', tint: '#d6d5d0' },
            room: 'dark',
            hand: -1,
          },
          fine,
        ),
        ring: (f, u, v) => rect(u, v, u + 1.25, v + 2.69).map(q => f.at(q[0], q[1])),
      }),
    ],
    [[0, 9.9, 0.9, DIM]],
    fine,
  )
  const back = wall([25.3, 0], [25.3, -0.62], ZERO)
  back.f.panel(m, 0, 0.9, back.L, WEST, 0, WHITE)
  back.f.panel(m, 0, -0.5, back.L, 0.9, 0.02, DIM)
  out.stain('ledge', back.f, 0, WEST - 1, back.L, WEST, 0.5)
  stairs(out, f3, fine)

  if (fine) {
    for (const [f, u, v] of [
      [f1, 0.72, 3.2],
      [f1, 5.6, 3.2],
      [f2, 6.85, 3.15],
      [f2, 13.9, 3.1],
      [f3, 3.78, 3.05],
      [f3, 9.15, 3.08],
    ] as const)
      lamp(out, f, u, v)
    // a case for the bill of fare beside the portal
    f2.block(m, 3.17, 2.15, 3.63, 2.62, 0, 0.07, DARK)
    f2.block(m, 3.25, 2.22, 3.55, 2.5, 0.07, 0.075, { mat: 'paint', tint: '#cfcfca' })
  }

  // ---- the terrace
  rail(out, [0.3, 0], [8.9, -0.3], EAST + 0.035, 6.07, fine)
  rail(out, [8.9, 0], [25.4, 0], MID + 0.035, 6.03, fine)
  rail(out, [25.4, -0.62], [35.6, -0.66], WEST + 0.035, 5.86, fine)
  const outline = [P(0.12, 0.05), P(8.8, -0.26), P(8.8, 0.04), P(25.3, 0.04), P(25.3, -0.58), P(35.6, -0.62), P(35.6, 7.2), P(0.25, 7.2)]
  const TILES: Paint = { mat: 'paving', tint: '#8f9493' }
  m.face(
    [...outline].map((q): V3 => [...q, FLOOR]),
    TILES,
  )
  const NIGHT: Paint = { mat: 'paving', tint: '#34383b' },
    k = 0.42
  if (fine)
    for (let i = 0; i * k < 35; i++)
      for (let j = 0; j * k < 6.6; j++) {
        if ((i + j) % 2) continue
        const [s, t] = [0.3 + i * k, 0.4 + j * k]
        m.face([Q(s, t, FLOOR + 0.006), Q(s + k, t, FLOOR + 0.006), Q(s + k, t + k, FLOOR + 0.006), Q(s, t + k, FLOOR + 0.006)], NIGHT)
      }
  // the back of the low wall round it
  for (const [a, b, v] of [
    [[8.8, -0.05], [0, 0.25], EAST],
    [[25.3, 0.25], [8.8, 0.25], MID],
    [[35.5, -0.4], [25.3, -0.37], WEST],
  ] as const) {
    const q = wall(a as V2, b as V2, ZERO)
    q.f.panel(m, 0, FLOOR - ZERO, q.L, v, 0, WHITE)
  }
}

/** From the left three dark steps, a landing before the portal, and from there a long ramp down along the windows. */
function ramp(out: Part, f: Face, v: number, fine: boolean) {
  const m = out.m,
    D = 1.55,
    [a, b, e] = [-0.1, 4, 14.4], // landing from a to b, foot of the ramp at e
    z = (u: number) => {
      const [x, y] = f.at(u, 0, D)
      return ground(x, y) - ZERO
    },
    end = z(e) + 0.02,
    at = (u: number) => (u <= b ? v : v + ((end - v) * (u - b)) / (e - b)),
    FLOOR: Paint = { mat: 'paving', tint: '#9a958a' }
  f.block(m, a, -0.4, b, v, 0.03, D, SAND)
  f.panel(m, a, v, b, v, D, FLOOR)
  m.face([f.at(a, v + 0.004, D), f.at(b, v + 0.004, D), f.at(b, v + 0.004, 0), f.at(a, v + 0.004, 0)], FLOOR)
  m.face([f.at(b, at(b) + 0.004, D), f.at(e, end + 0.004, D), f.at(e, end + 0.004, 0), f.at(b, at(b) + 0.004, 0)], FLOOR)
  m.face([f.at(b, -0.4, D), f.at(e, -0.4, D), f.at(e, end, D), f.at(b, v, D)], SAND)
  out.hit.face([f.at(a, v, D), f.at(b, v, D), f.at(b, v, -1.1), f.at(a, v, -1.1)], 'plain')
  out.hit.face([f.at(b, v, D), f.at(e, end, D), f.at(e, end, 0), f.at(b, v, 0)], 'plain')
  out.hit.face(
    [f.at(b, -0.4, D), f.at(e, -0.4, D), f.at(e, end + 0.9, D), f.at(b, v + 0.9, D), f.at(a, v + 0.9, D), f.at(a, -0.4, D)],
    'plain',
  )
  // the steps lie at its left end, towards the foyer
  const low = z(a - 1.3),
    n = 5
  for (let i = 1; i < n; i++) {
    const h = low + ((v - low) * i) / n,
      u = a - (n - i) * 0.31
    f.block(m, u, -0.4, a, h, 0.33, D, SAND)
    f.block(m, u - 0.02, h - 0.045, u + 0.33, h, 0.33, D + 0.015, TREAD)
  }
  out.hit.face([f.at(a - 1.5, low, D), f.at(a, v, D), f.at(a, v, 0.3), f.at(a - 1.5, low, 0.3)], 'plain')
  if (!fine) return
  f.block(m, a, v - 0.045, a + 0.3, v + 0.006, 0.33, D + 0.015, TREAD)
  const d = D - 0.1,
    r = (q: V3[], t: number, p: Paint = STEEL) => tube(m, q, t, 8, p, true)
  // the bright handrail, and two thinner ones before the ramp
  r([f.at(a - 1.35, low + 1, d), f.at(a - 0.02, v + 0.92, d), f.at(b, v + 0.92, d), f.at(e - 0.2, end + 0.94, d)], 0.024, {
    mat: 'metal',
    tint: '#d2d5d5',
  })
  for (const h of [0.28, 0.6]) r([f.at(1, v + h, d), f.at(b, v + h, d), f.at(e - 0.2, end + h, d)], 0.014)
  for (let u = -0.55; u < e; u += 1.72) {
    const g = u < a ? low + ((v - low) * (u - a + 1.5)) / 1.5 : at(u)
    bar(m, f, [u, Math.max(z(u) - 0.1, g - 0.55)], [u, g + 0.88], 0.09, d + 0.02, d + 0.035, { mat: 'metal', tint: '#6f7476' })
    f.block(m, u - 0.045, g + 0.87, u + 0.1, g + 0.885, d - 0.03, d + 0.035, { mat: 'metal', tint: '#6f7476' })
  }
  out.stain('damp', f, b, -0.1, e, 0.35, 0.5, D + 0.01)
}
/** Five dark steps along the wall up to the door next to the box, and a railing in front of them. */
function stairs(out: Part, f: Face, fine: boolean) {
  const m = out.m,
    D = 1.25,
    v = 1.05,
    [a, b, e] = [5.35, 6.85, 9.75],
    [x, y] = f.at(a, 0, D),
    low = ground(x, y) - ZERO,
    n = 5
  f.block(m, b, -0.4, e, v, 0.03, D, SAND)
  m.face([f.at(b, v + 0.004, D), f.at(e, v + 0.004, D), f.at(e, v + 0.004, 0), f.at(b, v + 0.004, 0)], TREAD)
  out.hit.face([f.at(b, v, D), f.at(e, v, D), f.at(e, v, -0.3), f.at(b, v, -0.3)], 'plain')
  out.hit.face([f.at(a, low, D), f.at(b, v, D), f.at(b, v, 0), f.at(a, low, 0)], 'plain')
  out.hit.face([f.at(b, -0.4, D), f.at(e, -0.4, D), f.at(e, v + 0.9, D), f.at(b, v + 0.9, D)], 'plain')
  for (let i = 1; i < n; i++) {
    const h = low + ((v - low) * i) / n,
      u = b - (n - i) * 0.3
    f.block(m, u, h - 0.05, u + 0.33, h, 0.04, D, TREAD)
    if (!fine) f.block(m, u, -0.4, b, h - 0.05, 0.04, D, DIM)
  }
  if (!fine) return
  m.face([f.at(a + 0.1, low, D - 0.05), f.at(b, low, D - 0.05), f.at(b, v, D - 0.05)], DIM)
  const d = D - 0.06,
    r = (q: V3[], t: number, p: Paint = STEEL) => tube(m, q, t, 8, p, true)
  r([f.at(a, low + 0.95, d), f.at(b, v + 0.9, d), f.at(e, v + 0.9, d)], 0.022, { mat: 'metal', tint: '#d2d5d5' })
  r([f.at(a + 0.1, low + 0.5, d), f.at(b, v + 0.45, d), f.at(e, v + 0.45, d)], 0.015)
  for (const u of [a + 0.12, b, b + 0.72, b + 1.44, b + 2.16, e - 0.05]) {
    const g = u < b ? low + ((v - low) * (u - a)) / (b - a) : v
    bar(m, f, [u, g - 0.05], [u, g + 0.88], 0.07, d + 0.012, d + 0.026, { mat: 'metal', tint: '#6f7476' })
  }
}
