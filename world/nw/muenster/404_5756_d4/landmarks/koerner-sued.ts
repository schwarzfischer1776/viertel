// Körnerstraße 23 and 25, south of the black clinker house: a red brick house of the 1930s with a rendered foot and white surrounds, and a
// taller brown one of about 1975 with brown window frames, slits for the stairs and boxes of beige concrete for balconies.
//
// MEASURED: outlines from the survey; roofs, dormers, chimneys and the steps at the back from the surface model (1 m) and the aerial picture.
// The survey draws the roof of no. 23 flatter than it is. Both fronts were laid flat from one frame of the ride of 8 February 2017 (s17a/0):
// 10 cm along the street, 15 cm in height. Balcony, canopy and dormer were found by following that frame to their corners.
// GUESSED, because no free photo shows them: everything at the back except its outline, the second floor of no. 25 behind its balcony, its
// top balcony (the surface model and the aerial picture show that there is one), the faces of its dormers, and what lies in the dark opening
// at the foot of no. 23.
import type { Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'
import {
  bar,
  bump,
  chimney,
  clinker,
  cove,
  dormerLean,
  fan,
  flank,
  foot,
  gap,
  gridAt,
  letters,
  line,
  pipe,
  plate,
  recess,
  rect,
  roofWindow,
  skin,
  windows,
  type Slope,
} from './fronts.ts'
import { Z } from './koerner-blumen.ts'
import { balconies, bay, GUTTER, steps } from './koerner-reihe.ts'
import { border, plaster, sash, WHITE } from './haus.ts'
import { box } from './plain.ts'

/** A wall with its openings, something to bump into and the dirt at its foot. */
function wall(out: Part, a: V2, b: V2, top: readonly V2[], p: Paint, list: readonly Opening[], fine: boolean) {
  const { f, L } = line(a, b, Z)
  skin(out, f, [[0, -0.8], [L, -0.8], ...top.map(([u, v]): V2 => [u < 0 ? L : u, v])], p, list, fine, 0, 0.15) // prettier-ignore
  bump(out, f, 0, -0.8, L, 6)
  if (fine) foot(out, f, L, 0.4)
  return { f, L }
}
const DARK: Paint = { mat: 'plain', tint: '#1c1d1f' },
  SLATE: Paint = { mat: 'paint', tint: '#4a4b4d' },
  STEP: Paint = { mat: 'concrete', tint: '#7d7c77' }

// ---- no. 23
export function no23(fine: boolean) {
  const out = new Part(),
    m = out.m,
    BRICK = clinker('#905c4d'),
    CREAM: Paint = { mat: 'paint', tint: '#d3ccbc' },
    RENDER = plaster('#a69474'),
    TILE: Paint = { mat: 'roof-tile', tint: '#5a4f4b' },
    A: V2 = [205.38, 21.73],
    B: V2 = [205.76, 12.94],
    FOOT = 2.47,
    LOW = 10.28,
    OVER = 0.55,
    RIDGE: V2 = [-5.85, 16.7],
    { f, L } = line(A, B, Z),
    AXES = [1.5, 3.68, 5.87, 7.19],
    WHITER: Paint = { mat: 'paint', tint: WHITE },
    slim = [81, 82, 83].map(s => windows(sash(1.14, 1.42, BRICK, { deep: 0.2, e: 0.085, sill: SLATE, ledge: [0.05, 0.05, 0.05], seed: s }), fine)), // prettier-ignore
    boxed = [84, 85].map(s => windows(sash(1.14, 1.42, BRICK, { deep: 0.2, e: 0.085, sill: SLATE, ledge: [0.05, 0.05, 0.05], shutter: '#a9aaa5', seed: s }), fine)), // prettier-ignore
    framed = [86, 87].map(s => windows(sash(1.16, 1.72, CREAM, { deep: 0.24, e: 0.085, sill: null, shutter: '#bdbcb4', seed: s }), fine)),
    // the shutters as they stood that day
    DOWN = [
      [0, 0.95, 0.97, 1],
      [0, 1, 0.1, 0.1],
    ],
    OPEN = [0.06, 0.4, 1.76, 2.4] as const,
    CELLAR = [[5.25, 0.52, 5.98, 1.38], [7.0, 0.52, 7.88, 1.36]] as const // prettier-ignore
  skin(out, f, rect(0, -0.8, L, FOOT), RENDER, [gap(...OPEN), ...CELLAR.map(([a, b, c, d]) => gap(a, b, c, d))], fine, 0, 0.2)
  skin(out, f, rect(0, FOOT, L, 10.9), BRICK, AXES.flatMap((u, i) => [framed[i % 2](u, 2.74, DOWN[0][i]), i ? boxed[i % 2](u, 5.83, DOWN[1][i]) : slim[0](u, 5.83), slim[i % 3](u, 8.64)]), fine, 0, 0.1) // prettier-ignore
  bump(out, f, 0, -0.8, L, 6)
  // the foot: a pale ledge below the windows, and a post beside the dark opening
  f.block(m, 0.02, FOOT, L - 0.06, 2.68, 0, 0.1, CREAM)
  if (fine) f.block(m, 0.02, 2.68, L - 0.06, 2.73, 0, 0.13, CREAM)
  const yardDoor = recess(out, f, ...OPEN, 0.7, plaster('#8f8b82'), STEP),
    PANEL: Paint = { mat: 'paint', tint: '#7b7e7d' }
  // flat sheets without edges: at this depth the sun would draw a bright line along every one of them
  box(m, f, -0.15, 1.95, -1.3, -0.72, 0.1, 2.44, DARK, DARK, 0)
  yardDoor.panel(m, 0, 0, 1.7, 2, 0.01, { mat: 'paint', tint: '#66696a' })
  yardDoor.panel(m, 0.06, 0.03, 0.72, 1.93, 0.02, PANEL)
  yardDoor.panel(m, 0.79, 0.03, 1.64, 1.93, 0.02, PANEL)
  if (fine) yardDoor.block(m, 1.52, 0.95, 1.55, 1.1, 0.02, 0.06, SLATE)
  for (const [u0, v0, u1, v1] of CELLAR) {
    const g = recess(out, f, u0, v0, u1, v1, 0.28, CREAM, STEP)
    g.panel(m, 0, 0, u1 - u0, v1 - v0, 0.01, DARK)
    if (fine) for (const u of steps(0.06, u1 - u0 - 0.06, 0.13)) bar(m, g, [u, 0], [u, v1 - v0], 0.016, 0.03, 0.046, SLATE)
  }
  if (fine) {
    foot(out, f, L, 0.5)
    f.block(m, 1.76, -0.3, 2.18, FOOT, 0, 0.025, CREAM)
    AXES.forEach((u, i) => {
      border(m, f, u - 0.58, 2.74, u + 0.58, 4.46, 0.1, CREAM, 0.03, 0)
      fan(m, f, u - 0.62, u + 0.62, 4.72, 5.02, 0.12, 0.006, '#905c4d')
      if (i) f.block(m, u - 0.57, 7.08, u + 0.57, 7.25, -0.06, 0.012, WHITER)
    })
    f.block(m, AXES[2] + 0.66, 2.74, AXES[3] - 0.66, 4.56, 0, 0.03, CREAM)
    // a grey cupboard for the meters
    f.block(m, 3.25, 0.3, 4.05, 1.4, 0, 0.07, { mat: 'paint', tint: '#5f6a6f' })
    f.block(m, 3.22, 1.4, 4.08, 1.43, 0, 0.1)
    f.block(m, 3.9, 0.85, 3.93, 0.97, 0.07, 0.09, SLATE)
  }
  // ---- the roof, steep to the street, with a long dormer hung with pale slates; behind, one shallow slope over the full width
  const [r, top] = RIDGE,
    tan = (top - LOW) / (OVER - r),
    s: Slope = { at: 0, eave: LOW + OVER * tan + 0.1, tan },
    SHINGLE: Paint = { mat: 'roof-tile', tint: '#85837a' },
    FELT: Paint = { mat: 'paint', tint: '#47484b' },
    WOOD: Paint = { mat: 'paint', tint: '#a59c87' },
    peep = [88, 89].map(k => windows(sash(0.82, 0.86, WOOD, { deep: 0.1, sill: null, seed: k }), fine)),
    LIGHTS = [3.6, 5.13, 6.66, 8.1]
  cove(out, f, [[0, 0], [L, 0]], 10.6, LOW - 0.04, OVER, plaster('#3d3a37'), fine, GUTTER, 0.2) // prettier-ignore
  plate(m, f, [[0, OVER, LOW], [L, OVER, LOW], [L, r, top], [0, r, top]], TILE, GUTTER, fine) // prettier-ignore
  plate(m, f, [[L, -8.6, 13.95], [0, -8.6, 13.95], [0, r, top], [L, r, top]], TILE, GUTTER, fine) // prettier-ignore
  plate(m, f, [[L, -12.2, 12.15], [0, -12.2, 12.15], [0, -8.6, 13.95], [L, -8.6, 13.95]], TILE, GUTTER, fine) // prettier-ignore
  const D = -0.33
  dormerLean(out, f, s, { u0: 2.74, u1: L - 0.02, v0: s.eave - D * tan, v1: 12.68, rise: 0.48, front: SHINGLE, cheek: SHINGLE, tile: TILE, soffit: FELT, over: 0.3, list: LIGHTS.map((u, i) => peep[i % 2](u, 11.56)), gutter: GUTTER }, fine) // prettier-ignore
  if (fine) {
    const g = new Face(f.at(0, 0, D), f.n, f.t)
    for (const u of LIGHTS) border(m, g, u - 0.41, 11.56, u + 0.41, 12.42, 0.1, WOOD, 0.02, 0.02)
    // the gutter empties through a swan neck into the corner beside no. 25
    const zinc: Paint = { mat: 'paint', tint: '#6f767a' }
    tube(m, [f.at(8.1, LOW - 0.02, OVER + 0.06), f.at(8.12, LOW - 0.2, OVER + 0.04), f.at(8.3, LOW - 0.42, 0.36), f.at(8.66, LOW - 0.6, 0.1), f.at(8.7, LOW - 0.8, 0.07), f.at(8.7, 0.3, 0.07)], 0.045, 8, zinc, true) // prettier-ignore
    tube(m, [f.at(0, top + 0.12, r), f.at(L, top + 0.12, r)], 0.095, 6, { mat: 'roof-tile', tint: '#5a4f4b', k: 0.88 }, true)
  }
  const c = f.at(4.05, 0, -4.7)
  chimney(out, c[0], c[1], Z + 14.5, Z + 17.3, 0.95, 0.8, 0, clinker('#7a5045'), fine ? 2 : 0)
  // ---- the gable above no. 21, and the back
  const N: V2 = [217.27, 22.16],
    S: V2 = [217.57, 13.5]
  wall(out, N, A, [[-1, 10.8], [11.9 + r, top], [3.3, 13.95], [0, 12.25]], BRICK, [], false) // prettier-ignore
  const rear = [90, 91].map(k => windows(sash(1.2, 1.4, BRICK, { deep: 0.16, sill: STEP, seed: k }), fine)),
    glass = windows(sash(1.7, 2.15, BRICK, { deep: 0.14, sill: null, sashes: [0.5, 0.5], seed: 92 }), fine),
    y = wall(out, S, N, [[-1, 12.3], [0, 12.3]], BRICK, fine ? [...[2.9, 5.8, 8.6].flatMap((v, i) => [5.5, 7.5].map((u, k) => rear[(i + k) % 2](u, v))), glass(2.2, 7.9), ...[2.2, 5.5, 7.5].map((u, i) => rear[i % 2](u, 10.6))] : [], fine) // prettier-ignore
  bay(out, y.f, [0.3, 4.1, 1.6], [[4.1, 7.68], [0.3, 7.68]], plaster('#a9a499'), fine ? [rear[0](1.25, 2.9), rear[1](3.15, 2.9), rear[1](1.25, 5.8), rear[0](3.15, 5.8)] : [], fine) // prettier-ignore
  m.face([y.f.at(0.3, 7.68, 1.6), y.f.at(4.1, 7.68, 1.6), y.f.at(4.1, 7.68, 0), y.f.at(0.3, 7.68, 0)], {
    mat: 'roof-flat',
    tint: '#85847e',
  })
  if (fine) balconies(out, y.f, [0.45, 3.95, 1.29], [7.87], true)
  return out
}

// ---- no. 25
const BEIGE: Paint = { mat: 'paint', tint: '#b8ad95' }
/** A balcony as a box of concrete: closed to the street, panels of sheet metal at its ends. `v` is the underside of its slab. */
function crate(out: Part, f: Face, [u0, u1, D]: readonly [number, number, number], v: number, fine: boolean) {
  const m = out.m,
    rim: Paint = { mat: 'paint', tint: '#938b7a' }
  f.block(m, u0, v, u1, v + 0.22, 0, D - 0.12, BEIGE)
  box(m, f, u0, u1, D - 0.12, D, v, v + 1.1, BEIGE, BEIGE, 0)
  if (!fine) return
  f.block(out.hit, u0, v, u1, v + 1.2, D - 0.12, D, 'plain')
  for (const side of ['left', 'right'] as const) {
    const g = flank(f, side === 'left' ? u0 : u1, 0, D - 0.12, side).f,
      [a, b] = [0.06, D - 0.2]
    g.block(m, a, v + 0.34, b, v + 0.97, -0.06, -0.03, BEIGE)
    m.face([g.at(b, v + 0.34, -0.06), g.at(a, v + 0.34, -0.06), g.at(a, v + 0.97, -0.06), g.at(b, v + 0.97, -0.06)], BEIGE)
    g.block(m, a, v + 0.22, b, v + 0.27, -0.07, 0.015, BEIGE)
    bar(m, g, [0, v + 1.1], [D - 0.12, v + 1.1], 0.045, -0.07, -0.02, BEIGE)
    for (const u of [a, b]) bar(m, g, [u, v + 0.22], [u, v + 1.1], 0.03, -0.075, -0.06, rim)
  }
}
export function no25sued(fine: boolean) {
  const out = new Part(),
    m = out.m,
    BRICK = clinker('#7f6153'),
    BROWN = '#41332c',
    FRAME: Paint = { mat: 'paint', tint: BROWN },
    TILE: Paint = { mat: 'roof-tile', tint: '#4c5053' },
    SHEET: Paint = { mat: 'paint', tint: '#6d7376' },
    PEBBLES: Paint = { mat: 'roof-flat', tint: '#a3a797' },
    // its front stands 15 cm before both neighbours and ends short of the boundary, where the downpipe runs in the corner
    A: V2 = [205.61, 12.93],
    B: V2 = [205.986, 4.358],
    N: V2 = [217.57, 13.47],
    S: V2 = [217.72, 3.44],
    LOW = 13.4,
    OVER = 0.2,
    TOP = 19.3,
    R = -6.1,
    W = 8.91,
    look = { frame: BROWN, e: 0.08, deep: 0.16, sill: SLATE, ledge: [0.05, 0.05, 0.03] as [number, number, number] },
    at = (w: number, h: number, seed: number, more: object = {}) => windows(sash(w, h, BRICK, { ...look, seed, ...more }), fine),
    slit = at(2.42, 0.72, 101, { room: 'hall' }),
    small = at(1.0, 1.32, 102),
    DOOR = [0.55, 0.57, 2.9, 3.04] as const,
    GRATE = [3.5, 0.55, 5.72, 1.45] as const,
    { f, L } = wall(out, A, B, [[-1, LOW + 0.3], [0, LOW + 0.3]], BRICK, [
        gap(...DOOR),
        gap(...GRATE),
        ...[5.36, 8.21, 11.13].map(v => slit(1.67, v)),
        ...[5.25, 8.13, 11.0].map(v => small(4.35, v)),
        at(1.53, 1.3, 103, { sashes: [0.5, 0.5] })(4.37, 2.47),
        at(1.58, 1.28, 104, { sashes: [0.56, 0.44] })(7.19, 2.48),
        at(2.17, 1.3, 105, { sashes: [0.62, 0.38] })(6.87, 5.23),
        ...[7.13, 10.0].map(v => at(2.2, 2.15, 106, { sashes: [0.58, 0.42], sill: null })(6.95, v)),
      ], fine) // prettier-ignore
  for (const [u, side] of [[0, 'left'], [L, 'right']] as const) skin(out, flank(f, u, -0.15, 0, side).f, rect(0, -0.8, 0.15, LOW + 0.25), BRICK, [], false, 0, 0) // prettier-ignore
  m.face([f.at(L, -0.8, -0.16), f.at(W + 0.25, -0.8, -0.16), f.at(W + 0.25, LOW + 0.4, -0.16), f.at(L, LOW + 0.4, -0.16)], BRICK)
  // ---- the door, dark and glazed, with the letter boxes in its fixed half
  const back = recess(out, f, ...DOOR, 0.3, FRAME, STEP),
    entry = gridAt({ w: 2.35, h: 2.47, cols: [[1.12, [[0.92, 'solid'], [1.1, 'glass'], [0, 'glass']]], [0, [[2.02, 'leaf'], [0, 'glass']]]], frame: FRAME, fill: { mat: 'paint', tint: '#56514b' }, door: FRAME, side: FRAME, deep: 0.01, e: 0.1, room: 'hall', hand: -1 }, fine)(0, 0) // prettier-ignore
  back.panel(m, -0.1, -0.1, 2.45, 2.57, -0.5, DARK)
  out.on(back, entry.part, 0, 0, 0.02)
  // ---- its canopy: a box of beige concrete under a sloping sheet
  const [U0, U1, C, V0, V1, V2_] = [0.5, 2.95, 0.6, 3.05, 3.62, 3.9],
    lid: Paint = { mat: 'paint', tint: '#7b8285' }
  f.block(m, U0, V0, U1, V1, 0, C, BEIGE)
  plate(m, f, [[U0 - 0.04, C + 0.05, V1], [U1 + 0.04, C + 0.05, V1], [U1 + 0.04, 0, V2_], [U0 - 0.04, 0, V2_]], lid, lid, fine, 0.04) // prettier-ignore
  m.face([f.at(U0, V1, 0), f.at(U0, V1, C), f.at(U0, V2_, 0)], lid)
  m.face([f.at(U1, V1, C), f.at(U1, V1, 0), f.at(U1, V2_, 0)], lid)
  for (const v of [6.87, 9.74]) crate(out, f, [5.75, 8.2, 1.45], v, fine)
  const grate = recess(out, f, ...GRATE, 0.16, FRAME, STEP)
  grate.panel(m, 0, 0, GRATE[2] - GRATE[0], GRATE[3] - GRATE[1], 0.01, DARK)
  if (fine) {
    for (let i = 0; i < 5; i++) back.panel(m, 0.2, 0.2 + i * 0.13, 0.94, 0.29 + i * 0.13, 0.045, { mat: 'paint', tint: '#5f5a54' })
    f.block(m, DOOR[0] - 0.05, -0.2, DOOR[2] + 0.05, DOOR[1], -0.04, 0.06, STEP)
    for (const u of steps(0.05, GRATE[2] - GRATE[0] - 0.05, 0.1)) bar(m, grate, [u, 0], [u, GRATE[3] - GRATE[1]], 0.04, 0.1, 0.12, { mat: 'paint', tint: '#4d4a47' }) // prettier-ignore
    for (const v of [0.03, GRATE[3] - GRATE[1] - 0.03]) bar(m, grate, [0, v], [GRATE[2] - GRATE[0], v], 0.05, 0.11, 0.14, FRAME)
    letters(out, f, 0.78, 3.32, 0.24, 0.2, '25', '#2f2b28', C + 0.01)
    // two steel doors before the meters, flush with the bricks
    const steel: Paint = { mat: 'paint', tint: '#69747a' }
    for (const [a, b] of [
      [5.95, 7.16],
      [7.19, 8.38],
    ]) {
      // prettier-ignore
      f.block(m, a, 0.42, b, 1.47, 0, 0.03, steel)
      f.block(m, a + 0.05, 0.47, b - 0.05, 1.27, 0.03, 0.04, { mat: 'paint', tint: '#747f84' })
    }
    for (const u of [7.06, 7.27]) f.block(m, u - 0.03, 1.2, u + 0.03, 1.32, 0.04, 0.07, SLATE)
    f.block(m, 5.9, 1.47, 8.43, 1.5, 0, 0.05, steel)
    // a small red grille, and the downpipe beside the corner
    f.block(m, 8.14, 3.82, 8.34, 4.06, 0, 0.02, { mat: 'paint', tint: '#8f5146' })
    for (const u of [8.19, 8.24, 8.29]) f.block(m, u - 0.012, 3.86, u + 0.012, 4.02, 0.02, 0.022, DARK)
    pipe(out, new Face(f.at(0, 0, -0.15), f.n, f.t), 8.72, LOW, 0.55, OVER + 0.22)
  }
  // ---- the roof: steep slates from eave to eave, a flat dormer along both
  const tan = (TOP - LOW) / (OVER - R),
    BACK = -11.87,
    s: Slope = { at: 0, eave: LOW + OVER * tan + 0.1, tan }
  cove(out, f, [[0, 0], [W, 0]], LOW + 0.02, LOW - 0.04, OVER, SHEET, fine, GUTTER, 0.2) // prettier-ignore
  plate(m, f, [[0, OVER, LOW], [W, OVER, LOW], [W, R, TOP], [0, R, TOP]], TILE, GUTTER, fine) // prettier-ignore
  plate(m, f, [[W + 0.5, BACK - OVER, LOW], [-0.3, BACK - OVER, LOW], [0, R, TOP], [W, R, TOP]], TILE, GUTTER, fine) // prettier-ignore
  const yard = wall(out, S, N, [[-1, LOW + 0.3], [0, LOW + 0.3]], BRICK, fine ? [...[1.6, 4.4, 7.3, 10.15].map((v, i) => at(2.3, 2.1, 107 + i, { sill: null, sashes: [0.5, 0.5] })(3.6, v)), ...[2.2, 5.1, 8.0, 10.9].map((v, i) => at(1.3, 1.35, 111 + i)(8.1, v))] : [], fine), // prettier-ignore
    sb: Slope = { at: 0, eave: LOW + OVER * tan + 0.1, tan: (TOP - LOW) / (R - BACK + OVER) },
    light = [115, 116].map(k =>
      windows(sash(1.5, 0.92, SHEET, { frame: BROWN, sashes: [0.5, 0.5], deep: 0.05, sill: null, seed: k }), fine),
    ),
    flat = { rise: 0.02, front: SHEET, cheek: SHEET, tile: PEBBLES, soffit: SHEET, over: 0.1, v1: 15.72 }
  dormerLean(out, f, s, { ...flat, u0: 3.05, u1: W - 0.1, v0: s.eave + s.tan * 0.85, list: [4.2, 6.0, 7.75].map((u, i) => light[i % 2](u, 14.62)) }, fine) // prettier-ignore
  dormerLean(out, yard.f, sb, { ...flat, u0: 0.9, u1: 6.75, v0: sb.eave + sb.tan * 0.8, list: fine ? [2, 3.85, 5.7].map((u, i) => light[i % 2](u, 14.6)) : [] }, fine) // prettier-ignore
  // gables of brick, capped with sheet metal
  const cap = (g: { f: Face; L: number }, ring: readonly V2[]) => {
    if (fine) for (let i = 0; i + 1 < ring.length; i++) bar(m, g.f, [ring[i][0], ring[i][1] + 0.16], [ring[i + 1][0], ring[i + 1][1] + 0.16], 0.07, -0.26, 0.04, lid) // prettier-ignore
  }
  const g1 = wall(out, N, A, [[-1, LOW + 0.25], [11.8 + R, TOP + 0.1], [0, LOW + 0.25]], BRICK, [], false), // prettier-ignore
    g2 = wall(out, [206.16, 4.03], S, [[-1, LOW + 0.25], [-R - 0.17, TOP + 0.1], [0, LOW + 0.25]], BRICK, [], false) // prettier-ignore
  cap(g1, [[g1.L, LOW + 0.2], [g1.L + R, TOP], [0, LOW + 0.2]]) // prettier-ignore
  cap(g2, [[0, LOW + 0.2], [-R - 0.17, TOP], [g2.L, LOW + 0.2]]) // prettier-ignore
  const stack = clinker('#79594c')
  for (const [x, y, top, w, d] of [
    [211.4, 12.72, 19.9, 1.35, 0.5],
    [213.35, 12.72, 19.05, 1.4, 0.55],
    [211.25, 9.9, 20.1, 1.2, 0.75],
    [211.3, 4.3, 20.1, 0.8, 0.5],
    [212.45, 4.3, 20.1, 0.7, 0.5],
  ])
    // prettier-ignore
    chimney(out, x, y, Z + 17, Z + top, w, d, 0, stack, fine ? 2 : 0)
  // ---- balconies to the yard
  for (const v of fine ? [4.15, 7.05, 9.9] : [9.9]) crate(out, yard.f, [0.95, 6.35, 1.75], v, fine)
  if (!fine) return out
  for (const u of [1.0, 6.2]) yard.f.block(m, u, -0.3, u + 0.12, 9.9, 1.5, 1.62, BEIGE)
  tube(m, [f.at(0, TOP + 0.12, R), f.at(W, TOP + 0.12, R)], 0.095, 6, { mat: 'roof-tile', tint: '#4c5053', k: 0.88 }, true)
  roofWindow(out, f, 1.75, 0.45, s.eave, tan, 0.9, 1.1)
  roofWindow(out, f, 5.4, 3.7, s.eave, tan, 0.6, 0.9)
  return out
}
