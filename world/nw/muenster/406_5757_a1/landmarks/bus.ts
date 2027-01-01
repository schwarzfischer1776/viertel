// A city bus of the kind that stands in front of the station all day: white, its skirt pale blue, the windows one dark band. Twelve metres, or
// eighteen with a joint. It looks to the south (−y). No company, no number plate.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, tube } from '../../../../../kit/shapes.ts'

const W = 2.55,
  R = 0.48,
  SKIRT = 0.3,
  SILL = 1.2,
  HEAD = 2.62,
  ROOF = 2.98,
  /** How round the corners are, in front and behind. */
  [RF, RB] = [0.34, 0.4],
  GLASS: Paint = { mat: 'lacquer', tint: '#16191b' },
  SEAL: Paint = { mat: 'paint', tint: '#0e0f10' },
  RUBBER: Paint = { mat: 'plain', tint: '#1b1b1c' }

type Look = { body: string; skirt: string; roof: string }
type Point = {
  p: V2
  /** Away from the bus. */ n: V2
  /** 1 front, 2 and 4 the sides, 3 the rear, 0 a corner. */ side: number
  back: boolean
}
/** The outline seen from above: round at an end that is a face of the bus, square where the joint is. */
function outline(y0: number, y1: number, front: boolean, rear: boolean): Point[] {
  const o: Point[] = [],
    w = W / 2,
    corner = (cx: number, cy: number, a0: number, r: number, side: number) => {
      const n = r ? 6 : 0
      for (let i = 0; i <= n; i++) {
        const a = a0 + (i / Math.max(1, n)) * 1.5708
        o.push({
          p: [cx + Math.cos(a) * r, cy + Math.sin(a) * r],
          n: [Math.cos(a), Math.sin(a)],
          side: i === n ? side : 0,
          back: rear && (side === 3 || (side === 4 && i < n)),
        })
      }
    },
    [f, b] = [front ? RF : 0, rear ? RB : 0]
  corner(-w + f, y0 + f, Math.PI, f, 1) // then along the front
  corner(w - f, y0 + f, -Math.PI / 2, f, 2) // along the left side of the bus
  corner(w - b, y1 - b, 0, b, 3) // along the rear
  corner(-w + b, y1 - b, Math.PI / 2, b, 4) // along the side with the doors
  return o
}
/** One stiff piece of the bus from y0 (front) to y1, its wheels at `axles`. */
function hull(
  out: Part,
  y0: number,
  y1: number,
  front: boolean,
  rear: boolean,
  axles: readonly number[],
  look: Look,
  doors: readonly number[],
  to: string,
  fine: boolean,
) {
  const m = out.m,
    o = outline(y0, y1, front, rear),
    body: Paint = { mat: 'lacquer', tint: look.body },
    skirt: Paint = { mat: 'lacquer', tint: look.skirt },
    roof: Paint = { mat: 'lacquer', tint: look.roof },
    inset = (p: V2, d: number): V2 => [p[0] - Math.sign(p[0]) * d, Math.max(y0 + (front ? d : 0), Math.min(y1 - (rear ? d : 0), p[1]))],
    /** `end`: all round, all but the rear, or only the rear with its corners. */
    ring = (z0: number, z1: number, d0: number, d1: number, p: Paint, skip: boolean, end?: 'rear' | 'rest') =>
      o.forEach(({ p: a, side, back }, i) => {
        if (end && back !== (end === 'rear')) return
        const b = o[(i + 1) % o.length].p
        if (skip && (side === 2 || side === 4)) return
        if ((side === 1 && !front) || (side === 3 && !rear)) return
        const [A, B, C, D] = [inset(a, d0), inset(b, d0), inset(b, d1), inset(a, d1)]
        m.face(
          [
            [...A, z0],
            [...B, z0],
            [...C, z1],
            [...D, z1],
          ] as V3[],
          p,
        )
      })
  ring(SKIRT, 0.82, 0.03, 0, skirt, true, 'rest')
  ring(0.82, SILL, 0, 0, front ? skirt : body, true, 'rest')
  ring(SILL, HEAD, 0, 0.05, GLASS, false, 'rest')
  ring(HEAD, 2.84, 0.05, 0.08, front ? GLASS : body, true, 'rest')
  ring(SKIRT, 0.56, 0.03, 0.01, skirt, true, 'rear')
  ring(0.56, SILL, 0.01, 0, body, true, 'rear')
  ring(SILL, HEAD, 0, 0.05, body, true, 'rear')
  ring(HEAD, 2.84, 0.05, 0.08, body, true, 'rear')
  // along the sides the band above the windows is white
  for (const s of [-1, 1]) {
    const f = new Face([(s * W) / 2, 0, 0], [s, 0, 0]),
      u = (y: number) => (s > 0 ? y : -y),
      [a, b] = [y0 + (front ? RF : 0), y1 - (rear ? RB : 0)],
      side = (l: V2[], d: number, p: Paint) =>
        m.face(
          (s > 0 ? l : [...l].reverse()).map(([y, z]) => f.at(u(y), z, d)),
          p,
        ),
      arch = (y: number, r: number): V2[] =>
        Array.from({ length: 11 }, (_, i): V2 => {
          const t = Math.PI - (i / 10) * Math.PI
          return [y + Math.cos(t) * r, Math.max(SKIRT, R + Math.sin(t) * r)]
        }),
      low = axles.flatMap(y => arch(y, 0.6))
    side([[a, SKIRT], ...low, [b, SKIRT], [b, SILL], [a, SILL]], 0, body)
    m.face(
      (s > 0
        ? [
            [a, HEAD],
            [b, HEAD],
            [b, 2.84],
            [a, 2.84],
          ]
        : [
            [b, HEAD],
            [a, HEAD],
            [a, 2.84],
            [b, 2.84],
          ]
      ).map(([y, z]) => f.at(u(y), z, z === HEAD ? -0.05 : -0.08)),
      roof,
    )
    // pale blue: high at the nose, a sweep down behind the front wheel, then a band along the skirt
    const cut = (l: V2[]) => l
    if (front) {
      const x = axles[0]
      side(
        cut([
          [a, SKIRT],
          ...arch(x, 0.6),
          [x + 0.95, SKIRT],
          [x + 2.4, SKIRT],
          [x + 2.4, 0.56],
          [x + 1.5, 0.64],
          [x + 1, 0.82],
          [x + 0.72, 1.06],
          [x + 0.3, 1.19],
          [a, 1.195],
        ]),
        0.009,
        skirt,
      )
    }
    let from = front ? axles[0] + 2.4 : a
    for (const x of [...axles.slice(front ? 1 : 0), NaN]) {
      const end = Number.isNaN(x) ? b : x - 0.62
      if (end - from > 0.1)
        side(
          [
            [from, SKIRT],
            [end, SKIRT],
            [end, 0.56],
            [from, 0.56],
          ],
          0.009,
          skirt,
        )
      from = x + 0.62
    }
    if (!fine) continue
    // posts between the panes, seams between the panels, small orange lamps
    for (let y = a + 1.45; y < b - 0.6; y += 1.45) {
      const g: V3[] = [
        [y - 0.012, SILL + 0.03],
        [y + 0.012, SILL + 0.03],
        [y + 0.012, HEAD - 0.03],
        [y - 0.012, HEAD - 0.03],
      ].map(([q, z]) => f.at(u(q), z, 0.006 - ((z - SILL) / (HEAD - SILL)) * 0.05))
      m.face(s > 0 ? g : g.reverse(), { mat: 'plain', tint: '#050606' })
      side(
        [
          [y - 0.006, 0.58],
          [y + 0.006, 0.58],
          [y + 0.006, SILL - 0.01],
          [y - 0.006, SILL - 0.01],
        ],
        0.006,
        { mat: 'plain', tint: '#8d9291' },
      )
    }
    for (let y = a + 2.3; y < b - 1; y += 2.9)
      side(
        [
          [y, 0.66],
          [y + 0.11, 0.66],
          [y + 0.11, 0.71],
          [y, 0.71],
        ],
        0.014,
        { mat: 'lacquer', tint: '#d77a1e' },
      )
    if (s < 0)
      for (const y of doors) {
        // two leaves of glass in dark frames, down to the step
        side(
          [
            [y - 0.64, 0.36],
            [y + 0.64, 0.36],
            [y + 0.64, SILL + 0.01],
            [y - 0.64, SILL + 0.01],
          ],
          0.02,
          SEAL,
        )
        for (const e of [-1, 1]) {
          const q = y + e * 0.315
          side(
            [
              [q - 0.26, 0.5],
              [q + 0.26, 0.5],
              [q + 0.26, SILL + 0.005],
              [q - 0.26, SILL + 0.005],
            ],
            0.029,
            GLASS,
          )
          const bar = y + e * 0.05
          side(
            [
              [bar - 0.012, 0.75],
              [bar + 0.012, 0.75],
              [bar + 0.012, 1.15],
              [bar - 0.012, 1.15],
            ],
            0.045,
            { mat: 'paint', tint: '#d8b52e' },
          )
        }
      }
  }
  // roof, a little vaulted, and the boxes with batteries and cooling on it
  const top = o.map(({ p }) => inset(p, 0.08)),
    bend = o.map(({ p }) => inset(p, 0.15)),
    lid = o.map(({ p }) => inset(p, 0.36))
  top.forEach((a, i) => {
    const j = (i + 1) % top.length
    m.face(
      [
        [...a, 2.84],
        [...top[j], 2.84],
        [...bend[j], 2.925],
        [...bend[i], 2.925],
      ] as V3[],
      roof,
    )
    m.face(
      [
        [...bend[i], 2.925],
        [...bend[j], 2.925],
        [...lid[j], ROOF],
        [...lid[i], ROOF],
      ] as V3[],
      roof,
    )
  })
  m.face(
    lid.map(([x, y]): V3 => [x, y, ROOF]),
    roof,
  )
  box(m, [0, (y0 + y1) / 2, ROOF - 0.02], 1.7, (y1 - y0) * 0.62, 0.25, 0, { mat: 'paint', tint: '#d4d6d3' })
  m.face(
    [...o].reverse().map(({ p }): V3 => [p[0], p[1], SKIRT]),
    RUBBER,
  )
  for (const y of axles)
    for (const s of [-1, 1]) {
      const x = (s * W) / 2
      // a dark housing behind the arch, then tyre, rim and nuts
      for (const g of [new Face([x - s * 0.02, y, 0], [s, 0, 0])]) g.panel(m, -0.62, 0.05, 0.62, 1.12, -0.4, RUBBER)
      tube(
        m,
        [
          [x - s * 0.33, y, R],
          [x - s * 0.05, y, R],
        ],
        R,
        fine ? 20 : 8,
        RUBBER,
        true,
      )
      if (!fine) continue
      tube(
        m,
        [
          [x - s * 0.1, y, R],
          [x - s * 0.04, y, R],
        ],
        0.3,
        18,
        { mat: 'metal', tint: '#a9adad' },
        true,
      )
      tube(
        m,
        [
          [x - s * 0.06, y, R],
          [x - s * 0.0, y, R],
        ],
        0.13,
        12,
        { mat: 'metal', tint: '#8b8f8f' },
        true,
      )
      const g = new Face([x - s * 0.04, y, R], [s, 0, 0])
      for (let k = 0; k < 10; k++) {
        const [c, e] = [Math.cos(k * 0.628) * 0.215, Math.sin(k * 0.628) * 0.215]
        g.panel(m, c - 0.03, e - 0.03, c + 0.03, e + 0.03, 0.007, { mat: 'plain', tint: '#2b2c2d' })
      }
    }
  if (front) {
    const f = new Face([0, y0, 0], [0, -1, 0])
    if (fine) {
      f.panel(m, -0.85, 2.645, 0.85, 2.83, -0.05, { mat: 'plain', tint: '#050505' })
      out.signs.push({ text: to, at: [0, y0 + 0.035, 2.735], bearing: 180, w: 1.5, h: 0.16, kind: 'letters', fg: '#f0a428' })
      for (const s of [-1, 1]) {
        // two round lamps and a strip of light in a dark mask
        const mask = [
          [0.48, 0.74],
          [0.88, 0.7],
          [0.88, 0.96],
          [0.56, 0.9],
        ] as V2[]
        m.face(
          (s > 0 ? mask : [...mask].reverse()).map(([u, v]) => f.at(s * u, v, 0.008)),
          { mat: 'lacquer', tint: '#17191a' },
        )
        for (const [u, r] of [
          [0.64, 0.055],
          [0.78, 0.062],
        ])
          m.face(
            Array.from({ length: 14 }, (_, i): V3 => f.at(s * u + Math.cos(i * 0.4488) * r, 0.81 + Math.sin(i * 0.4488) * r, 0.017)),
            { mat: 'lacquer', tint: '#dfe6e8' },
          )
        const day = [
          [0.55, 0.885],
          [0.86, 0.93],
          [0.86, 0.945],
          [0.56, 0.9],
        ] as V2[]
        m.face(
          (s > 0 ? day : [...day].reverse()).map(([u, v]) => f.at(s * u, v, 0.017)),
          { mat: 'plain', tint: '#f2f5f4' },
        )
        // mirrors like feelers, and wipers at rest
        tube(
          m,
          [
            [s * 1.1, y0 + 0.1, 2.6],
            [s * 1.38, y0 - 0.12, 2.52],
            [s * 1.42, y0 - 0.16, 2.35],
          ],
          0.022,
          6,
          SEAL,
        )
        box(m, [s * 1.43, y0 - 0.16, 1.98], 0.2, 0.09, 0.38, 0, SEAL, true)
      }
      f.panel(m, -0.45, 0.42, 0.45, 0.6, 0.008, SEAL)
      f.panel(m, -0.26, 0.455, 0.26, 0.565, 0.018, { mat: 'paint', tint: '#cfd1cf' })
      f.panel(m, -0.85, 1.04, 0.85, 1.047, 0.006, { mat: 'plain', tint: '#2a6f8c' })
      tube(
        m,
        [
          [-0.1, y0 - 0.02, 1.23],
          [0.75, y0 - 0.025, 1.3],
        ],
        0.012,
        5,
        SEAL,
      )
      tube(
        m,
        [
          [0.95, y0 + 0.01, 1.23],
          [0.2, y0 - 0.025, 1.33],
        ],
        0.012,
        5,
        SEAL,
      )
    }
  }
  if (rear) {
    const f = new Face([0, y1, 0], [0, 1, 0])
    /** The rear leans in a little, the more the higher. */
    const lean = (z: number) => (z < HEAD ? (Math.max(0, z - SILL) / (HEAD - SILL)) * -0.05 : -0.05 - ((z - HEAD) / (2.84 - HEAD)) * 0.03),
      /** Rows from below: height and half the width. */
      pane = (rows: readonly V2[], up: number, p: Paint) => {
        for (let i = 0; i + 1 < rows.length; i++) {
          const [[z0, a], [z1, c]] = [rows[i], rows[i + 1]]
          m.face([f.at(-a, z0, lean(z0) + up), f.at(a, z0, lean(z0) + up), f.at(c, z1, lean(z1) + up), f.at(-c, z1, lean(z1) + up)], p)
        }
      }
    // the window: wide below, round at its corners, high up in the white sheet metal
    pane(
      fine
        ? [
            [1.6, 0.8],
            [1.63, 0.9],
            [1.7, 0.955],
            [1.8, 0.965],
            [HEAD, 0.9],
            [2.67, 0.87],
            [2.72, 0.8],
            [2.745, 0.68],
          ]
        : [
            [1.6, 0.92],
            [HEAD, 0.9],
            [2.72, 0.8],
          ],
      0.012,
      GLASS,
    )
    // the pale blue rises towards the corners
    for (const s of [-1, 1]) {
      const l: V2[] = [
        [0.25, 0.55],
        [0.875, 0.55],
        [0.875, 0.94],
        [0.76, 0.87],
        [0.64, 0.74],
        [0.48, 0.63],
      ]
      m.face(
        (s > 0 ? l : [...l].reverse()).map(([u, v]) => f.at(s * u, v, 0.007)),
        skirt,
      )
    }
    const strip = (from: number, to: number, z0: number, z1: number, up: number, p: Paint) => {
      // on the round corners: facets counted from the rear towards the sides
      const k = o.findIndex(q => q.side === 3)
      for (const s of [-1, 1])
        for (let i = from; i < to; i++) {
          const [a, c] = s > 0 ? [o[k - 1 - i], o[k - i]] : [o[(k + 1 + i) % o.length], o[(k + 2 + i) % o.length]],
            at = (q: Point, z: number): V3 => [q.p[0] + q.n[0] * up, q.p[1] + q.n[1] * up, z]
          m.face([at(a, z0), at(c, z0), at(c, z1), at(a, z1)], p)
        }
    }
    strip(0, 6, 0.55, 0.94, 0.007, skirt)
    if (fine) {
      strip(0, 2, 1.0, 1.72, 0.008, SEAL)
      strip(0, 2, 1.02, 1.28, 0.016, { mat: 'lacquer', tint: '#a51d1b' })
      strip(0, 2, 1.3, 1.42, 0.016, { mat: 'lacquer', tint: '#b8671f' })
      strip(0, 2, 1.44, 1.7, 0.016, { mat: 'lacquer', tint: '#8c1917' })
      const seam: Paint = { mat: 'plain', tint: '#8b908f' }
      f.panel(m, -0.875, 1.555, 0.875, 1.562, 0.006, seam)
      f.panel(m, -0.7, 0.985, 0.7, 0.992, 0.006, seam)
      for (const u of [-0.7, 0.694]) f.panel(m, u, 0.985, u + 0.006, 1.555, 0.006, seam)
      f.panel(m, -0.26, 0.4, 0.26, 0.51, 0.02, { mat: 'paint', tint: '#cfd1cf' })
      out.signs.push({ text: to.split(' ')[0], at: [0, y1 - 0.02, 2.56], bearing: 0, w: 0.42, h: 0.17, kind: 'letters', fg: '#f0a428' })
      out.signs.push({
        text: '4' + (17 + Math.round(y1) * 3),
        at: [-0.68, y1 - 0.02, 2.6],
        bearing: 0,
        w: 0.24,
        h: 0.08,
        kind: 'letters',
        fg: '#d5d8d6',
      })
      tube(
        m,
        [
          [0.1, y1 + 0.02, 1.66],
          [-0.55, y1 + 0.005, 1.78],
        ],
        0.011,
        5,
        SEAL,
      )
    }
  }
}
export function bus(o: { long?: boolean; to: string; look?: Look }, fine: boolean): Part {
  const out = new Part(),
    look = o.look ?? { body: '#e3e5e3', skirt: '#2f9fc9', roof: '#e3e5e3' }
  if (o.long) {
    hull(out, -9, 1.1, true, false, [-6.3, -0.5], look, [-8.1, -3.1], o.to, fine)
    hull(out, 2.2, 9, false, true, [5.7], look, [3.6], o.to, fine)
    // the joint: folds of grey cloth
    for (let i = 0; i < 9; i++)
      box(
        out.m,
        [0, 1.17 + i * 0.122, 0.45],
        W - 0.1 - (i % 2) * 0.13,
        0.122,
        2.42,
        0,
        { mat: 'plain', tint: i % 2 ? '#232526' : '#3a3d3e' },
        true,
      )
    out.hit.solid = true
    box(out.hit, [0, 0, -0.1], W, 18, 3.2, 0, 'plain')
  } else {
    hull(out, -6, 6, true, true, [-3.3, 2.6], look, [-5.1, 0.1], o.to, fine)
    out.hit.solid = true
    box(out.hit, [0, 0, -0.1], W, 12, 3.2, 0, 'plain')
  }
  return out
}
