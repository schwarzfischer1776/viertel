// Hittorfstraße 62, institutes of the 1960s: a slab of six storeys, bands of white windows between bands of dark red clinker, with flat halls behind it.
// The survey takes the slab for half as wide as it is and puts one great pyramid over all halls. This follows the orthophoto, the height model and an
// aerial photo from the south-west whose camera was solved.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random } from '../../../../../kit/shapes.ts'
import { ALU, coping, DARK, far, inset, lid, PANE, quad, SEAM, side, soffit, STEEL } from './bauteile.ts'
import { deck } from './nachbar.ts'

const O: V2 = [160, 80],
  at = (x: number, y: number): V2 => [x - O[0], y - O[1]],
  RED: Paint = { mat: 'brick', tint: '#70413a', uv: 1.27 },
  WHITE: Paint = { mat: 'paint', tint: '#c9ccca' },
  FRAME = '#d3d5d2',
  RIM: Paint = { mat: 'concrete', tint: '#a39c90' },
  GRAVEL: Paint = { mat: 'roof-flat', tint: '#8d7a68' },
  GREEN: Paint = { mat: 'roof-flat', tint: '#9fb5a4' },
  BLUE: Paint = { mat: 'roof-flat', tint: '#77879a' },
  BLIND: Paint = { mat: 'paint', tint: '#b9bdbd' }
const SLAB_ = [at(134.9, 74.2), at(150.0, 75.5), at(146.7, 112.7), at(131.6, 111.5)],
  [SW, SE, NE, NW] = SLAB_,
  EDGE = 22.4,
  /** Lower edge of every band of windows; 2.12 high. */ BANDS = [2.1, 5.62, 9.14, 12.66, 16.18, 19.7],
  HIGH = 2.12,
  BAY = 1.652

/** One bay: a white frame with the pane in its upper half and a slot for air below it. `shut` is how far the blind has come down. */
function bay(shut: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    [a, b, lo, hi] = [0.3, 1.36, 0.62, 1.82]
  if (!fine) return p
  // the raised frame round the pane
  for (const [u0, v0, u1, v1] of [
    [a - 0.13, lo - 0.32, a, hi + 0.13],
    [b, lo - 0.32, b + 0.13, hi + 0.13],
    [a, hi, b, hi + 0.13],
    [a, lo - 0.09, b, lo],
    [a, lo - 0.32, b, lo - 0.22],
  ])
    f.block(m, u0, v0, u1, v1, -0.09, 0.015, WHITE)
  m.face(quad(f, a, lo - 0.22, b, lo - 0.09, -0.08), DARK)
  if (shut < 1) p.panes.add(f, a, lo, b, hi - (hi - lo) * shut, -0.075, { ...PANE, frame: FRAME, fw: 0.035 }, 0.4)
  if (shut > 0) m.face(quad(f, a, hi - (hi - lo) * shut, b, hi, -0.055), BLIND)
  return p
}

/** A roof light: a low kerb with a white dome. */
function light(): Part {
  const p = new Part()
  box(p.m, [0, 0, 0], 1.25, 1.25, 0.2, 0, ALU)
  lathe(p.m, [0, 0, 0.2], [[0.8, 0], [0.55, 0.16], [0, 0.22]], 4, { mat: 'paint', tint: '#cdd2d0' }, Math.PI / 4, Math.PI * 2.25)
  return p
}

export default landmark({
  title: 'Institute an der Hittorfstraße 62',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Mensa_II_und_Mathematisches_Institut_--_2014_--_8257.jpg',
    'https://www.mapillary.com/app/?pKey=3601923439945089',
    'Geobasis NRW: orthophoto, DOM1',
  ],
  at: [O[0], O[1]],
  bearing: 180,
  z: 62.2,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      r = random('hittorf'),
      kinds = [0, 0.45, 1].map(s => bay(s, fine))
    m.wear = 1.15
    // ---- the two long fronts
    for (const [i, f] of [side(NW, SW), side(SE, NE)].entries()) {
      const L = far(NW, SW),
        from = 0.96,
        to = from + 22 * BAY,
        /** In the west the ground floor ends at the entrance, in the east the halls lean on it. */ last = i ? 0 : 17
      m.face(quad(f, 0, -0.8, L, BANDS[0]), RED)
      for (const [k, z] of BANDS.entries()) {
        const n = k ? 22 : last,
          end = k ? to : from + last * BAY,
          top = k < 5 ? BANDS[k + 1] : EDGE - 0.35
        m.face(quad(f, 0, z + HIGH, L, top), RED)
        m.face(quad(f, 0, z, from, z + HIGH), RED)
        if (!n) {
          m.face(quad(f, from, z, L, z + HIGH), RED)
          continue
        }
        if (k || i) m.face(quad(f, end, z, L, z + HIGH), RED)
        if (!fine) {
          m.face(quad(f, from, z, end, z + HIGH), WHITE)
          out.panes.add(f, from, z + 0.6, end, z + 1.85, 0.02, { ...PANE, sashes: n, frame: FRAME, fw: 0.6 }, 0.4)
          continue
        }
        // white sheet with the holes for the panes, a hand behind the clinker
        const holes = Array.from({ length: n }, (_, j) => quad(f, from + j * BAY + 0.3, z + 0.4, from + j * BAY + 1.36, z + 1.82, -0.05))
        m.face(quad(f, from, z, end, z + HIGH, -0.05), WHITE, holes)
        m.face([f.at(from, z + HIGH, -0.05), f.at(end, z + HIGH, -0.05), f.at(end, z + HIGH, 0), f.at(from, z + HIGH, 0)], SEAM)
        f.block(m, from, z - 0.04, end, z + 0.02, -0.05, 0.05, ALU)
        for (let j = 0; j < n; j++) out.on(f, kinds[r.weighted([[0, 5], [1, 3], [2, k === 0 ? 7 : 3]] as const)], from + j * BAY, z, -0.05)
        out.stain('sill', f, from, z - 0.9, end, z - 0.05, 0.5)
      }
      if (!i) entrance(out, f, from + last * BAY, L, fine)
      out.stain('ledge', f, 0, EDGE - 1.1, L, EDGE - 0.36, 0.8)
    }
    // ---- the gables: clinker, with three windows on every floor to the south
    const fs = side(SW, SE),
      LS = far(SW, SE),
      rows = [5.0, 8.47, 12.0, 15.5, 19.0],
      cols = [6.4, 8.5, 10.65],
      openings = fine ? rows.flatMap(z => cols.map(u => quad(fs, u + 0.4, z + 0.95, u + 1.5, z + 2.1))) : []
    m.face(quad(fs, 0, -0.8, LS, EDGE - 0.35), RED, openings)
    for (const z of rows)
      for (const u of cols) {
        const [a, b, c, d] = [u + 0.4, u + 1.5, z + 0.95, z + 2.1]
        for (const [u0, v0, u1, v1] of [
          [u, z, u + 1.9, c],
          [u, d, u + 1.9, z + 2.3],
          [u, c, a, d],
          [b, c, u + 1.9, d],
        ])
          fs.block(m, u0, v0, u1, v1, -0.08, 0.03, WHITE)
        out.panes.add(fs, a, c, b, d, fine ? -0.06 : 0.035, { ...PANE, frame: FRAME, fw: 0.04 }, r())
      }
    m.face(quad(side(NE, NW), 0, -0.8, LS, EDGE - 0.35), RED)
    // ---- the roof: a kerb of concrete, and the top storey set back under a white lid
    coping(m, SLAB_, EDGE - 0.35, EDGE, RIM, 0.06, 0.4, EDGE - 0.4)
    lid(m, inset(SLAB_, 0.4), EDGE - 0.4, GRAVEL)
    const top = [at(137.2, 77.7), at(148.1, 78.6), at(145.4, 109.1), at(134.6, 108.1)]
    for (let i = 0; i < 4; i++) {
      const f = side(top[i], top[(i + 1) % 4]),
        L = far(top[i], top[(i + 1) % 4])
      m.face(quad(f, 0, EDGE - 0.5, L, 23.1), { mat: 'paint', tint: '#8f9290' })
      if (i % 2) out.panes.add(f, 0.4, 23.1, L - 0.4, 24.35, 0, { ...PANE, sashes: 22, frame: '#9a9d9b', fw: 0.05 }, 0.3)
      m.face(quad(f, 0, i % 2 ? 24.35 : 23.1, L, 24.8), { mat: 'paint', tint: '#8f9290' })
      if (i % 2) for (const [a, b] of [[0, 0.4], [L - 0.4, L]]) m.face(quad(f, a, 23.1, b, 24.35), { mat: 'paint', tint: '#8f9290' })
    }
    coping(m, top, 24.8, 25.02, WHITE, 0.25, 0.3, 24.95)
    soffit(m, inset(top, -0.25), 24.8, WHITE)
    lid(m, inset(top, 0.3), 24.95, { mat: 'paint', tint: '#d9dbd9' })
    // ---- the stairs at the northern end, darker, with a slit of glass on every floor
    const tower = [at(135.92, 111.75), at(141.2, 112.2), at(140.79, 116.84), at(135.52, 116.38)]
    prism(m, tower, -0.8, 22.2, { mat: 'brick', tint: '#5c3b36', uv: 1.27 }, false)
    coping(m, tower, 22.2, 22.5, RIM, 0.05, 0.3, 22.2)
    lid(m, inset(tower, 0.3), 22.2, GRAVEL)
    for (const [p, q] of [
      [tower[3], tower[0]],
      [tower[1], tower[2]],
    ]) {
      const f = side(p, q)
      for (let k = 0; k < 6; k++) {
        f.block(m, 1.1, 1.2 + 3.52 * k, 3.4, 3.7 + 3.52 * k, 0, 0.05, { mat: 'paint', tint: '#66707a' })
        out.panes.add(f, 1.25, 2.3 + 3.52 * k, 3.25, 3.55 + 3.52 * k, 0.06, { ...PANE, sashes: 2, frame: '#8d959b', fw: 0.05, room: 'dark' }, 0.2 + k * 0.13)
      }
    }
    prism(out.hit, SLAB_, -1, EDGE)
    prism(out.hit, tower, -1, 22.3)
    halls(out, fine)
    deck(out, at, 62.2, fine)
    return out
  },
})

/** The way in: glass behind slim posts under a white slab. */
function entrance(out: Part, f: Face, from: number, L: number, fine: boolean) {
  const m = out.m,
    z = BANDS[0],
    n = 4,
    [a, b] = [from + 1, L - 0.9]
  m.face(quad(f, from, z, a, z + HIGH), RED)
  m.face(quad(f, b, z, L, z + HIGH), RED)
  f.block(m, a, z, b, z + HIGH, -0.02, 0.02, WHITE)
  for (let i = 0; i < n; i++) out.panes.add(f, a + ((b - a) * i) / n + 0.05, 0.15, a + ((b - a) * (i + 1)) / n - 0.05, 3.2, 0.04, { ...PANE, sashes: 2, transom: 0.72, frame: '#80878a', fw: 0.07, room: 'hall' }, 0.2 + 0.21 * i)
  const roof = [at(128.55, 74.3), at(134.8, 74.85), at(134.25, 81.35), at(127.95, 80.8)]
  prism(m, roof, 3.72, 4.08, WHITE, { mat: 'roof-flat', tint: '#6d7377' })
  soffit(m, roof, 3.72, WHITE)
  prism(out.hit, roof, 3.72, 4.08)
  for (const [x, y] of [
    [128.9, 75],
    [128.45, 80.3],
  ]) {
    box(m, [...at(x, y), -0.6], 0.14, 0.14, 4.35, 0.087, { mat: 'paint', tint: '#5d6a78' })
    box(out.hit, [...at(x, y), -0.6], 0.2, 0.2, 4.3)
  }
  if (fine) box(m, [...at(131.4, 77.8), 3.66], 1.1, 0.3, 0.06, 0.087, { mat: 'glow', tint: '#dfe0d6' }, true)
}

/** The halls: gravel in the north, a taller block in the middle, a roof of pale green sheets in the south, and the long low wing in the east. */
function halls(out: Part, fine: boolean) {
  const m = out.m,
    dome = light(),
    put = (x: number, y: number, z: number) => {
      const [a, b] = at(x, y)
      out.put(dome, [a, b, z], 0.087)
    }
  const house = (ring: V2[], h: number, wall: Paint, roof: Paint, rim: Paint, bands: [from: number, z: number, high: number][]) => {
    for (let i = 0; i < ring.length; i++) {
      const [p, q] = [ring[i], ring[(i + 1) % ring.length]],
        f = side(p, q),
        L = far(p, q),
        band = bands.find(b => b[0] === i)
      if (!band) {
        m.face(quad(f, 0, -0.8, L, h - 0.3), wall)
        continue
      }
      const [, z, high] = band,
        n = Math.max(1, Math.floor((L - 1.2) / 1.65)),
        a = (L - n * 1.65) / 2
      m.face(quad(f, 0, -0.8, L, z), wall)
      m.face(quad(f, 0, z + high, L, h - 0.3), wall)
      m.face(quad(f, 0, z, a, z + high), wall)
      m.face(quad(f, a + n * 1.65, z, L, z + high), wall)
      f.block(m, a, z, a + n * 1.65, z + high, -0.03, 0.01, WHITE)
      if (!fine) out.panes.add(f, a, z + 0.25, a + n * 1.65, z + high - 0.2, 0.03, { ...PANE, sashes: n, frame: FRAME, fw: 0.4 }, 0.4)
      else for (let k = 0; k < n; k++) out.panes.add(f, a + k * 1.65 + 0.22, z + 0.25, a + k * 1.65 + 1.43, z + high - 0.18, 0.025, { ...PANE, frame: FRAME, fw: 0.05 }, (k * 0.37 + i * 0.2) % 1)
      if (fine) out.stain('ledge', f, 0, h - 1, L, h - 0.3, 0.7)
    }
    coping(m, ring, h - 0.3, h, rim, 0.05, 0.3, h - 0.3)
    lid(m, inset(ring, 0.3), h - 0.3, roof)
    prism(out.hit, ring, -1, h)
  }
  const north = [at(149.2, 81.0), at(185.95, 82.6), at(183.95, 104.4), at(147.35, 101.0)],
    south = [at(144.77, 40.79), at(188.9, 44.7), at(186.7, 69), at(151.6, 65.6), at(150.6, 75.6), at(141.8, 74.75)],
    middle = [at(151.6, 62.6), at(183.6, 65.6), at(182.1, 82.3), at(150.0, 79.5)],
    east = [at(189.28, 44.26), at(202.73, 45.45), at(197.41, 105.67), at(183.93, 104.48)]
  house(north, 4.6, RED, GRAVEL, RIM, [[2, 1.0, 2.3]])
  house(south, 4.3, RED, GREEN, { mat: 'metal', tint: '#7e8a84' }, [
    [0, 0.9, 2.2],
    [5, 0.9, 2.2],
  ])
  house(middle, 7.75, { mat: 'concrete', tint: '#8f8b83' }, GRAVEL, RIM, [])
  house(east, 7.25, RED, BLUE, { mat: 'metal', tint: '#6f7f92' }, [
    [0, 4.1, 1.9],
    [1, 4.1, 1.9],
    [2, 4.1, 1.9],
    [3, 4.9, 1.4],
  ])
  // the eastern wing has a second row of windows on the ground floor
  const f = side(east[1], east[2]),
    n = 34
  if (fine) for (let k = 0; k < n; k++) out.panes.add(f, 1.2 + k * 1.7, 0.95, 2.5 + k * 1.7, 2.6, 0.015, { ...PANE, frame: FRAME, fw: 0.09 }, (k * 0.41) % 1)
  if (!fine) return
  // rooflights in rows, as counted in the orthophoto
  for (let j = 0; j < 3; j++) for (let i = 0; i < 11; i++) put(151.6 + i * 2.95 + j * 0.25, 92.4 - 3 * j + i * 0.28, 4.3)
  for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) if (j || i < 10) put(153.2 + i * 2.85 + (3 - j) * 0.27, 61.8 - 3.1 * j - (j ? 1.6 : 0) + i * 0.24, 4.0)
  for (const [x, y] of [[171.4, 76.3], [172.2, 67.6]]) put(x, y, 7.45)
  for (const [x, y, w, d, h, z] of [
    [153.8, 98.2, 4.2, 2.8, 1, 4.3],
    [161.3, 98.9, 4.2, 2.8, 1, 4.3],
    [167.8, 99.5, 4.2, 2.8, 1, 4.3],
    [175.3, 100.2, 4.2, 2.8, 1, 4.3],
    [158.1, 47.6, 4.2, 2.8, 1, 4.0],
    [165.6, 48.2, 4.2, 2.8, 1, 4.0],
    [172.1, 48.9, 4.2, 2.8, 1, 4.0],
    [179.6, 49.5, 4.2, 2.8, 1, 4.0],
  ])
    box(m, [...at(x, y), z], w, d, h, 0.087, { mat: 'metal', tint: '#6e7773' })
  box(m, [...at(193.2, 71.8), 6.95], 4.4, 15.4, 1.5, 0.087, { mat: 'paint', tint: '#5d5148' })
  box(m, [...at(194.9, 57.6), 6.95], 4.7, 12, 2.1, 0.087, { mat: 'paint', tint: '#cfcfc6' })
  for (const [x, y] of [[133.2, 104.5], [135.9, 88.9], [142.4, 75.9], [149, 95.2]] as const) lathe(m, [...at(x, y), EDGE - 0.4] as V3, [[0.12, 0], [0.12, 0.45], [0.2, 0.47], [0, 0.6]], 8, STEEL)
}
