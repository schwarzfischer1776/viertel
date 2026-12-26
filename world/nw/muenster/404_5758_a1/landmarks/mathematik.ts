// The maths tower, Einsteinstraße 62: nine storeys of washed concrete, two glazed staircases to the east, and the bridges to the lecture halls and to
// Orléans-Ring 10. Its entrance lies under the western bridge. All sizes were read from photos whose cameras had been solved; see NOTES.md.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import {
  ALU,
  BOX,
  coping,
  course,
  courses,
  DARK,
  far,
  FOOT,
  RECESS,
  GAP,
  groove,
  inset,
  lid,
  PANE,
  plain,
  POST,
  quad,
  railing,
  ribbon,
  SEAM,
  side,
  SLAB,
  soffit,
  STEEL,
  TAR,
} from './bauteile.ts'

const O: V2 = [49, 187.8],
  at = (x: number, y: number): V2 => [x - O[0], y - O[1]],
  SW = at(41.69, 164.47),
  SE = at(55.9, 164.3),
  NE = at(56.46, 211.15),
  NW = at(42.24, 211.29),
  HOUSE = [SW, SE, NE, NW],
  /** Groove below storey k, which is also its floor. */ Z = (k: number) => 2 + 3.6 * k,
  TOP = 36.36,
  LOW = 1.32
const ORANGE: Paint = { mat: 'wood', tint: '#40231a' },
  /** Walls of the stairwell. They are pale in reality, but the shade in there is deeper than the light grid of the game can tell. */ WELL: Paint =
    { mat: 'plaster', tint: '#36352f' },
  CAP: Paint = { mat: 'paint', tint: '#5b5a57' },
  FRAME: Paint = { mat: 'paint', tint: '#51524e' },
  HALL: Paint = { mat: 'plaster', tint: '#9f9d84' },
  /** Slabs without the grey of fifty years. */ CLEAN = { ...SLAB, tint: '#a5a39e' },
  GRID: Paint = { mat: 'paint', tint: '#747a7c' },
  STAIR: Paint = { mat: 'concrete', tint: '#2f302f' },
  TURQUOISE: Paint = { mat: 'paint', tint: '#a4d0cd' }

/** The tall window at the end of every corridor, with the radiator behind it. Zero is its lower left corner. `high`: up there the pane mirrors the sky. */
function corridorEnd(fine: boolean, high: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    [W, H, D] = [2.45, 2.87, 5.6]
  if (!fine) {
    p.panes.add(f, 0, 0, W, H, 0, { ...PANE, transom: 0.46, frame: '#5a5c56', fw: 0.16 }, 0.3)
    return p
  }
  // reveal, frame, the bar across and the grille above
  const B = 0.085
  for (const [u0, v0, u1, v1] of [
    [0, 0, B, H],
    [W - B, 0, W, H],
    [B, 0, W - B, 0.09],
    [B, H - 0.07, W - B, H],
    [B, H - 0.34, W - B, H - 0.29],
    [B, 1.29, W - B, 1.36],
  ])
    f.block(m, u0, v0, u1, v1, -0.16, -0.02, FRAME)
  // the sill hangs over the groove below it
  f.block(m, -0.03, -0.12, W + 0.03, 0.035, -0.02, 0.06, { mat: 'paint', tint: '#5f605c' })
  // the flanks of the opening, or one could look past the frame into the hollow house
  m.face([f.at(0, 0, 0), f.at(0, 0, -0.17), f.at(0, H, -0.17), f.at(0, H, 0)], SEAM)
  m.face([f.at(W, 0, -0.17), f.at(W, 0, 0), f.at(W, H, 0), f.at(W, H, -0.17)], SEAM)
  m.face([f.at(0, H, -0.17), f.at(W, H, -0.17), f.at(W, H, 0), f.at(0, H, 0)], SEAM)
  // a strip of sheet with three slots lets the smoke out
  m.face(quad(f, B, H - 0.29, W - B, H - 0.07, -0.07), FRAME)
  for (let k = 0; k < 3; k++)
    m.face(quad(f, B + 0.02, H - 0.275 + k * 0.066, W - B - 0.02, H - 0.24 + k * 0.066, -0.066), { mat: 'paint', tint: '#191b1a' })
  // the corridor. Low down there is no pane in the frame: the kit's lays a grey veil over what lies behind it, while from the street one sees straight in.
  // From the fourth storey on the photo shows just such a veil, of sky
  if (high) p.clear.face(quad(f, B, 0.09, W - B, H - 0.34, -0.06), 'plain')
  const [a, b] = [0.02, W - 0.02],
    DIM: Paint = { mat: 'plaster', tint: '#4a4b43' }
  m.face([f.at(a, 0.02, -D), f.at(a, 0.02, -0.16), f.at(a, H, -0.16), f.at(a, H, -D)].reverse(), HALL)
  m.face([f.at(b, 0.02, -D), f.at(b, 0.02, -0.16), f.at(b, H, -0.16), f.at(b, H, -D)], HALL)
  m.face([f.at(a, 0.02, -0.16), f.at(b, 0.02, -0.16), f.at(b, 0.02, -D), f.at(a, 0.02, -D)], { mat: 'paint', tint: '#77746a' })
  m.face([f.at(a, H - 0.02, -D), f.at(b, H - 0.02, -D), f.at(b, H - 0.02, -0.16), f.at(a, H - 0.02, -0.16)], DIM)
  m.face(quad(f, a, 0.02, b, H, -D), DIM)
  // the radiator stands free before it, black, with ribs
  f.block(m, 0.6, 0.24, W - 0.06, 1.02, -0.42, -0.3, { mat: 'paint', tint: '#0f1313' })
  for (let u = 0.64; u < W - 0.1; u += 0.12) f.block(m, u, 0.26, u + 0.05, 1, -0.31, -0.285, { mat: 'paint', tint: '#171c1d' })
  for (const u of [0.74, W - 0.3]) f.block(m, u, 0.02, u + 0.04, 0.24, -0.38, -0.34, { mat: 'paint', tint: '#171c1d' })
  return p
}
/** One storey of a glazed staircase as seen through the glass: half landing at the window, a flight down and one up, the floor behind. */
const [SW_, DEEP] = [3.46, 5.3]
function flight(): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    HALFWAY = 1.8,
    slope = (u0: number, u1: number, z0: number, z1: number) => {
      // from the half landing at depth 1.4 to a floor at depth 4.1
      const [d0, d1, t] = [-1.4, -4.1, 0.2]
      m.face([f.at(u0, z0, d0), f.at(u1, z0, d0), f.at(u1, z1, d1), f.at(u0, z1, d1)], STAIR)
      m.face([f.at(u0, z1 - t, d1), f.at(u1, z1 - t, d1), f.at(u1, z0 - t, d0), f.at(u0, z0 - t, d0)], STAIR)
      m.face([f.at(u1, z0 - t, d0), f.at(u1, z1 - t, d1), f.at(u1, z1, d1), f.at(u1, z0, d0)], STAIR)
      m.face([f.at(u0, z1 - t, d1), f.at(u0, z0 - t, d0), f.at(u0, z0, d0), f.at(u0, z1, d1)], STAIR)
    }
  f.block(m, 0.02, HALFWAY - 0.2, SW_ - 0.02, HALFWAY, -1.42, -0.2, STAIR)
  f.block(m, 0.02, -0.22, SW_ - 0.02, 0, -DEEP + 0.02, -4.08, STAIR)
  slope(0.05, 1.62, HALFWAY, 0)
  slope(1.84, SW_ - 0.05, HALFWAY, 3.6)
  // the parapet at the glass: a broad wooden rail, a lower bar, thin posts
  f.block(m, 0.04, HALFWAY + 0.84, SW_ - 0.04, HALFWAY + 1.0, -0.36, -0.3, ORANGE)
  f.block(m, 0.04, HALFWAY + 0.42, SW_ - 0.04, HALFWAY + 0.46, -0.35, -0.31, POST)
  for (const u of [0.06, 1.12, 2.3, SW_ - 0.1]) f.block(m, u, HALFWAY, u + 0.04, HALFWAY + 0.9, -0.35, -0.31, POST)
  for (const [z0, z1] of [
    [HALFWAY, 0],
    [HALFWAY, 3.6],
  ])
    tube(m, [f.at(1.73, z0 + 0.95, -1.4), f.at(1.73, z1 + 0.95, -4.1)], 0.035, 4, ORANGE)
  // a lamp under the floor above
  f.block(m, 1.2, 3.3, 2.3, 3.36, -4.9, -4.7, { mat: 'glow', tint: '#d8d4c4' })
  return p
}
/** A staircase behind its grid of glass: three panes across, one every 1.19 m. Zero is the lower left corner. */
function staircase(fine: boolean, storey: Part): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    [W, H] = [SW_, 32.32],
    n = 27
  if (!fine) {
    p.panes.add(f, 0, 0, W, H, 0.01, { ...PANE, sashes: 3, bars: [1, 15], frame: '#8d9597', fw: 0.1, room: 'dark' }, 0.2)
    return p
  }
  for (let i = 0; i <= 3; i++) {
    const u = (W * i) / 3
    f.block(m, Math.max(0, u - 0.045), 0, Math.min(W, u + 0.045), H, -0.1, 0.03, GRID)
  }
  for (let i = 0; i <= n; i++) {
    const v = (H * i) / n
    for (let k = 0; k < 3; k++)
      f.block(m, (W * k) / 3 + 0.045, Math.max(0, v - 0.035), (W * (k + 1)) / 3 - 0.045, Math.min(H, v + 0.035), -0.1, 0.02, GRID)
  }
  // the higher a pane, the more of the sky it mirrors: a quarter as bright as the wall at the top, below the third storey one looks straight into the dark
  const r = random('panes')
  for (let i = 0; i < n; i++)
    for (let k = 0; k < 3; k++)
      if (r() < (i - 6) / 13)
        p.clear.face(
          quad(f, (W * k) / 3 + 0.045, (H * i) / n + 0.035, (W * (k + 1)) / 3 - 0.045, (H * (i + 1)) / n - 0.035, -0.04),
          'plain',
        )
  // walls, floor and ceiling of the shaft
  m.face([f.at(0, -0.1, -DEEP), f.at(0, -0.1, -0.1), f.at(0, H, -0.1), f.at(0, H, -DEEP)].reverse(), WELL)
  m.face([f.at(W, -0.1, -DEEP), f.at(W, -0.1, -0.1), f.at(W, H, -0.1), f.at(W, H, -DEEP)], WELL)
  m.face(quad(f, 0, -0.1, W, H, -DEEP), { mat: 'plaster', tint: '#1c1e21' })
  m.face([f.at(0, -0.1, -0.1), f.at(W, -0.1, -0.1), f.at(W, -0.1, -DEEP), f.at(0, -0.1, -DEEP)], STAIR)
  m.face([f.at(0, H, -DEEP), f.at(W, H, -DEEP), f.at(W, H, -0.1), f.at(0, H, -0.1)], WELL)
  for (let k = 0; k < 9; k++) p.put(storey, [0, 0, 3.6 * k - 0.05])
  return p
}

/** What stands on the roof: extract fans under turquoise hoods, a dark plant deck, aerials, the rail for the window cleaners. */
function roof(out: Part, fine: boolean) {
  const m = out.m,
    Z0 = 35.82
  lid(m, inset(HOUSE, 0.25), Z0, TAR)
  if (!fine) return
  for (const d of [1.35, 1.75]) {
    const r = inset(HOUSE, d)
    sweep(
      m,
      r,
      [
        [0.05, 0],
        [0.05, 0.1],
        [-0.05, 0.1],
        [-0.05, 0],
      ],
      Z0,
      FOOT,
      true,
    )
  }
  const fan = new Part()
  lathe(
    fan.m,
    [0, 0, 0],
    [
      [1.3, 0],
      [1.36, 0.35],
      [1.3, 0.5],
      [0.85, 0.55],
      [0.8, 0.3],
    ],
    20,
    TURQUOISE,
  )
  lathe(
    fan.m,
    [0, 0, 0],
    [
      [0.8, 0.28],
      [0, 0.28],
    ],
    20,
    DARK,
  )
  lathe(
    fan.m,
    [0, 0, 0],
    [
      [0.3, 0.28],
      [0.3, 0.62],
      [0, 0.7],
    ],
    10,
    STEEL,
  )
  for (const [x, y] of [
    [49.1, 198.2],
    [49.2, 190.8],
    [49.1, 183.5],
  ]) {
    const [a, b] = at(x, y)
    out.put(fan, [a, b, Z0])
  }
  for (const [x, y, w, d, h, p] of [
    [47.6, 172.6, 3.6, 4.2, 0.25, TAR],
    [50.9, 170.2, 5.4, 6, 0.5, TAR],
    [50, 169.2, 1.3, 2.9, 0.9, BOX],
    [52.4, 168.4, 0.9, 1, 0.8, BOX],
    [48.9, 207.5, 0.8, 0.8, 0.7, BOX],
    [48.8, 204, 0.8, 0.8, 0.7, BOX],
    [50.7, 205.6, 2.2, 1.8, 0.6, STEEL],
    [50.1, 201.7, 0.7, 0.7, 0.9, BOX],
    [47.5, 178.2, 1, 0.9, 0.5, BOX],
  ] as [number, number, number, number, number, Paint][]) {
    const [a, b] = at(x, y)
    box(m, [a, b, Z0], w, d, h, -0.012, p)
  }
  for (const [x, y, h] of [
    [43.6, 201.2, 4.6],
    [43.4, 199.2, 1.5],
    [50.7, 205.6, 3.1],
  ]) {
    const [a, b] = at(x, y)
    tube(
      m,
      [
        [a, b, Z0],
        [a, b, Z0 + h * 0.6],
        [a, b, Z0 + h],
      ],
      i => [0.045, 0.03, 0.012][i],
      5,
      STEEL,
    )
    if (h < 2) for (const t of [0, 2.1, 4.2]) box(m, [a + 0.16 * Math.cos(t), b + 0.16 * Math.sin(t), Z0 + 0.7], 0.12, 0.07, 0.75, t, BOX)
  }
  // two hoops over the eastern edge, where one climbs on to the ladder
  const e = side(SE, NE)
  for (const [u0, u1] of [
    [6.45, 7.9],
    [10.5, 11.95],
  ])
    railing(m, [e.at(u0, TOP - 0.1, -0.15), e.at(u1, TOP - 0.1, -0.15)], 0.92, 1, POST, true, 2)
}

/** The bridge to the lecture halls, 4.2 m over the ground: one walks through under it, and up the steps to the door of the tower. */
function westBridge(out: Part, fine: boolean) {
  const m = out.m,
    r = random('west bridge'),
    [a, b, c, d] = [at(21.89, 173.57), at(41.75, 173.33), at(41.83, 179.5), at(21.97, 179.73)],
    ring = [a, b, c, d],
    [LO, SILL, HEAD, HI] = [4.66, 5.5, 7.66, 9.06],
    n = 16
  for (const [p, q] of [
    [a, b],
    [c, d],
  ]) {
    const f = side(p, q),
      L = far(p, q),
      us = Array.from({ length: n + 1 }, (_, i) => (L * i) / n)
    course(m, f, us, LO, SILL, SLAB, r, fine)
    course(m, f, us, HEAD, HI, SLAB, r, fine)
    if (!fine) {
      out.panes.add(f, 0, SILL, L, HEAD, 0, { ...PANE, sashes: n, transom: 0.52, fw: 0.09, frame: '#7d8482' }, 0.3)
      continue
    }
    f.block(m, 0, SILL, L, SILL + 0.06, -0.14, 0.04, STEEL)
    m.face([f.at(0, HEAD, -0.14), f.at(L, HEAD, -0.14), f.at(L, HEAD, 0), f.at(0, HEAD, 0)], SEAM)
    for (let i = 0; i < n; i++) {
      out.panes.add(
        f,
        us[i] + 0.04,
        SILL + 0.06,
        us[i + 1] - 0.04,
        HEAD,
        -0.12,
        { ...PANE, transom: 0.52, frame: '#7d8482', fw: 0.035 },
        r(),
      )
      f.block(m, us[i] - 0.04, SILL + 0.06, us[i] + 0.04, HEAD, -0.13, 0.02, ALU)
    }
    f.block(m, L - 0.04, SILL + 0.06, L, HEAD, -0.13, 0.02, ALU)
    out.stain('ledge', f, 0, HI - 0.9, L, HI, 0.7)
  }
  coping(m, ring, HI, HI + 0.16, CAP, 0.04, 0.25, HI - 0.2)
  lid(m, inset(ring, 0.25), HI - 0.2, { mat: 'roof-flat', tint: '#9a9082' })
  soffit(m, ring, LO, { mat: 'concrete', tint: '#a8a49a' })
  if (fine) {
    const lamp = new Part()
    lathe(
      lamp.m,
      [0, 0, 0],
      [
        [0, -0.09],
        [0.16, -0.07],
        [0.17, 0],
      ],
      14,
      { mat: 'glow', tint: '#e4dcc4' },
    )
    for (const [x, y] of [
      [25.5, 176.6],
      [29.5, 176.6],
      [33.5, 176.6],
      [37.5, 176.6],
    ]) {
      const [p, q] = at(x, y)
      out.put(lamp, [p, q, LO])
    }
  }
  prism(out.hit, ring, LO, HI)
}
/** Ten steps, landing and door under the bridge. */
function entrance(out: Part, fine: boolean) {
  const m = out.m,
    CONCRETE: Paint = { mat: 'concrete', tint: '#a19d94' },
    [y0, y1] = [176.35, 178.75],
    [x0, x1, x2] = [36.1, 39.1, 41.76],
    [low, high] = [0.43, 2.0],
    n = 10,
    w = y1 - y0,
    flat = (x: number, y: number, z: number): V3 => {
      const [a, b] = at(x, y)
      return [a, b, z]
    },
    slab = (t: Mesh, a: number, b: number, z0: number, z1: number, p?: Paint) => {
      const [x, y] = at((a + b) / 2, (y0 + y1) / 2)
      box(t, [x, y, z0], b - a, w, z1 - z0, 0, p)
    }
  if (fine)
    for (let i = 0; i < n; i++) {
      const x = x0 + ((x1 - x0) * i) / n
      slab(m, x, x1, i ? low + ((high - low) * i) / n : low - 0.6, low + ((high - low) * (i + 1)) / n, CONCRETE)
    }
  else m.face([flat(x0, y0, low), flat(x1, y0, high), flat(x1, y1, high), flat(x0, y1, low)].reverse(), CONCRETE)
  slab(m, x1, x2, low - 0.6, high, CONCRETE)
  // what one walks on: the steps themselves, so that a foot rests where one sees it, the landing, and rails on both sides
  for (let i = 0; i < n; i++) slab(out.hit, x0 + ((x1 - x0) * i) / n, x1, low - 0.6, low + ((high - low) * (i + 1)) / n)
  slab(out.hit, x1, x2, low - 0.6, high)
  for (const y of [y0, y1]) {
    const v = y === y0 ? 1 : -1
    for (const [a, b, h0, h1] of [
      [x0, x1, low, high],
      [x1, x2, high, high],
    ]) {
      const ring = [flat(a, y, low - 0.6), flat(b, y, low - 0.6), flat(b, y, h1 + 0.95), flat(a, y, h0 + 0.95)]
      out.hit.face(ring)
      out.hit.face([...ring].reverse())
    }
    if (fine)
      railing(
        m,
        [flat(x0 + 0.1, y + 0.06 * v, low + 0.05), flat(x1, y + 0.06 * v, high), flat(x2 - 0.08, y + 0.06 * v, high)],
        0.95,
        3,
        STEEL,
        true,
        1.1,
      )
  }
}

export default landmark({
  title: 'Mathematik und Informatik, Einsteinstraße 62',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Hauptgeb%C3%A4ude_des_Fachbereichs_f%C3%BCr_Mathematik_und_Informatik_der_Universit%C3%A4t_M%C3%BCnster.jpg',
    'https://commons.wikimedia.org/wiki/File:Hauptgeb%C3%A4ude_des_Fachbereichs_f%C3%BCr_Mathematik_und_Informatik_der_Universit%C3%A4t_M%C3%BCnster_mit_H%C3%B6rsaalgeb%C3%A4ude_im_Vordergrund.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Mensa_II_und_Mathematisches_Institut_--_2014_--_8257.jpg',
    'Geobasis NRW: LoD2, DOM1, orthophoto',
  ],
  at: [O[0], O[1]],
  bearing: 180,
  z: 61.79,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      r = random('tower'),
      south = side(SW, SE),
      east = side(SE, NE),
      north = side(NE, NW),
      west = side(NW, SW),
      [LS, LE, LN, LW] = [far(SW, SE), far(SE, NE), far(NE, NW), far(NW, SW)]
    m.wear = 1.15
    // a blank white plate on the southern wall, seen in both photos from the street
    if (fine) south.block(m, 12.2, 10.35, 13.4, 11.25, 0, 0.06, { mat: 'paint', tint: '#dcdcd6' })
    // and a small one with two dark marks, low on the left
    if (fine) {
      south.block(m, 3.8, 3.86, 4.24, 4.54, 0, 0.03, { mat: 'paint', tint: '#bfc3c2' })
      for (const u of [3.85, 4.02]) m.face(quad(south, u, 3.91, u + 0.1, 3.97, 0.034), { mat: 'paint', tint: '#2b2d2c' })
    }
    // ---- the two narrow ends: a column of tall windows between slabs
    const tall = [false, true].map(high => corridorEnd(fine, high))
    for (const [f, L] of [
      [south, LS],
      [north, LN],
    ] as const) {
      const left = [0, 0.25, 1.5, 2.75, 4, 5.25],
        right = [7.7, 8.95, 10.2, 11.45, 12.7, 13.95, L],
        all = [...left, 6.475, ...right]
      course(m, f, all, LOW, Z(0), SLAB, r, fine)
      for (let k = 0; k < 9; k++) {
        const z = Z(k),
          rows = [z + GAP, z + 1.05, z + 2.95, z + 3.6]
        // somebody has cleaned the lowest slabs left of the window
        if (fine && !k && f === south) {
          course(m, f, left, rows[0], rows[1] - 0.009, CLEAN, r, fine)
          m.face(quad(f, 0, rows[1] - 0.009, 5.25, rows[1] + 0.009), SEAM)
          courses(m, f, left, [rows[1] + 0.009, rows[2], rows[3]], SLAB, r, fine)
        } else courses(m, f, left, rows, SLAB, r, fine)
        courses(m, f, right, rows, SLAB, r, fine)
        course(m, f, [5.25, 6.475, 7.7], z + 2.95, z + 3.6, SLAB, r, fine)
        if (f === north && k === 1) m.face(quad(f, 5.25, z + 0.08, 7.7, z + 2.95), SLAB)
        else out.on(f, tall[k > 2 ? 1 : 0], 5.25, z + 0.08)
      }
      head(out, f, all, L, [
        [0.2, 5.2],
        [7.72, 13.95],
      ])
    }
    // ---- the east front: offices between the two staircases
    const three = [false, true].map(low => ribbon(3, 1.2267, fine, `three${low}`, low)),
      long = [false, true].map(low => ribbon(28, 1.2429, fine, `east${low}`, low)),
      stairs = staircase(fine, fine ? flight() : new Part()),
      usE = Array.from({ length: 29 }, (_, i) => 7.7 + 1.2429 * i)
    for (let k = 0; k < 9; k++) {
      const z = Z(k)
      for (const [us, part] of [
        [[0.25, 1.4767, 2.7033, 3.93], three[k < 4 ? 1 : 0]],
        [usE, long[k < 4 ? 1 : 0]],
      ] as const) {
        course(m, east, us, z + GAP, z + 1.05, SLAB, r, fine)
        course(m, east, us, z + 2.95, z + 3.6, SLAB, r, fine)
        out.on(east, part, us[0], z)
      }
      for (const [a, b] of [
        [0, 0.25],
        [3.93, 4.12],
        [7.58, 7.7],
        [42.5, 42.75],
        [46.21, LE],
      ])
        courses(m, east, [a, b], [z + GAP, z + 1.05, z + 2.95, z + 3.6], SLAB, r, fine)
    }
    for (const u of [4.12, 42.75]) out.on(east, stairs, u, 2.05)
    course(m, east, [0, 0.25, 1.4767, 2.7033, 4.12, 5.27, 6.43, ...usE, 42.75, 43.9, 45.05, 46.21, LE], LOW, Z(0), SLAB, r, fine)
    for (const u of [4.12, 42.75]) course(m, east, [u, u + 1.15, u + 2.3, u + 3.46], 34.37, Z(9), SLAB, r, fine)
    head(out, east, [0, 0.25, 1.4767, 2.7033, 3.93, 5.27, 6.43, ...usE, 43.9, 45.05, 46.21, LE], LE, [
      [0.2, 3.93],
      [7.72, 42.5],
    ])
    // ---- the west front: thirty windows, then bare wall
    const thirty = [false, true].map(low => ribbon(30, 1.2483, fine, `west${low}`, low)),
      twentySix = ribbon(26, 1.2483, fine, 'west low', true),
      two = ribbon(2, 1.2483, fine, 'door', true),
      usW = Array.from({ length: 31 }, (_, i) => 0.25 + 1.2483 * i),
      bare = [37.7, 38.95, 40.2, 41.45, 42.7, 43.95, 45.2, 46.57, LW]
    for (let k = 0; k < 9; k++) {
      const z = Z(k)
      if (k) {
        course(m, west, usW, z + GAP, z + 1.05, SLAB, r, fine)
        out.on(west, thirty[k < 4 ? 1 : 0], 0.25, z)
      } else {
        // under the bridge two windows make way for the door
        course(m, west, usW.slice(0, 27), z + GAP, z + 1.05, SLAB, r, fine)
        course(m, west, usW.slice(28), z + GAP, z + 1.05, SLAB, r, fine)
        out.on(west, twentySix, 0.25, z)
        out.on(west, two, usW[28], z)
        out.on(
          west,
          plain(2.4966, 2.87, { sashes: 2, transom: 0.8, frame: '#5d6263', fw: 0.09, room: 'hall', deep: 0.18 }, fine, SEAM, 0.7),
          usW[26],
          z + 0.08,
        )
      }
      course(m, west, usW, z + 2.95, z + 3.6, SLAB, r, fine)
      courses(m, west, [0, 0.25], [z + GAP, z + 1.05, z + 2.95, z + 3.6], SLAB, r, fine)
      courses(m, west, bare, [z + GAP, z + 1.05, z + 2.95, z + 3.6], SLAB, r, fine)
    }
    course(m, west, [0, ...usW, ...bare.slice(1)], LOW, Z(0), SLAB, r, fine)
    head(out, west, [0, ...usW, ...bare.slice(1)], LW, [[0.1, 37.7]])

    if (fine) {
      for (let k = 0; k < 10; k++) groove(m, HOUSE, Z(k))
      // a core that nobody sees: without it the sun reaches the ledges on the shaded side, which lie too close behind their own wall to get its shadow
      prism(m, inset(HOUSE, 0.6), Z(0), TOP - 0.4, DARK, false)
    }
    // from afar one dark box behind all slabs does the same. Without it the sky shines through the joints
    else prism(m, inset(HOUSE, 0.12), LOW, TOP - 0.2, SEAM, false)
    coping(m, HOUSE, 36.28, TOP, CAP, 0.04, 0.25, 35.82, { mat: 'concrete', tint: '#77746d' })
    roof(out, fine)
    // the foot stands back, so the house seems to float a hand above the lawn
    soffit(m, HOUSE, LOW, RECESS)
    prism(m, inset(HOUSE, 0.55), -1.2, LOW, RECESS, false)
    prism(out.hit, HOUSE, -1.2, TOP)

    westBridge(out, fine)
    entrance(out, fine)
    northBridge(out, fine)
    return out

    /** From the last groove to the edge of the roof, with the slots through which the roof space breathes. */
    function head(out: Part, f: Face, us: number[], L: number, slots: number[][]) {
      const [a, b, c, d] = [Z(9) + GAP, 35.45, 35.75, 36.3]
      course(m, f, us, a, b, SLAB, r, fine)
      if (fine) {
        let u = 0
        for (const [p, q] of slots) {
          m.face(quad(f, u, b, p, c), SLAB)
          m.face(quad(f, p, b, q, c, -0.12), DARK)
          m.face([f.at(p, b, 0), f.at(q, b, 0), f.at(q, b, -0.12), f.at(p, b, -0.12)], SEAM)
          m.face([f.at(p, c, -0.12), f.at(q, c, -0.12), f.at(q, c, 0), f.at(p, c, 0)], SEAM)
          m.face([f.at(p, b, 0), f.at(p, b, -0.12), f.at(p, c, -0.12), f.at(p, c, 0)], SEAM)
          m.face([f.at(q, b, -0.12), f.at(q, b, 0), f.at(q, c, 0), f.at(q, c, -0.12)], SEAM)
          u = q
        }
        m.face(quad(f, u, b, L, c), SLAB)
        out.stain('ledge', f, 0, 34.6, L, 36.25, 0.9)
      } else m.face(quad(f, 0, b, L, c), SLAB)
      course(m, f, us, c, d, SLAB, r, fine)
    }
  },
})

/** The short bridge to Orléans-Ring 10. */
function northBridge(out: Part, fine: boolean) {
  const m = out.m,
    r = random('north bridge'),
    [a, b, c, d] = [at(47.03, 211.24), at(50.38, 211.21), at(50.5, 221.16), at(47.14, 221.19)],
    ring = [a, b, c, d],
    [LO, HI] = [4.9, 9.15],
    win = plain(2.35, 1.6, { sashes: 2, frame: '#55595b', fw: 0.06, room: 'hall' }, fine, SEAM, 0.4)
  for (const [p, q] of [
    [b, c],
    [d, a],
  ]) {
    const f = side(p, q),
      L = far(p, q),
      at3 = q === a ? [0.4, 3.6, 6.8] : [L - 2.75, L - 5.95, L - 9.15],
      cuts = [0, ...[...at3].sort((x, y) => x - y).flatMap(u => [u, u + 2.35]), L]
    course(m, f, cuts, LO, 6.7, SLAB, r, fine)
    course(m, f, cuts, 8.3, HI, SLAB, r, fine)
    for (let i = 0; i < cuts.length; i += 2) m.face(quad(f, cuts[i], 6.7, cuts[i + 1], 8.3), SLAB)
    for (const u of at3) out.on(f, win, u, 6.7)
  }
  coping(m, ring, HI, HI + 0.12, CAP, 0.04, 0.25, HI - 0.15)
  lid(m, inset(ring, 0.25), HI - 0.15, { mat: 'roof-flat', tint: '#a69c8e' })
  soffit(m, ring, LO, { mat: 'concrete', tint: '#a39f96' })
  prism(out.hit, ring, LO, HI)
}
