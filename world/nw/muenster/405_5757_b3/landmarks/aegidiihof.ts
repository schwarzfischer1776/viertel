// The southern half of Aegidiimarkt and its court: the wing by Rothenburg with the glass bridge, the adult
// education centre with the low glazed hall in front, the towers, the pavilion over the car park and the steps.
// Outlines come from the survey and the aerial picture. Heights were read from a solved photo of the court and
// agree with the survey within 0.3 m. The fountain sculpture (François Stahly, died 2006) is left out, its basin is not.
import { lump } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { front } from './aegidiistrasse.ts'
import { DATUM, felt, FLOOR, glass, gravel, inset, look, market, roofing, sideOf, steel, tile, TOP, up } from './market.ts'

const COURT = 59.45,
  teal: Paint = { mat: 'metal', tint: '#24605f' },
  brick: Paint = { mat: 'brick', tint: '#8c4f40' },
  stone: Paint = { mat: 'concrete', tint: '#7f8482' },
  grey: Paint = { mat: 'metal', tint: '#696c6c' },
  sedum: Paint = { mat: 'grass', tint: '#75603f' },
  dark: Paint = { mat: 'metal', tint: '#2a2827' },
  sheet: Paint = { mat: 'paint', tint: '#dbe3e2' }
/** Outlines run counter-clockwise, whichever way they were surveyed. */
const ccw = (r: V2[]) =>
  r.reduce((s, a, i) => s + a[0] * r[(i + 1) % r.length][1] - a[1] * r[(i + 1) % r.length][0], 0) > 0 ? r : [...r].reverse()

export default landmark({
  title: 'Aegidiimarkt, court, southern wings and the front on Aegidiistraße',
  sources: [
    'Geobasis NRW LoD2 and DOP NRW',
    'https://commons.wikimedia.org/wiki/File:Aegidiimarkt_VHS_Eingang.jpg',
    'https://commons.wikimedia.org/wiki/File:Aegidiimarkt_Münster_01.JPG',
    'https://commons.wikimedia.org/wiki/File:Aegidiimarkt_Münster_02.JPG',
    'https://commons.wikimedia.org/wiki/File:Aegidiimarkt_Münster_03.jpg',
    'https://commons.wikimedia.org/wiki/File:Aegidiimarkt_Münster_04.jpg',
    'https://commons.wikimedia.org/wiki/File:Aegidiimarkt_Münster_05.jpg',
    'https://commons.wikimedia.org/wiki/File:Aegidiimarkt_Münster_08.jpg',
  ],
  at: [0, 0],
  bearing: 180,
  z: DATUM,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      rnd = random('aegidiihof'),
      { wing, block, tower, awning, palm, tub, barrel, board, canopies, slot, terrace, loggia } = market(out, fine, 'aegidiihof')

    // By Rothenburg, over the café. The storey on top stands back behind a terrace.
    wing({
      ring: [
        [181.4, 22],
        [183.7, 20.6],
        [192.6, 35.6],
        [184.9, 40.1],
        [173.3, 37.1],
        [168.8, 29.5],
        [172.1, 27.5],
        [178.9, 23.4],
      ],
      floor: 57.9,
      sides: [
        { ground: 0.4, g: 59.1 },
        {
          g: 59,
          cols: [1.3, 9.25],
          cuts: [
            { kind: 'slot', a: 4.7, b: 5.55, strips: [[4.75, 5.5]] },
            { kind: 'slot', a: 7.2, b: 9.85, cols: [9.3], strips: [[8, 8.85]] },
            terrace(12.7, 17.4, { deep: 4.2, next: 0.85 }),
          ],
        },
        { g: 59, cols: [], cuts: [{ kind: 'slot', a: 7.35, b: 8.88, cols: [8.46], strips: [[7.4, 8.05]] }] },
        { g: 59.3, cuts: [{ kind: 'slot', a: 10.4, b: 11.94, cols: [11.5] }] },
        { g: 59.5, cuts: [terrace(0.35, 7.85, { deep: 3.9, cols: [0.78], piers: [4.18], boxes: true })] },
        { hide: true, post: false },
        { hide: true },
        { hide: true },
      ],
    })
    block({
      ring: [
        [172.1, 27.5],
        [180.6, 22.5],
        [185.6, 30.9],
        [177, 35.9],
      ],
      low: 72.7,
      top: 76.36,
      cover: felt,
      sides: [
        {},
        { cuts: [slot(5, 73.4, 75.5)] },
        {},
        {
          cuts: [
            { kind: 'window', a: 1.6, b: 2.7, z0: 73.4, z1: 74.8 },
            { kind: 'window', a: 5.4, b: 6.5, z0: 73.4, z1: 74.8 },
          ],
        },
      ],
    })
    // The higher part in the corner of the court, next to the entrance.
    wing({
      ring: [
        [172.1, 27.5],
        [168.8, 29.5],
        [165.1, 23.3],
        [169.8, 20.5],
      ],
      top: 76.1,
      floor: 58.4,
      cover: felt,
      sides: [
        { hide: true },
        {
          g: 59.6,
          cuts: [
            { kind: 'slot', a: 0.3, b: 1.85, z0: 69.9, z1: 72.35, cols: [0.72], strips: [[1.12, 1.8]] },
            { kind: 'slot', a: 0.3, b: 1.85, z0: 73.1, z1: 75.45, cols: [0.72], strips: [[1.12, 1.8]] },
            { kind: 'slot', a: 6.35, b: 7.15, z0: 69.6, z1: 72, strips: [[6.4, 7.1]] },
            terrace(4.3, 7.15, { z0: 73.4, z1: 75.3, deep: 3 }),
          ],
        },
        { hide: true, post: false },
        { hide: true },
      ],
    })
    // The adult education centre: one long house from the court to Aegidiistraße, one storey more than its neighbours.
    wing({
      ring: [
        [158.5, 27],
        [149.2, 12.5],
        [141, -1.3],
        [155.9, -10.2],
        [173, 18.2],
      ],
      ribbons: 3,
      top: 76.2,
      floor: 57.6,
      cover: felt,
      sides: [
        {
          g: 59.5,
          cols: [9.3],
          cuts: [
            { kind: 'window', a: 5.4, b: 8.8, z0: 73.25, z1: 75.6 },
            terrace(8.95, 13.6, { z0: 73.25, z1: 75.5, deep: 3.6, cols: [9.35], rails: [[9.75, 13.55]] }),
            { kind: 'slot', a: 15.2, b: 16.9, z0: 73.25, z1: 75.5, cols: [16.45], strips: [[15.25, 16]] },
          ],
        },
        { hide: true },
        {
          ground: 0.4,
          cols: [6, 12],
          cuts: [slot(6, 73.25, 75.5), slot(11, 73.25, 75.5), { kind: 'slot', a: 16, b: 17.3, z0: 73.25, z1: 75.5, next: 1.6 }],
        },
        {
          g: 59.2,
          cols: [7.5, 15.4, 23.6],
          cuts: [
            { kind: 'slot', a: 6.75, b: 9.1, z0: 73.25, z1: 75.5, cols: [7.5], strips: [[8, 9.05]] },
            terrace(12.65, 21.1, {
              z0: 73.25,
              z1: 75.5,
              deep: 4,
              cols: [15.4],
              rails: [
                [12.7, 15],
                [15.8, 21.05],
              ],
            }),
            slot(25.2, 73.25, 75.5),
            terrace(28.6, 32.6, { z0: 73.25, z1: 75.5, deep: 4 }),
          ],
        },
        { g: 59.6, cols: [9.4], cuts: [{ kind: 'slot', a: 15.5, b: 16.9, z0: 73.25, z1: 75.5, next: 1.9 }] },
      ],
      ways: [{ a: [163.6, 2.5], b: [149.6, 11], half: 1.3 }],
    })
    block({
      ring: [
        [158.6, 20.2],
        [147.4, 1.3],
        [154.6, -3.1],
        [166.2, 15.8],
      ],
      low: 75.9,
      top: 76.95,
      cover: felt,
    })
    // Lower towards Aegidiistraße, with a gravelled roof behind the last band.
    wing({
      ring: [
        [164.2, 3.9],
        [175.5, 6.8],
        [180, 14.4],
        [173.7, 18.2],
        [171.5, 18.9],
        [164.9, 6.1],
      ],
      top: 70.05,
      floor: 57.9,
      sides: [{ g: 59.2 }, { g: 59.1 }, { g: 59.1 }, { hide: true }, { hide: true }, { hide: true }],
    })
    // South-western wing: along the lane its top storey is a frame of beams in front of roof terraces.
    wing({
      ring: [
        [123.4, -0.8],
        [132.2, 14.2],
        [124, 19.1],
        [125, 20.7],
        [119.8, 24],
        [118.5, 22.3],
        [110.6, 27],
        [105.8, 19.1],
        [108.7, 7.9],
      ],
      top: 73.2,
      floor: 57.6,
      sides: [
        { g: 59.2, cuts: [slot(9.5)] },
        { g: 59.4, cuts: [slot(3)] },
        { ground: 0.6, g: 59.3 },
        { g: 59.3, cuts: [slot(3)] },
        { ground: 0.6, g: 59 },
        { g: 58.6, cuts: [terrace(0.9, 4.7), slot(7)] },
        { ground: 0.4, hide: true },
        { g: 58.5, cuts: [slot(3), slot(8.4)] },
        {
          g: 58.6,
          cols: [0.95, 8.4],
          cuts: [
            terrace(0.5, 17, {
              deep: 6,
              next: 1.3,
              cols: [0.95, 8.4],
              rails: [
                [1.35, 8],
                [8.8, 16.2],
              ],
            }),
          ],
        },
      ],
    })
    wing({
      ring: [
        [105.8, 19.1],
        [110.6, 27],
        [104, 30.9],
        [99.4, 23],
      ],
      top: 66.6,
      floor: 57,
      ribbons: 1,
      sides: [{ hide: true }, { g: 58.4 }, { hide: true }, { g: 58.4 }],
      ways: [{ a: [108.3, 28.4], b: [103.6, 20.5], half: 2 }],
    })
    // The south-western corner. Its side to the court belongs to the balcony house in aegidiimarkt.ts; here are only the shops under it.
    wing({
      ring: [
        [97.5, 19.9],
        [104, 30.9],
        [107.8, 37.1],
        [101.6, 40.7],
        [99.4, 37],
        [95.4, 39.4],
        [93.9, 36.9],
        [89.1, 39.7],
        [81.7, 27.2],
        [82.4, 23.9],
        [93.4, 17.3],
      ],
      sides: [
        { g: 58.4, open: 0 },
        { g: 58.4, open: 0 },
        { ground: 0.4, hide: true, post: false },
        { ground: 0.4, hide: true },
        { ground: 0.4, hide: true },
        { ground: 0.4, hide: true },
        { ground: 0.4, g: 57.7 },
        { g: 56.3, mid: true },
        { ground: 0.4, g: 56.2 },
        { g: 56.8, mid: true, hide: true },
        { ground: 0.4, g: 57.7, open: 0 },
      ],
      ways: [{ a: [94.65, 38.15], b: [105, 32.4], half: 1 }],
      attic: [
        {
          ring: [
            [93.2, 22.5],
            [103.5, 39.7],
            [101.6, 40.7],
            [99.4, 37],
            [95.4, 39.4],
            [93.9, 36.9],
            [89.1, 39.7],
            [81.7, 27.2],
            [82.4, 23.9],
            [93.4, 17.3],
            [97.5, 19.9],
          ],
          top: TOP,
          cover: gravel,
          sides: [
            { hide: true },
            { hide: true },
            { hide: true },
            { hide: true },
            { hide: true },
            { cuts: [slot(2.8)] },
            { cuts: [slot(2), terrace(4.4, 8.6, { deep: 4.4 }), slot(11.6)] },
            {},
            { cuts: [loggia(1.2, 4.6, 69.9, 72.35), slot(9)] },
            {
              open: 0,
              cuts: [
                { kind: 'slot', a: 2.3, b: 3.2, z0: 69.9, z1: 72, strips: [[2.35, 3.15]] },
                loggia(0.6, 4.5, 66.9, 69.15, { cols: [1.9], rails: [[2.3, 4.45]] }),
                loggia(0.6, 4.5, 63.35, 65.5, { cols: [1.9], rails: [[2.3, 4.45]], boxes: true }),
              ],
            },
            { hide: true },
          ],
        },
      ],
    })
    const towers: [V2[], number][] = [
      [
        [
          [173.7, 18.2],
          [175.4, 17.3],
          [175.7, 17.9],
          [179.1, 16],
          [179.9, 16.3],
          [181, 18.2],
          [180.8, 19],
          [177.5, 20.9],
          [170.7, 25],
          [169.2, 22.5],
          [169.8, 20.5],
        ],
        82.25,
      ],
      [
        [
          [147.4, 6.1],
          [150.7, 4.2],
          [154.8, 1.9],
          [156.5, 4.8],
          [152.6, 7.2],
          [149.2, 9.1],
          [148.4, 8.9],
          [147.2, 7],
        ],
        82.5,
      ],
      [
        [
          [177.5, 20.9],
          [178.9, 23.4],
          [172.1, 27.5],
          [170.7, 25],
        ],
        76.4,
      ],
      [
        [
          [99.4, 37],
          [101.6, 40.7],
          [97.5, 43.1],
          [97.1, 42.3],
          [95, 43.6],
          [93.8, 44.3],
          [93, 44],
          [91.9, 42.2],
          [92.1, 41.4],
          [93.2, 40.7],
        ],
        76.1,
      ],
      [
        [
          [80.4, 25],
          [82.4, 23.9],
          [82.5, 24.1],
          [82.1, 25.9],
          [81.7, 27.2],
        ],
        73.4,
      ],
      [
        [
          [93.4, 17.3],
          [95.3, 16.2],
          [97.5, 19.9],
          [96.4, 20],
          [94.7, 19.5],
        ],
        73.4,
      ],
    ]
    for (const [ring, top] of towers) tower(ccw(ring), top)
    for (const [x, y, w, h] of [
      [162.2, 13.4, 1.6, 2.2],
      [118, 9.6, 1.5, 1.4],
      [92, 29.4, 1.5, 1.3],
    ] as const)
      box(m, [x, y, up(h > 2 ? 75.8 : 72.8)], w, w * 0.8, h, 0.53, { mat: 'paving', tint: '#ab927f', uv: 2.4 })

    // The entrance in the corner: a dark canopy and glass doors under it.
    prism(
      m,
      ccw([
        [166.2, 25.15],
        [168.2, 28.5],
        [165.6, 30.05],
        [163.3, 26.1],
      ]),
      up(62.2),
      up(62.95),
      dark,
    )
    board(
      sideOf(
        [
          [165.6, 30.05],
          [163.3, 26.1],
        ],
        0,
      ).f,
      2.3,
      62.58,
      2.9,
      0.5,
      'Volkshochschule',
      '#2a2827',
      '#f2f2ee',
      0.04,
    )
    front(out, fine)
    cafe()
    bridge()
    hall()
    pavilion()
    steps()
    planters()
    basin()
    canopies(
      [
        [
          [120.1, 24.2],
          [125, 21.3],
          [128, 24.2],
          [121.7, 27.8],
        ],
        [
          [125, 21.3],
          [130, 18.3],
          [131.6, 22.1],
          [128, 24.2],
        ],
      ],
      (a, b) => !(a[0] === 125 && b[0] === 128) && !(a[0] === 128 && b[0] === 125),
    )
    return out

    /** The café by Rothenburg: awnings to the court and to the street, palms, olive trees and barrels as in the photo of 2025. */
    function cafe() {
      const court = sideOf(
          [
            [173.3, 37.1],
            [168.8, 29.5],
          ],
          0,
        ).f,
        street = sideOf(
          [
            [183.7, 20.6],
            [192.6, 35.6],
          ],
          0,
        ).f,
        z = up(COURT) - 0.03
      awning(court, 0.35, 8.5, 62.12)
      awning(street, 9.7, 16.9, 62.12, 1.9)
      for (const [x, y] of [
        [163.8, 40.3],
        [161.3, 39.3],
      ])
        palm([x, y, z])
      for (const [x, y] of [
        [159.4, 36.2],
        [169.8, 42],
      ])
        tub([x, y, z])
      for (const [x, y] of [
        [168, 41.7],
        [166.7, 32.4],
      ])
        barrel([x, y, z])
      tub([191.6, 33.2, up(58.97)])
      palm([194.9, 38.6, up(58.95)], 0.95)
      box(m, [164.9, 41.9, z], 0.62, 0.62, 0.5, 0.5, { mat: 'paint', tint: '#5a3a2c' })
      box(out.hit, [164.9, 41.9, z], 0.62, 0.62, 0.9, 0.5)
      if (!fine) return
      for (let i = 0; i < 9; i++)
        lump(
          m,
          [164.9 + (rnd() - 0.5) * 0.5, 41.9 + (rnd() - 0.5) * 0.5, z + 0.62 + rnd() * 0.4],
          0.2 + rnd() * 0.1,
          { mat: 'foliage', tint: i % 2 ? '#536a35' : '#647a42' },
          0.9,
          i,
          6,
        )
      board(court, 4.4, 62.86, 3.4, 0.62, 'Café Bogengang', '#8c5848', '#f3ead9', 0.06)
      // the board with today's dishes
      for (const s of [0, 1]) {
        const f = sideOf(
          [
            [160.2, 40.2],
            [159.55, 39.75],
          ],
          0,
        ).f
        const q = (u: number, h: number, d: number): V3 => f.at(u, z + h, s ? -d : d)
        const leaf = [q(0, 0, 0.28), q(0.62, 0, 0.28), q(0.62, 1.05, 0.02), q(0, 1.05, 0.02)]
        m.face(s ? leaf.reverse() : leaf, { mat: 'paint', tint: '#a32a2e' })
        const text = [q(0.05, 0.12, 0.262), q(0.57, 0.12, 0.262), q(0.57, 0.98, 0.05), q(0.05, 0.98, 0.05)]
        m.face(s ? text.reverse() : text, { mat: 'paint', tint: '#e9e4d8' })
      }
    }

    /** A glazed room over the way into the court, bent like a greenhouse. */
    function bridge() {
      const a: V2 = [179.15, 38.6],
        b: V2 = [176.55, 48.9],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        t: V2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
        at = (s: number, d: number, z: number): V3 => [a[0] + t[0] * s + t[1] * d, a[1] + t[1] * s - t[0] * d, up(z)],
        rib: V2[] = [
          [-4.2, 62.45],
          [-4.9, 63.5],
          [-4.9, 65.3],
          [-3.9, 67.3],
          [-2, 68.4],
          [2, 68.4],
          [3.9, 67.3],
          [4.9, 65.3],
          [4.9, 63.5],
          [4.2, 62.45],
        ],
        n = fine ? 9 : 1
      prism(
        m,
        [at(0, 4.3, 0), at(l, 4.3, 0), at(l, -4.3, 0), at(0, -4.3, 0)].map(q => [q[0], q[1]] as V2),
        up(62.25),
        up(62.6),
        dark,
      )
      m.face([at(0, -4.3, 62.25), at(l, -4.3, 62.25), at(l, 4.3, 62.25), at(0, 4.3, 62.25)], dark)
      prism(
        out.hit,
        [at(0, 4.9, 0), at(l, 4.9, 0), at(l, -4.9, 0), at(0, -4.9, 0)].map(q => [q[0], q[1]] as V2),
        up(62.25),
        up(68.4),
      )
      for (let i = 0; i + 1 < rib.length; i++) {
        const [p, q] = [rib[i], rib[i + 1]],
          pane = [at(0, p[0], p[1]), at(l, p[0], p[1]), at(l, q[0], q[1]), at(0, q[0], q[1])]
        out.clear.face(pane, glass)
        out.clear.face([...pane].reverse(), glass)
        tube(m, [at(0, p[0], p[1]), at(l, p[0], p[1])], 0.06, 4, dark)
      }
      tube(m, [at(0, 4.2, 62.45), at(l, 4.2, 62.45)], 0.06, 4, dark)
      // a gutter along the ridge, ribs, and a row of windows that open
      box(m, at(l / 2, 0, 68.4), 0.35, l, 0.12, Math.atan2(t[1], t[0]) - Math.PI / 2, dark)
      for (let i = 0; i <= n; i++)
        tube(
          m,
          rib.map(q => at((i * l) / n, q[0], q[1])),
          0.05,
          4,
          dark,
        )
      if (fine)
        for (const s of [-1, 1])
          for (let i = 1; i < n; i += 2) {
            const u = (i * l) / n,
              w = l / n
            tube(
              m,
              [
                at(u + 0.1, s * 4.93, 63.75),
                at(u + w - 0.1, s * 4.93, 63.75),
                at(u + w - 0.1, s * 4.93, 65.1),
                at(u + 0.1, s * 4.93, 65.1),
                at(u + 0.1, s * 4.93, 63.75),
              ],
              0.07,
              4,
              dark,
            )
          }
      // plants stand behind the glass of the side to the street
      if (fine)
        for (let i = 0; i < 12; i++)
          lump(
            m,
            at(0.8 + i * 0.8, 3.7 - rnd() * 0.5, 63.1 + rnd() * 0.5),
            0.45 + rnd() * 0.25,
            { mat: 'foliage', tint: '#3c4a2a' },
            1.1,
            i,
            6,
          )
    }

    /** One low storey of glass under a planted roof. */
    function hall() {
      const ring: V2[] = [
          [144, 35],
          [140.2, 27.7],
          [143.4, 17],
          [149.4, 12.9],
          [158.3, 27],
        ],
        eave = 62.69,
        inner = inset(ring, () => 3.2)
      ring.forEach((_, i) => {
        const { f, l } = sideOf(ring, i)
        if (i === 3) return
        const n = Math.max(2, Math.round(l / 1.75))
        f.block(m, 0, up(58.4), l, up(COURT) + 0.38, -0.12, 0, grey)
        if (!fine) return void out.panes.add(f, 0, up(COURT) + 0.38, l, up(eave) - 0.34, -0.05, look(l, 2.5, 'shop', n, 0.68), rnd())
        // one room behind the whole side, thin posts in front
        out.panes.add(
          f,
          0.02,
          up(COURT) + 0.38,
          l - 0.02,
          up(eave) - 0.34,
          -0.05,
          { ...look(l - 0.04, 2.52, 'dark', n, 0.68), frame: '#5c5f5f' },
          rnd(),
        )
        for (let k = 0; k <= n; k++)
          f.block(m, (k * l) / n - 0.035, up(COURT) + 0.38, (k * l) / n + 0.035, up(eave) - 0.34, -0.08, 0.03, grey)
      })
      sweep(
        m,
        ring,
        [
          [-0.3, -0.36],
          [0.08, -0.36],
          [0.08, 0.06],
          [-0.3, 0.06],
        ],
        up(eave),
        grey,
        true,
      )
      ring.forEach((a, i) => {
        const j = (i + 1) % ring.length,
          b = ring[j]
        m.face(
          [
            [a[0], a[1], up(eave)],
            [b[0], b[1], up(eave)],
            [inner[j][0], inner[j][1], up(eave) + 1.05],
            [inner[i][0], inner[i][1], up(eave) + 1.05],
          ],
          sedum,
        )
      })
      m.face(
        inner.map(q => [q[0], q[1], up(eave) + 1.05] as V3),
        sedum,
      )
      prism(out.hit, ring, up(58.4), up(eave))
      box(m, [149, 26.6, up(eave) + 0.75], 1.7, 1.1, 0.75, -0.53, dark)
    }

    /** Over the stairs and lifts of the car park: blue-green steel, glass, a pale tent roof. */
    function pavilion() {
      const roof: V2[] = ccw([
          [126, 35.9],
          [132.4, 31.8],
          [128.2, 24.6],
          [121.6, 28.4],
        ]),
        body = inset(roof, () => 0.75),
        ground = 58.6,
        eave = 62.5,
        c: V2 = [127.05, 30.2]
      body.forEach((q, i) => {
        const { f, l } = sideOf(body, i),
          n = Math.round(l / 1.35)
        box(m, [q[0], q[1], up(ground)], 0.18, 0.18, eave - ground, 0.55, teal)
        f.block(m, 0, up(ground), l, up(COURT) - 0.25, -0.06, 0, teal)
        out.panes.add(
          f,
          0.08,
          up(COURT) - 0.25,
          l - 0.08,
          up(61.75),
          -0.03,
          { ...look(l - 0.16, 2.5, 'hall', n, 0.72), frame: '#24605f' },
          rnd(),
        )
        f.block(m, 0, up(61.75), l, up(61.92), -0.09, 0.04, teal)
        if (fine)
          for (let k = 0; k < n; k++) {
            const u0 = (k * l) / n,
              u1 = ((k + 1) * l) / n
            tube(m, [f.at(u0, up(61.9)), f.at((u0 + u1) / 2, up(eave)), f.at(u1, up(61.9))], 0.03, 4, teal)
          }
      })
      sweep(
        m,
        roof,
        [
          [-0.12, -0.14],
          [0.03, -0.14],
          [0.03, 0.05],
          [-0.12, 0.05],
        ],
        up(eave),
        teal,
        true,
      )
      const crown = roof.map(q => [c[0] + (q[0] - c[0]) * 0.3, c[1] + (q[1] - c[1]) * 0.3, up(64.5)] as V3)
      roof.forEach((a, i) => {
        const j = (i + 1) % 4,
          b = roof[j]
        m.face([[a[0], a[1], up(eave)], [b[0], b[1], up(eave)], crown[j], crown[i]], sheet)
        m.face(
          [
            [b[0], b[1], up(eave) - 0.02],
            [a[0], a[1], up(eave) - 0.02],
            [crown[i][0], crown[i][1], crown[i][2] - 0.05],
            [crown[j][0], crown[j][1], crown[j][2] - 0.05],
          ],
          teal,
        )
      })
      m.face(crown, sheet)
      prism(out.hit, body, up(ground), up(eave))
      // The open stair beside it, behind a brick parapet and a rail.
      const pit: V2[] = ccw([
        [128.9, 37.5],
        [134, 34.6],
        [132.9, 32.7],
        [127.8, 35.6],
      ])
      m.face(
        pit.map(q => [q[0], q[1], up(59.12)] as V3),
        { mat: 'plain', tint: '#1b1c1e' },
      )
      sweep(
        m,
        pit,
        [
          [-0.24, -0.9],
          [0, -0.9],
          [0, 0],
          [-0.24, 0],
          [-0.24, -0.9],
        ],
        up(59.75),
        brick,
        true,
      )
      const rail = pit.map(q => [q[0], q[1], up(60.15)] as V3)
      tube(m, [...rail, rail[0]], 0.025, 5, steel)
      for (const q of pit)
        tube(
          m,
          [
            [q[0], q[1], up(59.7)],
            [q[0], q[1], up(60.15)],
          ],
          0.022,
          5,
          steel,
        )
      prism(out.hit, pit, up(58.6), up(60.15))
    }

    /** Five broad steps from the lower to the upper court, with a rail on the southern side. */
    function steps() {
      const low: V2[] = [
          [131.8, 42.6],
          [135.5, 49.2],
        ],
        top: V2[] = [
          [136.3, 39.7],
          [140.3, 46.5],
        ],
        mix = (a: V2, b: V2, s: number): V2 => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s],
        n = 5,
        z = (i: number) => up(58.86 + (i * (59.44 - 58.86)) / (n - 1))
      for (let i = 0; i < n; i++) {
        const ring = ccw([mix(low[0], top[0], i / n), mix(low[1], top[1], i / n), top[1], top[0]])
        prism(m, ring, up(58.3), z(i), brick, { mat: 'paving-red', tint: '#74564d' })
        prism(out.hit, ring, up(58.3), z(i))
      }
      const rail = [0, 0.5, 1].map((s): V3 => {
        const q = mix(low[0], top[0], s)
        return [q[0], q[1], up(58.86 + s * 0.6 + 0.95)]
      })
      tube(m, rail, 0.045, 8, { mat: 'metal', tint: '#9a9d9c' }, true)
      for (const q of rail) tube(m, [[q[0], q[1], up(58.6)], q], 0.03, 6, { mat: 'metal', tint: '#9a9d9c' })
    }

    /** Round brick beds that touch each other, with stones and low plants. */
    function planters() {
      for (const [x, y, r, h] of [
        [118, 59.4, 2.1, 0.95],
        [121, 58, 1.35, 0.8],
        [117.2, 56.2, 1.6, 0.55],
      ] as const) {
        const k = fine ? 28 : 8,
          ring = Array.from({ length: k }, (_, i): V2 => [x + r * Math.cos((i / k) * Math.PI * 2), y + r * Math.sin((i / k) * Math.PI * 2)])
        prism(m, ring, up(57.2), up(58.15) + h, brick, { mat: 'soil', tint: '#8d765a' })
        sweep(
          m,
          ring,
          [
            [-0.3, 0],
            [0.03, 0],
            [0.03, 0.08],
            [-0.3, 0.08],
          ],
          up(58.15) + h,
          { mat: 'brick', tint: '#7d4538' },
          true,
        )
        prism(out.hit, ring, up(57.2), up(58.2) + h)
        if (fine)
          for (let i = 0; i < 9; i++) {
            const w = rnd() * 6.28,
              d = rnd() * (r - 0.6)
            lump(
              m,
              [x + Math.cos(w) * d, y + Math.sin(w) * d, up(58.15) + h + 0.1],
              0.16 + rnd() * 0.16,
              i % 3 ? { mat: 'foliage', tint: '#4c5f2e' } : { mat: 'stone', tint: '#9a9488' },
              0.7,
              i,
              6,
            )
          }
      }
    }

    function basin() {
      const ring = Array.from({ length: 6 }, (_, i): V2 => [
        156 + 2.75 * Math.cos((i / 6) * Math.PI * 2 + 0.25),
        42.8 + 2.75 * Math.sin((i / 6) * Math.PI * 2 + 0.25),
      ])
      sweep(
        m,
        ring,
        [
          [-0.62, -0.5],
          [0, -0.5],
          [0, 0.14],
          [-0.12, 0.24],
          [-0.5, 0.21],
          [-0.62, 0.02],
        ],
        up(59.55),
        stone,
        true,
      )
      m.face(
        inset(ring, () => 0.55).map(q => [q[0], q[1], up(59.68)] as V3),
        { mat: 'lacquer', tint: '#4f5524' },
      )
      prism(out.hit, ring, up(59.2), up(59.7))
    }
  },
})
