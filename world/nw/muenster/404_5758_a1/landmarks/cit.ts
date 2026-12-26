// Center for Information Technology, Einsteinstraße 60: two storeys of washed concrete with bands of grey metal, in which some panels are red, green,
// yellow and blue. With the bridge to the maths tower, the entrance of steel and glass, its stairs and ramp, and the server wing behind.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, tube } from '../../../../../kit/shapes.ts'
import {
  ALU,
  coping,
  course,
  courses,
  DARK,
  far,
  FOOT,
  RECESS,
  groove,
  inset,
  lid,
  mirror,
  night,
  type Opposite,
  PANE,
  quad,
  railing,
  SEAM,
  side,
  SLAB,
  soffit,
  STEEL,
  steps,
} from './bauteile.ts'

const O: V2 = [80, 180],
  at = (x: number, y: number): V2 => [x - O[0], y - O[1]],
  p3 = (x: number, y: number, z: number): V3 => [x - O[0], y - O[1], z],
  MAIN = [at(68.54, 173.06), at(92.75, 172.86), at(92.97, 194.59), at(68.77, 194.77)],
  SERVER = [at(70.1, 199.78), at(91.73, 199.61), at(91.81, 212.0), at(70.17, 212.17)],
  /** Distance of the windows. */ BAY = 1.277,
  /** Metal beside a pane, so that one metre of glass is left. */ RIM = 0.11,
  LAND = 0.46
/** The same slabs as on the tower, but older looking: two storeys under tall trees. Measured on a photo in the sun of April and on one under the clouds of
 *  February, against the tower's south wall: 0.8 of its brightness, the bare slabs a little less, and 0.6 under the roof, where the water runs down. */
const STONE = { ...SLAB, tint: '#8e8b84' },
  WORN = { ...SLAB, tint: '#75736d' },
  BARE = { ...SLAB, tint: '#83807a' },
  METAL: Paint = { mat: 'paint', tint: '#42454a' },
  SASH: Paint = { mat: 'paint', tint: '#40464a' },
  HUE = { r: '#64222c', g: '#4f8f68', y: '#c4740e', b: '#284676', n: '#4f5259' },
  ROOF: Paint = { mat: 'copper', tint: '#69716f' },
  EDGE: Paint = { mat: 'metal', tint: '#3c4346' },
  GALVANISED: Paint = { mat: 'metal', tint: '#9aa3a5' },
  /** Steel of the porch, and the lighter zinc of deck and rails. */ PORCH: Paint = { mat: 'paint', tint: '#3a4143' },
  ZINC: Paint = { mat: 'paint', tint: '#5c6263' },
  BOARD: Paint = { mat: 'paint', tint: '#1f272c' }
/** What the panes mirror on the photo of April 2025: above the crowns across the street with sky between them, below their shade; on the bridge the pale
 *  tower; and one window stands ajar and shows nothing but sky. */
const TREES: Opposite = { dark: [26, 30, 26], leaf: [51, 58, 50], sky: [96, 107, 115], gaps: 0.32 },
  SHADE: Opposite = { dark: [19, 22, 19], leaf: [38, 44, 37], sky: [66, 75, 78], gaps: 0.05 },
  PALE: Opposite = { dark: [44, 47, 45], leaf: [88, 92, 86], sky: [126, 131, 128], gaps: 0.35 },
  AJAR: Opposite = { dark: [112, 125, 141], leaf: [132, 143, 156], sky: [152, 159, 167], gaps: 0.6 }

/** A band of windows over panels, 2.9 m high. One letter for every bay: r, g, y, b, or n for the grey of the frame. */
function band(colours: string, w: number, fine: boolean, seed: string, opposite: Opposite): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    n = colours.length,
    L = n * w,
    shift = random(seed)() * 40
  if (!fine) {
    p.panes.add(f, 0, 1.12, L, 2.64, 0, { ...PANE, sashes: n, fw: 0.2, frame: '#494c51' }, 0.4)
    m.face(quad(f, 0, 2.64, L, 2.9), METAL)
    m.face(quad(f, 0, 0, L, 0.14), METAL)
    for (let i = 0; i < n; i++) {
      let k = i
      while (k + 1 < n && colours[k + 1] === colours[i]) k++
      m.face(quad(f, i * w, 0.14, (k + 1) * w, 1.12), { mat: 'paint', tint: HUE[colours[i] as keyof typeof HUE] })
      i = k
    }
    return p
  }
  // the sheet of metal with its windows cut out, set back a little; panels sit on it
  const holes = Array.from({ length: n }, (_, i) => quad(f, i * w + RIM, 1.16, (i + 1) * w - RIM, 2.6, -0.04))
  m.face(quad(f, 0, 0, L, 2.9, -0.04), METAL, holes)
  for (const [u, s] of [
    [0, 1],
    [L, -1],
  ]) {
    const e = [f.at(u, 0, 0), f.at(u, 0, -0.04), f.at(u, 2.9, -0.04), f.at(u, 2.9, 0)]
    m.face(s > 0 ? e : [...e].reverse(), SEAM)
  }
  m.face([f.at(0, 2.9, -0.04), f.at(L, 2.9, -0.04), f.at(L, 2.9, 0), f.at(0, 2.9, 0)], SEAM)
  f.block(m, 0, 0, L, 0.05, -0.04, 0.05, METAL)
  for (let i = 0; i < n; i++) {
    const [a, b] = [i * w + RIM, (i + 1) * w - RIM],
      grey = colours[i] === 'n'
    for (const e of [
      [f.at(a, 1.16, -0.04), f.at(a, 1.16, -0.13), f.at(a, 2.6, -0.13), f.at(a, 2.6, -0.04)],
      [f.at(b, 1.16, -0.13), f.at(b, 1.16, -0.04), f.at(b, 2.6, -0.04), f.at(b, 2.6, -0.13)],
      [f.at(a, 2.6, -0.13), f.at(b, 2.6, -0.13), f.at(b, 2.6, -0.04), f.at(a, 2.6, -0.04)],
      [f.at(a, 1.16, -0.04), f.at(b, 1.16, -0.04), f.at(b, 1.16, -0.13), f.at(a, 1.16, -0.13)],
    ])
      m.face(e, METAL)
    mirror(p, f, a, 1.16, b, 2.6, -0.13, fine, seed === 'up0' && i === 2 ? AJAR : opposite, shift, 0.03, METAL)
    f.block(m, i * w + 0.12, 0.15, (i + 1) * w - 0.12, 1.02, -0.04, grey ? -0.028 : -0.018, {
      mat: 'paint',
      tint: HUE[colours[i] as keyof typeof HUE],
    })
    if (i) f.block(m, i * w - 0.035, 0.05, i * w + 0.035, 2.86, -0.04, 0.0, METAL)
  }
  return p
}

export default landmark({
  title: 'Center for Information Technology, Einsteinstraße 60',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Hauptgeb%C3%A4ude_des_Fachbereichs_f%C3%BCr_Mathematik_und_Informatik_der_Universit%C3%A4t_M%C3%BCnster.jpg',
    'https://www.mapillary.com/app/?pKey=1211121374460209',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Mensa_II_und_Mathematisches_Institut_--_2014_--_8257.jpg',
    'Geobasis NRW: LoD2, orthophoto',
  ],
  at: [O[0], O[1]],
  bearing: 180,
  z: 61.83,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      r = random('cit')
    m.wear = 1.25
    // ---- the four fronts. South: fifteen bays, then bare slabs. The others are seen from nowhere on a free photo and repeat the bay in grey.
    const n15 = 'nnnnnnnnnnnnnnn'
    const fronts: [f: Face, L: number, from: number, up: string, low: string][] = [
      [side(MAIN[0], MAIN[1]), far(MAIN[0], MAIN[1]), 0.28, 'rrrngnnnnyyynbn', 'nynngggnnnnrnnn'],
      [side(MAIN[1], MAIN[2]), far(MAIN[1], MAIN[2]), 1.28, n15, n15],
      [side(MAIN[2], MAIN[3]), far(MAIN[2], MAIN[3]), 2.5, n15, n15],
      [side(MAIN[3], MAIN[0]), far(MAIN[3], MAIN[0]), 1.28, n15, n15],
    ]
    for (const [i, [f, L, from, up, low]] of fronts.entries()) {
      const to = from + 15 * BAY,
        us = [
          ...new Set([
            0,
            ...Array.from({ length: 16 }, (_, k) => +(from + k * BAY).toFixed(4)),
            ...(L - to > 1.6 ? steps(to, L, Math.round((L - to) / 1.2)).slice(1) : [L]),
          ]),
        ]
      course(m, f, us, 0.8, 1.6, STONE, r, fine)
      course(m, f, us, 4.5, 5.5, STONE, r, fine)
      course(m, f, us, 8.6, 9.2, WORN, r, fine)
      course(m, f, us, 9.3, 10.2, WORN, r, fine)
      for (const [a, b] of [
        [0, from],
        [to, L],
      ]) {
        const cut = b - a > 1.6 ? steps(a, b, Math.round((b - a) / 1.2)) : [a, b]
        courses(m, f, cut, [1.6, 3.4, 4.5], BARE, r, fine)
        courses(m, f, cut, [5.6, 6.8, 8.6], BARE, r, fine)
      }
      if (fine) m.face(quad(f, from, 5.6, to, 5.7), SEAM)
      else m.face(quad(f, 0, 5.5, L, 5.7), DARK)
      out.on(f, band(up, BAY, fine, `up${i}`, TREES), from, 5.7)
      out.on(f, band(low, BAY, fine, `low${i}`, SHADE), from, 1.6)
      if (fine) {
        out.stain('ledge', f, 0, 9.3, L, 10.2, 1.4)
        out.stain('ledge', f, 0, 8.65, L, 9.2, 0.8)
        out.stain('ledge', f, 0, 4.7, L, 5.5, 0.4)
      }
    }
    if (fine) {
      groove(m, MAIN, 9.2, 0.1, 0.05)
      groove(m, MAIN, 5.5, 0.1, 0.05)
      // a core that nobody sees keeps the sun off the ledges on the shaded side
      prism(m, inset(MAIN, 0.6), 0.8, 10.1, SEAM, false)
    } else prism(m, inset(MAIN, 0.12), 0.8, 10.2, SEAM, false) // from afar one dark box keeps the sky out of the joints
    soffit(m, MAIN, 0.8, RECESS)
    prism(m, inset(MAIN, 0.5), -1.2, 0.8, RECESS, false)
    coping(m, MAIN, 10.2, 10.42, EDGE, 0.07, 0.2, 10.28)
    lid(m, inset(MAIN, 0.2), 10.28, ROOF)
    if (fine) {
      // the seams of the roof end in little humps along its edge
      for (const [f, L] of fronts) for (let u = 0.3; u < L; u += 0.6) f.block(m, u - 0.05, 10.38, u + 0.05, 10.47, -0.2, 0.09, EDGE)
      for (const [x, y] of [
        [79.2, 185.4],
        [82.4, 185.4],
        [79.2, 181.6],
        [82.4, 181.6],
        [82.6, 187.4],
      ]) {
        const [a, b] = at(x, y)
        box(m, [a, b, 10.28], 1.75, 1.75, 0.35, 0, GALVANISED)
        lathe(
          m,
          [a, b, 10.63],
          [
            [0.95, 0],
            [0.7, 0.18],
            [0, 0.26],
          ],
          4,
          { mat: 'paint', tint: '#d9dcd8' },
          Math.PI / 4,
          Math.PI * 2.25,
        )
      }
      for (const [x, y] of [
        [86.4, 183.7],
        [91, 176.2],
        [73.3, 178.8],
        [88.2, 187.5],
      ]) {
        const [a, b] = at(x, y)
        lathe(
          m,
          [a, b, 10.28],
          [
            [0.16, 0],
            [0.16, 0.6],
            [0.26, 0.62],
            [0, 0.8],
          ],
          8,
          GALVANISED,
        )
      }
    }
    prism(out.hit, MAIN, -1.2, 10.4)

    link(out, fine)
    porch(out, fine)
    server(out, fine)
    return out
  },
})

/** The bridge to the tower. The light path to the courtyard runs through under it. */
function link(out: Part, fine: boolean) {
  const m = out.m,
    r = random('link'),
    [a, b, c, d] = [at(56.05, 173.46), at(68.54, 173.31), at(68.61, 179.42), at(56.12, 179.62)],
    ring = [a, b, c, d]
  for (const [p, q, hue] of [
    [a, b, 'gnnyynbbbn'],
    [c, d, 'nnnnnnnnnn'],
  ] as [V2, V2, string][]) {
    const f = side(p, q),
      L = far(p, q),
      us = steps(0, L, 10)
    course(m, f, us, 4.93, 5.55, STONE, r, fine)
    course(m, f, us, 8.6, 9.2, WORN, r, fine)
    f.block(m, 0, 5.55, L, 5.7, -0.1, -0.03, DARK)
    out.on(f, band(hue, L / 10, fine, `link${hue[0]}`, PALE), 0, 5.7)
    if (fine) out.stain('ledge', f, 0, 8.6, L, 9.2, 1.1)
  }
  coping(m, ring, 9.2, 9.36, ALU, 0.05, 0.25, 9.05)
  lid(m, inset(ring, 0.25), 9.05, { mat: 'roof-flat', tint: '#a89c89' })
  soffit(m, ring, 4.93, { mat: 'concrete', tint: '#8c8981' })
  prism(out.hit, ring, 4.93, 9.3)
}

/** Entrance: an open frame of steel with a glass roof on a steel deck, six steps in front, and a ramp that goes round a bed of evergreens. */
function porch(out: Part, fine: boolean) {
  const m = out.m,
    DECK = 1.62,
    f = side(at(78.75, 172.97), at(82.75, 172.94)),
    W = 4
  // the dark portal in the front, with number and name
  m.face(quad(f, 0, 1.6, W, 4.75, 0.03), BOARD)
  m.face([f.at(0, 4.75, 0.03), f.at(W, 4.75, 0.03), f.at(W, 4.75, -0.05), f.at(0, 4.75, -0.05)], BOARD)
  if (fine) {
    mirror(out, f, 0.25, DECK + 0.06, 1.05, 3.82, 0.045, fine, SHADE, 3, 0.05, BOARD)
    for (const u of [1.4, 2.5]) {
      mirror(out, f, u, DECK + 0.06, u + 1.1, 3.82, 0.045, fine, SHADE, 3, 0.09, SASH)
      m.face(quad(f, u + 0.09, DECK + 0.98, u + 1.01, DECK + 1.06, 0.06), SASH)
      m.face(quad(f, u + 0.09, DECK + 0.15, u + 1.01, DECK + 0.24, 0.06), SASH)
    }
    for (const u of [2.4, 2.6]) tube(m, [f.at(u, DECK + 0.8, 0.1), f.at(u, DECK + 1.4, 0.1)], 0.015, 5, ZINC)
    // a small plate on the door, and the post with the button that opens it
    m.face(quad(f, 2.86, 2.86, 3.12, 2.95, 0.06), { mat: 'paint', tint: '#b9bcb8' })
    box(m, f.at(1.42, DECK, 0.45), 0.17, 0.11, 1.2, 0, { mat: 'paint', tint: '#53585b' })
    const [x, y] = f.at(0.65, 0, 0.05),
      [p, q] = f.at(2.5, 0, 0.05)
    out.signs.push({ text: '60', at: [x, y, 4.28], bearing: 180.5, w: 0.62, h: 0.42, kind: 'letters', fg: '#d9dcda', bg: '#1f272c' })
    out.signs.push({ text: 'CIT', at: [p, q, 4.36], bearing: 180.5, w: 0.62, h: 0.3, kind: 'letters', fg: '#d9dcda', bg: '#1f272c' })
    out.signs.push({
      text: 'Service und Beratung',
      at: [p, q, 4.12],
      bearing: 180.5,
      w: 1.1,
      h: 0.11,
      kind: 'letters',
      fg: '#c9cdcb',
      bg: '#1f272c',
    })
  }
  // steel frame and glass roof
  const x0 = 78.72,
    x1 = 82.82,
    y0 = 171.28,
    H = 4.86
  for (const [x, y] of [
    [x0, y0],
    [x1, y0],
    [x0, 172.75],
    [x1, 172.75],
  ]) {
    const [a, b] = at(x, y)
    box(m, [a, b, fine ? 0.3 : 0.5], 0.1, 0.1, H - 0.3, 0, PORCH)
  }
  const bar = (a: V2, b: V2, z: number, h: number) => {
    const [cx, cy] = at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2),
      dx = b[0] - a[0],
      dy = b[1] - a[1]
    box(m, [cx, cy, z], Math.hypot(dx, dy) + 0.1, 0.09, h, Math.atan2(dy, dx), PORCH, true)
  }
  for (const y of [y0, 172.75]) bar([x0, y], [x1, y], H - 0.16, 0.16)
  for (const x of steps(x0, x1, fine ? 4 : 1)) bar([x, y0 - 0.25], [x, 172.9], H, 0.07)
  out.clear.face(
    [p3(x0 - 0.2, y0 - 0.35, H + 0.09), p3(x1 + 0.2, y0 - 0.35, H + 0.09), p3(x1 + 0.2, 172.9, H + 0.13), p3(x0 - 0.2, 172.9, H + 0.13)],
    'plain',
  )
  // there is no glass at the sides, only two crossed cables that hold the frame upright
  if (fine)
    for (const x of [x0, x1])
      for (const [ya, yb] of [
        [y0, 172.75],
        [172.75, y0],
      ])
        tube(m, [p3(x, ya, DECK + 0.05), p3(x, yb, H - 0.2)], 0.009, 4, SASH)

  // the deck, a grid of steel one can see through at its edge only
  const slab = (xa: number, ya: number, xb: number, yb: number, z: number, t = 0.09) => {
      const [a, b] = at((xa + xb) / 2, (ya + yb) / 2)
      box(m, [a, b, z - t], xb - xa, yb - ya, t, 0, ZINC, true)
    },
    [sx0, sx1] = [78.75, 82.6]
  slab(x0 - 0.05, 169.1, x1 + 0.05, 172.95, DECK, 0.16)
  const n = 6
  // the paving rises a little towards the house, so the sixth step is the ground itself
  for (let i = 0; i < n - 2; i++)
    slab(sx0, 169.1 - 0.29 * (i + 1), sx1, 169.1 - 0.29 * i + 0.02, DECK - ((DECK - LAND) * (i + 1)) / n, 0.05)
  for (const x of [sx0, sx1]) {
    const e = [p3(x, 167.4, LAND - 0.1), p3(x, 169.12, DECK - 0.2), p3(x, 169.12, DECK), p3(x, 167.4, LAND + 0.12)]
    m.face(e, ZINC)
    m.face([...e].reverse(), ZINC)
  }
  // the ramp: along the front to the west, round the corner, back east to the yard
  const Z = [DECK, 1.19, 0.95, LAND + 0.02],
    legs: [V2, V2, V2, V2, number, number][] = [
      // corners counter-clockwise from above: outer/inner at the start, then at the end
      [[78.7, 169.62], [78.7, 171.1], [72.55, 171.1], [72.55, 169.62], Z[0], Z[1]],
      [[72.55, 169.62], [72.55, 171.1], [71.1, 171.1], [71.1, 169.62], Z[1], Z[1]],
      [[72.55, 166.12], [72.55, 169.62], [71.1, 169.62], [71.1, 166.12], Z[2], Z[2]],
      [[71.1, 164.68], [72.55, 164.68], [72.55, 166.12], [71.1, 166.12], Z[2], Z[2]],
      [[72.55, 164.68], [78.75, 164.68], [78.75, 166.12], [72.55, 166.12], Z[2], Z[3]],
    ]
  const plate = (q: V3[]) => {
    m.face(q, ZINC)
    m.face(
      [...q].reverse().map(([x, y, z]) => [x, y, z - 0.1] as V3),
      ZINC,
    )
    for (let i = 0; i < 4; i++) {
      const [a, b] = [q[i], q[(i + 1) % 4]]
      m.face([[a[0], a[1], a[2] - 0.1], [b[0], b[1], b[2] - 0.1], b, a], ZINC)
    }
    out.hit.face(q)
  }
  const [l0, l1, l2, l3, l4] = legs
  plate([p3(...l0[3], l0[5]), p3(...l0[0], l0[4]), p3(...l0[1], l0[4]), p3(...l0[2], l0[5])])
  plate([p3(...l1[3], Z[1]), p3(...l1[0], Z[1]), p3(...l1[1], Z[1]), p3(...l1[2], Z[1])])
  plate([p3(...l2[3], Z[2]), p3(...l2[0], Z[2]), p3(...l2[1], Z[1]), p3(...l2[2], Z[1])])
  plate([p3(...l3[0], Z[2]), p3(...l3[1], Z[2]), p3(...l3[2], Z[2]), p3(...l3[3], Z[2])])
  plate([p3(...l4[0], l4[4]), p3(...l4[1], l4[5]), p3(...l4[2], l4[5]), p3(...l4[3], l4[4])])
  if (fine)
    for (const [x, y, z] of [
      [77.2, 169.7, 1.47],
      [77.2, 171, 1.47],
      [74.9, 169.7, 1.33],
      [74.9, 171, 1.33],
      [72.6, 171, 1.17],
      [71.2, 171, 1.17],
      [71.2, 169.7, 1.17],
      [72.5, 168, 1.05],
      [71.2, 168, 1.05],
      [71.2, 164.8, 0.93],
      [72.6, 166.05, 0.93],
      [72.6, 164.8, 0.93],
      [75.2, 166.05, 0.82],
      [75.2, 164.8, 0.82],
    ])
      box(m, [...at(x, y), LAND - 0.35], 0.07, 0.07, z - LAND + 0.27, 0, ZINC)
  const outer = [
      p3(78.7, 171.05, Z[0]),
      p3(72.55, 171.05, Z[1]),
      p3(71.15, 171.05, Z[1]),
      p3(71.15, 169.62, Z[1]),
      p3(71.15, 166.12, Z[2]),
      p3(71.15, 164.73, Z[2]),
      p3(72.55, 164.73, Z[2]),
      p3(78.7, 164.73, Z[3]),
    ],
    inner = [p3(78.7, 169.67, Z[0]), p3(72.5, 169.67, Z[1]), p3(72.5, 166.07, Z[2]), p3(78.7, 166.07, Z[3])],
    stair = [
      [p3(sx0, 167.45, LAND + 0.1), p3(sx0, 169.12, DECK), p3(sx0, 169.6, DECK)],
      [p3(sx1, 167.45, LAND + 0.1), p3(sx1, 169.12, DECK), p3(sx1 + 0.15, 171.2, DECK)],
    ]
  for (const path of [outer, inner, ...stair]) {
    railing(m, path, 0.95, 3, ZINC, fine, 1.25)
    for (let i = 0; i + 1 < path.length; i++) {
      const [a, b] = [path[i], path[i + 1]],
        e = [a, b, [b[0], b[1], b[2] + 0.95] as V3, [a[0], a[1], a[2] + 0.95] as V3]
      out.hit.face(e)
      out.hit.face([...e].reverse())
    }
  }
  // steps and deck as one walks on them; the frame is open to the south
  for (let i = 0; i < n - 2; i++) {
    const y = 169.1 - 0.29 * (i + 1)
    box(out.hit, [...at((sx0 + sx1) / 2, (y + 169.1) / 2), LAND - 0.3], sx1 - sx0, 169.1 - y, 0.3 + (DECK - LAND) * (1 - (i + 1) / n), 0)
  }
  out.hit.face([p3(x0 - 0.05, 169.1, DECK), p3(x1 + 0.05, 169.1, DECK), p3(x1 + 0.05, 172.95, DECK), p3(x0 - 0.05, 172.95, DECK)])
  for (const x of [x0, x1]) {
    const e = [p3(x, 171.25, -0.5), p3(x, 172.95, -0.5), p3(x, 172.95, H), p3(x, 171.25, H)]
    out.hit.face(e)
    out.hit.face([...e].reverse())
  }
}

/** The server wing and the covered way to it. No free photo shows it: slabs and grooves as next door, louvres where the machines breathe. */
function server(out: Part, fine: boolean) {
  const m = out.m,
    r = random('server')
  for (let i = 0; i < 4; i++) {
    const [p, q] = [SERVER[i], SERVER[(i + 1) % 4]],
      f = side(p, q),
      L = far(p, q),
      n = Math.round(L / 1.25),
      us = steps(0, L, n)
    course(m, f, us, -0.8, 0.9, STONE, r, fine)
    courses(m, f, us, [1.0, 2.9, 4.6], STONE, r, fine)
    courses(m, f, us, [4.7, 6.6, 8.3], STONE, r, fine)
    course(m, f, us, 8.4, 9.2, STONE, r, fine)
    if (fine && i % 2 === 0)
      for (let k = 2; k + 2 < n; k += 4) {
        const [a, b] = [us[k] + 0.1, us[k + 2] - 0.1]
        f.block(m, a, 5.3, b, 7.6, 0, 0.05, ALU)
        for (let v = 5.42; v < 7.5; v += 0.17) f.block(m, a + 0.08, v, b - 0.08, v + 0.05, 0.05, 0.09, DARK)
      }
    if (fine) out.stain('ledge', f, 0, 8.4, L, 9.2, 0.9)
  }
  if (fine) for (const z of [0.9, 4.6, 8.3]) groove(m, SERVER, z, 0.1, 0.05)
  else prism(m, inset(SERVER, 0.12), -0.8, 9.1, SEAM, false)
  coping(m, SERVER, 9.2, 9.4, { mat: 'paint', tint: '#a3adb2' }, 0.05, 0.55, 9.1)
  lid(m, inset(SERVER, 0.55), 9.1, { mat: 'copper', tint: '#93a08e' })
  const [a, b] = at(90, 205.8)
  if (fine) box(m, [a, b, 9.1], 1.7, 1.2, 0.8, 0, { mat: 'paint', tint: '#d5d7d2' })
  prism(out.hit, SERVER, -1.2, 9.3)
  const way = [at(85.21, 194.6), at(87.9, 194.6), at(87.91, 199.7), at(85.23, 199.7)]
  for (const [p, q] of [
    [way[1], way[2]],
    [way[3], way[0]],
  ]) {
    const f = side(p, q),
      L = far(p, q)
    out.panes.add(f, 0, 0.5, L, 3.1, 0, { ...PANE, sashes: 4, frame: '#7f8788', fw: 0.05, room: 'hall' }, 0.4)
    m.face(quad(f, 0, -0.8, L, 0.5), FOOT)
  }
  prism(m, way, 3.1, 3.4, { mat: 'paint', tint: '#d3d6d3' })
  prism(out.hit, way, -1, 3.4)
}
