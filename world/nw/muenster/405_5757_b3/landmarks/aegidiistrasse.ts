// The southern front of Aegidiimarkt: what stands on Aegidiistraße and the lane behind St. Aegidii. The survey cuts the complex
// at the edge of the block and knows only two heights there. The corner piece with the gravelled roof, the terrace over the lane,
// the flats above the court and the blue air pipes were measured in three photos with solved cameras (4 to 10 px at 1920 px).
import { lump } from '../../../../../kit/classical.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random, tube } from '../../../../../kit/shapes.ts'
import { felt, FLOOR, frame, gravel, inset, market, sideOf, up, yellow } from './market.ts'

/** Adds the southern front to the model of the court (aegidiihof.ts); a block may hold eight landmarks, so it is not one of its own.
 *  Sources: the photos Aegidiimarkt_Münster_01, 03 and 04 on Wikimedia Commons. */
export function front(out: Part, fine: boolean) {
  const m = out.m,
    rnd = random('aegidiistrasse'),
    { wing, block, tower, board, slot, terrace, loggia } = market(out, fine, 'aegidiistrasse')
  // Two ribbons and a terrace behind a long opening, next to the stair tower.
  const south: V2[] = [
    [129.6, -4.5],
    [137.5, -9.2],
    [141.6, -1.9],
    [133.6, 2.6],
  ]
  wing({
    ring: south,
    floor: 57.6,
    sides: [
      { g: 59, cols: [0.95], cuts: [terrace(0.5, 9, { deep: 4.6, next: 0.85, cols: [0.95], rails: [[1.35, 8.35]], back: 'tile' })] },
      { ground: 0.4, post: false },
      { hide: true },
      { hide: true },
    ],
  })
  // The slanted corner piece ends above the second band. Behind its columns: a tiled wall, three show cases and two doors.
  const corner: V2[] = [
    [137.5, -9.2],
    [144.3, -13.2],
    [155.9, -10.2],
    [141.6, -1.9],
  ]
  wing({
    ring: corner,
    ribbons: 1,
    top: 66.78,
    floor: 57.6,
    sides: [{ g: 58.9 }, { ground: 1.5, wall: true, cols: [] }, { hide: true }, { hide: true }],
  })
  if (fine) {
    const { f } = sideOf(
      inset(corner, () => 1.5),
      1,
    )
    board(f, 2.6, 62, 4.7, 0.62, 'Kopierladen am Markt', '#e9ebec', '#23418c', 0.16)
    for (let i = 0; i < 3; i++) {
      const u = 3 + i * 1.02
      f.block(m, u, up(60.1), u + 0.94, up(61.35), 0, 0.09, yellow)
      f.block(m, u + 0.07, up(60.17), u + 0.87, up(61.28), 0.05, 0.1, { mat: 'lacquer', tint: ['#1d1f22', '#37424a', '#3f6f8a'][i] })
      f.block(m, u + 0.24, up(60.4), u + 0.7, up(61), 0.09, 0.104, { mat: 'paint', tint: ['#d9d6cd', '#a8a59c', '#d8b04a'][i] })
    }
    for (const [u, w] of [
      [6.6, 1.05],
      [9.1, 0.95],
    ]) {
      f.block(m, u - 0.08, up(59), u + w + 0.08, up(61.95), 0, 0.06, frame)
      f.block(m, u, up(59.05), u + w, up(61.2), 0.03, 0.08, { mat: 'metal', tint: '#3a2c27' })
      for (let k = 0; k < 6; k++)
        f.block(m, u + 0.05, up(61.32) + k * 0.1, u + w - 0.05, up(61.37) + k * 0.1, 0.05, 0.1, { mat: 'metal', tint: '#57473f' })
      f.block(m, u + w - 0.14, up(60), u + w - 0.1, up(60.25), 0.08, 0.13, { mat: 'metal', tint: '#b9b9b5' })
    }
    const g = sideOf(south, 0).f
    board(g, 2.6, 61.9, 4, 0.62, 'Buchhandlung', '#14734f', '#f4f6f4', -1.9)
    // shrubs in the trough behind the rail
    for (let i = 0; i < 16; i++)
      lump(
        m,
        g.at(1.6 + i * 0.42, up(70.3) + rnd() * 0.2, -0.85 - rnd() * 0.3),
        0.28 + rnd() * 0.2,
        { mat: 'foliage', tint: i % 3 ? '#4a5a30' : '#5d6c3c' },
        1,
        i,
        6,
      )
  }
  // Flats above the offices: a closed wall of two storeys looks over the glazed hall.
  const flats: V2[] = [
    [133.6, 2.6],
    [141, -1.3],
    [150.3, 3.5],
    [134.8, 12.7],
  ]
  wing({
    ring: flats,
    floor: 57.6,
    sides: [{ hide: true }, { hide: true }, { g: 59, cols: [10], ground: 1.2 }, { hide: true }],
    attic: [
      {
        ring: flats,
        top: 76.35,
        cover: felt,
        sides: [
          {
            cuts: [
              { kind: 'window', a: 1, b: 3.6, z0: 69.9, z1: 72.3 },
              { kind: 'window', a: 4.6, b: 7.2, z0: 69.9, z1: 72.3 },
              slot(4, 73.4, 75.6),
            ],
          },
          { hide: true },
          {
            cuts: [
              { kind: 'slot', a: 0.35, b: 2, z0: 69.9, z1: 72.35, cols: [0.8], strips: [[1.2, 1.95]] },
              { kind: 'slot', a: 0.35, b: 1.9, z0: 73.1, z1: 75.55, cols: [0.8], strips: [[1.2, 1.85]] },
              terrace(5.45, 14.7, { z0: 73.1, z1: 75.55, deep: 5, cols: [10], rails: [[5.5, 9.6]], back: 'tile' }),
              loggia(8.65, 14.85, 69.9, 72.35, { cols: [10], strips: [[8.7, 9.6]], rails: [[10.4, 14.8]], back: 'tile', deep: 2.6 }),
              slot(17.1, 73.1, 75.55),
            ],
          },
          { hide: true },
        ],
      },
    ],
  })
  block({
    ring: [
      [134.8, 12.7],
      [132.2, 14.2],
      [126.2, 3.9],
      [128.7, 2.4],
      [133.6, 2.6],
    ],
    low: 62.3,
    top: 76.36,
    floats: true,
    cover: felt,
    sides: [
      { cuts: [slot(1.5, 66.9, 69.15), slot(1.5, 70.2, 72.4)] },
      {},
      { cuts: [slot(1.45, 66.9, 69.15), slot(1.45, 70.2, 72.4)] },
      {},
      { hide: true },
    ],
  })
  tower(
    [
      [126.37, -1.55],
      [126.57, -2.32],
      [128.94, -3.67],
      [129.72, -3.47],
      [134.6, 4.6],
      [134.3, 5.4],
      [131.9, 6.7],
      [131.1, 6.5],
    ],
    79.4,
  )
  // The closed house over the delivery yard at the end of the lane.
  block({
    ring: [
      [94.4, 14.6],
      [93.4, 17.3],
      [82.4, 23.9],
      [79.5, 23.4],
      [75.3, 16.4],
      [90.2, 7.6],
    ],
    low: FLOOR,
    top: 66.6,
    cover: gravel,
    sides: [
      {},
      { hide: true },
      {},
      {},
      { cuts: [slot(4, 63.7, 65.7), slot(12, 63.7, 65.7)] },
      { cuts: [{ kind: 'slot', a: 0.9, b: 2.7, z0: 63.7, z1: 65.8, cols: [1.35] }] },
    ],
  })
  // Blue air pipes of the car park climb over its roof, the tallest towards the tower.
  const blue: Paint = { mat: 'paint', tint: '#3d6fa6' }
  for (let k = 0; k < 5; k++)
    for (const r of [0, 1]) {
      const at: V3 = [90.9 + k * 0.82 - r * 0.45, 17.1 - k * 0.5 - r * 0.78, up(66.3)],
        h = 13.2 + k * 0.42
      lathe(
        m,
        at,
        [
          [0.4, 0],
          [0.4, h],
          [0.34, h],
          [0.34, h - 0.5],
          [0, h - 0.5],
        ],
        fine ? 18 : 6,
        blue,
      )
      if (fine)
        for (const z of [3.2, 6.6, 10])
          lathe(
            m,
            [at[0], at[1], at[2] + z],
            [
              [0.4, 0],
              [0.43, 0.02],
              [0.43, 0.08],
              [0.4, 0.1],
            ],
            18,
            blue,
          )
    }
  box(m, [90, 18.2, up(66.3)], 1, 1, 12.4, 0.54, blue)
  if (fine) {
    board(sideOf(flats, 2).f, 15.2, 65.95, 4.6, 0.62, 'Volkshochschule', '#eceeee', '#2b4c9b', 0.5)
    // A skylight and the vents of the flats, placed after the aerial picture.
    box(m, [129.7, 7, up(76.1)], 4.3, 3.4, 0.5, -0.53, { mat: 'paint', tint: '#dfe1dd' })
    const sky = sideOf(
      [
        [127.9, 8],
        [131.6, 5.9],
      ],
      0,
    ).f
    for (let i = 0; i < 3; i++)
      m.face(
        [
          [0.1, 0.1],
          [1.2, 0.1],
          [1.2, 2.9],
          [0.1, 2.9],
        ].map(([u, d]) => sky.at(u + i * 1.35, up(76.62), 1.5 - d)),
        { mat: 'lacquer', tint: '#5f7482' },
      )
    for (const [x, y] of [
      [151.3, 13.6],
      [148.3, 10.3],
      [149.6, 9.4],
      [150.6, 9],
    ])
      lathe(
        m,
        [x, y, up(76.5)],
        [
          [0.13, 0],
          [0.13, 0.75],
          [0.2, 0.75],
          [0.2, 0.9],
          [0, 0.97],
        ],
        10,
        { mat: 'metal', tint: '#c9ccc9' },
      )
    for (const [x, y] of [
      [138.3, 3.9],
      [137.2, 6.2],
      [141.5, 5.4],
    ])
      lathe(
        m,
        [x, y, up(75.9)],
        [
          [0.1, 0],
          [0.1, 0.7],
          [0.17, 0.7],
          [0.17, 0.84],
          [0, 0.9],
        ],
        10,
        { mat: 'metal', tint: '#c9ccc9' },
      )
  }
  if (fine)
    tube(
      m,
      [
        [93.9, 14.6, up(78)],
        [90.2, 16.9, up(78)],
        [89.8, 17.9, up(78)],
      ],
      0.05,
      6,
      blue,
    )
}
