// The lecture halls and the maths library, Einsteinstraße 64: a flat box of washed concrete that stands on round columns, with a band of glass to the
// east and to the west and bare walls at both ends. The three round shafts before its corner bring air to the halls. NOTES.md has the measures.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, tube } from '../../../../../kit/shapes.ts'
import {
  ALU,
  BOX,
  coping,
  course,
  courses,
  DARK,
  far,
  RECESS,
  FOOT,
  groove,
  inset,
  lid,
  mirror,
  night,
  type Opposite,
  PANE,
  POST,
  quad,
  railing,
  SEAM,
  side,
  SLAB,
  soffit,
  STEEL,
} from './bauteile.ts'
import { afar } from './ferne.ts'

const O: V2 = [6, 169],
  at = (x: number, y: number): V2 => [x - O[0], y - O[1]],
  SW = at(-9.94, 142.45),
  SE = at(21.53, 142.08),
  NE = at(22.16, 196.29),
  NW = at(-9.31, 196.65),
  HOUSE = [SW, SE, NE, NW],
  /** Glass front and walls of the ground floor stand this far behind the columns' outer edge. */ BACK = 1.35,
  UNDER = 4.88,
  TOP = 12.48,
  /** The ground around the house. */ LAND = 0.72
/** The slabs of the tower, but in the photo of April 2025 only 0.73 times as bright. */
const WALL = { ...SLAB, tint: '#87857e' },
  FASCIA: Paint = { mat: 'paint', tint: '#919a9e' },
  /** Louvres over the glass, half as bright as the slabs round them. */ LOUVRES: Paint = { mat: 'paint', tint: '#6a6e6d' },
  COLUMN: Paint = { mat: 'concrete', tint: '#7c7162' },
  SOFFIT: Paint = { mat: 'concrete', tint: '#8f8b83' },
  /** Posts of the glass band: pale caps on dark flanks. */ CAP: Paint = { mat: 'paint', tint: '#878c8e' },
  FLANK: Paint = { mat: 'paint', tint: '#2c3133' },
  STRIP: Paint = { mat: 'paint', tint: '#57544d' },
  DOOR: Paint = { mat: 'paint', tint: '#6c7276' },
  /** Between the louvres it is never quite dark. */ GAP: Paint = { mat: 'paint', tint: '#4d504f' },
  /** Windows and doors of the ground floor: grey blue, always in the shade. */ LOW: Paint = { mat: 'paint', tint: '#3b4348' },
  /** Above their glass a strip of grey board closes the gap to the ceiling. */ LINTEL = UNDER - 0.38,
  /** Along the east front everything repeats with the columns. */ BAY = 7.557
/** What the panes above mirror, on the photo of April 2025: the dark side of the tower and a little sky. */
const HALL: Opposite = { dark: [9, 11, 11], leaf: [14, 17, 16], sky: [23, 27, 28], gaps: 0.2 },
  CURTAIN: Opposite = { dark: [29, 34, 35], leaf: [36, 42, 43], sky: [43, 50, 51], gaps: 0.3 }
/** Posts of the glass band, narrow and wide panes in turn, from either end. */
const POSTS = (L: number) => {
  const us = [0.33],
    unit = (L - 0.66) / (14 * 3 + 1)
  for (let i = 0; us[us.length - 1] + unit * 0.9 < L - 0.33; i++) us.push(us[us.length - 1] + unit * (i % 2 ? 2 : 1))
  return us
}

export default landmark({
  title: 'Hörsaalgebäude und Bibliothek Mathematik, Einsteinstraße 64',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Parkhaus_am_Coesfelder_Kreuz_--_2019_--_0023.jpg',
    'https://commons.wikimedia.org/wiki/File:Hauptgeb%C3%A4ude_des_Fachbereichs_f%C3%BCr_Mathematik_und_Informatik_der_Universit%C3%A4t_M%C3%BCnster_mit_H%C3%B6rsaalgeb%C3%A4ude_im_Vordergrund.jpg',
    'https://www.mapillary.com/app/?pKey=872413102284497',
    'Geobasis NRW: LoD2, DOM1, orthophoto',
  ],
  at: [O[0], O[1]],
  bearing: 180,
  z: 61.45,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      r = random('halls'),
      south = side(SW, SE),
      east = side(SE, NE),
      north = side(NE, NW),
      west = side(NW, SW)
    m.wear = 1.2
    // ---- the two bare ends
    for (const f of [south, north]) {
      const L = far(SW, SE),
        us = Array.from({ length: 26 }, (_, i) => (L * i) / 25)
      courses(m, f, us, [UNDER, 5.85], WALL, r, fine)
      courses(m, f, us, [5.95, 6.85, 8.9, 10.35, 11.1], WALL, r, fine)
      course(m, f, us, 11.2, 12.12, WALL, r, fine)
      if (fine) {
        out.stain('ledge', f, 0, 10.9, L, 12.1, 0.9)
        out.stain('ledge', f, 0, 9.4, L, 11.05, 0.5)
      }
    }
    // ---- the two long sides: glass over a parapet; louvres above it to the east, a second row of small panes to the west
    for (const f of [east, west]) {
      const L = far(SE, NE),
        posts = POSTS(L),
        [a, b] = [posts[0], posts[posts.length - 1]],
        us = Array.from({ length: 44 }, (_, i) => a + ((b - a) * i) / 43)
      course(m, f, [0, ...us, L], UNDER, 5.85, WALL, r, fine)
      course(m, f, [0, ...us, L], 5.95, 7.0, WALL, r, fine)
      course(m, f, [0, ...us, L], 10.5, 11.1, WALL, r, fine)
      course(m, f, [0, ...us, L], 11.2, 12.12, WALL, r, fine)
      for (const [p, q] of [
        [0, a],
        [b, L],
      ])
        courses(m, f, [p, q], [7.0, 8.9, 10.5], WALL, r, fine)
      if (!fine) {
        out.panes.add(f, a, 7, b, 9.4, 0, { ...PANE, sashes: 29, fw: 0.09, room: 'dark', frame: '#5b6062' }, 0.3)
        m.face(quad(f, a, 9.4, b, 9.66), BOX)
        m.face(quad(f, a, 9.66, b, 10.5), f === east ? { mat: 'paint', tint: '#747978' } : DARK)
        continue
      }
      f.block(m, a, 6.98, b, 7.05, -0.28, 0.05, STEEL)
      m.face(quad(f, a, 9.4, b, 10.5, -0.3), DARK)
      // a sheet close behind the louvres: with deep black slits between them they would flicker from the street
      if (f === east) m.face(quad(f, a, 9.66, b, 10.5, -0.06), GAP)
      m.face([f.at(a, 7, 0), f.at(a, 7, -0.3), f.at(a, 10.5, -0.3), f.at(a, 10.5, 0)], SEAM)
      m.face([f.at(b, 7, -0.3), f.at(b, 7, 0), f.at(b, 10.5, 0), f.at(b, 10.5, -0.3)], SEAM)
      m.face([f.at(a, 10.5, -0.3), f.at(b, 10.5, -0.3), f.at(b, 10.5, 0), f.at(a, 10.5, 0)], SEAM)
      f.block(m, a, 9.38, b, 9.66, -0.28, 0.12, BOX)
      for (const [i, u] of posts.entries()) {
        f.block(m, Math.max(a, u - 0.03), 7.05, Math.min(b, u + 0.03), 9.38, -0.26, 0.02, FLANK)
        f.block(m, Math.max(a, u - 0.03), 7.05, Math.min(b, u + 0.03), 9.38, 0.02, 0.04, CAP)
        if (i + 1 === posts.length) break
        const v = posts[i + 1]
        // by day the panes show little more than the crowns before them, narrow ones have a pale curtain; in the west a light is on behind some
        if (f !== east && r() < 0.12) {
          out.panes.add(f, u + 0.03, 7.05, v - 0.03, 9.38, -0.2, { ...PANE, fw: 0.03, frame: '#33393b', room: 'hall' }, r())
          out.clear.face(quad(f, u + 0.05, 7.08, v - 0.05, 9.35, -0.18), 'plain')
        } else mirror(out, f, u + 0.03, 7.05, v - 0.03, 9.38, -0.2, fine, i % 2 || r() < 0.4 ? HALL : CURTAIN, 7, 0.03, FLANK, 0.2)
        if (f === west) {
          out.panes.add(
            f,
            u + 0.09,
            9.72,
            v - 0.09,
            10.42,
            -0.14,
            { ...PANE, sashes: i % 2 ? 4 : 2, fw: 0.04, frame: '#7d8785', room: 'office' },
            r(),
          )
          f.block(m, u - 0.09, 9.66, u + 0.09, 10.5, -0.28, 0.0, { mat: 'paint', tint: '#6f7876' })
        }
      }
      if (f === east) for (let k = 0; k < 9; k++) f.block(m, a, 9.69 + k * 0.089, b, 9.746 + k * 0.089, -0.06, -0.015, LOUVRES)
      out.stain('ledge', f, 0, 11.3, L, 12.1, 0.8)
      out.stain('sill', f, a, 6.0, b, 6.95, 0.5)
    }
    if (fine) for (const z of [5.85, 11.1]) groove(m, HOUSE, z, 0.1, 0.05)
    // from afar one dark box behind the slabs keeps the sky out of the joints
    else prism(m, inset(HOUSE, 0.12), UNDER, 12.1, SEAM, false)
    // ---- roof: a sheet of aluminium round the edge, pale gravel, two boxes, domes and fans
    coping(m, HOUSE, 12.12, TOP, FASCIA, 0.07, 0.35, 12.02)
    lid(m, inset(HOUSE, 0.35), 12.02, { mat: 'roof-flat', tint: '#827c74' })
    if (fine) {
      const fan = new Part(),
        dome = new Part()
      lathe(
        fan.m,
        [0, 0, 0],
        [
          [0.32, 0],
          [0.32, 0.3],
          [0.62, 0.34],
          [0.55, 0.5],
          [0, 0.62],
        ],
        12,
        { mat: 'metal', tint: '#7f8a90' },
      )
      box(dome.m, [0, 0, 0], 1.25, 1.25, 0.22, 0, FASCIA)
      lathe(
        dome.m,
        [0, 0, 0.22],
        [
          [0.56, 0],
          [0.42, 0.16],
          [0, 0.24],
        ],
        10,
        { mat: 'paint', tint: '#d6dcdc' },
      )
      const put = (p: Part, x: number, y: number) => {
        const [a, b] = at(x, y)
        out.put(p, [a, b, 12.02])
      }
      for (const [x, y] of [
        [-2.3, 170],
        [13.3, 170.2],
        [15.8, 147.3],
        [1.9, 147.3],
        [-2.6, 189.5],
        [15.6, 188.8],
      ])
        put(fan, x, y)
      for (const x of [4.6, 6.7, 9.3, 11.4]) for (const y of [184.2, 186.4]) put(dome, x, y)
      for (const [x, y, w, d] of [
        [6.3, 177.9, 6.6, 3.4],
        [6.4, 155.5, 6.8, 3.6],
      ]) {
        const [a, b] = at(x, y)
        box(m, [a, b, 12.02], w, d, 0.85, -0.0116, FASCIA)
        box(m, [a, b, 12.87], w - 0.3, d - 0.3, 0.03, -0.0116, { mat: 'roof-flat', tint: '#978c7c' })
      }
    }
    // ---- below: a soffit, eight columns on the long sides and five on the short ones, glass and walls set back behind them
    soffit(m, HOUSE, UNDER, SOFFIT)
    const core = inset(HOUSE, BACK),
      [cs, ce, cn, cw] = core,
      column = new Part()
    lathe(
      column.m,
      [0, 0, -1],
      [
        [0.27, 0],
        [0.27, UNDER + 1],
      ],
      fine ? 18 : 6,
      COLUMN,
    )
    const stand = inset(HOUSE, 0.62)
    for (let i = 0; i < 4; i++) {
      const [p, q] = [stand[i], stand[(i + 1) % 4]],
        n = i % 2 ? 7 : 4
      for (let k = 0; k < n; k++) out.put(column, [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n, 0])
    }
    const LS = far(cs, ce),
      LE = far(ce, cn),
      walls = (f: Face, u0: number, u1: number) => {
        const n = Math.max(1, Math.round((u1 - u0) / 1.25))
        courses(
          m,
          f,
          Array.from({ length: n + 1 }, (_, i) => u0 + ((u1 - u0) * i) / n),
          [-0.9, 2.9, UNDER],
          { ...SLAB, k: 0.97 },
          r,
          fine,
        )
      },
      /** A slim post, pale in front and dark at its sides. */
      post = (f: Face, u: number, low: number) => {
        f.block(m, u - 0.035, low, u + 0.035, LINTEL, -0.18, -0.02, FLANK)
        m.face(quad(f, u - 0.035, low, u + 0.035, LINTEL, -0.015), CAP)
      },
      lintel = (f: Face, u0: number, u1: number) =>
        fine ? f.block(m, u0, LINTEL, u1, UNDER, -0.2, -0.03, STRIP) : m.face(quad(f, u0, LINTEL, u1, UNDER, -0.03), STRIP),
      /** From post to post one pane, or a window with two leaves above and two below in broad frames. */
      pane = (f: Face, u0: number, u1: number, low: number, cross: boolean) => {
        night(out, f, u0, low, u1, LINTEL, -0.14, fine)
        if (!cross || !fine) return
        const F = 0.15,
          mid = (u0 + u1) / 2
        for (const [a, b, c, d] of [
          [u0 + 0.035, low, u0 + 0.035 + F, LINTEL],
          [u1 - 0.035 - F, low, u1 - 0.035, LINTEL],
          [mid - 0.09, low, mid + 0.09, LINTEL],
          [u0 + 0.035, low, u1 - 0.035, low + 0.13],
          [u0 + 0.035, 3.42, u1 - 0.035, 3.6],
          [u0 + 0.035, LINTEL - 0.13, u1 - 0.035, LINTEL],
        ])
          f.block(m, a, b, c, d, -0.14, -0.07, LOW)
      },
      glass = (f: Face, u0: number, u1: number, low: number) => {
        if (low > -0.9) courses(m, f, [u0, u1], [-0.9, low], WALL, r, fine)
        const n = Math.max(1, Math.round((u1 - u0) / 1.35)),
          us = Array.from({ length: n + 1 }, (_, i) => u0 + 0.035 + ((u1 - u0 - 0.07) * i) / n)
        lintel(f, u0, u1)
        for (let i = 0; i < n; i++) pane(f, us[i], us[i + 1], low, i % 4 === 1 && n > 2)
        for (const u of us) post(f, u, low)
        if (fine) f.block(m, u0, low - 0.05, u1, low + 0.03, -0.1, 0.05, STEEL)
      },
      /** One bay of the east front between two columns, as the photo of April 2025 shows three of them. `first`: the pane beside the southern column is a window too. */
      bay = (f: Face, u0: number, first: boolean, door = false) => {
        const [a, b, c, d] = [u0, u0 + 2.52, u0 + 3.78, u0 + 6.27],
          low = LAND + 0.2
        courses(m, f, [a, b, c, d], [-0.9, low], WALL, r, fine)
        lintel(f, a, d)
        pane(f, a, b, low, first)
        pane(f, b, c, low, false)
        pane(f, c, d, low, true)
        for (const u of [a, b, c, d]) post(f, u, low)
        if (fine) f.block(m, a, low - 0.05, d, low + 0.03, -0.1, 0.05, STEEL)
        // behind the column there is only a dark pier
        f.block(m, d, -0.9, u0 + BAY, UNDER, -0.3, -0.16, RECESS)
        if (!door || !fine) return
        // a grey door with notices on it, and paper behind two panes beside it
        f.block(m, b + 0.06, low + 0.03, c - 0.06, 2.95, -0.14, -0.08, DOOR)
        m.face(quad(f, b + 0.35, 2.52, b + 0.8, 2.66, -0.075), { mat: 'paint', tint: '#8d7434' })
        m.face(quad(f, b + 0.24, 2.05, b + 0.46, 2.22, -0.075), { mat: 'paint', tint: '#9ba0a3' })
        const mid = (a + b) / 2
        m.face(quad(f, a + 0.2, 3.72, mid - 0.1, LINTEL - 0.14, -0.13), { mat: 'paint', tint: '#6d7a7a' })
        m.face(quad(f, mid + 0.1, 2.85, b - 0.2, 3.42, -0.13), { mat: 'paint', tint: '#6d7a7a' })
      },
      /** Double doors of glass with a plain metal frame, and what is above them. */
      doors = (f: Face, u: number, pairs: number, lamp = true) => {
        const w = 1.9 * pairs
        glassDoor(out, f, u - w / 2, w, pairs, fine)
        if (fine && lamp) f.block(m, u - 0.28, UNDER - 0.12, u + 0.28, UNDER - 0.02, 0.15, 0.45, { mat: 'glow', tint: '#e9e0c6' })
      }
    // south: bare, with one door near the middle and bicycles before it
    const fs = side(cs, ce)
    walls(fs, 0, 15.0)
    doors(fs, 15.95, 1)
    walls(fs, 16.9, LS)
    // east: four bays of glass from the corner to the bridge, the main doors under it, then lecture hall M1
    const fe = side(ce, cn)
    fe.block(m, 0.02, -0.9, 0.29, UNDER, -0.3, -0.02, RECESS)
    for (const [i, first] of [true, true, false, true].entries()) bay(fe, 0.29 + i * BAY, first, i === 3)
    doors(fe, 33.05, 4)
    walls(fe, 36.85, 44)
    glass(fe, 44, LE - 1.2, 2.9)
    walls(fe, LE - 1.2, LE)
    // north: nobody has photographed it; bare like the southern end
    const fn = side(cn, cw)
    walls(fn, 0, 9.6)
    doors(fn, 10.55, 1)
    // three steps before it, as high as the door needs them
    for (const [i, z] of [0.72, 0.545, 0.37].entries())
      for (const o of fine ? [m, out.hit] : [out.hit])
        fn.block(o, 9.2 - i * 0.32, -0.9, 11.9 + i * 0.32, z, 0, 1.15 + i * 0.32, o === m ? SLAB : undefined)
    walls(fn, 11.5, LS)
    // west: from the photo taken on the car park
    const fw = side(cw, cs)
    glass(fw, 0.2, 7.1, LAND + 0.1)
    walls(fw, 0, 0.2)
    walls(fw, 7.1, 15)
    glass(fw, 15, 18.4, LAND + 0.1)
    glass(fw, 18.4, 29.8, 2.9)
    glass(fw, 29.8, 37, 2.0)
    glass(fw, 37, LE - 0.2, 2.9)
    walls(fw, LE - 0.2, LE)
    steelStairs(out, west, fine)

    // ---- three shafts of concrete with ribbed caps
    const shaft = new Part(),
      s = shaft.m
    lathe(
      s,
      [0, 0, 0],
      [
        [0.62, 0.2],
        [0.62, 4.05],
      ],
      fine ? 24 : 8,
      COLUMN,
    )
    if (fine) {
      lathe(
        s,
        [0, 0, 0],
        [
          [0.52, 4.0],
          [0.52, 5.3],
        ],
        24,
        DARK,
      )
      for (let i = 0; i < 8; i++)
        lathe(
          s,
          [0, 0, 4.06 + i * 0.155],
          [
            [0.6, 0],
            [0.74, 0.02],
            [0.74, 0.075],
            [0.6, 0.1],
          ],
          24,
          { mat: 'metal', tint: '#6f7472' },
        )
    } else
      lathe(
        s,
        [0, 0, 0],
        [
          [0.74, 4.05],
          [0.74, 5.27],
        ],
        8,
        POST,
      )
    lathe(
      s,
      [0, 0, 0],
      [
        [0.6, 5.27],
        [0.73, 5.27],
        [0.73, 5.62],
        [0.55, 5.66],
        [0, 5.66],
      ],
      fine ? 24 : 8,
      { mat: 'concrete', tint: '#b9b4a8' },
    )
    prism(
      shaft.hit,
      Array.from({ length: 8 }, (_, i) => [0.66 * Math.cos((i * Math.PI) / 4), 0.66 * Math.sin((i * Math.PI) / 4)] as V2),
      0,
      5.6,
    )
    for (const y of [149.72, 147.1, 144.45]) {
      const [a, b] = at(26.9, y)
      out.put(shaft, [a, b, 0])
    }

    // what one bumps into: the house above, its core below, the columns
    prism(out.hit, HOUSE, UNDER, TOP)
    prism(out.hit, core, -1, UNDER)
    for (let i = 0; i < 4; i++) {
      const [p, q] = [stand[i], stand[(i + 1) % 4]],
        n = i % 2 ? 7 : 4
      // the gap between a column and the wall behind it is narrower than a body: closed, or somebody gets caught in it
      const l = far(p, q),
        [ux, uy] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]
      for (let k = 0; k < n; k++) {
        const [x, y] = [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n],
          c = (a: number, d: number): V2 => [x + ux * a - uy * d, y + uy * a + ux * d]
        prism(out.hit, [c(-0.25, -0.25), c(0.25, -0.25), c(0.25, k ? BACK - 0.6 : 0.25), c(-0.25, k ? BACK - 0.6 : 0.25)], -1, UNDER)
      }
    }
    return fine ? out : afar(out)
  },
})

function glassDoor(out: Part, f: Face, u: number, w: number, pairs: number, fine: boolean) {
  const m = out.m,
    H = 2.35,
    base = LAND + 0.02
  m.face(quad(f, u, -0.9, u + w, base), FOOT)
  for (let i = 0; i < pairs; i++) {
    const a = u + (w * i) / pairs,
      b = u + (w * (i + 1)) / pairs
    for (const [c, d] of [[a, (a + b) / 2], [(a + b) / 2, b]]) night(out, f, c, base, d, base + H, -0.05, fine, 0.09, LOW) // prettier-ignore
    if (fine)
      for (const s of [-0.1, 0.1])
        tube(m, [f.at((a + b) / 2 + s, base + 0.85, 0.05), f.at((a + b) / 2 + s, base + 1.35, 0.05)], 0.014, 5, STEEL)
  }
  for (let i = 0; i < pairs * 2; i++)
    night(out, f, u + (i * w) / pairs / 2, base + H, u + ((i + 1) * w) / pairs / 2, UNDER, -0.05, fine, 0.06, LOW)
  if (fine) for (const a of [u, u + w - 0.07]) f.block(m, a, base, a + 0.07, UNDER, -0.14, 0.012, LOW)
}

/** The steel stairs from the library down to the lawn in the west. */
function steelStairs(out: Part, f: Face, fine: boolean) {
  const m = out.m,
    [d0, d1] = [0.25, 1.35],
    run = [
      [36.6, 1.15],
      [40.2, 4.4],
      [41.3, 4.4],
      [45.6, 6.98],
      [48.6, 6.98],
    ] as const
  for (let i = 0; i + 1 < run.length; i++) {
    const [[u0, v0], [u1, v1]] = [run[i], run[i + 1]]
    for (const d of [d0, d1]) {
      m.face([f.at(u0, v0 - 0.22, d), f.at(u1, v1 - 0.22, d), f.at(u1, v1, d), f.at(u0, v0, d)], STEEL)
      m.face([f.at(u1, v1 - 0.22, d), f.at(u0, v0 - 0.22, d), f.at(u0, v0, d), f.at(u1, v1, d)], STEEL)
    }
    if (v0 === v1) {
      m.face([f.at(u0, v0 - 0.02, d1), f.at(u1, v0 - 0.02, d1), f.at(u1, v0 - 0.02, d0), f.at(u0, v0 - 0.02, d0)], STEEL)
      m.face([f.at(u0, v0 - 0.05, d0), f.at(u1, v0 - 0.05, d0), f.at(u1, v0 - 0.05, d1), f.at(u0, v0 - 0.05, d1)], STEEL)
    } else if (fine) {
      const n = Math.round((v1 - v0) / 0.18)
      for (let k = 0; k < n; k++) {
        const u = u0 + ((u1 - u0) * k) / n,
          v = v0 + ((v1 - v0) * (k + 1)) / n - 0.04
        f.block(m, u, v - 0.03, u + 0.27, v, d0, d1, STEEL)
      }
    }
  }
  if (fine)
    for (const d of [d0, d1])
      railing(
        m,
        run.map(([u, v]) => f.at(u, v, d)),
        1,
        2,
        STEEL,
        true,
        1.4,
      )
  for (const u of [40.75, 46.9]) f.block(m, u - 0.06, -0.6, u + 0.06, u < 42 ? 4.2 : 6.8, d1 - 0.12, d1, STEEL)
}
