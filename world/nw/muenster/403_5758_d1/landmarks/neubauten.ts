// Three big buildings that the survey does not know yet: the two new physics blocks in the north and the new house of mathematics on the ring,
// still behind scaffolding. Outlines and roofs are traced on the aerial picture. Nobody has published a free street picture of the two blocks, so
// the number of their storeys and the look of their fronts are inferred from the roof and from the physics tower; NOTES.md says so.
// Block coordinates, heights above sea level.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, V2 } from '../../../../../kit/mesh.ts'
import { box, lathe, prism, random, sweep, tube, type Random } from '../../../../../kit/shapes.ts'
import { barrier, far, grow, panels, plate, quad, railing, scaffold, side, steps, type Coat } from './teile.ts'

const SLAB: Coat = { mat: 'concrete', tint: '#cfc9bf' },
  ROSE: Coat = { mat: 'concrete', tint: '#c4a59b' },
  POST: Coat = { mat: 'paint', tint: '#33393d' },
  FELT: Coat = { mat: 'roof-flat', tint: '#b3b7b1' },
  DARKFELT: Coat = { mat: 'roof-flat', tint: '#5b6266' },
  WHITE: Coat = { mat: 'paint', tint: '#dcdedb' },
  GREY: Coat = { mat: 'metal', tint: '#a5abac' },
  SHEET: Coat = { mat: 'paint', tint: '#5e443d' },
  WALL: Coat = { mat: 'plaster', tint: '#c9c8c1' }
const FLOOR = 4.1

/** A block with a walkway of pale concrete round every floor and a front of glass behind it. */
function institute(out: Part, ring: V2[], z: number, floors: number, r: Random, fine: boolean) {
  const m = out.m,
    rim = z + floors * FLOOR,
    back = grow(ring, -1.45)
  for (let s = 1; s <= floors; s++) {
    const v = z + s * FLOOR,
      last = s === floors
    sweep(
      m,
      ring,
      [
        [-1.6, -0.34],
        [0, -0.34],
        [0, last ? 0.5 : 0.06],
        [-1.6, last ? 0.5 : 0.06],
      ],
      v,
      SLAB,
      true,
    )
    if (!fine) continue
    // the slabs are cast in lengths of five metres, and a few are rosy where the protective film still sticks
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length],
        f = side(a, b),
        l = far(a, b),
        n = Math.round(l / 4.9)
      for (let k = 0; k < n; k++) {
        m.face(quad(f, (l * k) / n - 0.008, v - 0.34, (l * k) / n + 0.008, v + (last ? 0.5 : 0.06), 0.004), {
          mat: 'plaster',
          tint: '#6b675f',
        })
        if (last && r() < 0.16) m.face(quad(f, (l * k) / n + 0.02, v - 0.33, (l * (k + 1)) / n - 0.02, v + 0.49, 0.006), ROSE)
      }
      out.stain('ledge', f, 0.05, v - 0.33, l - 0.05, v + (last ? 0.4 : 0.02), 0.7)
      if (!last) railing(m, [f.at(0.1, v + 0.06, -0.1), f.at(l - 0.1, v + 0.06, -0.1)], { h: 1, gap: 2.45, levels: 4, paint: GREY })
    })
  }
  back.forEach((a, i) => {
    const b = back[(i + 1) % back.length],
      f = side(a, b),
      l = far(a, b),
      n = Math.round(l / 2.45),
      us = steps(0, l, n)
    for (let s = 0; s < floors; s++) {
      const [v0, v1] = [z + s * FLOOR + (s ? 0.06 : -0.8), z + (s + 1) * FLOOR - 0.34]
      if (!fine) {
        m.face(quad(f, 0, v0, l, v1), { mat: 'paint', tint: '#59646a' })
        continue
      }
      const sill = z + s * FLOOR + 0.75
      for (let k = 0; k < n; k++) {
        const closed = (k * 7 + s * 3 + i) % 9 === 0
        m.face(quad(f, us[k], v0, us[k + 1], closed ? v1 : sill), { ...SHEET, k: r.range(0.88, 1.06) })
        if (!closed)
          out.panes.add(
            f,
            us[k],
            sill,
            us[k + 1],
            v1,
            -0.1,
            {
              w: us[k + 1] - us[k],
              h: v1 - sill,
              sill: 0,
              sashes: 2,
              transom: 0,
              bars: [1, 1],
              frame: '#33393d',
              fw: 0.06,
              deep: 0.1,
              arch: 0,
              room: 'office',
            },
            r(),
          )
        f.block(m, us[k] - 0.05, v0, us[k] + 0.05, v1, -0.1, 0.12, POST)
      }
    }
  })
  prism(out.hit, ring, z - 1, rim)
  return rim
}
/** A dry cooler: a long white box with two rows of fans. */
function cooler(m: Mesh, x: number, y: number, z: number, n: number, along: 'x' | 'y', fine: boolean) {
  const [w, d] = along === 'x' ? [n * 1.28, 2.5] : [2.5, n * 1.28]
  box(m, [x, y, z + 0.6], w, d, 1.5, 0, WHITE)
  if (!fine) return
  for (let k = 0; k < n; k++)
    for (const s of [-0.62, 0.62]) {
      const t = (k + 0.5) * 1.28 - (n * 1.28) / 2
      lathe(
        m,
        [x + (along === 'x' ? t : s), y + (along === 'x' ? s : t), z + 2.1],
        [
          [0.52, 0],
          [0.5, 0.14],
          [0.45, 0.14],
          [0.45, 0.03],
          [0, 0.03],
        ],
        12,
        { mat: 'paint', tint: '#3b4043' },
      )
    }
  for (const a of [-1, 1]) for (const b of [-1, 1]) box(m, [x + a * (w / 2 - 0.2), y + b * (d / 2 - 0.2), z], 0.14, 0.14, 0.6, 0, GREY)
}

export default landmark({
  title: 'New physics blocks and the new house of mathematics',
  sources: [
    'https://www.opengeodata.nrw.de/produkte/geobasis/lusat/akt/dop/dop_jp2_f10/',
    'https://www.openstreetmap.org/way/1342195066',
    'https://www.openstreetmap.org/way/1342195067',
    'https://www.mapillary.com/app/?pKey=1459088145560042',
  ],
  at: [0, 0],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      r = random('neubauten')
    m.wear = 0.3

    // ---- west block
    const W: V2[] = [
        [12.1, 212.4],
        [51.7, 211],
        [52.6, 253.2],
        [13.6, 254.6],
      ],
      wz = institute(out, W, 62.35, 3, r, fine),
      wr = wz + 0.05
    plate(m, grow(W, -1.5), wr - 0.35, wr, FELT)
    box(m, [39.3, 236.2, wr], 3.2, 10.6, 2.4, 0.034, GREY)
    box(m, [39, 224.3, wr], 3.3, 7.4, 2.2, 0.034, FELT)
    prism(
      m,
      [
        [26.2, 231],
        [34.4, 230.7],
        [34.6, 237.3],
        [26.4, 237.6],
      ],
      wr,
      wr + 1.1,
      SLAB,
    )
    if (fine) {
      m.face(
        [
          [27.1, 231.8, wr + 1.12],
          [33.6, 231.6, wr + 1.12],
          [33.8, 236.5, wr + 1.12],
          [27.3, 236.7, wr + 1.12],
        ],
        { mat: 'paint', tint: '#20282c' },
      )
      for (const [x, y, w, d, h] of [
        [36.2, 244.1, 1.9, 2.4, 1.5],
        [36.2, 241.4, 1.9, 2.4, 1.5],
        [36.1, 238.8, 1.9, 2.4, 1.5],
        [35.6, 226.4, 1.9, 2.3, 1.5],
        [35.5, 223.3, 1.9, 2.3, 1.5],
        [47.5, 244.5, 1.5, 1.4, 0.9],
        [46.7, 221.9, 1.5, 1.4, 0.9],
        [22.6, 247.5, 1.7, 6, 1.2],
      ])
        box(m, [x, y, wr], w, d, h, 0.034, WHITE)
      for (const y of [233, 236.2]) box(m, [39.2, y, wr + 2.4], 2.4, 2.2, 0.4, 0.034, { mat: 'lacquer', tint: '#7f9fb5' })
      sweep(
        m,
        [
          [25.2, 214],
          [25.9, 252],
        ],
        [
          [-0.15, 0],
          [0.15, 0],
          [0.15, 0.5],
          [-0.15, 0.5],
        ],
        wr,
        GREY,
      )
    }

    // ---- east block: a higher part with the cooling plant, a lower one under a grid of steel
    const E: V2[] = [
        [57.6, 211.9],
        [111, 210],
        [112.2, 252.2],
        [59, 254.1],
      ],
      S: V2[] = [
        [56.9, 190],
        [110.2, 188.1],
        [111, 210],
        [57.6, 211.9],
      ],
      ez = institute(out, E, 61.5, 3, r, fine),
      er = ez + 0.05,
      sz = institute(out, S, 61.5, 2, r, fine),
      sr = sz + 0.05
    plate(m, grow(E, -1.5), er - 0.35, er, FELT)
    plate(m, grow(S, -1.5), sr - 0.35, sr, FELT)
    for (const [x, y, n] of [
      [72, 215.6, 9],
      [85.2, 215.2, 9],
      [99.9, 214.6, 9],
    ])
      cooler(m, x, y, er, n, 'x', fine)
    for (const [x, y, n] of [
      [64.2, 225.6, 9],
      [64.5, 239.5, 9],
    ])
      cooler(m, x, y, er, n, 'y', fine)
    prism(
      m,
      [
        [67.3, 220.4],
        [76, 220.1],
        [76.8, 243.8],
        [68.1, 244.1],
      ],
      er,
      er + 2.9,
      WHITE,
    )
    prism(
      m,
      [
        [95.9, 218.6],
        [108, 218.2],
        [108.8, 243.4],
        [96.6, 243.8],
      ],
      er,
      er + 3.3,
      FELT,
    )
    plate(
      m,
      [
        [76.5, 231],
        [96.2, 230.3],
        [96.4, 236.2],
        [76.7, 236.9],
      ],
      er,
      er + 1.2,
      { mat: 'paint', tint: '#22292d' },
      SLAB,
    )
    if (fine) {
      box(m, [86, 233.7, er + 1.2], 4.6, 5.6, 0.25, -0.034, { mat: 'paint', tint: '#57483d' })
      for (const [x, y] of [
        [82.6, 241.9],
        [85.5, 241.8],
        [82.8, 238.9],
        [85.7, 238.8],
        [82.3, 227.5],
        [85.2, 227.4],
        [82.2, 223.9],
        [85.1, 223.8],
        [89.1, 226.1],
        [89, 222],
      ])
        box(m, [x, y, er + 0.3], 2.1, 2.2, 1.9, -0.034, WHITE)
      tube(
        m,
        [
          [68, 219.5, er + 0.6],
          [74.5, 218.5, er + 0.6],
        ],
        0.15,
        8,
        GREY,
      )
      for (let k = 0; k < 5; k++)
        lathe(
          m,
          [97.7 + 0.03 * k, 222 + k * 4.6, er + 3.3],
          [
            [0.3, 0],
            [0.3, 0.8],
            [0, 0.95],
          ],
          10,
          GREY,
        )
      box(m, [100.5, 221, er + 3.3], 1.7, 2, 1, -0.034, WHITE)
      box(m, [102, 236.4, er + 3.3], 1.8, 1.9, 1, -0.034, WHITE)
    }
    // the steel grid over the low part, for a glass roof or for plants
    const gx = steps(59.4, 101, fine ? 22 : 5),
      gy = steps(192, 201.6, fine ? 8 : 3),
      top = sr + 3
    for (const x of gx) box(m, [x, 196.9 - (x - 80) * 0.036, top], fine ? 0.14 : 0.3, 9.8, 0.2, -0.036, GREY)
    for (const y of gy) box(m, [80.2, y, top + 0.2], 41.8, 0.12, 0.16, -0.036, GREY)
    if (fine)
      for (const x of steps(59.6, 100.8, 7))
        for (const y of [192.1, 201.5]) {
          const v = y - (x - 80) * 0.036
          box(m, [x, v, sr], 0.2, 0.2, 3, 0, GREY)
        }
    box(m, [68.4, 204.8, sr], 2.9, 8.6, 3.2, -0.036, SLAB)
    box(m, [71.1, 204, sr], 2.8, 3.2, 2.6, -0.036, SLAB)
    plate(
      m,
      [
        [75.5, 203.6],
        [93, 203],
        [93.2, 209],
        [75.7, 209.6],
      ],
      sr,
      sr + 1,
      { mat: 'paint', tint: '#1d2529' },
      SLAB,
    )
    box(m, [99.9, 202.5, sr], 2.3, 2.4, 2, -0.036, WHITE)
    // the white bridge between the two blocks
    const hi = 62.35 + FLOOR + 0.1
    prism(
      m,
      [
        [51.5, 217.1],
        [57.9, 216.9],
        [58, 219.4],
        [51.6, 219.6],
      ],
      hi,
      hi + 3.2,
      WHITE,
    )
    if (fine)
      for (const [a, b] of [
        [
          [51.6, 217.1],
          [57.8, 216.9],
        ],
        [
          [57.9, 219.4],
          [51.7, 219.6],
        ],
      ] as [V2, V2][]) {
        const f = side(a, b, hi)
        for (let k = 0; k < 4; k++)
          out.panes.add(
            f,
            0.3 + k * 1.42,
            0.5,
            1.55 + k * 1.42,
            2.7,
            0.01,
            {
              w: 1.25,
              h: 2.2,
              sill: 0,
              sashes: 1,
              transom: 0,
              bars: [1, 1],
              frame: '#33393d',
              fw: 0.05,
              deep: 0.06,
              arch: 0,
              room: 'hall',
            },
            r(),
          )
      }
    prism(
      out.hit,
      [
        [51.5, 217.1],
        [57.9, 216.9],
        [58, 219.4],
        [51.6, 219.6],
      ],
      hi,
      hi + 3.2,
    )

    // ---- the house of mathematics: the shell, windows in, the scaffold still round it
    const C: V2[] = [
        [210.3, 191.3],
        [231.3, 190.4],
        [235.7, 226],
        [234.8, 239.8],
        [212.7, 242.7],
        [209.4, 211],
      ],
      cz = 61.95,
      H = [cz - 0.8, cz + 4, cz + 7.5, cz + 11, cz + 14.5, cz + 18, cz + 19.3],
      cr = cz + 18.4
    C.forEach((a, i) => {
      const b = C[(i + 1) % C.length],
        f = side(a, b),
        l = far(a, b),
        n = Math.max(3, Math.round(l / 2.9)),
        us = steps(0, l, n)
      if (!fine) return m.face(quad(f, 0, H[0], l, H[6]), { mat: 'plaster', tint: '#a5a8a6' })
      const holes: [number, number, number, number][] = []
      for (let s = 0; s < 5; s++)
        for (let k = 0; k < n; k++)
          if ((k * 5 + s * 2 + i) % 11) holes.push([us[k] + 0.75, (s ? H[s] : cz) + 0.5, us[k + 1] - 0.75, H[s + 1] - 0.55])
      panels(m, f, us, H, WALL, r, fine, holes)
      for (const h of holes) {
        out.panes.add(
          f,
          h[0],
          h[1],
          h[2],
          h[3],
          -0.22,
          {
            w: h[2] - h[0],
            h: h[3] - h[1],
            sill: 0,
            sashes: 1,
            transom: 0,
            bars: [1, 1],
            frame: '#2d3236',
            fw: 0.07,
            deep: 0.1,
            arch: 0,
            room: 'dark',
          },
          r(),
        )
        m.face([f.at(h[0], h[1], -0.22), f.at(h[0], h[1], 0), f.at(h[2], h[1], 0), f.at(h[2], h[1], -0.22)].reverse(), WALL)
        m.face([f.at(h[0], h[3], 0), f.at(h[0], h[3], -0.22), f.at(h[2], h[3], -0.22), f.at(h[2], h[3], 0)].reverse(), { ...WALL, k: 0.7 })
        m.face([f.at(h[0], h[1], -0.22), f.at(h[0], h[1], 0), f.at(h[0], h[3], 0), f.at(h[0], h[3], -0.22)], { ...WALL, k: 0.8 })
        m.face([f.at(h[2], h[1], 0), f.at(h[2], h[1], -0.22), f.at(h[2], h[3], -0.22), f.at(h[2], h[3], 0)], { ...WALL, k: 0.8 })
      }
      // towards the ring the scaffold is hung with white net, on the other sides it stands open
      scaffold(m, f.at(0.2, 0).slice(0, 2) as unknown as V2, f.at(l - 0.2, 0).slice(0, 2) as unknown as V2, [cz, cz], 9, r)
      if (i === 5 || i === 4) {
        const k = Math.round(l / 2.57)
        for (let j = 0; j < k; j++)
          for (let s = 0; s < 9; s++) {
            if (r() < 0.06) continue
            const q = quad(f, (l * j) / k, cz + 0.3 + s * 2, (l * (j + 1)) / k, cz + 2.28 + s * 2, 1.1 + r.range(-0.03, 0.03)),
              net: Coat = { mat: 'plain', tint: '#c3c6c3', k: r.range(0.84, 1.04) }
            m.face(q, net)
            m.face([...q].reverse(), net)
          }
      }
    })
    plate(m, grow(C, -0.3), cr - 0.3, cr, FELT)
    sweep(
      m,
      C,
      [
        [-0.35, 0],
        [0.04, 0],
        [0.04, 0.12],
        [-0.35, 0.12],
      ],
      H[6],
      GREY,
      true,
    )
    // what lies on the roof: a field of glass, dark felt, packed-up machines
    plate(
      m,
      [
        [213.4, 206.9],
        [229, 205.2],
        [229.6, 220],
        [214.6, 222.2],
      ],
      cr,
      cr + 1,
      { mat: 'lacquer', tint: '#3f6478' },
      WHITE,
    )
    plate(
      m,
      [
        [221.5, 195.8],
        [231.2, 195.2],
        [232.1, 204.6],
        [221.8, 205.4],
      ],
      cr,
      cr + 0.08,
      DARKFELT,
    )
    if (fine) {
      for (const t of steps(0, 1, 11))
        tube(
          m,
          [
            [213.5 + t * 1.2, 207 + t * 15, cr + 1.05],
            [229 + t * 0.6, 205.3 + t * 14.6, cr + 1.05],
          ],
          0.05,
          4,
          WHITE,
        )
      for (const t of steps(0, 1, 5))
        tube(
          m,
          [
            [213.5 + t * 15.5, 207 - t * 1.7, cr + 1.08],
            [214.7 + t * 14.9, 222 - t * 2.1, cr + 1.08],
          ],
          0.05,
          4,
          WHITE,
        )
      for (let k = 0; k < 16; k++)
        box(
          m,
          [r.range(230.6, 233), 208 + k * 1.9, cr],
          r.range(0.8, 1.5),
          r.range(0.8, 1.6),
          r.range(0.6, 1.3),
          r.range(-0.1, 0.1),
          k % 3 ? WHITE : { mat: 'wood', tint: '#a58a63' },
        )
      box(m, [211.9, 213.5, cr], 2, 8, 2.1, 0.06, WHITE)
      box(m, [224.5, 226.5, cr], 5.6, 1.6, 1.4, -0.1, WHITE)
      box(m, [218, 200, cr], 4, 4, 1.6, 0.1, { mat: 'paint', tint: '#8f3b31' })
    }
    prism(out.hit, C, cz - 1, H[6])
    const o = grow(C, 1.1)
    o.forEach((a, i) => barrier(out.hit, a, o[(i + 1) % o.length], cz - 1, cz + 2))

    // ---- the weathered hoarding in front of the site
    if (fine) {
      const run: V2[] = [
        [213.2, 181.6],
        [206.2, 182],
        [205.6, 165.4],
      ]
      for (let i = 0; i + 1 < run.length; i++) {
        const l = far(run[i], run[i + 1]),
          f = side(run[i], run[i + 1]),
          n = Math.round(l / 1.25),
          z = 62.05
        for (let k = 0; k < n; k++) {
          const coat: Coat = { mat: 'wood', tint: r.pick(['#8b8073', '#7d7367', '#968b7c']), k: r.range(0.85, 1.08) }
          f.block(m, (l * k) / n + 0.01, z - 0.3, (l * (k + 1)) / n - 0.01, z + 2.1 + r.range(-0.03, 0.03), -0.02, 0.02, coat)
          m.face(quad(f, (l * k) / n + 0.01, z - 0.3, (l * (k + 1)) / n - 0.01, z + 2.1, -0.02).reverse(), coat)
          if (k % 2 === 0)
            box(m, f.at((l * k) / n + 0.06, z - 0.3, -0.07), 0.09, 0.07, 2.35, Math.atan2(f.t[1], f.t[0]), { mat: 'wood', tint: '#6f6558' })
        }
        for (const v of [0.45, 1.6]) tube(m, [f.at(0, z + v, -0.05), f.at(l, z + v, -0.05)], 0.035, 4, { mat: 'wood', tint: '#6f6558' })
        barrier(out.hit, run[i], run[i + 1], z - 1, z + 2.1)
      }
    }
    return out
  },
})
