// Hittorfstraße 1, the corner of Hüfferstraße (about 1960): four floors of dark brown brick under a wide hipped roof, balconies with pale
// panels round a corner that is cut out of the house, a chemist's shop below, a stair behind a lattice of concrete and glass.
//
// MEASURED: on the drive of 2026, its cameras solved on the surveyed corners: east side about 10 cm, south side about 15 cm; roof windows and
// chimney on the aerial picture. GUESSED: how deep the corner is cut (1 m), the shop's inside, the back.
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import { random } from '../../../../../kit/shapes.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import { BARE, body, bump, chimney, clinker, foot, gridAt, house, letters, line, odd, overhang, pipe, rect, roofWindow, skin, tubeAt, windows, type P3, type Win } from './fronts.ts' // prettier-ignore
import { shift, spot } from './plain.ts'
import { facet } from './stuck.ts'

const Z = 60.94,
  { f, L } = line([239.09, 146.14], [229.45, 161.62], Z),
  BRICK = clinker('#5b413b'),
  FRAME = '#dcdcd6',
  STONE: Paint = { mat: 'concrete', tint: '#9a968c' },
  TILE: Paint = { mat: 'roof-tile', tint: '#4d4a4a' },
  BOARD: Paint = { mat: 'wood', tint: '#3d332f' },
  SLAB: Paint = { mat: 'concrete', tint: '#5d5854' },
  PANEL: Paint = { mat: 'concrete', tint: '#c0c1bd' },
  STEEL: Paint = { mat: 'metal', tint: '#9fa3a4' },
  CUT = 1.0, // the corner that is cut out, upwards from the shop
  CUTD = -4.0,
  E = 11.9,
  FLOORS = [1.36, 4.22, 7.05, 9.87]

/** Concrete blocks with small openings in changing directions, some of them filled with coloured glass. */
function lattice(m: Mesh, g: Face, u0: number, v0: number, u1: number, v1: number) {
  const nx = 12,
    ny = Math.round((v1 - v0) / 0.27),
    [w, h] = [(u1 - u0) / nx, (v1 - v0) / ny],
    r = random('lattice')
  g.panel(m, u0, v0, u1, v1, 0, { mat: 'concrete', tint: '#a3a59f' })
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const lie = (i + j) % 2,
        [a, b] = [u0 + i * w, v0 + j * h],
        [x, y] = lie ? [0.16, 0.34] : [0.3, 0.1],
        k = r()
      g.panel(m, a + w * x, b + h * y, a + w * (1 - x), b + h * (1 - y), 0.004, { mat: 'plain', tint: k > 0.95 ? '#3f8a78' : k > 0.9 ? '#2b2f33' : r.pick(['#4f5552', '#454a48', '#5b605c']) }) // prettier-ignore
    }
}

export function no1(fine: boolean) {
  const D = -10.83,
    V: V2[] = [[0, CUTD], [CUT, CUTD], [CUT, 0], [L, 0], [L, D], [0, D]], // prettier-ignore
    T = 3.0 / 5.46,
    p = (u: number, d: number, v: number): P3 => [u, d, v],
    R = E + 5.46 * T,
    out = house(
      body('h1', f, V, [
        [p(0, 0, E), p(L, 0, E), p(L, -5.46, R), p(2.16, -5.46, R)],
        [p(L, D, E), p(0, D, E), p(2.16, -5.46, R), p(L, -5.46, R)],
        [p(0, D, E), p(0, 0, E), p(2.16, -5.46, R)],
      ]),
      {
        ...BARE,
        style: 'block-60s',
        wall: BRICK,
        roof: TILE,
        eave: 0.02,
        verge: 0,
        floors: 4,
        lift: 1.3,
        ground: 2.85,
        storey: 2.83,
        win: { frame: FRAME, w: 1.5, h: 1.42, sashes: 2, transom: 0, bars: [1, 1] },
      },
      [[spot(f, 0, CUTD), spot(f, CUT, CUTD)], [spot(f, CUT, CUTD), spot(f, CUT, 0)], [spot(f, CUT, 0), spot(f, L, 0)], [spot(f, 0, D), spot(f, 0, CUTD)]], // prettier-ignore
      fine,
    ),
    m = out.m,
    w: Omit<Win, 'w' | 'h'> = {
      frame: FRAME,
      e: 0.075,
      deep: 0.12,
      side: BRICK,
      sill: STONE,
      ledge: [0.05, 0.05, 0.04],
      shutter: '#c9c9c3',
    },
    one = windows({ ...w, w: 0.92, h: 1.42 }, fine),
    two = windows({ ...w, w: 2.45, h: 1.45, sashes: [0.5, 0.5] }, fine),
    DOOR = [8.1, 0.12, 9.4, 2.55] as const

  // ---- the street front
  const list = [
    ...FLOORS.flatMap((v, i) => [
      one(6, v, [0, 0, 0.14, 0.14][i]),
      one(10.82, v, [0.4, 0, 0.12, 0][i]),
      one(12.86, v, [0, 0, 0.1, 0][i]),
      two(15.65, v, i ? 0 : 1),
    ]),
    gridAt({ w: DOOR[2] - DOOR[0], h: DOOR[3] - DOOR[1], cols: [[0.36, [[0, 'glass']]], [0, [[0, 'leaf']]]], frame: { mat: 'paint', tint: '#3a3634' }, side: BRICK, deep: 0.5, room: 'hall', hand: 1 }, fine)(DOOR[0], DOOR[1]), // prettier-ignore
  ]
  skin(out, f, [[CUT, 3.25], [3.1, 3.25], [3.1, -0.6], [L, -0.6], [L, E], [CUT, E]], BRICK, list, fine, 0, 0.3) // prettier-ignore
  bump(out, f, 0, -0.6, L, E)
  if (fine) {
    lattice(m, shift(f, 0.03), 7.62, 2.86, 9.62, 11.55)
    for (const u of [7.56, 9.62]) f.block(m, u, 2.8, u + 0.06, 11.6, 0, 0.06, { mat: 'concrete', tint: '#b9b8b0' })
    odd(out, f, [3.2, 0, L - 0.05, E - 0.2], [...list, { ...list[0], ring: g => rect(7.5, 2.6, 9.7, 11.7).map(q => g.at(q[0], q[1])) }], 0.12, ['#47322e', '#6d5048', '#503833']) // prettier-ignore
    foot(out, f, L, 0.5)
    pipe(out, f, L - 0.12, E - 0.4, 0, 0.6, { mat: 'paint', tint: '#5d615f' })
  } else f.panel(m, 7.6, 2.8, 9.65, 11.6, 0.03, { mat: 'concrete', tint: '#85887f' })
  f.block(m, 7.35, 2.58, 9.95, 2.74, 0, 1.05, { mat: 'concrete', tint: '#8d8a82' })
  f.block(m, 8, -0.3, 9.5, 0.12, 0, 0.9, STONE)
  f.block(out.hit, 8, -0.3, 9.5, 0.12, 0, 0.9, 'plain')

  // ---- the south side: three small windows on each floor, then the cut corner
  const s = facet(f, [0, D], [0, CUTD]),
    at = (d: number) => d - D,
    south = FLOORS.slice(1).flatMap((v, i) => [
      one(at(-9.42), v, [0, 1, 0.1][i]),
      one(at(-7.63), v, [0, 1, 0][i]),
      one(at(-5.9), v, [0.05, 1, 0][i]),
    ])
  skin(out, s.f, rect(0, -0.6, s.L, E), BRICK, south, fine, 0, 0.3)
  bump(out, s.f, 0, -0.6, s.L + 4, E)
  const inner = facet(f, [CUT, CUTD], [CUT, 0]),
    wide = windows({ ...w, w: 2.3, h: 2.1, sashes: [0.4, 0.6], sill: null }, fine)
  skin(out, inner.f, rect(0, 3.0, 4, E), BRICK, FLOORS.slice(1).map((v, i) => wide(1.95, v - 0.55, [0.55, 0.45, 0.2][i])), fine, 0, 0) // prettier-ignore
  const cheek = facet(f, [0, CUTD], [CUT, CUTD])
  m.face([cheek.f.at(0, 3.0), cheek.f.at(CUT, 3.0), cheek.f.at(CUT, E), cheek.f.at(0, E)], BRICK)
  m.face([f.at(0, E, 0), f.at(CUT, E, 0), f.at(CUT, E, CUTD), f.at(0, E, CUTD)].reverse(), BOARD)
  if (fine) {
    odd(out, s.f, [0.05, 0, s.L - 0.05, E - 0.2], south, 0.12, ['#47322e', '#6d5048', '#503833'])
    pipe(out, s.f, 0.15, E - 0.4, 0, 0.6, { mat: 'paint', tint: '#5d615f' })
    foot(out, s.f, s.L - 3, 0.5)
  }

  // ---- balconies: a slab that narrows towards its ends, panels between steel posts
  const S0 = -5.35, // along the south side to here, along the street to E1, B out from the walls
    E1 = 3.0,
    B = 1.25
  for (const v of [3.62, 6.45, 9.28]) {
    const plan: V2[] = [[0, S0 + 0.4], [-B + 0.1, S0 + 1.3], [-B + 0.1, B - 0.1], [E1 - 0.9, B - 0.1], [E1 - 0.1, 0], [CUT, 0], [CUT, CUTD], [0, CUTD]], // prettier-ignore
      top = plan.map(([u, d]) => f.at(u, v, d)),
      low = plan.map(([u, d]) => f.at(u, v - 0.3, d))
    m.face(top, { mat: 'paving', tint: '#8b8780' })
    m.face([...low].reverse(), SLAB)
    plan.forEach((_, i) => {
      const j = (i + 1) % plan.length
      if (i < 5) m.face([low[i], low[j], top[j], top[i]], SLAB)
    })
    const path: V2[] = [[0, S0], [-B, S0], [-B, B], [E1, B], [E1, 0]] // prettier-ignore
    for (let i = 0; i + 1 < path.length; i++) {
      const g = facet(f, path[i], path[i + 1]),
        n = Math.max(1, Math.round(g.L / 1.55))
      for (let k = 0; k < n; k++) {
        const [a, b] = [(k * g.L) / n + 0.02, ((k + 1) * g.L) / n - 0.02]
        g.f.block(m, a, v + 0.06, b, v + 0.96, -0.03, 0, PANEL)
        m.face([g.f.at(b, v + 0.06, -0.03), g.f.at(a, v + 0.06, -0.03), g.f.at(a, v + 0.96, -0.03), g.f.at(b, v + 0.96, -0.03)], PANEL)
      }
      if (fine) {
        for (let k = i > 1 ? 1 : 0; k <= n; k++)
          g.f.block(m, (k * g.L) / n - 0.018, v - 0.34, (k * g.L) / n + 0.018, v + 1.06, 0, 0.03, STEEL)
        g.f.block(m, 0, v + 1.03, g.L, v + 1.07, -0.02, 0.03, STEEL)
      }
      if (i && i < 3) out.hit.face([g.f.at(0, v), g.f.at(g.L, v), g.f.at(g.L, v + 1), g.f.at(0, v + 1)], 'plain')
    }
  }

  // ---- the shop: white frames under a dark band, strips of colour below the glass
  const A = facet(f, [0.06, -7.0], [-0.06, 0.06]),
    N = 0.02
  {
    const WHITE: Paint = { mat: 'paint', tint: '#e2e3df' },
      cols: [number, number, 'glass' | 'door'][] = [[0.12, 2.3, 'glass'], [2.45, 3.3, 'glass'], [3.4, 4.5, 'door'], [4.9, 6.85, 'glass']], // prettier-ignore
      east: [number, number, 'glass' | 'door'][] = [[0.16, 2.9, 'glass']],
      look = (a: number, b: number) => ({ w: b - a, h: 2, sill: 0, sashes: 1, transom: 0, bars: [1, 1] as [number, number], frame: '#e2e3df', fw: 0.03, deep: 0, arch: 0, room: 'shop' as const }), // prettier-ignore
      e = facet(f, [-0.06, 0.06], [3.1, 0.06]),
      stripes = (g: Face, a: number, b: number) => {
        const r = random(`${a} ${b}`),
          c = ['#3f9a86', '#d99a3a', '#6fa23c']
        g.panel(m, a, 0.42, b, 0.78, N + 0.004, { mat: 'paint', tint: '#dfe1db' })
        for (let u = a, i = Math.floor(r() * 3); u < b - 0.05; i++) {
          const t = Math.min(b, u + r.range(0.45, 1.0))
          m.face(
            [
              g.at(u, 0.42, N + 0.01),
              g.at(t, 0.42, N + 0.01),
              g.at(Math.min(b, t + 0.2), 0.78, N + 0.01),
              g.at(Math.min(u + 0.2, t), 0.78, N + 0.01),
            ],
            { mat: 'paint', tint: c[i % 3] },
          )
          u = t
        }
      }
    for (const [g, l, list2] of [
      [A.f, A.L, cols],
      [e.f, e.L, east],
    ] as const) {
      // prettier-ignore
      skin(out, g, rect(0, -0.5, l, 2.66), WHITE, [], fine, 0, 0)
      for (const [a, b, kind] of list2) {
        const v0 = kind === 'door' ? 0.12 : 0.84
        out.panes.add(g, a, v0, b, 2.55, N, look(a, b), (a * 7.3) % 1)
        if (!fine) continue
        for (const u of [a, b]) g.block(m, u - 0.035, 0.1, u + 0.035, 2.6, 0, 0.06, WHITE)
        if (kind === 'glass') stripes(g, a, b)
        else {
          g.block(m, (a + b) / 2 - 0.03, 0.12, (a + b) / 2 + 0.03, 2.55, 0, 0.05, { mat: 'metal', tint: '#8b8f90' })
          g.block(m, a, 0, b, 0.1, 0, 0.35, STONE)
        }
      }
      // posters: plain sheets of colour
      if (fine)
        for (const [a, b] of list2.filter(c => c[2] === 'glass')) {
          const r = random(`${a} sheets`)
          for (let u = a + 0.15; u < b - 0.4; u += r.range(0.5, 0.8)) {
            if (r() < 0.35) continue
            const v = r.range(0.95, 1.6)
            g.panel(m, u, v, u + r.range(0.25, 0.42), v + r.range(0.35, 0.6), N + 0.006, {
              mat: 'plain',
              tint: r.pick(['#d7d5ce', '#9b5f7c', '#a7c0c4', '#c8b24f', '#7d8f6a']),
            })
          }
        }
    }
    // the band runs on past the glass
    const band = { mat: 'paint', tint: '#4a4c4e' } as Paint
    A.f.block(m, -0.9, 2.6, A.L + 0.06, 3.3, 0, 0.14, band)
    e.f.block(m, -0.06, 2.6, 3.2, 3.3, 0, 0.14, band)
    m.face([f.at(-0.2, 3.3, 0.2), f.at(3.14, 3.3, 0.2), f.at(3.14, 3.3, 0), f.at(-0.2, 3.3, 0)], band)
    m.face([f.at(0, 3.3, -7.9), f.at(-0.2, 3.3, -7.9), f.at(-0.2, 3.3, 0.2), f.at(0, 3.3, 0.2)].reverse(), band)
    if (fine) {
      e.f.block(m, 2.2, 2.84, 3.7, 3.12, 0.1, 0.24, { mat: 'paint', tint: '#3f9d6a' })
      e.f.block(m, 1.6, 2.72, 2.2, 3.1, 0.13, 0.16, { mat: 'paint', tint: '#c98b3a' })
      letters(out, A.f, 4.3, 2.95, 1.9, 0.3, 'Apotheke', '#c9cccd', 0.16)
      // a machine that cools the shop
      f.block(m, 2.42, 3.34, 3.3, 3.92, 0.05, 0.38, { mat: 'paint', tint: '#c3c4bf' })
      const n = 14,
        c = (i: number, r: number) => f.at(2.72 + Math.cos((i / n) * 6.2832) * r, 3.63 + Math.sin((i / n) * 6.2832) * r, 0.39)
      m.face(Array.from({ length: n }, (_, i) => c(i, 0.22)), { mat: 'plain', tint: '#2f3233' }) // prettier-ignore
      for (let i = 0; i < n; i += 2) tubeAt(out, f, [[2.72, 3.63, 0.4], [2.72 + Math.cos((i / n) * 6.2832) * 0.21, 3.63 + Math.sin((i / n) * 6.2832) * 0.21, 0.4]], 0.006, '#8f9294', 3) // prettier-ignore
    }
  }

  // ---- roof
  overhang(out, [spot(f, 0, D), spot(f, 0, 0), spot(f, L, 0)], Z + E, 0.75, T, BOARD, fine, BOARD, { mat: 'metal', tint: '#4b4846' })
  const turn = Math.atan2(f.t[1], f.t[0]),
    [cx, cy] = spot(f, 7.1, -7.3)
  chimney(out, cx, cy, Z + 13.2, Z + 15.9, 0.85, 1.0, turn, clinker('#5b413b'))
  if (fine) for (const [u, q] of [[16, 2.6], [12.1, 5.0]]) roofWindow(out, f, u, q, E, T, 1.0, 1.15) // prettier-ignore
  return out
}
