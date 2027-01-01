// The association's house at Bismarckallee 25 and the brick block with the saw-tooth side behind it, Richard-Schirrmann-Weg 4 to 6.
//
// MEASURED: outlines and heights from the survey and the surface model. Bismarckallee 25: the glass front and the brick side with the glazed
// stair flat from the ride of 29 August 2025 (one camera 2 px off, 5 to 10 cm), the floating glass room from two frames of it, 15 cm. The
// roofs of everything, with roof lights and solar panels, from the aerial picture. GUESSED: all other walls. No free photo shows the
// saw-tooth block; brick, three storeys and flat roofs are known from the map, the turned bays from the outline.
import type { Opening } from '../../../../../kit/classical.ts'
import { Panes } from '../../../../../kit/glass.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, tube } from '../../../../../kit/shapes.ts'
import { BARE, bump, clinker, gridAt, house, line, rect, roofWindow, skin, type Grid, ZINC } from './fronts.ts'
import { rails } from './haus.ts'
import { PLAN } from './plan-west.ts'
import { behind, flat, hang, lintels, walls, type Wand } from './west-waende.ts'

/** The trees of the avenue stand before this glass: it is dark, and only the `high` rows throw back some sky. */
function dim(part: Part, high: boolean): Part {
  const c = part.panes.pos
  for (let i = 0; i < part.panes.count * 4; i += 4) {
    const q = [0, 1, 2, 3].map((k): V3 => [c[(i + k) * 3], c[(i + k) * 3 + 1], c[(i + k) * 3 + 2]])
    part.m.face(q, high ? { mat: 'lacquer', tint: '#26332a' } : { mat: 'paint', tint: i % 12 ? '#323c33' : '#3d4a38' })
  }
  part.panes = new Panes()
  return part
}
/** Zero of every sheet in here. */
const Z = 56,
  TINT = '#6f453d',
  BRICK = clinker(TINT),
  SIDE = clinker('#5b3a33'),
  FRAME: Paint = { mat: 'paint', tint: '#dfe0dd' },
  PALE: Paint = { mat: 'paint', tint: '#d6d6d1' },
  DARK: Paint = { mat: 'lacquer', tint: '#2a2c31' },
  TAR: Paint = { mat: 'roof-flat', tint: '#7d7f7c' },
  BLOCK: Paint = { mat: 'concrete', tint: '#b9b6ab' },
  GLASS: Paint = { mat: 'lacquer', tint: '#5f7068' }

// ---- Bismarckallee 25
/** White window with a fixed light below. */
const light = (w: number, h: number, foot = 0.6): Grid => ({
  w,
  h,
  cols: [[w, [[foot, 'glass'], [0, 'glass']]]], // prettier-ignore
  frame: FRAME,
  e: 0.09,
  deep: 0.1,
  side: SIDE,
  sill: PALE,
  ledge: [0.05, 0.05, 0.03],
  room: 'office',
  seed: w * h,
})
/** Glass from the floor to the roof between white posts. The lower storey ends in a dark band, as the floor behind it does. */
function curtain(out: Part, f: Face, u: number, w: number, lower: Grid['cols'], upper: Grid['cols'], fine: boolean) {
  const base: Omit<Grid, 'cols' | 'h' | 'w'> = { frame: FRAME, fill: DARK, e: 0.13, deep: 0.03, side: FRAME, room: 'dark' }
  out.on(f, dim(gridAt({ ...base, w, h: 4.05, cols: lower, seed: 1 }, fine)(0, 0).part!, false), u, 1.87, 0.035)
  out.on(f, dim(gridAt({ ...base, w, h: 3.73, cols: upper, seed: 2 }, fine)(0, 0).part!, true), u, 5.92, 0.035)
}
export function glashaus(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    ring: V2[] = [[61.4, 124.0], [60.7, 124.8], [60.8, 126.8], [58.9, 126.9], [57.8, 128.2], [57.8, 130.1], [55.9, 130.3], [52.7, 133.9], [52.9, 134.1], [52.6, 134.5], [62.7, 143.4], [63.0, 143.1], [63.2, 143.2], [66.5, 139.6], [66.4, 137.7], [68.3, 137.5], [72.5, 132.8], [69.9, 130.4], [69.3, 131.1]], // prettier-ignore
    // the roof does not follow the two notches on either side: it covers them
    lid: V2[] = [[61.4, 124.0], [52.6, 134.5], [62.72, 143.42], [72.5, 132.8], [69.9, 130.4], [69.3, 131.1]], // prettier-ignore
    win = hang(light(1.05, 1.85), fine),
    low = hang(light(1.05, 2.0), fine),
    stair = (_: Face, L: number): Opening[] => [
      gridAt({ w: L - 0.5, h: 7.75, cols: [[0, [[1.5, 'glass'], [1.95, 'glass'], [0.62, 'solid'], [1.25, 'glass'], [1.65, 'glass'], [0, 'solid']]]], frame: FRAME, fill: DARK, e: 0.11, deep: 0.05, side: FRAME, sill: PALE, room: 'hall' }, fine)(0.1, 1.87), // prettier-ignore
    ],
    sides: Record<number, Wand> = {
      // the long brick side to the south-west, guessed after its twin
      1: { list: stair },
      4: { list: stair },
      6: { list: (_, L) => [...win([1.3, 2.55], [7.0]), ...low([1.3, 2.55], [2.9])].filter(() => L > 3) },
      3: { list: () => [] },
      9: { off: true },
      10: { off: true },
      // between the glass corner and the neighbour
      14: { list: (_, L) => [stairFromLeft(L, fine)] },
      15: {
        list: () => [...win([4.1, 5.35], [7.0]), ...low([5.35], [3.05])],
        more: f => fine && lintels(out, f, 1.05, [4.1, 5.35], [8.85], '#643d36', 0.2),
      },
      17: { off: true },
      18: { off: true },
    }
  walls(out, ring, Z, 0.6, 9.55, BRICK, fine, sides)

  // the glass front to Bismarckallee
  {
    const { f, L } = line([62.7, 143.4], [52.6, 134.5], Z),
      g = 'glass' as const,
      s = 'solid' as const,
      full: Grid['cols'][number][1] = [[0.52, g], [0, g], [0.62, s]], // prettier-ignore
      rail: Grid['cols'][number][1] = [[0.52, g], [1.2, g], [0, g], [0.62, s]] // prettier-ignore
    skin(out, f, rect(0, 0.6, L, 1.87), { mat: 'concrete', tint: '#8b8781' }, [], fine, 0, 0.1)
    bump(out, f, 0, 0.6, L, 9.6)
    // behind the glass it is dark; without this sheet the sky would show between the frames
    f.panel(m, 0, 1.87, L, 9.6, -0.1, { mat: 'plain', tint: '#232427' })
    curtain(
      out, f, 0, L,
      [[1.69, rail], [3.11, full], [1.32, rail], [0.98, full], [1.38, rail], [0.96, full], [1.28, rail], [0, full]], // prettier-ignore
      [[4.8, [[2.93, g], [0, g]]], [1.32, [[1.18, g], [1.75, g], [0, g]]], [0.98, [[2.93, g], [0, g]]], [1.38, [[1.18, g], [1.75, g], [0, g]]], [0.96, [[2.93, g], [0, g]]], [0, [[2.93, g], [0, g]]]], // prettier-ignore
      fine,
    ) // prettier-ignore
    for (const u of [6.18, 8.55]) {
      // two thin piers of pale blocks stand in front of it up to the roof
      f.block(m, u, 0.6, u + 0.2, 9.6, 0, 0.25, BLOCK)
      if (fine)
        for (let v = 1.95; v < 9.5; v += 0.33)
          f.block(m, u - 0.003, v, u + 0.203, v + 0.012, 0, 0.253, { mat: 'concrete', tint: '#8d8a81' })
    }
    // sheets of glass stand in front of the windows as a rail
    if (fine)
      for (const [u0, u1, v0, v1] of [
        [0.14, 1.6, 2.46, 3.58],
        [4.88, 6.03, 2.46, 3.58],
        [7.2, 8.4, 2.46, 3.58],
        [9.55, 10.6, 2.46, 3.58],
        [4.95, 6.03, 6.02, 7.1],
        [7.2, 8.4, 6.02, 7.1],
      ])
        // prettier-ignore
        f.block(out.clear, u0, v0, u1, v1, 0.05, 0.065, GLASS)
  }
  // it turns the corner and ends at the brick
  {
    const { f, L } = line([63.0, 143.1], [62.7, 143.4], Z)
    f.panel(m, 0, 0.6, L, 9.6, -0.1, { mat: 'plain', tint: '#232427' })
    f.panel(m, 0, 0.6, L, 1.87, 0, { mat: 'concrete', tint: '#8b8781' })
    curtain(out, f, 0, L, [[0, [[0.52, 'glass'], [0, 'glass'], [0.62, 'solid']]]], [[0, [[2.93, 'glass'], [0, 'glass']]]], fine) // prettier-ignore
  }
  flat(out, lid, Z + 9.6, { deck: TAR, rim: PALE, h: 0.1, w: 0.55, over: 0.14, drop: 0.07 }, fine)
  // the underside where it covers the notches
  m.face(lid.map(([x, y]): V3 => [x, y, Z + 9.5]), { mat: 'paint', tint: '#c9c9c4' }) // prettier-ignore
  box(m, [65.2, 131.2, Z + 9.6], 0.9, 0.9, 0.8, 0.85, { mat: 'metal', tint: '#6e7377' })
  if (fine) {
    const c = line([72.5, 132.8], [62.7, 143.4], Z).f
    // the small brick chimney with its iron grille
    c.block(m, 5.6, 9.7, 6.5, 10.15, -1.6, -1.0, clinker('#63423a'))
    for (let u = 5.62; u < 6.5; u += 0.12) c.block(m, u, 10.15, u + 0.03, 10.5, -1.55, -1.05, { mat: 'paint', tint: '#6b6e70' })
    for (const [x, y] of [[60.3, 136.2], [63.2, 133.0], [58.2, 133.6]]) box(m, [x, y, Z + 9.6], 0.4, 0.4, 0.35, 0.7, ZINC) // prettier-ignore
  }
  return out
}
const stairFromLeft = (L: number, fine: boolean): Opening =>
  gridAt(
    {
      w: L - 0.45,
      h: 7.75,
      cols: [[0, [[1.5, 'glass'], [1.95, 'glass'], [0.62, 'solid'], [1.25, 'glass'], [1.65, 'glass'], [0, 'solid']]]], // prettier-ignore
      frame: FRAME,
      fill: DARK,
      e: 0.11,
      deep: 0.05,
      side: FRAME,
      sill: PALE,
      room: 'hall',
    },
    fine,
  )(0.42, 1.87)

/** The old core of the house: two storeys under a steep red roof. */
export function kern(fine: boolean): Part {
  const out = new Part(),
    row = (at: number[]) => ({ rows: [{ z: 0.9, at, w: 1.15, h: 1.5 }, { z: 3.95, at, w: 1.15, h: 1.5 }] }) // prettier-ignore
  out.put(
    house(
      PLAN.batad,
      {
        ...BARE,
        style: 'house-brick',
        wall: BRICK,
        roof: { mat: 'roof-tile', tint: '#7f5142' },
        eave: 0.42,
        verge: 0.1,
        gutter: '#a9adae',
        floors: 2,
        surround: 'sill',
        win: { frame: '#dfe0dd', w: 1.15, h: 1.5, sashes: 1, transom: 0, bars: [1, 1], fw: 0.09 },
        sides: { SE: row([2.2, 5.2, 8.2, 11.4, 14.4, 17.4, 20.4, 23.4]), NE: row([2.4, 6, 9.6]), SW: row([2.4, 6, 9.6]) },
      },
      [],
      fine,
    ),
    [0, 0, 0],
  )
  const b = line([69.3, 131.1], [50.2, 114.1], Z).f,
    se = line([58.8, 104.4], [77.9, 121.4], Z).f,
    put = (f: Face, p: V2, w: number, h: number) => {
      const [u, s] = behind(f, p)
      roofWindow(out, f, u, s - h * 0.4, 9.1, 0.72, w, h)
    }
  for (const p of [[63.2, 111.4], [67.0, 114.6], [70.6, 117.9]] as V2[]) for (const k of [-0.62, 0.62]) put(se, [p[0] + k * 0.747, p[1] + k * 0.665], 1.14, 1.4) // prettier-ignore
  for (const p of [[57.6, 117.7], [61.2, 121.0]] as V2[]) for (const k of [-0.62, 0.62]) put(b, [p[0] + k * 0.747, p[1] + k * 0.665], 1.14, 1.4) // prettier-ignore
  put(b, [65.4, 124.2], 1.14, 1.4)
  tube(
    out.m,
    [
      [56.7, 112.3, 68],
      [56.7, 112.3, 70.2],
    ],
    0.09,
    8,
    { mat: 'metal', tint: '#a9adae' },
    true,
  )
  return out
}

/** The flat part to the south-west, with the glass room that floats over its terrace. */
export function terrasse(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    // its last corner is drawn a little into the old house, against which it stands
    ring: V2[] = [[51.9, 112.75], [58.8, 104.4], [54.0, 100.2], [49.9, 104.8], [45.6, 100.9], [45.1, 101.5], [41.4, 105.6], [40.4, 106.8], [41.1, 107.5], [39.2, 109.7], [44.6, 114.5], [45.3, 115.2], [46.6, 115.1], [50.1, 111.2]], // prettier-ignore
    win = hang(light(1.05, 1.85), fine),
    low = hang(light(1.05, 2.0), fine),
    rows = (at: number[]): Wand => ({ list: () => [...win(at, [7.0]), ...low(at, [2.9])] })
  walls(out, ring, Z, 0.8, 10, BRICK, fine, {
    0: { off: true },
    1: rows([1.5, 2.75]),
    2: { low: 8.5 },
    3: { low: 8.5 },
    5: rows([1.35, 2.6, 4.2]),
    8: rows([1.45]),
    // under the glass room the wall stands back
    9: {
      list: () => [
        gridAt({ w: 2.3, h: 2.55, cols: [[0, [[0, 'glass']]], [1.0, [[0, 'leaf']]]], frame: FRAME, e: 0.1, deep: 0.1, side: SIDE, sill: null, room: 'office' }, fine)(0.7, 2.3), // prettier-ignore
        gridAt({ w: 2.2, h: 2.55, cols: [[0, [[0, 'glass']]], [0, [[0, 'glass']]]], frame: FRAME, e: 0.1, deep: 0.1, side: SIDE, sill: null, room: 'office' }, fine)(4.2, 2.3), // prettier-ignore
      ],
    },
    12: rows([1.3, 3.3]),
  })
  flat(out, ring, Z + 9.95, { deck: TAR, rim: PALE, h: 0.2, w: 0.5, over: 0.1, drop: 0.12 }, fine)
  // the glass room
  {
    const a: V2 = [43.4, 115.8],
      b: V2 = [38.0, 111.0],
      { f, L } = line(a, b, Z),
      D = 1.85,
      g = 'glass' as const,
      col: Grid['cols'][number][1] = [[3.1, g], [0, g]], // prettier-ignore
      o = (w: number, cols: Grid['cols']): Grid => ({
        w,
        h: 4.2,
        cols,
        frame: FRAME,
        e: 0.16,
        deep: 0.03,
        side: FRAME,
        room: 'hall',
        seed: 7,
      }),
      right = line([38.0, 111.0], [39.2, 109.7], Z),
      left = line([44.6, 114.5], [43.4, 115.8], Z)
    out.on(f, gridAt(o(L, [[0.55, col], [3.5, col], [0.95, col], [0, col]]), fine)(0, 0).part, 0, 5.6, 0.035) // prettier-ignore
    out.on(left.f, gridAt(o(left.L, [[0, col]]), fine)(0, 0).part, 0, 5.6, 0.035)
    out.on(right.f, gridAt(o(right.L, [[0, col]]), fine)(0, 0).part, 0, 5.6, 0.035)
    for (const [q, l] of [
      [f, L],
      [left.f, left.L],
      [right.f, right.L],
    ] as const) {
      // prettier-ignore
      q.panel(m, 0, 5.3, l, 9.9, -0.09, { mat: 'plain', tint: '#232427' })
      q.panel(m, -0.02, 5.1, l + 0.02, 5.6, 0.02, DARK)
      if (fine) for (const v of [5.5, 5.95]) q.block(m, 0, v, l, v + 0.05, 0.03, 0.09, FRAME)
      bump(out, q, 0, 5.1, l, 10)
    }
    const box4: V2[] = [[39.2, 109.7], [38.0, 111.0], [43.4, 115.8], [44.6, 114.5]] // prettier-ignore
    flat(out, box4, Z + 9.8, { deck: TAR, rim: PALE, h: 0.35, w: 0.4, over: 0.08, drop: 0.06 }, fine)
    m.face(box4.map(([x, y]): V3 => [x, y, Z + 5.1]), { mat: 'plaster', tint: '#8f8d88' }) // prettier-ignore
    // the terrace under it with a white railing, and the steps down to the garden
    const stone: Paint = { mat: 'concrete', tint: '#9a968d' }
    f.block(m, 0.3, 0.9, L + 1.2, 2.3, -D, 0.15, stone)
    f.block(out.hit, 0.3, 0.9, L + 1.2, 2.3, -D, 0.15, 'plain')
    for (const u of [0.45, 3.1]) f.block(m, u - 0.07, 2.3, u + 0.07, 5.1, -0.16, -0.02, FRAME)
    if (fine) for (const [u0, u1] of [[0.55, 2.5], [4.6, L + 1.15]]) rails(m, f, u0, u1, -D + 0.05, 0.12, 2.3, 1.05, FRAME, fine, 0.5) // prettier-ignore
    if (fine) for (const v of [2.55, 2.75, 2.95, 3.15]) for (const [u0, u1] of [[0.55, 2.5], [4.6, L + 1.15]]) f.block(m, u0, v, u1, v + 0.03, 0.09, 0.115, FRAME) // prettier-ignore
    for (let i = 0; i < 4; i++) f.block(m, 2.6, 0.9, 4.5, 2.3 - (i + 1) * 0.22, 0.15 + i * 0.3, 0.45 + i * 0.3, stone)
  }
  // a narrow arm with a flat roof round the little yard at the back, known only from the surface model
  const arm: V2[] = [[57.1, 103.2], [58.7, 104.5], [61.45, 101.3], [59.85, 99.95]] // prettier-ignore
  walls(out, arm, Z, 0.5, 9.75, BRICK, fine, { 0: { off: true }, 1: rows([2.1]), 3: rows([2.1]) })
  flat(out, arm, Z + 9.7, { deck: TAR, rim: PALE, h: 0.16, w: 0.35, over: 0.08, drop: 0.1 }, fine)
  return out
}

// ---- the block with the saw-tooth side
const ROT = '#634640',
  STEIN = clinker(ROT),
  LAIB = clinker('#513a35'),
  FLOORS = [2.25, 5.65, 9.05]
const fenster = (w: number, h: number, cols: Grid['cols'], more: Partial<Grid> = {}): Grid => ({
  w,
  h,
  cols,
  frame: FRAME,
  e: 0.08,
  deep: 0.12,
  side: LAIB,
  sill: PALE,
  ledge: [0.05, 0.05, 0.04],
  room: 'home',
  seed: w,
  ...more,
})
export function saege(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    g = 'glass' as const,
    two = hang(fenster(1.9, 2.25, [[0, [[0.62, g], [0, g]]], [0, [[0.62, g], [0, g]]]]), fine), // prettier-ignore
    thin = hang(fenster(0.8, 2.25, [[0, [[0.62, g], [0, g]]]]), fine), // prettier-ignore
    plain = hang(fenster(1.5, 1.45, [[0, [[0, g]]], [0, [[0, g]]]]), fine), // prettier-ignore
    small = hang(fenster(0.8, 1.45, [[0, [[0, g]]]]), fine), // prettier-ignore
    head = (f: Face, w: number, us: readonly number[], h: number) => fine && lintels(out, f, w, us, FLOORS.map(v => v + h), '#5a3f39'), // prettier-ignore
    // the sides of the teeth that look to the lake are mostly window, the others have a narrow slit
    lake: Wand = { list: (_, L) => two([L / 2], FLOORS), more: (f, L) => head(f, 1.9, [L / 2], 2.25) },
    back: Wand = { list: (_, L) => thin([L / 2], FLOORS), more: (f, L) => head(f, 0.8, [L / 2], 2.25) },
    wide = (at: number[]): Wand => ({ list: () => plain(at, FLOORS.map(v => v + 0.8)), more: f => head(f, 1.5, at, 2.25) }), // prettier-ignore
    high: V2[] = [[42.9, 74.3], [42.6, 74.7], [40.6, 76.8], [42.8, 78.8], [40.8, 81.0], [43.0, 82.9], [41.0, 85.0], [43.2, 87.0], [41.2, 89.2], [43.4, 91.1], [41.5, 93.3], [43.6, 95.2], [49.4, 100.4], [51.5, 98.3], [53.3, 96.3], [55.2, 94.3], [55.6, 93.8], [56.6, 92.8], [55.7, 73.6]], // prettier-ignore
    north: V2[] = [[43.6, 95.2], [41.2, 98.0], [41.5, 98.2], [42.0, 97.7], [45.6, 100.9], [49.9, 104.8], [51.8, 102.6], [54.0, 100.2], [55.8, 98.1], [55.6, 93.8], [55.2, 94.3], [53.3, 96.3], [51.5, 98.3], [49.4, 100.4]], // prettier-ignore
    south: V2[] = [[40.05, 59.75], [38.4, 61.5], [38.8, 71.3], [39.7, 72.1], [42.3, 74.4], [42.6, 74.7], [42.9, 74.3], [55.7, 73.6], [55.45, 66.9]], // prettier-ignore
    door: Wand = {
      // the way in, under the little glass tent
      list: () => [
        gridAt(fenster(2.5, 2.6, [[0.7, [[0, g]]], [1.05, [[0, 'leaf']]], [0, [[0, g]]]], { sill: null, room: 'hall', deep: 0.2 }), fine)(0.45, 1.75), // prettier-ignore
        ...plain([1.7], [FLOORS[1] + 0.8, FLOORS[2] + 0.8]),
      ],
    }
  walls(out, high, Z, 0.4, 13.15, STEIN, fine, {
    0: { low: 12.4 },
    1: back,
    2: lake,
    3: back,
    4: lake,
    5: back,
    6: lake,
    7: back,
    8: lake,
    9: back,
    10: lake,
    11: { low: 9.2, list: () => small([1.6, 3.9, 6.2], [FLOORS[2] + 0.8]) },
    12: { low: 9.2 },
    13: { low: 9.2 },
    14: { low: 9.2 },
    15: { low: 9.2 },
    17: wide([2.3, 5.6, 9.2, 12.6, 16.6]),
    18: { low: 12.4 },
  })
  walls(out, north, Z, 0.4, 9.4, STEIN, fine, {
    0: { list: (_, L) => two([L / 2], [FLOORS[0], FLOORS[1]]) },
    3: { list: () => two([1.35, 3.45], [FLOORS[0], FLOORS[1]]) },
    4: { off: true },
    6: { off: true },
    7: { list: (_, L) => plain([L / 2], [FLOORS[0] + 0.8, FLOORS[1] + 0.8]) },
    8: { list: () => plain([1.7], [FLOORS[0] + 0.8, FLOORS[1] + 0.8]) },
    9: { off: true },
    10: { off: true },
    11: { off: true },
    12: { off: true },
    13: { off: true },
  })
  walls(out, south, Z, 0.4, 12.55, STEIN, fine, {
    0: { list: (_, L) => thin([L / 2], FLOORS), more: (f, L) => head(f, 0.8, [L / 2], 2.25) },
    1: wide([1.8, 4.9, 8.0]),
    2: { list: () => [] },
    3: door,
    5: { off: true },
    6: { off: true },
    7: wide([1.5, 5.6]),
    // the sunny side to the yard is all balconies
    8: { list: () => [...two([1.6, 4.4, 8.65, 13.1], FLOORS), ...thin([6.45, 10.9, 15.6], FLOORS)], more: (f, L) => balconies(out, f, L, fine) }, // prettier-ignore
  })
  const edge: Paint = { mat: 'metal', tint: '#b9bcbb' },
    deck: Paint = { mat: 'roof-flat', tint: '#a5a8a3' }
  flat(out, high, Z + 13.15, { deck, rim: edge, h: 0.1, w: 0.28, over: 0.08, drop: 0.14 }, fine)
  flat(out, north, Z + 9.35, { deck: TAR, rim: edge, h: 0.12, w: 0.3, over: 0.08, drop: 0.1 }, fine)
  flat(out, south, Z + 12.5, { deck, rim: PALE, h: 0.22, w: 0.6, over: 0.08, drop: 0.12 }, fine)

  // the head of the stairs on the roof, and everything that lies there
  const kopf: V2[] = [[45.2, 76.6], [47.9, 79.9], [51.0, 79.7], [50.8, 75.0], [46.5, 75.0]] // prettier-ignore
  walls(out, kopf, Z, 13.1, 15.0, { mat: 'metal', tint: '#8b9092' }, fine, {})
  flat(out, kopf, Z + 15, { deck: TAR, rim: edge, h: 0.1, w: 0.2, over: 0.15, drop: 0.12 }, fine)
  box(m, [47.9, 72.1, Z + 12.5], 1.15, 1.25, 0.6, 0, PALE)
  box(m, [51.3, 78.6, Z + 13.15], 0.7, 1.1, 0.55, 0, PALE)
  box(m, [53.0, 75.6, Z + 13.15], 0.9, 1.1, 0.5, 0, PALE)
  const panel: Paint = { mat: 'lacquer', tint: '#232a35' },
    field = (x: number, y: number, w: number, d: number, turn = 0) => box(m, [x, y, Z + 13.27], w, d, 0.1, turn, panel)
  for (const [x0, x1, y0, y1] of [
    [43.7, 45.3, 83.7, 92.9],
    [45.4, 47.1, 84.7, 92.9],
    [47.2, 48.9, 84.7, 92.9],
    [50.2, 51.9, 84.5, 92.6],
    [52.0, 53.7, 84.5, 92.6],
    [53.8, 55.4, 84.5, 92.6],
  ])
    // prettier-ignore
    field((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0)
  for (const [x, y, w, d, t] of [[46.3, 96.2, 5.6, 1.7, 0.73], [47.5, 95, 2.9, 1.6, 0.73], [52.4, 96, 5.6, 1.7, -0.79], [51.2, 95, 2.9, 1.6, -0.79]]) field(x, y, w, d, t) // prettier-ignore

  // the tent of glass over the way in, on four white posts
  {
    const [x, y, r] = [38.75, 74.3, 1.45],
      z = 60.35,
      c: V2[] = [[x - r, y], [x, y - r], [x + r, y], [x, y + r]], // prettier-ignore
      tip: V3 = [x, y, z + 1.0]
    for (let i = 0; i < 4; i++) {
      const [a, b] = [c[i], c[(i + 1) % 4]],
        [p, q]: V3[] = [[a[0], a[1], z], [b[0], b[1], z]] // prettier-ignore
      out.clear.face([p, q, tip], GLASS)
      tube(m, [p, q], 0.04, 5, FRAME, true)
      tube(m, [p, tip], 0.035, 5, FRAME)
      if (i !== 2) tube(m, [[a[0], a[1], 57.3], p], 0.04, 6, FRAME)
      if (fine)
        for (const t of [0.35, 0.68]) {
          const k = (s: V3): V3 => [s[0] + (tip[0] - s[0]) * t, s[1] + (tip[1] - s[1]) * t, s[2] + (tip[2] - s[2]) * t]
          tube(m, [k(p), k(q)], 0.022, 4, FRAME)
        }
    }
  }
  return out
}
/** Balconies along the whole sunny side: 1.3 m deep, two of them pushed out further, with white rails, and screens between the flats. The
 *  aerial picture shows their plan. */
function balconies(out: Part, f: Face, L: number, fine: boolean) {
  const m = out.m,
    deep = 1.3,
    far = 1.95,
    slab: Paint = { mat: 'concrete', tint: '#a8a49b' },
    steel: Paint = { mat: 'paint', tint: '#cfcfca' },
    out2: V2[] = [[7.5, 9.8], [12.0, 14.2]] // prettier-ignore
  for (const v of FLOORS) {
    f.block(m, 0.02, v - 0.24, L - 0.02, v - 0.03, 0, deep, slab)
    for (const [a, b] of out2) f.block(m, a, v - 0.24, b, v - 0.03, deep, far, slab)
    for (const [a, b, d] of [
      [0.05, 7.5, deep],
      [7.5, 9.8, far],
      [9.8, 12, deep],
      [12, 14.2, far],
      [14.2, L - 0.05, deep],
    ])
      // prettier-ignore
      if (fine) rails(m, f, a, b, d === far ? deep : 0.05, d - 0.02, v - 0.03, 1.08, steel, fine, 0.13)
      else f.panel(m, a, v + 0.95, b, v + 1.05, d, steel)
    if (fine) for (const u of [3.0, 5.6, 7.5, 9.8, 12.0, 14.2]) f.block(m, u - 0.03, v, u + 0.03, v + 2.05, 0.02, deep - 0.1, PALE)
  }
  for (const [a, b] of out2) for (const u of [a + 0.05, b - 0.05]) f.block(m, u - 0.05, 0.5, u + 0.05, 10.2, far - 0.12, far - 0.02, steel)
  for (const u of [0.1, 3.0, 5.6, 10.9, L - 0.1]) f.block(m, u - 0.05, 0.5, u + 0.05, 10.2, deep - 0.12, deep - 0.02, steel)
}
