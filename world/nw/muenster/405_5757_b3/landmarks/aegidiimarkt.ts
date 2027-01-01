// The two northern wings of the market, its stair towers and the glass roofs in the court.
// Every wing follows one section: columns in front of recessed shops, two or three ribbons of
// windows between tiled bands, and a closed attic with terraces cut into it. The outlines and
// heights are surveyed, the levels in between were read from the panorama across Johannisstraße.
import { lump } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { V2 } from '../../../../../kit/mesh.ts'
import { box, lathe, random } from '../../../../../kit/shapes.ts'
import { DATUM, felt, frame, gravel, look, market, roofing, sideOf, tile, TOP, up } from './market.ts'

export default landmark({
  title: 'Aegidiimarkt',
  sources: [
    'Geobasis NRW LoD2, DENW49AL0000gdHz and DOP NRW',
    'https://commons.wikimedia.org/wiki/File:Aegiidimark_aus_Sicht_Johannisstraße.jpg',
    'https://commons.wikimedia.org/wiki/File:Bushaltestelle_Aegidiimarkt-LWL-Museum,_3,_Mitte,_Münster.jpg',
    'https://commons.wikimedia.org/wiki/File:Bushaltestelle_Aegidiimarkt-LWL-Museum,_4,_Mitte,_Münster.jpg',
  ],
  at: [0, 0],
  bearing: 180,
  z: DATUM,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      rnd = random('aegidiimarkt')
    const { wing, block, tower, canopies, board, rail, slot, terrace, loggia } = market(out, fine, 'aegidiimarkt')
    // East wing, from Rothenburg round to the passage and back along the court. Its closed storey is not one box: the slanted front by
    // the bus stop ends above the third band, and the part over the bend of the street is one storey taller.
    const TALL = 76.35
    wing({
      ring: [
        [186.8, 58],
        [171.8, 66.9],
        [158.1, 75.1],
        [146.8, 72.2],
        [139.6, 76.5],
        [134.3, 67.7],
        [130.7, 61.6],
        [145.6, 52.8],
        [149.8, 59.8],
        [156.8, 55.6],
        [159.4, 60],
        [165.6, 56.6],
        [163.1, 51.9],
        [170.7, 47.4],
        [181.3, 50.1],
      ],
      sides: [
        { g: 58.1 },
        { g: 57.6 },
        { g: 57.4, step: true },
        { g: 57.1 },
        { g: 57.7, ground: 0.3 },
        { hide: true },
        { g: 58.6 },
        { g: 59.4 },
        { g: 58.9 },
        { g: 58.8, ground: 0.4 },
        { g: 58.8, ground: 0.4 },
        { g: 59.3, ground: 0.4 },
        { g: 59.4 },
        { g: 59.2 },
        { g: 58.7 },
      ],
      cover: roofing,
      ways: [{ a: [164.3, 57.6], b: [170.4, 67.7], half: 1.1 }],
      attic: [
        {
          ring: [
            [186.8, 58],
            [175.3, 64.82],
            [169.9, 55.3],
            [165.6, 57],
            [163.1, 51.9],
            [170.7, 47.4],
            [181.3, 50.1],
          ],
          top: TOP,
          cover: roofing,
          sides: [
            { cuts: [terrace(8.9, 12.7, { deep: 4 })] },
            { hide: true },
            { hide: true },
            {},
            { cuts: [terrace(4.9, 8.2, { deep: 4 })] },
            { cuts: [loggia(7.4, 9.7, 69.9, 72.35), slot(3)] },
            { cuts: [slot(1.13), terrace(5.1, 9.6, { deep: 4.8, next: 4.4 })] },
          ],
        },
        {
          ring: [
            [154.6, 67.5],
            [139.6, 76.5],
            [134.3, 67.7],
            [130.7, 61.6],
            [145.6, 52.8],
            [149.8, 59.8],
            [156.8, 55.6],
            [159.4, 60],
          ],
          top: TOP,
          cover: roofing,
          sides: [
            { cuts: [terrace(1.1, 4.9, { deep: 3.9 }), slot(8.2), terrace(9.7, 13.5, { deep: 4 })] },
            { cuts: [slot(4.6)] },
            { hide: true },
            { cuts: [terrace(0.5, 4.4, { deep: 4.2 }), slot(8.7), terrace(13, 17.3, { deep: 4.5, next: 4.2 })] },
            {},
            { cuts: [terrace(0.5, 7.6, { deep: 4, cols: [4] })] },
            { cuts: [slot(2.5)] },
            { hide: true },
          ],
        },
        {
          ring: [
            [175.3, 64.82],
            [160.9, 73.42],
            [155.4, 63.4],
            [170, 54.8],
          ],
          top: TALL,
          cover: felt,
          sides: [
            { cuts: [4.6, 11.9].flatMap(u => [slot(u, 69.9, 72.35), slot(u, 73.4, 75.65)]) },
            { cuts: [slot(4, 73.4, 75.65)] },
            { cuts: [slot(4, 73.4, 75.65), slot(12, 73.4, 75.65)] },
            { cuts: [slot(4, 73.4, 75.65)] },
          ],
        },
        {
          ring: [
            [160.9, 73.42],
            [158.1, 75.1],
            [152.6, 65.9],
            [155.4, 64.2],
          ],
          top: 74.4,
          cover: gravel,
          sides: [
            { cuts: [{ kind: 'slot', a: 1.9, b: 3.2, z0: 69.9, z1: 72.35, next: 1.5 }] },
            { cuts: [slot(6)] },
            { hide: true },
            { hide: true },
          ],
        },
      ],
    })
    if (fine) {
      const ring: V2[] = [
        [160.9, 73.42],
        [158.1, 75.1],
        [152.6, 65.9],
      ]
      for (const i of [0, 1]) {
        const { f, l } = sideOf(ring, i)
        rail(f, 0.1, l - 0.2, 74.45, 0.22)
      }
      // the roof garden above the bend
      for (let k = 0; k < 46; k++) {
        const s = k / 46,
          q: V2 = s < 0.55 ? [171.6 + s * 14, 56.2 + s * 8.4 + rnd()] : [179.3 - (s - 0.55) * 9, 60.6 - (s - 0.55) * 20 + rnd()]
        lump(
          m,
          [q[0] + rnd() * 0.6, q[1], up(73) + rnd() * 0.5],
          0.35 + rnd() * 0.45,
          { mat: 'foliage', tint: k % 3 ? '#43552b' : '#56693a' },
          1.1,
          k,
          6,
        )
      }
    }
    // West wing. To the street its shops are only half as high, so a third ribbon fits under the lowest band. To the court
    // it is no office wing but flats: closed walls with balconies on three floors, and one floor less in the middle.
    wing({
      ring: [
        [133.3, 80.2],
        [125.6, 84.7],
        [114.4, 81.9],
        [107.2, 86.2],
        [90.1, 57.4],
        [93.1, 45.8],
        [101.6, 40.7],
        [107.8, 37.1],
        [112.3, 44.7],
        [109.4, 56],
        [113.7, 63.2],
        [109, 66.1],
        [112.6, 72.2],
        [124.5, 65.2],
      ],
      sides: [
        { g: 56.6, mid: true },
        { g: 56.4, mid: true, step: true },
        { g: 56.3, mid: true },
        { g: 56.2, mid: true },
        { g: 56.3, mid: true, step: true },
        { ground: 0.4, hide: true },
        { hide: true },
        { g: 58.4, open: 0 },
        { g: 58.2, open: 0, cols: [] },
        { g: 57.9, open: 0 },
        { ground: 0.4, hide: true },
        { ground: 0.4, hide: true },
        { g: 57.5 },
        { ground: 0.3, g: 57.5 },
      ],
      cover: gravel,
      ways: [{ a: [99.7, 73.6], b: [109.8, 67.5], half: 1.15 }],
      attic: [
        {
          ring: [
            [133.3, 80.2],
            [125.6, 84.7],
            [117, 69.6],
            [124.5, 65.2],
          ],
          top: TOP,
          cover: roofing,
          sides: [
            { cuts: [slot(1.3, undefined, undefined, false), terrace(4.3, 8.9, { deep: 4.4, next: 4.2 })] },
            { cuts: [slot(12)] },
            { cuts: [terrace(0.6, 4.6, { deep: 4 }), slot(6.9)] },
            { cuts: [] },
          ],
        },
        {
          ring: [
            [118.7, 79.2],
            [107.2, 86.2],
            [94.5, 64.4],
            [105.7, 57.7],
          ],
          top: TOP,
          cover: felt,
          sides: [
            { cuts: [slot(6.9), terrace(9.1, 13.4, { deep: 4.6, next: 4.3 })] },
            { cuts: [slot(8), slot(12.6), terrace(16.7, 21.2)] },
            { cuts: [2.2, 7.4].map(u => ({ kind: 'window' as const, a: u, b: u + 3.4, z0: 70.2, z1: 72.4 })) },
            { cuts: [{ kind: 'window', a: 8.5, b: 11.6, z0: 70.2, z1: 72.7 }, slot(18)] },
          ],
        },
        {
          // the balcony house by the court, as far as the southern passage
          ring: [
            [112.3, 44.7],
            [97.4, 53.7],
            [93.1, 45.8],
            [103.5, 39.7],
            [93.2, 22.5],
            [97.5, 19.9],
          ],
          top: TOP,
          cover: roofing,
          sides: [
            { cuts: [{ kind: 'slot', a: 6.9, b: 7.75, strips: [[6.95, 7.7]] }, terrace(12.9, 17.4, { deep: 4.5, next: 4.3 })] },
            {},
            { cuts: [slot(3)] },
            { hide: true },
            { hide: true },
            {
              open: 0,
              cuts: [
                terrace(6.9, 12.15, { deep: 4, cols: [11.35], strips: [[11.6, 12.1]], rails: [[6.95, 11]] }),
                {
                  kind: 'slot',
                  a: 17.6,
                  b: 20.6,
                  cols: [20.15],
                  strips: [
                    [17.65, 18.7],
                    [18.7, 19.75],
                  ],
                },
                terrace(24.2, 28.9, { deep: 4.2, next: 0.85 }),
                loggia(6.9, 12.4, 66.9, 69.15, { cols: [11.35], strips: [[11.7, 12.35]], rails: [[6.95, 11]] }),
                {
                  kind: 'slot',
                  a: 17.5,
                  b: 20.5,
                  z0: 66.9,
                  z1: 69.15,
                  cols: [20.05],
                  strips: [
                    [17.55, 18.6],
                    [18.6, 19.65],
                  ],
                },
                loggia(22.8, 28.85, 66.9, 69.15, { cols: [28.4], strips: [[22.9, 23.95]], rails: [[24, 28]], boxes: true, deep: 2.4 }),
                loggia(14.2, 21.1, 63.35, 65.5, {
                  cols: [20],
                  strips: [
                    [14.25, 15.05],
                    [20.35, 21.05],
                  ],
                  rails: [[15.1, 19.6]],
                }),
                loggia(24.1, 28.5, 63.35, 65.5, { cols: [28.1], deep: 2.4 }),
              ],
            },
          ],
        },
        {
          ring: [
            [105.2, 49],
            [113.7, 63.2],
            [109, 66.1],
            [100.6, 51.8],
          ],
          top: 70.15,
          cover: gravel,
          sides: [
            {
              open: 0,
              cuts: [
                loggia(0.15, 3.2, 66.9, 69.0),
                loggia(6, 12.7, 66.9, 69.0, { cols: [7.55], strips: [[6.05, 7.15]], rails: [[7.95, 12.65]] }),
                loggia(5.9, 12.7, 63.35, 65.5, { cols: [7.55], strips: [[5.95, 7.15]], rails: [[7.95, 12.65]] }),
              ],
            },
            { open: 0 },
            { hide: true },
            { hide: true },
          ],
        },
        {
          ring: [
            [112.3, 44.7],
            [109.4, 56],
            [105.2, 49],
          ],
          low: 62.3,
          top: 66.8,
          cover: gravel,
          sides: [{ cuts: [loggia(0.8, 5.2, 63.35, 65.5, { deep: 2.2 })] }, { hide: true }, { hide: true }],
        },
        {
          ring: [
            [94.5, 64.4],
            [90.1, 57.4],
            [95.2, 54.3],
            [99.6, 61.4],
          ],
          top: TOP,
          cover: roofing,
          sides: [{ cuts: [terrace(3.3, 8.2, { deep: 4.9, next: 4.4 })] }, {}, {}, {}],
        },
      ],
    })
    if (fine) {
      const { f } = sideOf(
        [
          [105.2, 49],
          [113.7, 63.2],
        ],
        0,
      )
      rail(f, 0.3, 16, 70.18, 0.25)
    }
    // The storey over the passage leaves the way between street and court open.
    const link: V2[] = [
      [134.3, 67.7],
      [136.7, 71.7],
      [134.2, 73.2],
      [131.8, 69.2],
      [128, 71],
      [124.5, 65.2],
      [130.7, 61.6],
    ]
    block({
      ring: link,
      low: 62.3,
      top: TOP,
      cover: roofing,
      floats: true,
      sides: link.map((_, i) => ({ hide: i === 0 || i === 2 || i === 3 || i === 4 || i === 6 })),
    })
    for (const [a, b] of [
      [link[1], link[2]],
      [link[5], link[6]],
    ]) {
      const { f, l } = sideOf([a, b, [0, 0]], 0)
      for (const z of [63.4, 66.75, 70.1]) {
        f.block(m, 0.35, up(z) - 0.05, l - 0.35, up(z) + 2.35, -0.05, 0.03, frame)
        out.panes.add(f, 0.42, up(z), l - 0.42, up(z) + 2.28, 0.04, look(l - 0.84, 2.28, 'office', l > 4 ? 6 : 2), rnd())
      }
    }
    // Closed stair towers with cut-off corners.
    const towers: [V2[], number][] = [
      [
        [
          [134.2, 73.2],
          [136.2, 76.5],
          [135.9, 77.3],
          [134, 78.4],
          [133.2, 78.2],
          [128.1, 71.4],
          [131.8, 69.2],
        ],
        76.05,
      ],
      [
        [
          [114.6, 66.8],
          [115.7, 68.7],
          [115.5, 69.5],
          [108.6, 74.7],
          [106.4, 70.9],
          [113.8, 66.6],
        ],
        76.07,
      ],
      [
        [
          [161.3, 54.8],
          [165.7, 62.1],
          [162.8, 63.9],
          [158.4, 56.5],
          [158.7, 55.7],
          [160.6, 54.6],
        ],
        79.41,
      ],
    ]
    for (const [ring, top] of towers) tower(ring, top)

    // Lift heads and vents break the flat roofs.
    for (const [x, y, w, h] of [
      [128, 72.3, 1.5, 1.3],
      [142.2, 63.8, 1.5, 1.4],
      [168.8, 60, 1.5, 4.4],
      [104.8, 67.9, 1.5, 1.4],
      [160.4, 62.8, 1.3, 4.3],
    ] as const)
      box(m, [x, y, up(72.7)], w, w * 0.8, h, 0.53, { mat: 'paving', tint: '#ab927f', uv: 2.4 })

    // Folded glass roofs: each bay rises to a point and drains to its corners.
    const bays: V2[][] = [
      [
        [112.3, 45.2],
        [119.3, 40.6],
        [123.8, 47.3],
        [117.2, 51.2],
      ],
      [
        [112.3, 45.2],
        [117.2, 51.2],
        [109.8, 56],
      ],
      [
        [109.8, 56],
        [117.2, 51.2],
        [114, 62.8],
      ],
      [
        [131.3, 60.8],
        [133.9, 50.4],
        [138.2, 56.2],
      ],
      [
        [133.9, 50.4],
        [141.1, 46.1],
        [145, 52.8],
        [138.2, 56.2],
      ],
      [
        [146, 53],
        [157, 55.2],
        [150.2, 59.2],
      ],
    ]
    canopies(bays, (a, b) => bays.filter(r => r.includes(a) && r.includes(b)).length < 2)
    // Two tiled drums by the bus stop carry the posters.
    for (const [x, y, h] of [
      [150.9, 77.9, 3.75],
      [149.3, 77, 4.25],
    ] as const) {
      lathe(
        m,
        [x, y, up(56.6)],
        [
          [1.35, 0],
          [1.35, 0.72],
          [0.95, 0.72],
          [0.95, h],
          [1.03, h],
          [1.03, h + 0.14],
          [0, h + 0.14],
        ],
        fine ? 28 : 8,
        tile,
      )
      if (fine)
        lathe(
          m,
          [x, y, up(58.1)],
          [
            [0.965, 0],
            [0.965, 1.5],
          ],
          28,
          { mat: 'paint', tint: '#cfcbc0' },
        )
      box(out.hit, [x, y, up(56.6)], 1.8, 1.8, h)
    }
    return out
  },
})
