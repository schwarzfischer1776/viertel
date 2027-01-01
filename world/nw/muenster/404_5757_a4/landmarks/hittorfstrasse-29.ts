// Hittorfstraße 29: a narrow plastered house of about 1905 under a steep gable whose dark roof swings out at its feet. An oriel on the left
// runs through two floors, the ground floor has round arches, an oval window in a carved frame lights the hall.
//
// MEASURED: outline, ridge and back slope from the survey and the surface model; the front on a photo of 2019 and on the drive of 2026, laid
// flat to scale; the depth of the oriel from both together, about 10 cm.
// The carving is kept general.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'
import {
  bar,
  BARE,
  body,
  box2,
  bump,
  chimney,
  foot,
  gap,
  grid,
  house,
  line,
  number,
  pipe,
  plate,
  recess,
  rect,
  skin,
  windows,
  wing,
  type Slope,
} from './fronts.ts'
import { lump } from '../../../../../kit/classical.ts'
import { arched, curls, facet, LEDGE, lift, oculus, scroll, section, shell, trim } from './stuck.ts'

const Z = 62.48,
  { f, L } = line([133.53, 66.92], [129.03, 74.15], Z),
  OCHRE: Paint = { mat: 'plaster', tint: '#c6b999' },
  LIGHT: Paint = { mat: 'plaster', tint: '#d0c4a6' },
  BROWN: Paint = { mat: 'plaster', tint: '#7b6a59' },
  STONE: Paint = { mat: 'stone', tint: '#8e8069' },
  TILE: Paint = { mat: 'roof-tile', tint: '#4b3a36' },
  WOOD: Paint = { mat: 'wood', tint: '#5f4a43' },
  BACK = -16.08

export function no29(fine: boolean) {
  const p = (u: number, d: number): V2 => [f.at(u, 0, d)[0], f.at(u, 0, d)[1]],
    plan = body(
      'h29',
      f,
      box2(0, 0, L, BACK),
      section(
        0,
        L,
        [
          [0, 13.45],
          [-1.05, 16],
          [-4.5, 19],
          [-6.2, 18.3],
          [BACK, 12.6],
        ],
        [0.92, 7.6],
      ),
    ),
    out = house(
      plan,
      {
        ...BARE,
        style: 'house-plaster',
        wall: OCHRE,
        roof: TILE,
        eave: 0.02,
        verge: 0,
        floors: 4,
        lift: 1.2,
        ground: 3.6,
        storey: 3.6,
        win: { frame: '#e9e9e4', w: 1.1, h: 1.9, sashes: 2, transom: 0.7, bars: [1, 1] },
      },
      [[p(0, 0), p(L, 0)]],
      fine,
    ),
    m = out.m,
    W = { frame: '#eeeeea', e: 0.06, deep: 0.17, side: BROWN, sill: BROWN, ledge: [0.07, 0.08, 0.12] as [number, number, number] },
    G0 = 0.92,
    G1 = 7.6,
    BASE = 15.5,
    TOP = 19.75

  // the front, up to the eaves and, between the shoulders, up into the gable
  const low = arched(
      {
        w: 1.42,
        h: 2.1,
        arch: 0.71,
        surround: 0.26,
        proud: 0.05,
        trim: BROWN,
        sill: 0,
        frame: '#eeeeea',
        sashes: 2,
        transom: 0.66,
        bars: [2, 1],
        deep: 0.2,
        room: 'home',
      },
      fine,
    ),
    three = windows({ ...W, w: 1.52, h: 2.15, sashes: [0.34, 0.32, 0.34], light: 0.62, bars: [1, 1], lights: [2, 2] }, fine),
    two = windows({ ...W, w: 1.52, h: 2.15, sashes: [0.5, 0.5], light: 0.62, bars: [1, 1], lights: [2, 1] }, fine),
    attic = windows({ ...W, w: 0.78, h: 1.5, sashes: [0.5, 0.5], light: 0.5, bars: [1, 1], lights: [2, 2], deep: 0.14 }, fine),
    cellar = windows({ ...W, w: 0.95, h: 0.5, sashes: [0.5, 0.5], room: 'dark', sill: null }, fine),
    DOOR = [0.14, 1.1, 0.5, 3.85] as const,
    list = [
      low(3.1, 2.45),
      low(6.28, 2.45),
      two(6.42, 6.25),
      three(6.42, 10.12),
      cellar(3.1, 0.6),
      cellar(6.28, 0.6),
      gap(DOOR[0], DOOR[2], DOOR[1], DOOR[3]),
    ]
  skin(out, f, rect(0, -0.6, L, 13.45), OCHRE, list, fine, 0, 0.5)
  bump(out, f, 0, -0.6, L, 13.3)
  const up = [attic(2.5, 14.3), attic(4.14, 14.3), attic(5.78, 14.3)],
    c = (G0 + G1) / 2
  skin(
    out,
    f,
    [
      [G0, 13.45],
      [G1, 13.45],
      [G1, BASE],
      [c, TOP],
      [G0, BASE],
    ],
    OCHRE,
    up,
    fine,
    0.01,
    0,
  )
  const S: Slope = { at: 0, eave: 13.45, tan: 2.4 }
  wing(out, f, S, { u0: G0, u1: G1, d: 0.01, v: BASE, top: TOP, over: 0.1, fore: 0.62, wall: OCHRE, tile: TILE, soffit: WOOD }, fine)
  // the main roof lies flatter above its first bend: carry the wing back to the ridge
  const t = (TOP - BASE) / (c - G0)
  for (const s of [-1, 1]) {
    const e = c + s * (c - G0),
      q = [
        [e, -0.7, BASE],
        [c, -0.7, TOP],
        [c, -4.9, TOP - 0.1],
        [e, -0.95, BASE],
      ] as [number, number, number][]
    plate(m, f, s > 0 ? [...q].reverse() : q, TILE, WOOD, fine)
    // the feet swing out
    const a = c + s * (c - G0 + 0.1),
      b = a + s * 0.62,
      va = BASE - 0.1 * t,
      vb = va - 0.28,
      r = [
        [b, 0.63, vb],
        [a, 0.63, va],
        [a, -0.9, va],
        [b, -0.9, vb],
      ] as [number, number, number][]
    plate(m, f, s > 0 ? [...r].reverse() : r, TILE, WOOD, fine)
    if (!fine) continue
    // boards along the verge, a purlin end at the foot
    const g = new Face(f.at(0, 0, 0.63), f.n, f.t)
    bar(m, g, s > 0 ? [c, TOP - 0.06] : [a, va - 0.06], s > 0 ? [a, va - 0.06] : [c, TOP - 0.06], 0.34, -0.02, 0.05, WOOD)
    bar(m, g, s > 0 ? [a, va - 0.06] : [b, vb - 0.04], s > 0 ? [b, vb - 0.04] : [a, va - 0.06], 0.3, -0.02, 0.05, WOOD)
    f.block(m, Math.min(a, a + s * 0.22), va - 0.55, Math.max(a, a + s * 0.22), va - 0.25, 0, 0.6, WOOD)
  }
  if (fine) {
    // the band of windows in the gable lies in a brown field
    for (const [a, b] of [
      [2.05, 2.11],
      [2.89, 3.75],
      [4.53, 5.39],
      [6.17, 6.23],
    ])
      if (b - a > 0.2) {
        f.block(m, a + 0.04, 14.22, b - 0.04, 15.84, 0.01, 0.05, BROWN)
        f.block(m, a + 0.14, 14.34, b - 0.14, 15.72, 0.05, 0.075, LIGHT)
      }
    f.block(m, 2.02, 15.84, 6.26, 15.96, 0.01, 0.08, BROWN)
    oculus(out, f, c, 17.5, 0.86, 1.15, 0.16, 0.06, BROWN, true)
    // scrolls above the oval window
    const top = lift(f, 0.012)
    for (const s of [-1, 1]) {
      scroll(m, top, c + s * 0.66, 18.02, 0.3, 0, 0.05, STONE, s as 1 | -1, true)
      scroll(m, top, c + s * 0.27, 18.5, 0.24, 0, 0.06, LIGHT, -s as 1 | -1, true)
    }
    curls(m, top, c, 18.35, 1.5, 0.7, 0.1, STONE)
    shell(m, top, c, 18.62, 0.3, 0.42, 0.08, LIGHT)
  }

  // oriel: front from 1.6 to 4.8, half a metre out, its sides slanting
  const E = 0.52,
    O0 = 1.14,
    O1 = 5.26,
    I0 = 1.62,
    I1 = 4.78,
    plan2: V2[] = [
      [O0, 0],
      [I0, E],
      [I1, E],
      [O1, 0],
    ],
    LO = 5.18,
    HI = 13.85,
    lower = windows({ ...W, w: 0.74, h: 2.1, sashes: [0.5, 0.5], light: 0.6, bars: [1, 1], lights: [2, 1] }, fine),
    upper = windows({ ...W, w: 0.74, h: 2.15, sashes: [0.5, 0.5], light: 0.66, bars: [1, 1], lights: [2, 2] }, fine)
  for (let i = 0; i < 3; i++) {
    const g = facet(f, plan2[i], plan2[i + 1]),
      o = i === 1 ? -I0 : 0
    skin(
      out,
      g.f,
      rect(0, LO, g.L, HI),
      OCHRE,
      i === 1 ? [lower(2.58 + o, 6.32), lower(3.81 + o, 6.32), upper(2.58 + o, 10.12), upper(3.81 + o, 10.12)] : [],
      fine,
      0,
      0.3,
    )
    bump(out, g.f, 0, LO, g.L, HI)
  }
  m.face(plan2.map(([u, d]) => f.at(u, LO, d)).reverse(), BROWN)
  m.face(
    plan2.map(([u, d]) => f.at(u, HI, d)),
    { mat: 'metal', tint: '#6b6f70' },
  )
  // mouldings run round it
  trim(
    out,
    f,
    plan2,
    LO - 0.02,
    [
      [0, -0.16],
      [0.04, -0.14],
      [0.05, 0],
      [0.13, 0.03],
      [0.17, 0.12],
      [0.17, 0.2],
      [0, 0.24],
    ],
    BROWN,
    fine,
  )
  trim(out, f, plan2, 6.06, LEDGE, BROWN, fine)
  trim(
    out,
    f,
    plan2,
    HI - 0.04,
    [
      [0, -0.02],
      [0.06, 0],
      [0.14, 0.08],
      [0.14, 0.16],
      [0, 0.18],
    ],
    BROWN,
    fine,
  )
  if (fine) {
    const g = new Face(f.at(0, 0, E), f.n, f.t)
    for (const u of [2.58, 3.81]) {
      // panels of leaves below, fluted aprons between the floors
      g.block(m, u - 0.48, 5.46, u + 0.48, 5.96, 0, 0.02, LIGHT)
      curls(m, lift(g, 0.02), u, 5.71, 0.8, 0.38, 0.09, STONE)
      shell(m, lift(g, 0.02), u, 5.58, 0.26, 0.24, 0.07, STONE)
      for (let k = 0; k < 6; k++) g.block(m, u - 0.45 + k * 0.155, 8.62, u - 0.45 + k * 0.155 + 0.1, 9.42, 0, 0.045, LIGHT)
      for (let k = 0; k < 8; k++) {
        const x = (i: number) => u - 0.47 + (i * 0.94) / 8,
          y = (i: number) => 9.44 + Math.sin((i / 8) * Math.PI) * 0.15
        m.face([g.at(x(k), 9.4, 0.05), g.at(x(k + 1), 9.4, 0.05), g.at(x(k + 1), y(k + 1), 0.05), g.at(x(k), y(k), 0.05)], LIGHT)
        m.face(
          [g.at(x(k), y(k), 0.07), g.at(x(k + 1), y(k + 1), 0.07), g.at(x(k + 1), y(k + 1) + 0.05, 0.07), g.at(x(k), y(k) + 0.05, 0.07)],
          BROWN,
        )
      }
    }
    // flutes of the parapet
    for (let k = 0; k < 9; k++) g.block(m, 1.75 + k * 0.35, 13.0, 1.75 + k * 0.35 + 0.16, 13.7, 0, 0.04, LIGHT)
    trim(
      out,
      g,
      [
        [2.0, 0],
        [4.4, 0],
      ],
      12.52,
      LEDGE,
      BROWN,
      true,
    )
  }

  // ground floor: a band at the springing of the arches, a door under an oval window
  for (const [a, b] of [
    [1.16, 2.13],
    [4.07, 5.31],
    [7.25, L],
  ]) {
    trim(
      out,
      f,
      [
        [a, 0],
        [b, 0],
      ],
      3.78,
      LEDGE,
      BROWN,
      fine,
    )
    if (fine && b - a > 0.5) {
      f.block(m, a + 0.14, 2.1, b - 0.12, 3.62, 0, 0.02, BROWN)
      f.block(m, a + 0.16, 2.12, b - 0.14, 3.6, 0.02, 0.035, LIGHT)
    }
  }
  trim(
    out,
    f,
    [
      [1.14, 0],
      [L, 0],
    ],
    1.72,
    LEDGE,
    BROWN,
    fine,
  )
  if (fine) {
    for (const u of [3.1, 6.28]) {
      f.block(m, u - 0.14, 4.48, u + 0.14, 5.02, 0, 0.16, BROWN)
      f.block(m, u - 0.17, 4.92, u + 0.17, 5.02, 0, 0.2, BROWN)
      trim(
        out,
        f,
        [
          [u - 0.98, 0],
          [u + 0.98, 0],
        ],
        2.28,
        LEDGE,
        BROWN,
        true,
      )
    }
    const back = recess(out, f, DOOR[0], DOOR[2], DOOR[1], DOOR[3], 0.9, OCHRE, { mat: 'stone', tint: '#8f8c84' })
    for (const [v, d] of [
      [0.5, 0.3],
      [0.67, 0.55],
    ])
      f.block(m, DOOR[0], v, DOOR[1], v + 0.17, -0.9, -d, { mat: 'stone', tint: '#9a968c' })
    out.on(
      back,
      grid(
        {
          w: DOOR[1] - DOOR[0],
          h: 2.98,
          cols: [
            [
              0,
              [
                [2.2, 'wood'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: { mat: 'wood', tint: '#3f2d22' },
          e: 0.07,
          deep: -0.02,
          side: OCHRE,
          door: { mat: 'wood', tint: '#452f22' },
          leaf: 'panels',
          room: 'hall',
          hand: 1,
        },
        true,
      ),
      0,
      0.34,
      0,
    )
    f.block(m, 0.05, 0.12, 1.2, 0.5, 0, 0.34, { mat: 'stone', tint: '#96928a' })
    f.block(m, 0.05, -0.2, 1.2, 0.12, 0, 0.66, { mat: 'stone', tint: '#928e86' })
    trim(
      out,
      f,
      [
        [0.02, 0],
        [1.2, 0],
      ],
      3.9,
      [...LEDGE.map(([a, b]): V2 => [a * 1.3, b * 1.1])],
      STONE,
      true,
    )
    for (let k = 0; k < 7; k++) f.block(m, 0.08 + k * 0.16, 3.86, 0.16 + k * 0.16, 3.94, 0, 0.1, STONE)
    // leaves that climb up on both sides and meet over the glass
    for (let k = 0; k < 9; k++)
      for (const s of [-1, 1]) {
        const a = -Math.PI / 2 + ((k + 0.4) * Math.PI) / 9
        lump(m, f.at(0.62 + s * Math.cos(a) * 0.5, 4.86 + Math.sin(a) * 0.62, 0.05), 0.105 + 0.03 * Math.sin(k * 2.1), STONE, 0.9, k + 3)
      }
    curls(m, f, 0.62, 5.42, 0.9, 0.5, 0.16, STONE)
    oculus(out, f, 0.62, 4.84, 0.66, 0.82, 0.1, 0.14, STONE, true, '#dddcd6')
    number(out, f, 1.34, 3.2, '29')
    foot(out, f, L, 0.5)
    pipe(out, f, L - 0.1, 13.3, 0, 0.3, { mat: 'paint', tint: '#54423a' })
  }

  // the eaves left and right of the gable, a scroll on each
  for (const [a, b, u, turn] of [
    [0, G0, 0.4, -1],
    [G1, L, 8.0, 1],
  ] as const) {
    trim(
      out,
      f,
      [
        [a, 0],
        [b, 0],
      ],
      13.0,
      [
        [0, 0],
        [0.12, 0.04],
        [0.2, 0.16],
        [0.24, 0.3],
        [0.3, 0.33],
        [0.3, 0.42],
        [0, 0.45],
      ],
      BROWN,
      fine,
    )
    scroll(m, f, u, 13.98, 0.5, -0.02, 0.16, LIGHT, turn, fine)
    f.block(m, Math.min(u, turn < 0 ? G0 : G1), 13.45, Math.max(u, turn < 0 ? G0 : G1), 13.95, -0.02, 0.1, LIGHT)
  }
  const [x, y] = f.at(1.2, 0, -5.6)
  chimney(out, x, y, Z + 17.6, Z + 20, 1, 0.55, Math.atan2(f.t[1], f.t[0]), { mat: 'brick', tint: '#674740' })
  return out
}
