// The youth hostel on the lake, Bismarckallee 31: two brick wings with tiled roofs, a tower with a tent of zinc, and the older plastered house
// behind them. The glass hall and the western twin of the front wing stand in the next block.
//
// MEASURED: outlines, eaves and ridges from the survey; the north front flat from three frames of the ride of 29 August 2025 and, as its
// twin, from the Commons photo of 21 May 2023: about 10 cm along the street, 20 cm in height. The round window and the one below it in the
// east gable come from four frames. The west wall is read from the Commons photo, 30 cm. GUESSED: the walls to the yard and to
// Richard-Schirrmann-Weg, the tower and the plastered house, in the same windows and storeys.
import { type Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, lathe, tube } from '../../../../../kit/shapes.ts'
import type { SurveyBuilding } from '../../../../../kit/types.ts'
import { BARE, bump, clinker, foot, house, line, overhang, pipe, rect, skin, type Grid } from './fronts.ts'
import { PLAN } from './plan-west.ts'
import { flat, hang, lintels, seams, solar, walls } from './west-waende.ts'

const Z = 56.8,
  TINT = '#654743',
  BRICK = clinker(TINT),
  SIDE = clinker('#533b37'),
  BLUE: Paint = { mat: 'paint', tint: '#64799c' },
  TILES: Paint = { mat: 'roof-tile', tint: '#614640' },
  EDGE: Paint = { mat: 'metal', tint: '#4d5153' },
  STEEL: Paint = { mat: 'paint', tint: '#7d8285' },
  GREY: Paint = { mat: 'paint', tint: '#83898c' },
  LEAD: Paint = { mat: 'metal', tint: '#8f979c' }

/** The window of the whole house: two narrow leaves either side of a broad blue post, each with a fixed light below and a small one on top. */
const pair = (h = 2.8, w = 1.68): Grid => {
  const leaf = (w - 0.26) / 2,
    col: Grid['cols'][number] = h > 2 ? [leaf, [[h * 0.37, 'glass'], [0, 'glass'], [h * 0.16, 'glass']]] : [leaf, [[0, 'glass'], [h * 0.26, 'glass']]] // prettier-ignore
  return {
    w,
    h,
    cols: [col, [0.26, [[0, 'solid']]], col],
    frame: BLUE,
    fill: BLUE,
    e: 0.075,
    deep: 0.11,
    side: SIDE,
    sill: BLUE,
    ledge: [0.05, 0.05, 0.04],
    room: 'home',
    seed: h,
  }
}
const slim = (w: number, h: number, door = false): Grid => ({
  w,
  h,
  cols: [[w, door ? [[h - 0.45, 'leaf'], [0, 'glass']] : h > 2 ? [[h * 0.37, 'glass'], [0, 'glass'], [h * 0.16, 'glass']] : [[0, 'glass'], [h * 0.26, 'glass']]]], // prettier-ignore
  frame: BLUE,
  e: 0.085,
  deep: 0.11,
  side: SIDE,
  sill: BLUE,
  ledge: [0.05, 0.05, 0.03],
  room: 'home',
  seed: w,
})

/** The survey puts the eaves of the eastern half 25 cm below those of the western one. In the photos they are one line, so both get the
 *  higher one, and the valley between the roofs starts at the wall. */
function even(p: SurveyBuilding): SurveyBuilding {
  const at = (x: number, y: number, z: number) =>
      x === 1066 && y === 10858 ? [1052, 10918, 6801] : x === 1310 && y === 9809 ? [1324, 9750, 6801] : [x, y, z === 6776 ? 6801 : z],
    ring = (w: number[]) => {
      const q: number[][] = []
      for (let i = 0; i < w.length; i += 3) q.push(at(w[i], w[i + 1], w[i + 2]))
      return q.filter((c, i) => String(c) !== String(q[(i + 1) % q.length])).flat()
    }
  return { ...p, walls: p.walls.map(ring).filter(w => w.length > 6), roofs: p.roofs.map(r => r.map(ring)) }
}
/** A balcony that swells out from the wall like a belly, with a railing of five tubes. */
function belly(out: Part, f: Face, v: number, fine: boolean) {
  const m = out.m,
    [c, half, deep] = [11.9, 3.5, 1.45],
    n = fine ? 14 : 6,
    edge = Array.from({ length: n + 1 }, (_, i): V2 => {
      const t = (i / n) * 2 - 1
      return [c + t * half, 0.78 + (deep - 0.78) * (1 - t * t)]
    }),
    ring: V2[] = [[c - half + 0.35, 0], ...edge, [c + half - 0.35, 0]],
    at = (q: V2, h: number): V3 => f.at(q[0], h, q[1]),
    slab: Paint = { mat: 'concrete', tint: '#9c978d' }
  m.paint(slab)
  m.face([...ring].reverse().map(q => at(q, v)))
  m.face(ring.map(q => at(q, v - 0.17)))
  for (let i = 0; i + 1 < ring.length; i++) m.face([at(ring[i], v - 0.17), at(ring[i + 1], v - 0.17), at(ring[i + 1], v), at(ring[i], v)])
  for (let i = 0; i + 1 < ring.length; i++)
    out.hit.face([at(ring[i], v - 0.17), at(ring[i + 1], v - 0.17), at(ring[i + 1], v + 1), at(ring[i], v + 1)], 'plain')
  const inner = ring.map((q, i): V2 =>
    i === 0 || i === ring.length - 1 ? [q[0] + (i ? -0.07 : 0.07), 0] : [c + (q[0] - c) * 0.985, q[1] - 0.06],
  )
  for (const h of fine ? [0.14, 0.38, 0.62, 0.86] : []) tube(m, inner.map(q => at(q, v + h)), 0.012, 5, STEEL) // prettier-ignore
  tube(m, inner.map(q => at(q, v + 1.12)), 0.024, fine ? 7 : 4, STEEL) // prettier-ignore
  if (!fine) return
  for (let i = 0; i < inner.length; i += i === 0 ? 1 : 2) tube(m, [at(inner[i], v), at(inner[i], v + 1.12)], 0.018, 5, STEEL)
  tube(m, [at(inner[inner.length - 2], v), at(inner[inner.length - 2], v + 1.12)], 0.018, 5, STEEL)
  out.stain('ledge', f, c - half, v - 0.95, c + half, v - 0.17, 0.5)
}

export function gaestehaus(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    edit = { ...BARE, style: 'house-brick', wall: BRICK, roof: TILES, eave: 0.3, verge: 0.1, gutter: '#4d5153', floors: 3 } as const,
    big = hang(pair(), fine),
    low = hang(pair(1.55), fine),
    small = hang(pair(1.6), fine),
    narrow = hang(slim(1.0, 1.75), fine),
    doors = hang(slim(0.95, 2.75, true), fine),
    [A, B, C]: V2[] = [[22.48, 111.97], [-0.33, 106.65], [5.56, 81.37]], // prettier-ignore
    [D, E]: V2[] = [[25.2, 100.29], [13.24, 97.5]], // prettier-ignore
    [F, G]: V2[] = [[17.25, 84.12], [14.42, 96.25]], // prettier-ignore
    ROWS = [3.66, 7.32]

  for (const [plan, open] of [
    [
      even(PLAN.bb546),
      [
        [A, B],
        [B, C],
      ],
    ],
    [
      even(PLAN.b96f3),
      [
        [A, B],
        [D, A],
        [E, D],
      ],
    ],
    [PLAN.bef70, [[F, G]]],
  ] as const)
    // prettier-ignore
    out.put(house(plan, { ...edit, win: { frame: '#64799c', w: 1.5, h: 1.6, sashes: 2 } }, open as never, fine), [0, 0, 0])

  // the front to the lake
  {
    const { f, L } = line(A, B, Z),
      list: Opening[] = [
        ...big([2.6, 6.1, 17.82, 21.32], ROWS),
        ...low([2.6, 6.1, 10.1, 13.7, 17.82, 21.32], [1.3]),
        ...doors([10.2, 13.7], [3.55, 7.2]),
      ]
    skin(out, f, rect(0, -0.2, L, 11.15), BRICK, list, fine)
    bump(out, f, 0, -0.2, L, 11.15)
    belly(out, f, 3.5, fine)
    belly(out, f, 7.15, fine)
    tube(m, [f.at(11.9, 1, 1.3), f.at(11.9, 6.98, 1.3)], 0.04, fine ? 8 : 4, GREY)
    overhang(out, [A, B], Z + 11.21, 0.3, 0.32, EDGE, fine, EDGE, EDGE)
    if (fine) {
      foot(out, f, L)
      lintels(out, f, 1.68, [2.6, 6.1, 17.82, 21.32], [6.46, 10.12], '#5b403b')
      lintels(out, f, 1.68, [2.6, 6.1, 10.1, 13.7, 17.82, 21.32], [2.85], '#5b403b')
      lintels(out, f, 0.95, [10.2, 13.7], [6.3, 9.95], '#5b403b')
      for (const u of [0.22, L - 0.35]) pipe(out, f, u, 11.0, 1.15, 0.36, GREY)
      // a banner between the right-hand windows, without words
      f.block(m, 18.82, 4.86, 20.28, 8.5, 0.05, 0.07, { mat: 'paint', tint: '#d9d6cd' })
      f.panel(m, 18.82, 7.1, 20.28, 7.75, 0.075, { mat: 'paint', tint: '#b8683a' })
      f.panel(m, 18.82, 4.86, 20.28, 5.05, 0.075, { mat: 'paint', tint: '#b8683a' })
      for (const v of [4.86, 8.5]) f.block(m, 18.78, v - 0.02, 20.32, v + 0.02, 0, 0.09, STEEL)
    }
  }
  // the long west wall; behind u 13.6 the glass hall of the next block stands against its lower half
  {
    const { f, L } = line(B, C, Z),
      list = [...big([7.5], ROWS), ...low([7.5, 11.7], [1.3]), ...small([11.7, 19.3, 23.2], [8.5]), ...narrow([15.5], [8.35])]
    skin(out, f, rect(0, -0.2, L, 11.15), BRICK, list, fine)
    bump(out, f, 0, -0.2, L, 11.15)
    overhang(out, [B, C], Z + 11.2, 0.3, 0.33, EDGE, fine, EDGE, EDGE)
    solar(m, f, 7.3, 24.4, 1.25, 2.75, 11.2, 0.32, 1, fine)
    solar(m, f, 14, 24.3, 2.85, 4.4, 11.2, 0.32, 1, fine)
    if (fine) {
      foot(out, f, L)
      lintels(out, f, 1.68, [7.5], [6.46, 10.12], '#5b403b')
      pipe(out, f, 14.15, 11.0, 1.15, 0.36, GREY)
    }
  }
  // the gable to the east, with its round window
  {
    const { f, L } = line(D, A, Z),
      eye = (): Opening => {
        const p = new Part(),
          g = new Face([0, 0, 0], [0, -1, 0]),
          r = 0.5,
          ring = (k: number, d: number) => Array.from({ length: 20 }, (_, i): V3 => g.at(Math.cos((i / 10) * Math.PI) * k, Math.sin((i / 10) * Math.PI) * k, d)) // prettier-ignore
        p.m.paint(SIDE)
        const [o, i, q] = [ring(r, 0), ring(r, -0.1), ring(r - 0.09, -0.1)]
        for (let k = 0; k < 20; k++) {
          const j = (k + 1) % 20
          p.m.face([o[j], o[k], i[k], i[j]], SIDE)
          p.m.face([i[k], i[j], q[j], q[k]], BLUE)
        }
        p.m.face(ring(r - 0.05, -0.12), { mat: 'lacquer', tint: '#5d6b78' })
        return { u: L / 2, v: 12.15, part: p, ring: (f, u, v) => Array.from({ length: 20 }, (_, k): V3 => f.at(u + Math.cos((k / 10) * Math.PI) * r, v + Math.sin((k / 10) * Math.PI) * r, 0)) } // prettier-ignore
      }
    const list = [...big([L / 2], ROWS), ...low([L / 2], [1.3]), ...(fine ? [eye()] : [])]
    skin(out, f, [[0, -0.2], [L, -0.2], [L, 11.2], [L / 2, 13.42], [0, 11.2]], BRICK, list, fine) // prettier-ignore
    bump(out, f, 0, -0.2, L, 10.96)
    if (!fine) f.panel(m, L / 2 - 0.45, 11.7, L / 2 + 0.45, 12.6, 0.03, { mat: 'lacquer', tint: '#5d6b78' })
    if (fine) {
      foot(out, f, L)
      lintels(out, f, 1.68, [L / 2], [6.46, 10.12], '#5b403b')
      const g = f
      for (let k = 0; k < 18; k++) {
        // a ring of upright bricks round it
        const a = (k / 18) * Math.PI * 2,
          b = ((k + 1) / 18) * Math.PI * 2,
          q = (r: number, t: number) => g.at(L / 2 + Math.cos(t) * r, 12.15 + Math.sin(t) * r, 0.006)
        m.face([q(0.5, a), q(0.66, a), q(0.66, b), q(0.5, b)], clinker(k % 2 ? '#5b403b' : '#553b37', true))
      }
    }
  }
  // the two walls to the garden
  {
    const { f, L } = line(E, D, Z),
      at = [3.3, 7.0, 10.4]
    skin(out, f, rect(0, -0.2, L, 11.2), BRICK, [...big(at, ROWS), ...low(at, [1.3])], fine)
    bump(out, f, 0, -0.2, L, 11)
    overhang(out, [E, D], Z + 11.21, 0.3, 0.37, EDGE, fine, EDGE, EDGE)
    solar(m, f, 3.0, 11.9, 0.7, 3.9, 11.21, 0.37, 2, fine)
    if (fine) {
      foot(out, f, L)
      lintels(out, f, 1.68, at, [6.46, 10.12], '#5b403b')
      pipe(out, f, L - 0.3, 10.8, 1.1, 0.36, GREY)
    }
  }
  {
    const { f, L } = line(F, G, Z),
      at = [1.9, 5.1, 8.3, 11.0]
    skin(out, f, rect(0, -0.2, L, 10.95), BRICK, [...big(at, ROWS), ...low(at, [1.3])], fine)
    bump(out, f, 0, -0.2, L, 10.95)
    overhang(out, [F, G], Z + 10.92, 0.3, 0.38, EDGE, fine, EDGE, EDGE)
    solar(m, f, 3.9, 13.1, 0.75, 5.2, 10.95, 0.35, 3, fine)
    if (fine) {
      foot(out, f, L)
      lintels(out, f, 1.68, at, [6.46, 10.12], '#5b403b')
      pipe(out, f, 0.3, 10.8, 1.1, 0.36, GREY)
    }
  }
  out.put(link(fine), [0, 0, 0])
  out.put(tower(fine), [0, 0, 0])
  return out
}

/** The low glass joint between the wing and the tower. */
function link(fine: boolean): Part {
  const out = new Part(),
    ring: V2[] = [[16.4, 83.9], [17.0, 81.3], [17.9, 81.8], [18.5, 80.5], [11.4, 77.4], [10.3, 76.9], [9.9, 77.6], [10.9, 78.1], [9.8, 82.4], [11.0, 82.7]], // prettier-ignore
    glass = (w: number): Grid => ({
      w,
      h: 9,
      cols: Array.from({ length: Math.round(w / 0.85) }, () => [0, [[2.6, 'glass'], [0.5, 'solid'], [2.6, 'glass'], [0.5, 'solid'], [0, 'glass']]] as Grid['cols'][number]), // prettier-ignore
      frame: BLUE,
      fill: { mat: 'paint', tint: '#56698a' },
      e: 0.08,
      deep: 0.06,
      side: SIDE,
      room: 'hall',
    }),
    pane = (_: Face, L: number) => hang(glass(L - 0.3), fine)([L / 2], [1.1])
  walls(out, ring, Z, -0.2, 10.5, BRICK, fine, {
    0: { list: pane },
    3: { off: true },
    4: { off: true },
    7: { list: pane },
    9: { off: true },
  })
  flat(out, ring, Z + 10.45, { deck: { mat: 'roof-flat', tint: '#8a8a84' }, rim: LEAD, h: 0.12, w: 0.25 }, fine)
  return out
}
/** The tower at the back: four storeys of brick under a tent of zinc whose point is 72.4 m above the sea. */
function tower(fine: boolean): Part {
  const out = new Part(),
    ring: V2[] = [[18.54, 80.52], [22.1, 73.87], [14.69, 69.93], [11.43, 77.43]], // prettier-ignore
    big = hang(pair(), fine),
    low = hang(pair(1.55), fine),
    top = hang(pair(1.0), fine),
    door = hang({ ...slim(1.5, 2.3, true), cols: [[0.55, [[0, 'glass']]], [0, [[0, 'leaf']]]], sill: null, room: 'hall' }, fine), // prettier-ignore
    side = (_: Face, L: number): Opening[] => [
      ...big([L / 2 - 1.8, L / 2 + 1.8], [3.66, 7.32]),
      ...top([L / 2 - 1.8, L / 2 + 1.8], [11.45]),
    ]
  walls(out, ring, Z, -0.2, 13.4, BRICK, fine, {
    0: { list: (f, L) => [...side(f, L), ...low([L / 2 - 1.8, L / 2 + 1.8], [1.3])] },
    1: {
      list: (f, L) => [...side(f, L), ...low([L / 2 - 1.8], [1.3]), ...door([L / 2 + 1.8], [0.95])],
      more(f, L) {
        f.block(out.m, L / 2 + 0.7, 3.32, L / 2 + 2.9, 3.4, 0, 1.15, LEAD)
        f.block(out.m, L / 2 + 0.8, 0.2, L / 2 + 2.8, 0.95, 0, 0.9, { mat: 'concrete', tint: '#8c8a84' })
      },
    },
    2: { low: 10.5 },
    3: { low: 10.3 },
  })
  const eave = Z + 13.45,
    tip: V3 = [16.65, 75.55, 72.45],
    c: V2 = [16.65, 75.55],
    wide = ring.map(([x, y]): V2 => [c[0] + (x - c[0]) * 1.06, c[1] + (y - c[1]) * 1.06])
  for (let i = 0; i < 4; i++) {
    const [a, b] = [wide[(i + 1) % 4], wide[i]],
      [p, q]: V3[] = [[a[0], a[1], eave], [b[0], b[1], eave]] // prettier-ignore
    out.m.face([p, q, tip], LEAD)
    out.m.face([[a[0], a[1], eave - 0.14], [b[0], b[1], eave - 0.14], q, p], EDGE) // prettier-ignore
    if (fine) seams(out.m, [p, q, tip], p, q, 0.6, LEAD)
  }
  out.m.face(wide.map(([x, y]): V3 => [x, y, eave - 0.14]), EDGE) // prettier-ignore
  return out
}

/** The older house behind: pale render, red tiles. */
export function altbau(fine: boolean): Part {
  const out = new Part()
  out.put(
    house(
      PLAN.b54fa,
      {
        ...BARE,
        style: 'house-plaster',
        wall: { mat: 'plaster', tint: '#bcb5ab' },
        base: { mat: 'plaster', tint: '#8f8b85' },
        baseH: 0.7,
        roof: { mat: 'roof-tile', tint: '#7c4d3e' },
        eave: 0.45,
        verge: 0.15,
        gutter: '#8d9295',
        floors: 3,
        surround: 'sill',
        win: { frame: '#dfe0dd', w: 1.15, h: 1.45, sashes: 2, transom: 0, bars: [1, 1] },
      },
      [],
      fine,
    ),
    [0, 0, 0],
  )
  const { f } = line([6, 60.3], [16.8, 65], Z)
  solar(out.m, f, 0.4, 6.2, 0.6, 4.9, 10.95, 0.42, 3, fine)
  // two round chimneys of steel on the far slope
  for (const [x, y] of [[1.5, 70.0], [6.0, 72.2]]) // prettier-ignore
    lathe(out.m, [x, y, 68.2], [[0.36, 0], [0.36, 2.9], [0.42, 2.9], [0.42, 3.0], [0.3, 3.05]], fine ? 14 : 6, { mat: 'metal', tint: '#a9adae' }) // prettier-ignore
  return out
}
