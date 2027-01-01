// The bridge of Jesuitengang over the Aa, where the lane to the library begins: one deck of asphalt, 5.2 m wide, between two
// railings of flat bars. The survey has a slab of 8 m there and a narrow footbridge with rails of its own in the middle of it.
// Outline from OpenStreetMap (way 840217068), ends of the railings from the aerial picture of NRW, heights of the deck from the building
// model. Railings, sign, lids, stone posts and knee rail from a photo of March 2020 on Wikimedia Commons (File:Münster-Altstadt-
// Jesuitengang-Petrikirche_DSC4071.jpg), the red and white posts from one of June 2026 (File:Münster_62_Hängebuche.jpg).
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, prism, tube } from '../../../../../kit/shapes.ts'

const bars: Paint = { mat: 'paint', tint: '#8b9a84' },
  iron: Paint = { mat: 'paint', tint: '#4f5a50' },
  zinc: Paint = { mat: 'metal', tint: '#a4a9a8' },
  kerb: Paint = { mat: 'concrete', tint: '#a59d8b' },
  beam: Paint = { mat: 'concrete', tint: '#948d80' },
  wall: Paint = { mat: 'rustic', tint: '#8f8571' },
  sand: Paint = { mat: 'ashlar', tint: '#a8946f' },
  white: Paint = { mat: 'paint', tint: '#e8e8e2' },
  blue: Paint = { mat: 'paint', tint: '#1f4f9c' },
  red: Paint = { mat: 'paint', tint: '#b8312a' },
  lid: Paint = { mat: 'metal', tint: '#6f6660' },
  // Worn bare by feet and sun: clearly lighter than the way at either end, in the photo and from above.
  deck: Paint = { mat: 'asphalt', tint: '#716f6b' },
  ivy: Paint = { mat: 'foliage', tint: '#3a4a26' }

const Z = 55,
  // s runs along the bridge to the east-south-east from the middle of its western end, n to the north across it.
  O: V2 = [21.5, 218],
  T: V2 = [0.9324, -0.3613],
  HALF = 2.62, // the outer edge, as mapped; the railings stand on a kerb just inside it
  RAIL = 2.46,
  END = 26,
  WEST = 5.6, // the abutments
  EAST = 15.7
const turn = Math.atan2(T[1], T[0])

/** Height of the deck: the survey's own, 55.70 m up to the middle of the river and 55.50 m at the eastern end, meeting the paths. */
function deckZ(s: number) {
  const at: V2[] = [
    [0, 55.77],
    [13, 55.76],
    [21.5, 55.64],
    [END, 55.56],
  ]
  for (let i = 1; i < at.length; i++)
    if (s <= at[i][0]) {
      const [a, b] = [at[i - 1], at[i]]
      return a[1] + ((b[1] - a[1]) * (s - a[0])) / (b[0] - a[0])
    }
  return at[at.length - 1][1]
}
const P = (s: number, n: number, z: number): V3 => [O[0] + s * T[0] - n * T[1], O[1] + s * T[1] + n * T[0], z - Z]

/** A column with a collar and a ball at either end, a handrail, and flat bars close together, on short legs about every metre. */
function railing(p: Part, s0: number, s1: number, n: number, fine: boolean) {
  const up = deckZ,
    foot = 0.12,
    bays = Math.round((s1 - s0) / 1.07),
    long = (s1 - s0) / bays
  p.hit.face([P(s0, n, up(s0)), P(s1, n, up(s1)), P(s1, n, up(s1) + 1.14), P(s0, n, up(s0) + 1.14)])
  if (!fine) {
    // From afar: two columns, a handrail, and three strips that cover as much as the bars, which are thinner than a pixel there.
    for (const s of [s0, s1]) box(p.m, P(s, n, up(s)), 0.18, 0.18, 1.28, turn, iron)
    box(p.m, P((s0 + s1) / 2, n, (up(s0) + up(s1)) / 2 + 1.085), s1 - s0, 0.075, 0.035, turn, iron, true)
    for (const h of [0.2, 0.5, 0.8]) {
      const q = [P(s0, n, up(s0) + h), P(s1, n, up(s1) + h), P(s1, n, up(s1) + h + 0.15), P(s0, n, up(s0) + h + 0.15)]
      p.m.face(q, bars)
      p.m.face(q.reverse(), bars)
    }
    return
  }
  const end = new Part()
  lathe(
    end.m,
    [0, 0, 0],
    [
      [0.125, 0],
      [0.125, 0.05],
      [0.085, 0.07],
      [0.085, 1.1],
      [0.125, 1.115],
      [0.125, 1.15],
      [0.045, 1.165],
      [0.045, 1.185],
      [0.075, 1.225],
      [0.075, 1.27],
      [0.04, 1.315],
      [0, 1.325],
    ],
    12,
    iron,
  )
  box(end.hit, [0, 0, 0], 0.2, 0.2, 1.3)
  for (const s of [s0, s1]) p.put(end, P(s, n, up(s) + 0.02), turn)
  const bay = new Part(),
    count = 11
  box(bay.m, [long / 2, 0, 1.085], long, 0.075, 0.035, 0, iron, true)
  box(bay.m, [long / 2, 0, 0.2], long, 0.04, 0.03, 0, bars, true)
  box(bay.m, [0, 0, foot - 0.02], 0.05, 0.045, 0.12, 0, iron)
  for (let i = 0; i < count; i++) box(bay.m, [((i + 0.5) * long) / count, 0, 0.23], 0.05, 0.01, 0.855, 0, bars)
  for (let i = 0; i < bays; i++) p.put(bay, P(s0 + i * long, n, (up(s0 + i * long) + up(s0 + (i + 1) * long)) / 2), turn)
}

/** Sign 239, for people on foot: a woman with a child, drawn with a few flat shapes. */
function footSign(p: Part, at: V3, look: number, fine: boolean) {
  const q = new Part()
  lathe(
    q.m,
    [0, 0, -0.2],
    [
      [0.03, 0],
      [0.03, 3.35],
      [0, 3.36],
    ],
    fine ? 8 : 4,
    zinc,
  )
  box(q.hit, [0, 0, 0], 0.08, 0.08, 3)
  const disc = (r: number, y: number, c: Paint, x = 0, z = 2.85, n = fine ? 20 : 8) =>
    q.m.face(
      Array.from({ length: n }, (_, i): V3 => [x + r * Math.cos((i * 2 * Math.PI) / n), y, z + r * Math.sin((i * 2 * Math.PI) / n)]),
      c,
    )
  disc(0.3, -0.04, white)
  disc(0.285, -0.044, blue)
  q.m.face(
    Array.from({ length: 12 }, (_, i): V3 => [-0.3 * Math.cos((i * Math.PI) / 6), -0.036, 2.85 + 0.3 * Math.sin((i * Math.PI) / 6)]),
    zinc,
  )
  if (fine) box(q.m, [0, -0.035, 2.24], 0.42, 0.012, 0.23, 0, white, true)
  if (fine) {
    const person = (x: number, z: number, k: number) => {
      const flat = (l: V2[]) =>
        q.m.face(
          l.map(([a, b]): V3 => [x + a * k, -0.048, z + b * k]),
          white,
        )
      disc(0.045 * k, -0.048, white, x, z + 0.385 * k, 8)
      flat([
        [-0.09, 0.13],
        [0.09, 0.13],
        [0.035, 0.33],
        [-0.035, 0.33],
      ])
      for (const s of [-1, 1])
        flat([
          [s * 0.035 - 0.016, 0],
          [s * 0.035 + 0.016, 0],
          [s * 0.035 + 0.016, 0.135],
          [s * 0.035 - 0.016, 0.135],
        ])
    }
    person(-0.07, 2.64, 1)
    person(0.1, 2.64, 0.66)
    q.signs.push({ text: 'Radfahrer absteigen', at: [0, -0.046, 2.355], bearing: 180, w: 0.38, h: 0.12, kind: 'plate' })
  }
  p.put(q, at, Math.PI - (look * Math.PI) / 180)
}

/** Everything is written in metres of the block, heights above 55 m. */
export function jesuitengang(fine: boolean): Part {
  const p = new Part()
  const quad = (q: V3[], paint: Paint, solid = true) => {
    p.m.face(q, paint)
    if (solid) p.hit.face(q, 'plain')
  }

  // Deck, kerbs and the beam below them.
  const S = fine ? [0, 4, 8, 13, 17.25, 21.5, END] : [0, 13, END],
    IN = 2.3
  for (let i = 1; i < S.length; i++) {
    const [a, b] = [S[i - 1], S[i]],
      [u, v] = [deckZ(a), deckZ(b)]
    quad([P(a, -IN, u), P(b, -IN, v), P(b, IN, v), P(a, IN, u)], deck)
    for (const e of [-1, 1]) {
      const flip = (q: V3[]) => (e > 0 ? q : q.reverse()),
        k = 0.12
      quad(flip([P(a, e * IN, u + k), P(b, e * IN, v + k), P(b, e * HALF, v + k), P(a, e * HALF, u + k)]), kerb)
      if (fine) quad(flip([P(a, e * IN, u - 0.02), P(b, e * IN, v - 0.02), P(b, e * IN, v + k), P(a, e * IN, u + k)]), kerb, false)
      quad(flip([P(b, e * HALF, v - 0.62), P(a, e * HALF, u - 0.62), P(a, e * HALF, u + k), P(b, e * HALF, v + k)]), beam)
    }
  }
  for (const e of [-1, 1])
    for (const [s, k] of [
      [0, -1],
      [END, 1],
    ]) {
      const q = [
        P(s, e * IN, deckZ(s) - 0.3),
        P(s, e * HALF, deckZ(s) - 0.3),
        P(s, e * HALF, deckZ(s) + 0.12),
        P(s, e * IN, deckZ(s) + 0.12),
      ]
      p.m.face(e * k < 0 ? q.reverse() : q, kerb)
    }
  p.m.face([P(WEST, HALF, 55.14), P(EAST, HALF, 55.1), P(EAST, -HALF, 55.1), P(WEST, -HALF, 55.14)], beam)
  // Abutments in the banks.
  for (const [a, b, low] of [
    [-0.1, WEST, 52.6],
    [EAST, END, 51.4],
  ]) {
    const ring = [P(a, -HALF + 0.03, 0), P(b, -HALF + 0.03, 0), P(b, HALF - 0.03, 0), P(a, HALF - 0.03, 0)].map(([x, y]): V2 => [x, y])
    prism(p.m, ring, low - Z, 55.13 - Z, wall, false)
    prism(p.hit, ring, low - Z, 55.13 - Z)
  }
  // Asphalt leads from the paths, a few centimetres lower, on to the deck.
  for (const [s, e, z] of [
    [-1.4, 0, [55.67, 55.72, 55.77, 55.775, 55.765]],
    [27.5, END, [55.475, 55.52, 55.535, 55.525, 55.49]],
  ] as [number, number, number[]][])
    for (let i = 0; i < 4; i++) {
      const n0 = -IN + (i * IN) / 2,
        n1 = n0 + IN / 2,
        q = [P(s, n0, z[i]), P(e, n0, deckZ(e)), P(e, n1, deckZ(e)), P(s, n1, z[i + 1])]
      quad(s < e ? q : q.reverse(), 'asphalt')
    }

  // The eastern bank is filled up to the path beside the deck, and falls to the river from there.
  for (const [e, all] of [
    [
      1,
      [
        [15.7, 6.2, 51.9],
        [17.5, 6, 52.9],
        [19.5, 5.4, 53.7],
        [21.5, 4.9, 54.35],
        [23.5, 4.2, 54.95],
        [END, 3.9, 55.3],
      ],
    ],
    [
      -1,
      [
        [15.7, 6, 51.6],
        [17.5, 5.9, 52.75],
        [19.5, 5.3, 53.55],
        [21.5, 4.8, 54.2],
        [23.5, 4.2, 54.85],
        [END, 3.9, 55.25],
      ],
    ],
  ] as [number, number[][]][]) {
    // Seen from the river: a short wing of masonry closes the front of the slope.
    const feet = fine ? all : [all[0], all[3], all[5]],
      [s, foot, low] = feet[0],
      up = deckZ(s) - 0.03,
      wing = [
        P(s, e * (HALF - 0.1), low - 0.4),
        P(s, e * foot, low - 0.4),
        P(s, e * foot, low),
        P(s, e * 3.25, up),
        P(s, e * (HALF - 0.1), up),
      ]
    quad(e > 0 ? wing.reverse() : wing, wall)
    for (let i = 1; i < feet.length; i++) {
      const [a, b] = [feet[i - 1], feet[i]],
        flip = (q: V3[]) => (e > 0 ? q : q.reverse()),
        edge = 3.25,
        [u, v] = [deckZ(a[0]) - 0.03, deckZ(b[0]) - 0.03]
      quad(flip([P(a[0], e * HALF, u), P(b[0], e * HALF, v), P(b[0], e * edge, v), P(a[0], e * edge, u)]), ivy)
      quad(flip([P(a[0], e * edge, u), P(b[0], e * edge, v), P(b[0], e * b[1], b[2]), P(a[0], e * a[1], a[2])]), ivy)
    }
  }

  railing(p, 2.5, 16.9, -RAIL, fine)
  railing(p, 0.25, 17, RAIL, fine)
  // After the railing: square stone posts in the south, a knee rail in the north.
  for (const s of [17.7, 18.9, 20.1, 21.3, 22.5]) {
    const q = P(s, -2.95, deckZ(s) - 0.2)
    box(p.m, q, 0.34, 0.34, 1.02, turn, sand)
    box(p.hit, q, 0.34, 0.34, 1.02, turn)
  }
  {
    const a = P(17.25, 2.9, deckZ(17.25)),
      b = P(22.3, 2.95, deckZ(22.3)),
      h = 0.42,
      high = (q: V3): V3 => [q[0], q[1], q[2] + h]
    p.hit.face([a, b, high(b), high(a)])
    if (fine) {
      tube(p.m, [high(a), high(b)], 0.026, 7, zinc, true)
      for (let i = 0; i <= 3; i++) {
        const q: V3 = [a[0] + ((b[0] - a[0]) * i) / 3, a[1] + ((b[1] - a[1]) * i) / 3, a[2] + ((b[2] - a[2]) * i) / 3]
        box(p.m, [q[0], q[1], q[2] - 0.2], 0.05, 0.05, h + 0.2, turn, zinc)
      }
    }
  }
  footSign(p, [22.55, 214.5, 55.62 - Z], 302, fine)

  // Two posts keep cars off the lane.
  const post = new Part()
  if (!fine) box(post.m, [0, 0, -0.1], 0.07, 0.07, 1.1, 0, { mat: 'paint', tint: '#d08c86' })
  for (let i = 0; fine && i < 5; i++)
    lathe(
      post.m,
      [0, 0, i * 0.2 - (i ? 0 : 0.1)],
      [[0.038, 0], [0.038, i ? 0.2 : 0.3], ...(i === 4 ? [[0, 0.22] as V2] : [])],
      9,
      i % 2 ? white : red,
    )
  box(post.hit, [0, 0, 0], 0.1, 0.1, 1)
  for (const [x, y, z] of [
    [23.1, 221.9, 55.74],
    [20.6, 222.8, 55.76],
  ])
    p.put(post, [x, y, z - Z])
  // Lids in the asphalt in front of the bridge.
  if (fine)
    for (const [x, y, z] of [
      [19.35, 219.75, 55.775],
      [18.75, 217.75, 55.765],
    ]) {
      box(p.m, [x, y, z - Z], 0.86, 1.3, 0.008, turn, lid)
      for (const k of [-1, 0, 1])
        box(p.m, [x - T[1] * k * 0.42, y + T[0] * k * 0.42, z - Z + 0.008], 0.76, 0.36, 0.004, turn, { mat: 'metal', tint: '#57504c' })
    }
  return p
}
