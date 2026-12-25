// Frauenstraße 42 at the corner of Krummer Timpen, of the fifties: a closed wall of brick with balconies beside it under a deep eaves, then a
// grid of pale posts with white windows over aprons of upright bricks, all of it above a long dark shop floor under a slab.
//
// MEASURED: outline and roof from the survey; the edge of the roof, the flat strip behind the attic, roof windows and chimney from the
// aerial picture and the surface model; axes, sills, balconies and the slab from seven street photos whose cameras were solved with the corner
// of no. 9 and the tower of the church (Mapillary 2025), about 0.2 to 0.4 m. The storeys of the balconies fix how far they stand out: 1 m.
// ASSUMED: the wall on Krummer Timpen and the back, the rooms, what stands in the shop. The advertisement on the yellow panel is left out,
// the name on the glass is invented.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'
import type { BuildingEdit } from '../../../../../kit/types.ts'
import {
  bond,
  bump,
  chimney,
  clinker,
  DARK,
  foot,
  grid,
  gridAt,
  house,
  letters,
  line,
  number,
  overhang,
  pipe,
  rect,
  roofWindow,
  skin,
  WHITE,
  windows,
  ZINC,
} from './fronts.ts'
import { ground, PLANS } from './plans.ts'

const A: V2 = [226.08, 141.64],
  B: V2 = [246.52, 150.54],
  Z = 55.6,
  EAVE = 14.44,
  OVER = 1.05, // how far the roof comes out over wall and balconies
  U = 7.25, // here the grid begins
  BAY = 1.45,
  BRICK = clinker('#8f5d50'),
  UPRIGHT = clinker('#74433b', true),
  POST: Paint = { mat: 'concrete', tint: '#b7b8b2' },
  BAND: Paint = { mat: 'concrete', tint: '#a4a6a1' },
  LIME: Paint = { mat: 'plaster', tint: '#dcdbd4' },
  SLAB: Paint = { mat: 'metal', tint: '#92958f' },
  STEEL: Paint = { mat: 'paint', tint: '#565a5c' }

const plain: BuildingEdit = {
  style: 'town-brick',
  surround: 'none',
  course: 'none',
  base: null,
  dormers: 'none',
  chimneys: 0,
  skylights: 0,
  gutter: null,
}

function no42(fine: boolean) {
  const { f, L } = line(A, B, Z),
    cm = (...l: V3[]) => [l.flatMap(p => p.map(c => Math.round(c * 100)))],
    out = house(
      {
        ...PLANS.n42,
        roofs: [
          cm(
            f.at(0, EAVE - OVER, OVER),
            f.at(U, EAVE - OVER, OVER),
            f.at(U, EAVE + 0.9, -0.9),
            f.at(L, EAVE + 0.9, -0.9),
            [245.27, 155.77, 75.32],
            [224, 146.51, 75.32],
          ),
          PLANS.n42.roofs[1],
        ],
      },
      {
        ...plain,
        wall: BRICK,
        roof: { mat: 'roof-tile', tint: '#a65f42' },
        floors: 4,
        bay: 2.7,
        win: { frame: '#e6e5df', w: 1.2, h: 1.45, sashes: 1, transom: 0, bars: [1, 1], deep: 0.12 },
        eave: 0,
        verge: 0.1,
        wear: 1,
      },
      [[A, B]],
      fine,
    ),
    m = out.m

  // ---- the corner: brick without a window, then a white wall behind balconies
  skin(out, f, rect(0, -0.5, 4.7, EAVE), BRICK, [], fine, 0, 0.6)
  const floors = [5, 7.8, 10.6],
    loggia = (seed: number) =>
      gridAt(
        {
          w: 2,
          h: 2.2,
          cols: [
            [0.8, [[0, 'leaf']]],
            [0.6, [[0, 'glass']]],
            [0, [[0, 'glass']]],
          ],
          frame: WHITE,
          e: 0.07,
          deep: 0.08,
          side: LIME,
          room: 'home',
          seed,
        },
        fine,
      ),
    low = gridAt(
      {
        w: 1.5,
        h: 1.15,
        cols: [
          [0, [[0, 'glass']]],
          [0, [[0, 'glass']]],
        ],
        frame: WHITE,
        e: 0.07,
        deep: 0.08,
        side: LIME,
        sill: WHITE,
        room: 'dark',
        seed: 42,
      },
      fine,
    )
  skin(out, f, rect(4.7, -0.5, U, EAVE), LIME, [low(4.95, 3.2), ...floors.map((v, i) => loggia(420 + i)(4.85, v + 0.04))], fine, 0, 0.3)
  f.block(m, 4.88, 0.98, 6.55, 3.08, 0, 0.03, { mat: 'paint', tint: '#c9a93a' })
  f.block(m, 4.84, 3.08, 6.6, 3.14, 0, 0.06, WHITE)
  // the wall that screens the balconies from the grid stands on a pier
  f.block(m, U - 0.14, 0, U, EAVE - OVER + 0.1, 0, 0.98, LIME)
  floors.forEach((v, i) => {
    f.block(m, 4.7, v - 0.17, U - 0.14, v, 0, 0.98, POST)
    // plain to the side, boards along the front
    f.block(m, 4.7, v - 0.17, 4.75, v + 0.94, 0, 1, { mat: 'paint', tint: '#e2e2dc' })
    if (!fine) return f.block(m, 4.75, v - 0.17, U, v + 0.94, 0.96, 1.02, { mat: 'paint', tint: '#cfd0c9' })
    for (let k = 0; k < 6; k++)
      f.block(m, 4.75, v - 0.17 + k * 0.186, U, v - 0.17 + k * 0.186 + 0.168, 0.975, 1.02, {
        mat: 'paint',
        tint: '#d9dad3',
        k: 0.96 + ((k * 7) % 5) * 0.015,
      })
    f.panel(m, 4.75, v - 0.17, U, v + 0.94, 0.965, { mat: 'plain', tint: '#5d5e5a' })
    m.face([f.at(U - 0.14, v, 0.96), f.at(4.75, v, 0.96), f.at(4.75, v + 0.94, 0.96), f.at(U - 0.14, v + 0.94, 0.96)], {
      mat: 'paint',
      tint: '#cfd0c9',
    })
    for (const [u, w] of [
      [5.6 + i * 0.12, 0.55],
      [6.45, 0.5],
    ])
      f.block(m, u - w / 2, v + 0.86, u + w / 2, v + 1.03, 1.02, 1.2, { mat: 'paint', tint: '#3b3a37' })
  })
  bump(out, f, 0, -0.5, U, EAVE)
  overhang(
    out,
    [A, [f.at(U, 0)[0], f.at(U, 0)[1]]],
    Z + EAVE,
    OVER,
    1,
    { mat: 'paint', tint: '#d6d5cd' },
    fine,
    { mat: 'paint', tint: '#6a6c6b' },
    ZINC,
  )
  // the roof above the balconies ends beside the attic
  m.face(
    [
      f.at(U, EAVE - OVER - 0.07, 0),
      f.at(U, EAVE - OVER - 0.07, OVER),
      f.at(U, EAVE - OVER + 0.13, OVER),
      f.at(U, EAVE + 0.13, 0),
    ].reverse(),
    LIME,
  )

  // ---- the grid: ten bays, three storeys
  const posts = Array.from({ length: 11 }, (_, k) => L - 0.1 - k * BAY),
    look = {
      w: BAY - 0.15,
      h: 1.55,
      sashes: [1],
      deep: 0.03,
      side: WHITE,
      sill: WHITE,
      ledge: [0.05, 0.05, 0] as [number, number, number],
      e: 0.095,
    },
    kinds = [7, 8, 9].map(seed => windows({ ...look, seed, room: seed === 8 ? 'office' : 'home' }, fine))
  for (const [k, v] of [5.35, 8.2, 11.05].entries()) {
    skin(
      out,
      f,
      rect(U, v, L, v + 2.85),
      UPRIGHT,
      posts.slice(0, 10).map((u, i) => kinds[(i * 5 + k * 2 + ((i * i) % 3)) % 3](u - BAY / 2, v + 1)),
      fine,
      -0.05,
      0,
    )
    f.block(m, U, v + 2.55, L, v + 2.85, -0.1, -0.012, BAND)
    if (fine) out.stain('sill', f, U, v + 0.1, L, v + 0.95, 0.35, -0.04)
  }
  for (const u of [...posts, U + 0.09]) f.block(m, u - 0.075, 5.35, u + 0.075, 13.9, -0.1, 0.035, POST)
  f.block(m, U, 4.75, L, 5.35, -0.1, 0.03, BAND)
  f.block(m, U, 13.9, L, 14.72, -0.12, 0.05, POST)
  f.block(m, U, 14.72, L, 14.79, -0.16, 0.09, ZINC)
  // behind the attic a flat strip, then the tiles begin with a step
  m.face([f.at(U, EAVE + 0.15, 0), f.at(L, EAVE + 0.15, 0), f.at(L, EAVE + 0.15, -0.95), f.at(U, EAVE + 0.15, -0.95)], {
    mat: 'roof-flat',
    tint: '#8d897f',
  })
  m.face([f.at(U, EAVE + 0.15, -0.92), f.at(L, EAVE + 0.15, -0.92), f.at(L, EAVE + 1.05, -0.92), f.at(U, EAVE + 1.05, -0.92)], ZINC)
  bump(out, f, U, 4.4, L, EAVE)

  // ---- the shop floor, set back under the slab
  const DEEP = 0.95,
    END = L - 0.32,
    q = (u: number, v: number, d: number) => f.at(u, v, d),
    low0 = (u: number, d: number) => {
      const [x, y] = f.at(u, 0, d)
      return ground(x, y) - Z + 0.012
    }
  m.face([q(U, low0(U, 0), 0.1), q(END, low0(END, 0), 0.1), q(END, low0(END, -DEEP), -DEEP), q(U, low0(U, -DEEP), -DEEP)], {
    mat: 'paving',
    tint: '#85827b',
  })
  m.face([q(U, 0, 0), q(U, 0, -DEEP), q(U, 4.45, -DEEP), q(U, 4.45, 0)], BAND)
  m.face([q(END, 0, -DEEP), q(END, 0, 0), q(END, 4.45, 0), q(END, 4.45, -DEEP)], { mat: 'paint', tint: '#5f625f' })
  f.block(m, END, -0.5, L, 4.75, -0.3, 0.02, BAND)
  m.face([q(U, 4.42, -DEEP), q(END, 4.42, -DEEP), q(END, 4.42, 0), q(U, 4.42, 0)], { mat: 'paint', tint: '#6b6d69' })
  const g = new Face(f.at(U, 0.5, -DEEP), f.n, f.t),
    dark: Paint = { mat: 'paint', tint: '#33363a' }
  out.on(
    g,
    grid(
      {
        w: END - U,
        h: 3.93,
        cols: [
          [
            0.9,
            [
              [0.62, 'solid'],
              [2.95, 'glass'],
              [0, 'solid'],
            ],
          ],
          [
            3,
            [
              [0.62, 'solid'],
              [2.95, 'show'],
              [0, 'solid'],
            ],
          ],
          [
            2.9,
            [
              [0.62, 'solid'],
              [2.95, 'show'],
              [0, 'solid'],
            ],
          ],
          [
            3,
            [
              [0.62, 'solid'],
              [2.95, 'glass'],
              [0, 'solid'],
            ],
          ],
          [
            1.05,
            [
              [0.15, 'solid'],
              [2.6, 'leaf'],
              [0, 'solid'],
            ],
          ],
          [
            1.05,
            [
              [0.15, 'solid'],
              [2.6, 'leaf'],
              [0, 'solid'],
            ],
          ],
          [
            0,
            [
              [0.62, 'solid'],
              [2.95, 'glass'],
              [0, 'solid'],
            ],
          ],
        ],
        frame: STEEL,
        fill: dark,
        e: 0.05,
        deep: 0,
        side: dark,
        room: 'dark',
        goods: 'plants',
        stage: 1.4,
        wall: '#383633',
        seed: 421,
      },
      fine,
    ),
    0,
    0,
    0.02,
  )
  bump(out, g, 0, 0, END - U, 4)
  f.block(m, U - 0.3, 4.42, L + 0.15, 4.75, 0, 0.98, SLAB)
  f.block(m, U - 0.32, 4.4, L + 0.17, 4.47, 0.93, 1.02, { mat: 'paint', tint: '#5a5d5b' })
  m.face([q(U - 0.3, 4.42, 0), q(L + 0.15, 4.42, 0), q(L + 0.15, 4.42, 0.98), q(U - 0.3, 4.42, 0.98)], { mat: 'paint', tint: '#75776f' })
  chimney(out, 228.95, 147.05, Z + 17.6, Z + 20.4, 0.75, 1.05, 0.41, { mat: 'plaster', tint: '#a9a69d' }, fine ? 2 : 0)
  if (!fine) return out

  // triangles of white steel that once held signs
  for (const u of [15, 17.4, 18.7, 19.95])
    for (const [a, b] of [
      [q(u, 5.32, 0.03), q(u, 5.28, 0.62)],
      [q(u, 4.86, 0.03), q(u, 5.26, 0.6)],
      [q(u, 5.32, 0.05), q(u, 4.86, 0.05)],
    ])
      tube(m, [a, b], 0.018, 5, WHITE)
  out.stain('ledge', f, U, 4.76, L, 5.33, 0.5, 0.045)
  out.stain('ledge', f, U, 13.95, L, 14.7, 0.6, 0.065)
  for (const [u, s, w, h] of [
    [2.34, 2.7, 1.1, 1.15],
    [5.6, 2.7, 0.75, 1],
    [9.55, 2.7, 1.05, 1.1],
    [12.4, 2.85, 0.55, 0.7],
    [15.9, 2.7, 1.05, 1.1],
    [18.3, 2.7, 1.05, 1.1],
  ])
    roofWindow(out, f, u, s, EAVE, 1, w, h)
  letters(out, g, 5.3, 2.62, 1.9, 0.24, 'Kleine Rösterei', '#e9e5da', 0.05)
  number(out, f, U - 0.45, 2.4, '42')
  pipe(out, f, 4.52, EAVE - OVER - 0.05, 0.75, OVER + 0.05, { mat: 'paint', tint: '#b9bab4' })
  foot(out, f, U, 0.6)
  return out
}

export default landmark({
  title: 'Frauenstraße 42',
  sources: [
    'Geobasis NRW, building models, surface model and aerial picture (dl-de/zero-2-0)',
    'https://www.mapillary.com/app/?pKey=1302814541496611', // the ride of 29 August 2025, on to its 69th picture
  ],
  at: [236, 146],
  bearing: 180, // the program works in the block's own axes
  z: 57,
  build({ fine }) {
    const out = new Part()
    out.put(no42(fine), [-236, -146, -57])
    return bond(out)
  },
})
