// Balconies and loggias on the street side of three houses. The kit puts balconies only on sides away
// from the street, and these long white bands are what one recognises Hüfferstraße by. The houses themselves stay the kit's.
// With them stand the modelled fronts of Hüfferstraße (zeile.ts, hotel.ts) and its lamps and signs (hueffer.ts).
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'
import { hotel } from './hotel.ts'
import { hueffer } from './hueffer.ts'
import { zeile } from './zeile.ts'

const AT: [number, number] = [172, 88],
  Z = 60.2,
  WHITE: Paint = { mat: 'plaster', tint: '#b5b3a9' },
  GREY: Paint = { mat: 'concrete', tint: '#8f8d86' },
  UNDER: Paint = { mat: 'concrete', tint: '#77746d' },
  POST: Paint = { mat: 'paint', tint: '#45484a' },
  PANEL: Paint = { mat: 'metal', tint: '#9aa3a2' },
  BOARD: Paint = { mat: 'metal', tint: '#a9aca9' },
  BRICK: Paint = { mat: 'brick-fine', tint: '#553a31' }

/** Wall as a sheet between two corners, outside on the right of travel. */
const sheet = (a: V2, b: V2): Face => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1])
  return new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0])
}
const span = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1])

export default landmark({
  title: 'Hüfferstraße: houses, balconies, lamps and signs',
  sources: [
    'Mapillary, Hüfferstraße, January 2022 (descilla) and August 2023 (VIA_KK)',
    'Mapillary, Paul-Wulf-Weg, August 2016 (descilla) and November 2022 (miguel_andrade)',
  ],
  at: AT,
  bearing: 180,
  z: Z,
  build({ fine }) {
    const P = new Part(),
      m = P.m
    /** one balcony or a whole band: slab and parapet on three sides */
    const band = (f: Face, u0: number, u1: number, z: number, deep: number, front: Paint, high = 0.95) => {
      f.block(m, u0, z - 0.18, u1, z, 0, deep, UNDER)
      f.block(m, u0, z - 0.2, u1, z + high, deep, deep + 0.08, front)
      if (fine) for (const u of [u0, u1 - 0.08]) f.block(m, u, z, u + 0.08, z + high, 0, deep, front)
    }
    // shops with flats above, two white bands over the whole front
    {
      const a: V2 = [142.82, 81.68],
        b: V2 = [162.21, 93.76],
        f = sheet(a, b),
        L = span(a, b),
        z0 = 60.27 - Z
      for (const z of [3.6, 6.65]) {
        band(f, 0, L, z0 + z, 1.45, WHITE)
        if (fine) {
          for (let i = 1; i < 4; i++) f.block(m, (L * i) / 4 - 0.06, z0 + z, (L * i) / 4 + 0.06, z0 + z + 1.9, 0, 1.4, WHITE)
          // dark posts between the parapet panels, and the rail on top
          for (let i = 0; i <= 15; i++) f.block(m, (L * i) / 15 - 0.03, z0 + z - 0.22, (L * i) / 15 + 0.03, z0 + z + 1.04, 1.5, 1.57, POST)
          f.block(m, 0, z0 + z + 1.02, L, z0 + z + 1.07, 1.48, 1.55, POST)
        }
      }
    }
    // its shops have glass from wall to wall: a greengrocer's under a green board, then bicycles under a white one
    {
      const f = sheet([142.82, 81.68], [162.21, 93.76]),
        z0 = 60.6 - Z,
        D = 0.3
      for (const [u0, u1, n, board, text, fg] of [
        [0.15, 9.85, 4, { mat: 'paint', tint: '#4c8a35' }, 'Obst und Gemüse', '#f0d56a'],
        [13.05, 22.7, 4, WHITE, 'Fahrräder', '#3a3d40'],
      ] as const) {
        const w = (u1 - u0) / n
        f.block(m, u0, z0 - 0.3, u1, z0 + 0.42, 0, D, GREY)
        f.block(m, u0, z0 + 2.45, u1, z0 + 3.05, 0, D + 0.06, board)
        f.block(P.hit, u0, z0 - 0.3, u1, z0 + 3.05, 0, D, 'plain')
        for (let i = 0; i <= n; i++)
          f.block(m, u0 + i * w - (i ? 0.07 : 0), z0 + 0.42, u0 + i * w + (i < n ? 0.07 : 0), z0 + 2.45, 0, D, WHITE)
        for (let i = 0; i < n; i++)
          P.panes.add(
            f,
            u0 + i * w + 0.07,
            z0 + 0.42,
            u0 + (i + 1) * w - 0.07,
            z0 + 2.45,
            D - 0.06,
            {
              w: w - 0.14,
              h: 2.03,
              sill: 0,
              sashes: i === 2 ? 2 : 1,
              transom: 0,
              bars: [1, 1],
              frame: '#c9c7be',
              fw: 0.05,
              deep: 0,
              arch: 0,
              room: 'shop',
            },
            (u0 + i * 0.37) % 1,
          )
        const c = f.at((u0 + u1) / 2, z0 + 2.75, D + 0.075)
        P.signs.push({ text, at: c, bearing: 148, w: text.length * 0.27, h: 0.38, kind: 'letters', fg })
      }
    }
    // Paul-Wulf-Weg: three floors of loggias between brick piers over garages
    {
      const a: V2 = [93.9, 119.13],
        b: V2 = [107.91, 98.97],
        f = sheet(a, b),
        L = span(a, b),
        z0 = 60.34 - Z,
        n = 6
      for (const z of [2.6, 5.3, 8]) {
        band(f, 0, L, z0 + z, 1.75, PANEL, 0.72)
        if (!fine) continue
        // a rail above the panels that steps up and down between the piers
        for (let i = 0; i < n; i++) {
          const [u0, w] = [(L * i) / n + 0.14, L / n - 0.28]
          tube(m, [[0, 0.98], [0.36, 0.98], [0.44, 0.82], [0.62, 0.82], [0.7, 0.98], [1, 0.98]].map(([k, h]) => f.at(u0 + k * w, z0 + z + h, 1.79)), 0.02, 5, POST) // prettier-ignore
        }
      }
      for (let i = 0; i <= n; i++) {
        const u = Math.min(L - 0.24, Math.max(0, (L * i) / n - 0.12))
        f.block(m, u, -0.5, u + 0.24, z0 + 10.6, 0, 1.75, BRICK)
        f.block(P.hit, u, -0.5, u + 0.24, 3, 0, 1.75)
      }
    }
    // corner of Hüfferstraße and Paul-Wulf-Weg: balconies round the south-western corner
    {
      const z0 = 60.65 - Z,
        s = sheet([122.14, 74.28], [132.16, 80.53]),
        w = sheet([114.08, 88.09], [119.58, 78.37])
      for (const z of [3.5, 6.8]) band(w, 5.5, 10.9, z0 + z, 1.2, WHITE)
      // on the gable they hang in the middle, with boards of pale metal (two photos of 2022)
      for (const z of [3.42, 6.2]) {
        band(s, 4.75, 9.35, z0 + z, 1.1, BOARD, 0.92)
        if (fine) for (const k of [0.27, 0.57]) s.block(m, 4.75, z0 + z + k, 9.35, z0 + z + k + 0.015, 1.18, 1.184, POST)
      }
      // a white canopy over the whole width, and the round hole under the ridge
      s.block(m, 0, z0 + 2.62, 11.75, z0 + 3.02, 0, 0.95, WHITE)
      m.face(
        Array.from({ length: 14 }, (_, i) => s.at(5.9 + Math.cos(i * 0.4488) * 0.24, z0 + 11.9 + Math.sin(i * 0.4488) * 0.24, 0.02)),
        POST,
      )
    }
    return new Part()
      .put(P, [-AT[0], -AT[1], 0])
      .put(zeile(fine), [-AT[0], -AT[1], -Z])
      .put(hueffer(fine), [-AT[0], -AT[1], -Z])
      .put(hotel(fine), [-AT[0], -AT[1], -Z])
  },
})
