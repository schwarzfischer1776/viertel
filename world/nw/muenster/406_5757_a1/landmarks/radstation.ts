// The Radstation: a glass triangle with a thin wide roof over the way down to a garage for 3300 bicycles, and its two small entrances, one of
// dark steel at the corner of Windthorststraße, one of grey steel before the station.
//
// MEASURED: the outline of the roof and its height from survey and height model; number of panes and their bars from two Commons photos (18 in
// the south, bar across at 44 percent of the glass). ASSUMED: what one sees inside is shortened to the floor at street level, because the
// ground of the game cannot be opened; the real hall goes one storey down.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, tube } from '../../../../../kit/shapes.ts'
import { bump } from './fronts.ts'
import { ALU, BLACK, CONCRETE, face, PALE } from './teile.ts'

const Z = 59.33,
  FIN: Paint = { mat: 'paint', tint: '#262a2c' },
  GREY: Paint = { mat: 'paint', tint: '#85898a' },
  ROOF: Paint = { mat: 'paint', tint: '#8f8c84' },
  EDGE: Paint = { mat: 'metal', tint: '#a7abac' },
  YELLOW: Paint = { mat: 'paint', tint: '#e8c21c' },
  BLUE: Paint = { mat: 'paint', tint: '#1f3f86' },
  BOARD: Paint = { mat: 'paint', tint: '#e3e5e4' }

/** The ring moved inwards by d; it runs against the clock. */
const inset = (ring: readonly V2[], d: number): V2[] =>
  ring.map((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length],
      b = ring[(i + 1) % ring.length],
      n = (s: V2, t: V2): V2 => {
        const l = Math.hypot(t[0] - s[0], t[1] - s[1])
        return [-(t[1] - s[1]) / l, (t[0] - s[0]) / l]
      },
      [u, v] = [n(a, p), n(p, b)],
      k = d / (1 + u[0] * v[0] + u[1] * v[1])
    return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k]
  })

/** One glass wall: see-through panes between fins that stand out, a bar across, a foot of concrete slabs. `open` leaves out some panes below the bar. */
function glaze(out: Part, a: V2, b: V2, z: number, n: number, [v0, bar, v1]: V3, fine: boolean, p: Paint, fin = 0.12, open?: V2) {
  const { f, L } = face(a, b, z),
    m = out.m,
    w = L / n
  if (!open) out.clear.face([f.at(0, v0), f.at(L, v0), f.at(L, v1), f.at(0, v1)], 'plain')
  else
    for (const [u0, u1, lo] of [
      [0, open[0] * w, v0],
      [open[0] * w, open[1] * w, bar],
      [open[1] * w, L, v0],
    ])
      out.clear.face([f.at(u0, lo), f.at(u1, lo), f.at(u1, v1), f.at(u0, v1)], 'plain')
  m.paint(p)
  for (let i = 0; i <= n; i += fine ? 1 : 3) {
    const low = open && i > open[0] && i < open[1] ? bar : v0
    f.block(m, i * w - 0.025, low, i * w + 0.025, v1, -0.05, fin)
  }
  f.block(m, 0, v1 - 0.06, L, v1, -0.05, 0.05)
  f.block(m, 0, bar - 0.03, L, bar + 0.03, -0.05, 0.05, GREY)
  const parts: V2[] = open
    ? [
        [0, open[0] * w],
        [open[1] * w, L],
      ]
    : [[0, L]]
  for (const [u0, u1] of parts) {
    f.block(m, u0, v0 - 0.02, u1, v0 + 0.05, -0.05, 0.07, GREY)
    bump(out, f, u0, 0, u1, v1)
    if (!fine) continue
    // screws of the glazing beads near the eye
    for (let u = u0 + 0.16; u < u1; u += 0.32) f.panel(m, u - 0.008, bar - 0.008, u + 0.008, bar + 0.008, 0.052, BLACK)
  }
  return { f, L, w, parts }
}

function triangle(out: Part, fine: boolean) {
  const m = out.m,
    TOP = 7.9,
    roof: V2[] = [
      [128.75, 57.69],
      [143.95, 46.01],
      [152.25, 88.45],
    ],
    glass = inset(roof, 1.06),
    H: V3 = [0.42, 3.4, 7.24]
  // roof: a thin sharp edge, below it the soffit runs down to the head of the glass
  prism(m, roof, Z + TOP - 0.13, Z + TOP, EDGE, { mat: 'roof-flat', tint: '#565e57' })
  // thirteen white hoods of glass in a row, a pale edge all round
  for (let i = 0; i < 13; i++)
    box(m, [143.55 + i * 0.335, 53.4 + i * 2.02, Z + TOP], 1.9, 1.15, 0.45, 0.06, { mat: 'paint', tint: '#dfe5e4' })
  for (let i = 0; i < 3; i++) {
    const s = face(roof[i], roof[(i + 1) % 3], Z)
    s.f.block(m, 0, TOP, s.L, TOP + 0.09, -0.3, 0, EDGE)
  }
  for (let i = 0; i < 3; i++) {
    const [a, b, c, d] = [roof[i], roof[(i + 1) % 3], glass[(i + 1) % 3], glass[i]],
      e = face(a, b, Z),
      at = (p: V2, v: number): V3 => [p[0], p[1], Z + v]
    m.face([at(a, TOP - 0.13), at(d, H[2]), at(c, H[2]), at(b, TOP - 0.13)], ROOF)
    // joints of the sheets, and the clips at the edge
    if (fine)
      for (let u = 4; u < e.L - 1; u += 4) {
        const k = u / e.L,
          q = (s: V2, t: V2, v: number, o: number): V3 => {
            const g = k + o / e.L
            return [s[0] + (t[0] - s[0]) * g, s[1] + (t[1] - s[1]) * g, Z + v]
          }
        m.face([q(a, b, TOP - 0.14, -0.008), q(d, c, H[2] - 0.01, -0.008), q(d, c, H[2] - 0.01, 0.008), q(a, b, TOP - 0.14, 0.008)], BLACK)
      }
  }
  m.face(glass.map(([x, y]): V3 => [x, y, Z + H[2]]).reverse(), ROOF)
  // what stands on the roof: a hatch and the masts one sees in the photos
  box(m, [143, 62, Z + TOP], 2.6, 2, 0.5, 0.6, EDGE)
  if (fine)
    for (const [x, y, h] of [
      [141, 59, 1.6],
      [144.5, 58, 1.1],
      [146, 70, 1.3],
      [139, 61, 0.9],
    ])
      tube(
        m,
        [
          [x, y, Z + TOP],
          [x, y, Z + TOP + h],
        ],
        0.045,
        5,
        PALE,
        true,
      )

  const n = [18, 40, 36]
  for (let i = 0; i < 3; i++) {
    const { f, L, w, parts } = glaze(out, glass[i], glass[(i + 1) % 3], Z, n[i], H, fine, FIN, 0.13, i === 0 ? [10.6, 14] : undefined)
    // the foot: two rows of slabs, the lower one stands out
    for (const [u0, u1] of parts) {
      f.block(m, u0 - 0.1, 0.18, u1 + 0.1, 0.42, -0.1, 0.16, CONCRETE)
      f.block(m, u0 - 0.2, -0.3, u1 + 0.2, 0.18, -0.1, 0.27, CONCRETE)
      if (fine) for (let u = u0 + 1.9; u < u1; u += 1.92) f.panel(m, u - 0.006, -0.1, u + 0.006, 0.18, 0.279, BLACK)
    }
    // corner post
    const [x, y] = glass[i]
    box(m, [x, y, Z], 0.2, 0.2, H[2], Math.atan2(f.t[1], f.t[0]), GREY)
    // banners behind the glass
    const flags: [number, string, Paint, string][] =
      i === 2
        ? [
            [3.6, 'Radstation', YELLOW, '#23262a'],
            [9.6, 'Vermietung', YELLOW, '#23262a'],
            [25, 'Waschanlage', YELLOW, '#23262a'],
          ]
        : i === 0
          ? [[4.5, 'Vermietung', YELLOW, '#23262a']]
          : [[14, 'Werkstatt', YELLOW, '#23262a']]
    for (const [u, text, p] of flags) {
      f.block(m, u, 1, u + 0.86, 6.1, -0.42, -0.38, p)
      if (fine) upright(out, f, u + 0.43, 1.3, 4.5, 0.6, text, '#23262a', -0.37)
    }
    if (i !== 0) continue
    // the way in: dark steel round it, blue letters above, and a white wall along the ramp that comes out of the house
    const [a, b] = [10.6 * w, 14 * w]
    f.block(m, a - 0.06, 0, a, 3.4, -0.1, 0.2, FIN)
    f.block(m, b, 0, b + 0.06, 3.4, -0.1, 0.2, FIN)
    f.block(m, a - 0.3, 3.34, b + 0.1, 3.44, -0.1, 0.75, FIN)
    const c = a + 0.35,
      q = (d: number) => f.at(c, 0, d)
    for (const [d0, d1] of [
      [2.35, 0.2],
      [0.1, -1.9],
    ]) {
      const [p, r] = [q(d0), q(d1)],
        west = new Face([r[0], r[1], Z], [-f.t[0], -f.t[1], 0], f.n),
        east = new Face([p[0] + f.t[0] * 0.08, p[1] + f.t[1] * 0.08, Z], f.t, [-f.n[0], -f.n[1], 0]),
        l = Math.abs(d0 - d1)
      west.block(m, 0, 0.03, l, 3.3, -0.08, 0, BOARD)
      bump(out, west, 0, 0, l, 3.3)
      bump(out, east, 0, 0, l, 3.3)
      if (!fine) continue
      for (const s of [west, east]) {
        out.signs.push({
          text: 'Radstation',
          at: s.at(l / 2, 2.72, 0.015),
          bearing: bearing(s),
          w: 1.5,
          h: 0.34,
          kind: 'letters',
          fg: '#2c3566',
        })
        out.signs.push({
          text: 'Einfahrt',
          at: s.at(l / 2 + 0.3, 1.5, 0.015),
          bearing: bearing(s),
          w: 0.8,
          h: 0.2,
          kind: 'letters',
          fg: '#2a2d30',
        })
        m.face([s.at(0.1, 1.74, 0.012), s.at(0.1, 1.26, 0.012), s.at(0.52, 1.5, 0.012)], YELLOW)
        s.block(m, -0.03, 0, 0, 3.32, -0.09, 0.01, FIN)
        s.block(m, l, 0, l + 0.03, 3.32, -0.09, 0.01, FIN)
      }
    }
    f.block(m, b + 0.12, 0.5, b + 0.95, 3.34, -0.1, -0.05, BLUE)
    if (fine) {
      upright(out, f, b + 0.53, 0.7, 2.4, 0.5, 'Werkstatt', '#f0d22c', -0.04)
      out.signs.push({
        text: 'Radstation',
        at: f.at(a + 1.3, 3.78, 0.6),
        bearing: bearing(f),
        w: 2.6,
        h: 0.62,
        kind: 'letters',
        fg: '#2c4a94',
      })
    }
  }
  // inside: floor, a wall with a rail round the way down, round columns
  m.face(
    glass.map(([x, y]): V3 => [x, y, Z + 0.07]),
    { mat: 'concrete', tint: '#8b887f' },
  )
  const pit = inset(glass, 3.1),
    rim = inset(glass, 2.95)
  m.face(
    pit.map(([x, y]): V3 => [x, y, Z + 0.1]),
    { mat: 'plain', tint: '#1d1c19' },
  )
  for (let i = 0; i < 3; i++) {
    const s = face(rim[i], rim[(i + 1) % 3], Z)
    s.f.block(m, 0, 0.07, s.L, 0.42, -0.15, 0, GREY)
    if (fine) {
      s.f.block(m, 0, 1.08, s.L, 1.13, -0.1, -0.04, ALU)
      for (let u = 0.15; u < s.L; u += 0.26) s.f.block(m, u, 0.42, u + 0.014, 1.08, -0.08, -0.06, ALU)
    }
    for (let u = 1.2; u < s.L; u += 5.4) {
      const [x, y] = s.f.at(u, 0, 0.5)
      lathe(
        m,
        [x, y, Z],
        [
          [0.13, 0],
          [0.13, H[2]],
        ],
        fine ? 12 : 5,
        { mat: 'paint', tint: '#b9bcba' },
      )
    }
    // lamps under the ceiling
    if (fine)
      for (let u = 2; u < s.L - 1; u += 3.2) s.f.block(m, u, H[2] - 0.12, u + 1.3, H[2] - 0.06, 0.9, 1, { mat: 'paint', tint: '#f2efe2' })
  }
  // panels in yellow near the corner of the workshop
  const s = face(glass[1], glass[2], Z)
  for (let i = 0; i < 4; i++) s.f.panel(m, 1.1 + i * 1.15, 0.95, 1.9 + i * 1.15, 2.5, -0.3, YELLOW)
}
const bearing = (f: Face) => ((Math.atan2(f.n[0], f.n[1]) * 180) / Math.PI + 360) % 360
/** A word that runs from the foot of a banner to its head: letter by letter, since signs cannot be turned. */
function upright(out: Part, f: Face, u: number, v0: number, l: number, h: number, text: string, fg: string, d: number) {
  const s = l / text.length
  ;[...text].forEach((c, i) =>
    out.signs.push({
      text: c,
      at: f.at(u, v0 + l - (i + 0.5) * s, d),
      bearing: bearing(f),
      w: h * 0.7,
      h: Math.min(h, s * 1.05),
      kind: 'letters',
      fg,
    }),
  )
}

/** A small glass house over stairs, with close fins along its sides. The ring begins at the front, left corner first. */
function entrance(
  out: Part,
  ring: readonly V2[],
  z: number,
  h: number,
  p: Paint,
  pitch: number,
  fine: boolean,
  lidOut: number,
  board: string,
) {
  const m = out.m,
    glass = inset(ring, 0.25)
  glass.forEach((a, i) => {
    const b = glass[(i + 1) % glass.length],
      L = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (L < 1.5) {
      const s = face(a, b, z)
      s.f.block(m, 0, 0, s.L, h - 0.3, -0.12, 0.05, p)
      bump(out, s.f, 0, 0, s.L, h)
      return
    }
    const front = i === 0,
      n = front ? 3 : Math.max(2, Math.round(L / pitch)),
      { f, w } = glaze(out, a, b, z, n, [0.12, 2.3, h - 0.34], fine, p, front ? 0.06 : 0.2)
    f.block(m, 0, h - 0.5, L, h - 0.3, -0.05, 0.06, p)
    f.block(m, 0, -0.3, L, 0.14, -0.1, 0.1, p)
    if (front && fine) {
      for (const k of [0.5, 1, 1.5, 2, 2.5]) f.block(m, k * w - 0.03, 0.1, k * w + 0.03, 2.3, -0.06, 0.04, p)
      if (board) {
        out.signs.push({ text: board, at: f.at(L / 2, 2.66, 0.06), bearing: bearing(f), w: 2.1, h: 0.44, kind: 'letters', fg: '#2c3566' })
        f.panel(m, L / 2 - 1.5, 2.45, L / 2 - 1.15, 2.85, 0.03, YELLOW)
      }
    }
  })
  const lid = inset(ring, -lidOut)
  prism(m, lid, z + h - 0.3, z + h - 0.24, EDGE, false)
  prism(m, ring, z + h - 0.3, z + h, p, { mat: 'roof-flat', tint: '#4c5148' })
  m.face(
    lid.map(([x, y]): V3 => [x, y, z + h - 0.24]),
    { mat: 'roof-flat', tint: '#4c5148' },
  )
  m.face(lid.map(([x, y]): V3 => [x, y, z + h - 0.3]).reverse(), ROOF)
  // the stairs are a dark place behind a rail
  const in_ = inset(glass, 0.5)
  m.face(
    glass.map(([x, y]): V3 => [x, y, z + 0.05]),
    { mat: 'concrete', tint: '#7d7a72' },
  )
  m.face(
    in_.map(([x, y]): V3 => [x, y, z + 0.08]),
    { mat: 'plain', tint: '#191817' },
  )
  for (const i of [1, 3]) {
    const e = face(in_[i % in_.length], in_[(i + 1) % in_.length], z)
    if (fine) tube(m, [e.f.at(0, 0.95, 0.1), e.f.at(e.L, 0.75, 0.1)], 0.025, 6, ALU)
  }
  // a bicycle in yellow on the pane
  if (fine) {
    const e = face(glass[1], glass[2], z),
      u = Math.min(e.L * 0.5, 2.4)
    for (const s of [-0.62, 0.62])
      for (let k = 0; k < 20; k++) {
        const [a, b] = [(k / 20) * Math.PI * 2, ((k + 1) / 20) * Math.PI * 2],
          q = (t: number, r: number): V3 => e.f.at(u + s + Math.cos(t) * r, 0.85 + Math.sin(t) * r, 0.012)
        m.face([q(a, 0.44), q(a, 0.5), q(b, 0.5), q(b, 0.44)].reverse(), YELLOW)
      }
    const bar = (a: V2, b: V2) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        [x, y] = [(-(b[1] - a[1]) / l) * 0.03, ((b[0] - a[0]) / l) * 0.03]
      m.face(
        [
          e.f.at(u + a[0] - x, 0.85 + a[1] - y, 0.014),
          e.f.at(u + b[0] - x, 0.85 + b[1] - y, 0.014),
          e.f.at(u + b[0] + x, 0.85 + b[1] + y, 0.014),
          e.f.at(u + a[0] + x, 0.85 + a[1] + y, 0.014),
        ],
        YELLOW,
      )
    }
    bar([-0.62, 0], [-0.3, 0.62])
    bar([-0.3, 0.62], [0.42, 0.7])
    bar([0.42, 0.7], [-0.02, 0])
    bar([-0.02, 0], [-0.62, 0])
    bar([-0.02, 0], [-0.33, 0.8])
    bar([0.62, 0], [0.38, 0.95])
    bar([0.38, 0.95], [0.62, 1.05])
  }
}

export default landmark({
  title: 'Radstation',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Fassade_der_Radstation_M%C3%BCnster.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Radstation7847.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_096.JPG',
    'https://commons.wikimedia.org/wiki/File:Entrance_to_the_underground_bicycle_station_M%C3%BCnster_oppsite_the_railway_station.jpg',
    'Geobasis NRW: building models, height models (dl-de/zero-2-0)',
  ],
  at: [140, 75],
  bearing: 180, // the program works in the block's own axes
  z: Z,
  build({ fine }) {
    const out = new Part()
    triangle(out, fine)
    entrance(
      out,
      [
        [113.98, 122.32],
        [112.3, 118.42],
        [122.83, 113.87],
        [124.56, 117.89],
      ],
      58.92,
      3.55,
      { mat: 'paint', tint: '#3a3634' },
      0.62,
      fine,
      0.12,
      'Radstation',
    )
    entrance(
      out,
      [
        [167.59, 94.94],
        [168.16, 98.14],
        [162, 99.34],
        [161.39, 96.13],
      ],
      Z,
      3.25,
      { mat: 'paint', tint: '#6f7577' },
      1.05,
      fine,
      0.1,
      '',
    )
    return new Part().put(out, [-140, -75, -Z])
  },
})
