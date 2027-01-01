// The brick wall of the school on Schlossplatz and the bus stop that is part of it. The wall swings back every six metres by the depth of a
// niche, is covered with zinc and has dark joints cut from top to bottom; between two taller walls it opens into a shelter with a flat roof of
// pale steel on three galvanised posts. Beside it the display, the case with the timetables and what people leave there. Measured in the
// street photos 198 to 206 of December 2021 (KartaView 4007709).
// The wall runs on for ten metres in the next block to the north. Here it ends at the edge, with a clean head of brick.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, mitres, prism, random, tube } from '../../../../../kit/shapes.ts'
import { bond, clinker, foot, letters, line, odd, rect, scrawl, skin } from './fronts.ts'
import { band, floor, SMALL } from './schlossplatz-strasse.ts'
import { led, looks, post, stickers, weeds } from './strasse.ts'

/** Height of the pavement before the wall, top of the wall and of the two walls of the shelter. */
const Z = 58.45,
  TOP = 2.95,
  HIGH = 4.14,
  END = 249.9
const BRICK = clinker('#8a5143'),
  ODD = ['#6d4540', '#75473f', '#7a4c44', '#9c5b43', '#955341', '#643f3c'],
  GALV: Paint = { mat: 'metal', tint: '#9aa09f' },
  PALE: Paint = { mat: 'paint', tint: '#8f9698' }

/** A point of the street side: `y` along it, `d` metres in front of it. */
const at = (y: number, d = 0): V2 => [52.05 + (244.9 - y) * 0.08 - d * 0.9968, y - d * 0.0797]
const grow = (ring: readonly V2[], d: number) => {
  const o = mitres(ring, true)
  return ring.map((q, i): V2 => [q[0] + o[i][0] * d, q[1] + o[i][1] * d])
}

/** A wall on a closed plan, brick all round, zinc on top. The first `seen` sides are those one sees from the street. */
function wall(out: Part, ring: readonly V2[], top: number, seen: number, fine: boolean) {
  out.hit.solid = true
  prism(out.hit, ring, Z - 0.7, Z + top, 'plain')
  ring.forEach((a, i) => {
    const { f, L } = line(a, ring[(i + 1) % ring.length], Z)
    skin(out, f, rect(0, -0.7, L, top), BRICK, [], fine, 0, i < seen && L > 1 ? 0.55 : 0)
    if (!fine || i >= seen) return
    if (L > 0.5) odd(out, f, [0.02, 0.02, L - 0.02, top - 0.03], [], 0.2, ODD)
    if (L > 1) foot(out, f, L, 0.5)
  })
  prism(out.m, grow(ring, 0.035), Z + top, Z + top + 0.055, { mat: 'metal', tint: '#85898b' })
}
/** A joint from top to bottom, black in its depth, with the rust that runs out of it. */
function joint(out: Part, y: number, d = 0) {
  const { f } = line(at(END, d), at(213.4, d), Z),
    u = (END - y) * 1.0032
  f.panel(out.m, u - 0.032, -0.3, u + 0.032, TOP - 0.01, 0.006, { mat: 'plain', tint: '#33211e' })
  f.panel(out.m, u - 0.032, -0.3, u - 0.012, TOP - 0.01, 0.008, { mat: 'plain', tint: '#5b3227' })
  out.stain('ledge', f, u - 0.16, 0.5, u + 0.14, TOP, 0.9, 0.01)
}

function walls(out: Part, fine: boolean) {
  const north = [
      at(END),
      at(246.5),
      at(246.5, -0.3),
      at(244.95, -0.3),
      at(244.95),
      at(242.9),
      at(242.9, -0.4),
      at(244.55, -0.4),
      at(244.55, -0.7),
      at(246.9, -0.7),
      at(246.9, -0.4),
      at(END, -0.4),
    ],
    NICHES = [
      [228.5, 227],
      [222.3, 220.75],
      [216.05, 214.5],
    ],
    south = [
      at(231.95),
      ...NICHES.flatMap(([a, b]) => [at(a), at(a, -0.3), at(b, -0.3), at(b)]),
      at(213.45),
      at(213.45, -0.4),
      ...[...NICHES].reverse().flatMap(([a, b]) => [at(b - 0.4, -0.4), at(b - 0.4, -0.7), at(a + 0.4, -0.7), at(a + 0.4, -0.4)]),
      at(231.95, -0.4),
    ]
  wall(out, north, TOP, 5, fine)
  wall(out, south, TOP, 13, fine)
  // the two walls of the shelter and its back
  wall(
    out,
    [
      [53, 232.85],
      [53, 231.95],
      [56.1, 231.95],
      [56.1, 232.85],
    ],
    HIGH,
    4,
    fine,
  )
  wall(
    out,
    [
      [52.78, 242.9],
      [52.78, 242],
      [56.1, 242],
      [56.1, 242.9],
    ],
    HIGH,
    4,
    fine,
  )
  wall(
    out,
    [
      [56, 242],
      [56, 232.85],
      [56.3, 232.85],
      [56.3, 242],
    ],
    3.28,
    1,
    fine,
  )
  if (!fine) return
  for (const y of [248.7, 243.6, 229.5, 225.75, 223.2, 219.6, 217.3]) joint(out, y)
}

function shelter(out: Part, fine: boolean) {
  const m = out.m,
    ring: V2[] = [
      [52.5, 242],
      [52.94, 232.85],
      [56.28, 232.85],
      [56.28, 242],
    ]
  prism(m, ring, Z + 3.34, Z + 3.5, { mat: 'metal', tint: '#6a7073' }, { mat: 'concrete', tint: '#77797a' })
  m.face(
    [...ring].reverse().map(([x, y]): V3 => [x, y, Z + 3.34]),
    { mat: 'plain', tint: '#2b2d2e' },
  )
  for (const [x, y] of [
    [53.05, 235.15],
    [52.79, 237.62],
    [52.59, 240.28],
  ]) {
    post(out, x, y, floor(x, y), 0.06, Z + 3.3 - floor(x, y) + 0.05, GALV, fine ? 12 : 5)
    if (fine) stickers(m, [x, y, floor(x, y)], 0.06, 0.8, 2.5, 13, `post ${y}`)
  }
  if (!fine) return
  tube(
    m,
    [
      [53.06, 232.93, floor(53.06, 232.93)],
      [53.06, 232.93, Z + 3.3],
    ],
    0.045,
    8,
    GALV,
  )
  band(
    m,
    [
      [53.3, 232.85],
      [52.57, 242],
    ],
    [
      [56, 232.85],
      [56, 242],
    ],
    232.85,
    242,
    0.9,
    SMALL,
    'stones in the shelter',
    0.2,
    out.hit,
  )
  // a plate full of holes stands before the window in the northern wall
  const f = new Face([54.15, 242, Z + 1.6], [0, -1, 0])
  f.block(m, 0, 0, 0.76, 1.46, -0.01, 0.02, { mat: 'metal', tint: '#3d4142' })
  f.panel(m, 0.03, 0.03, 0.73, 1.43, 0.024, { mat: 'metal', tint: '#565c5d' })
  for (let i = 0; i < 13; i++)
    for (let j = 0; j < 26; j++)
      f.panel(m, 0.055 + i * 0.05, 0.06 + j * 0.0515, 0.084 + i * 0.05, 0.089 + j * 0.0515, 0.026, { mat: 'plain', tint: '#1b1d1e' })
  // somebody has been here with a can
  const g = new Face([56, 242, Z], [-1, 0, 0])
  scrawl(m, g, [2.9, 1.5], 0.7, 0.34, 0.06, 0.03, 0.008, '#4c8f96')
  scrawl(m, g, [5.6, 1.15], 1.1, 0.3, -0.04, 0.035, 0.008, '#26262a')
  // the bin hangs on the northern post
  const [bx, by] = [52.58, 240.54],
    bz = floor(bx, by) + 0.72
  lathe(
    m,
    [bx, by, bz],
    [
      [0, 0],
      [0.15, 0],
      [0.18, 0.55],
      [0.19, 0.56],
      [0.17, 0.57],
      [0.16, 0.5],
      [0, 0.48],
    ],
    14,
    { mat: 'metal', tint: '#50575a' },
  )
  lathe(
    m,
    [bx, by, bz + 0.505],
    [
      [0.158, 0],
      [0, 0.005],
    ],
    14,
    { mat: 'plain', tint: '#151515' },
  )
  box(m, [bx, by - 0.16, bz + 0.2], 0.06, 0.12, 0.2, 0, GALV, true)
}

/** Display, timetables, lamp. */
function stop(out: Part, fine: boolean) {
  const m = out.m,
    WHITE: Paint = { mat: 'paint', tint: '#dcdcd6' },
    GREY: Paint = { mat: 'paint', tint: '#7e8486' }
  led(out, 51.3, 237.3, 10, 275, fine)
  if (fine) stickers(m, [51.3, 237.3, floor(51.3, 237.3)], 0.084, 0.7, 2.4, 16, 'lamp at the stop')
  const [x, y] = [51.2, 246.4],
    z = floor(x, y)
  post(out, x, y, z, 0.055, Z + 3.46 - z, WHITE, fine ? 12 : 5)
  for (const b of [185, 5]) {
    const f = looks(x - 0.56, y, Z + 2.45, b)
    f.block(m, -0.46, 0, 0.46, 1, 0, 0.09, GREY)
    if (!fine) continue
    // the round sign that means a stop
    const disc = (r: number, d: number, p: Paint) =>
      m.face(
        Array.from({ length: 24 }, (_, i) => f.at(Math.cos((i / 24) * 6.2832) * r, 0.66 + Math.sin((i / 24) * 6.2832) * r, d)),
        p,
      )
    f.panel(m, -0.44, 0.38, 0.44, 0.98, 0.092, { mat: 'paint', tint: '#8f9597' })
    disc(0.155, 0.095, { mat: 'paint', tint: '#2f7a46' })
    disc(0.14, 0.098, { mat: 'paint', tint: '#e5c62c' })
    for (const [a, b0, c, d] of [
      [-0.065, 0.58, -0.038, 0.74],
      [0.038, 0.58, 0.065, 0.74],
      [-0.04, 0.647, 0.04, 0.673],
    ])
      f.panel(m, a, b0, c, d, 0.101, { mat: 'paint', tint: '#2f7a46' })
    f.panel(m, -0.41, 0.05, 0.41, 0.34, 0.093, { mat: 'plain', tint: '#131313' })
    // rows of light points: a line, a place, minutes. From the kerb nobody can read more
    const q = random('display')
    for (let r = 0; r < 3; r++) {
      const v = 0.265 - r * 0.09
      for (let u = -0.38; u < 0.36; u += 0.024)
        if ((u < -0.3 || (u > -0.25 && u < 0.12 - r * 0.07) || u > 0.27) && q() < 0.86)
          f.panel(m, u, v - q.range(0, 0.012), u + 0.014, v + q.range(0.02, 0.045), 0.096, { mat: 'glow', tint: '#e0861c' })
    }
  }
  box(m, [x - 0.06, y, Z + 2.5], 0.12, 0.06, 0.08, 0, WHITE, true)
  box(m, [x - 0.06, y, Z + 3.3], 0.12, 0.06, 0.08, 0, WHITE, true)
  if (!fine) return
  // the button that reads the display out
  box(m, [x - 0.01, y - 0.075, z + 1.02], 0.1, 0.07, 0.16, 0, { mat: 'paint', tint: '#d9922a' }, true)

  // two panes of timetables on two posts, close to the wall
  const h = floor(51.8, 242.2),
    g = new Face([51.78, 242.95, h], [-1, 0, 0])
  for (const u of [0.18, 1.1])
    tube(
      m,
      [
        [51.84, 242.95 - u, h - 0.05],
        [51.84, 242.95 - u, h + 2.25],
      ],
      0.03,
      8,
      GALV,
      true,
    )
  g.block(m, 0, 0.94, 1.28, 2.3, -0.06, 0.03, PALE)
  const q = random('timetable')
  for (const a of [0.04, 0.66]) {
    g.panel(m, a, 0.99, a + 0.58, 2.25, 0.033, { mat: 'lacquer', tint: '#d6d9d6' })
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 3; j++) {
        const [u, v] = [a + 0.03 + i * 0.27, 1.02 + j * 0.41]
        g.panel(m, u, v, u + 0.25, v + 0.38, 0.036, { mat: 'plain', tint: q.pick(['#eceae2', '#e6e8e4', '#efe9d2', '#dfe6ea']) })
        g.panel(m, u + 0.02, v + 0.325, u + 0.23, v + 0.36, 0.038, { mat: 'plain', tint: q.pick(['#b8332e', '#3a5f8d', '#55595c']) })
        for (let k = 0; k < 9; k++)
          g.panel(m, u + 0.02, v + 0.03 + k * 0.031, u + q.range(0.13, 0.23), v + 0.041 + k * 0.031, 0.038, {
            mat: 'plain',
            tint: '#8b8d8c',
          })
      }
  }
  out.hit.solid = true
  box(out.hit, [51.84, 242.3, h], 0.14, 1.3, 2.3, 0, 'plain')
}

/** On the lamp before the Vom-Stein-Haus: the way to a hotel (with a name that does not exist) and a small notice below it. */
function direction(out: Part) {
  const m = out.m,
    [x, y] = [49.25, 209.1],
    z = floor(x, y)
  for (const b of [184, 4]) {
    const f = looks(x + 0.05, y, z + 3.06, b),
      s = b > 90 ? 1 : -1
    f.block(m, -0.5, -0.15, 0.5, 0.15, 0.085, 0.1, { mat: 'paint', tint: '#dfe3df' })
    if (s < 0) continue
    f.panel(m, -0.485, -0.135, 0.485, 0.135, 0.102, { mat: 'paint', tint: '#157a55' })
    letters(out, f, -0.34, 0.055, 0.2, 0.085, 'Hotel', '#eef2ee', 0.106)
    letters(out, f, -0.16, -0.06, 0.56, 0.085, 'Lindenhof', '#eef2ee', 0.106)
    m.paint({ mat: 'paint', tint: '#eef2ee' })
    for (const l of [
      [
        [0.3, -0.016],
        [0.42, -0.016],
        [0.42, 0.016],
        [0.3, 0.016],
      ],
      [
        [0.44, 0],
        [0.37, 0.07],
        [0.34, 0.05],
        [0.39, 0],
      ],
      [
        [0.44, 0],
        [0.39, 0],
        [0.34, -0.05],
        [0.37, -0.07],
      ],
    ] as V2[][])
      m.face(l.map(q => f.at(q[0], q[1], 0.106)))
  }
  const g = looks(x - 0.05, y, z + 2.62, 184)
  g.block(m, -0.09, -0.13, 0.09, 0.13, 0.08, 0.09, { mat: 'paint', tint: '#a63a45' })
  g.panel(m, -0.07, -0.11, 0.07, 0.11, 0.092, { mat: 'paint', tint: '#dedcd5' })
  g.panel(m, -0.05, -0.02, 0.05, 0.08, 0.094, { mat: 'plain', tint: '#4d5256' })
}

/** A scooter for hire, left where the ride ended. Front to the right (x), no maker's name. */
function scooter(tint: string): Part {
  const out = new Part(),
    m = out.m,
    DARK: Paint = { mat: 'paint', tint: '#232527' },
    BODY: Paint = { mat: 'paint', tint }
  const wheel = (x: number) => {
    const r = 0.115,
      n = 14,
      p = (i: number, k: number, y: number): V3 => [x + Math.cos((i / n) * 6.2832) * r * k, y, r + Math.sin((i / n) * 6.2832) * r * k]
    m.paint({ mat: 'plain', tint: '#17181a' })
    for (let i = 0; i < n; i++) m.face([p(i, 1, 0.028), p(i + 1, 1, 0.028), p(i + 1, 1, -0.028), p(i, 1, -0.028)])
    m.face(Array.from({ length: n }, (_, i) => p(i, 1, -0.028)))
    m.face(Array.from({ length: n }, (_, i) => p(n - i, 1, 0.028)))
    m.paint({ mat: 'metal', tint: '#7d8284' })
    m.face(Array.from({ length: n }, (_, i) => p(i, 0.5, -0.03)))
    m.face(Array.from({ length: n }, (_, i) => p(n - i, 0.5, 0.03)))
  }
  wheel(0)
  wheel(0.93)
  box(m, [0.45, 0, 0.12], 0.62, 0.16, 0.07, 0, DARK, true)
  box(m, [0.07, 0, 0.235], 0.3, 0.1, 0.025, 0, DARK, true)
  tube(
    m,
    [
      [0.74, 0, 0.16],
      [0.86, 0, 0.3],
      [0.79, 0, 1.08],
    ],
    0.032,
    8,
    BODY,
  )
  tube(
    m,
    [
      [0.93, 0, 0.13],
      [0.86, 0, 0.34],
    ],
    0.03,
    6,
    DARK,
  )
  tube(
    m,
    [
      [0.79, 0.24, 1.12],
      [0.79, 0, 1.08],
      [0.79, -0.24, 1.12],
    ],
    0.016,
    6,
    DARK,
    true,
  )
  box(m, [0.81, 0, 1.06], 0.07, 0.09, 0.07, 0, DARK, true)
  box(m, [0.845, 0, 0.62], 0.03, 0.07, 0.1, 0, { mat: 'paint', tint: '#e3e5e2' }, true)
  return out
}

function build({ fine }: { fine: boolean }): Part {
  const out = new Part()
  walls(out, fine)
  shelter(out, fine)
  stop(out, fine)
  if (!fine) return bond(out)
  direction(out)
  const m: Mesh = out.m
  for (const [x, y, turn, tint] of [
    [51.55, 249.3, -1.35, '#3fb39c'],
    [51.62, 245.95, -1.85, '#3fb39c'],
    [52.95, 229.6, -1.62, '#56585c'],
  ] as const)
    out.put(scooter(tint), [x, y, floor(x, y)], turn)
  for (const [a, b] of [
    [at(249.5, 0.05), at(243.4, 0.05)],
    [at(231.5, 0.05), at(214, 0.05)],
  ])
    weeds(m, a, b, 26, `weeds at the wall ${a[1]}`)
  return bond(out)
}

export default landmark({
  title: 'Schlossplatz, bus stop and wall of the school',
  sources: [198, 201, 202, 203, 204, 205, 206].map(n => `https://kartaview.org/details/4007709/${n}`),
  at: [0, 0],
  bearing: 180,
  z: 0,
  build,
})
