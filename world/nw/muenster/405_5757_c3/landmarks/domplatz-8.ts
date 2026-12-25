// Domplatz 8, the Borromaeum: a neo-baroque seminary round a court of honour, dark red brick with sandstone.
// Middle: the bowed bay (domplatz-8-bay.ts) between two long wings; to the east a wing with a broader head towards the square.
// The west wing with its head and portal is Domplatz 9.
//
// Measured in free photos from the yard and from the square (see sources) and in the aerial picture. The survey was put right in
// three places: its eaves of 17.3 m are the upper edge of the steep slate storey (the gutter lies at 14.7 m), the ridges are
// 0.3 m lower, and the corner behind the west wing is missing in it altogether. The back of the house, its low annexes and the
// head of the east wing are on no free photo: outlines and heights from the survey, roofs from the aerial picture, windows guessed.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, tube } from '../../../../../kit/shapes.ts'
import { bay } from './domplatz-8-bay.ts'
import { at, bend, BRICK, course, dark, dormerOf, FLAT, FOOTZ, GREEN, headFront, HEADAXES, LEAD, plain, RIDGE, rounded, runs, slope, TOP, under, wing } from './domplatz-8-parts.ts' // prettier-ignore
import { SITE } from './domplatz-8-plan.ts'
import { site } from './markt-parts.ts'
import { sheet } from './rothenburg-plan.ts'

// ---- outline, counter-clockwise --------------------------------------------------------------------------------
const WEST: [V2, V2] = [[15.17, 3.51], [38.05, 3.68]], // prettier-ignore
  EAST: [V2, V2] = [[-22.59, 3.33], [0.31, 3.42]], // prettier-ignore
  SIDE: [V2, V2] = [[-21.3, -18.77], [-22.59, 3.33]], // prettier-ignore
  /** Head of the east wing: towards the yard, and its corners. */ HEAD: [V2, V2] = [[-19.23, -29.76], [-19.7, -18.72]], // prettier-ignore
  BACK: V2[] = [[-31.45, 11.84], [-31.12, 4.4], [-33.28, 4.29], [-32.74, -6.7], [-30.63, -6.59], [-30.04, -19.64], [-29.54, -30.8]] // prettier-ignore
const axes = (first: number, step: number, n: number) => Array.from({ length: n }, (_, i) => first + step * i)
const green = (n: number): Paint[] => Array.from({ length: n }, () => GREEN)

/** The long fronts round the yard. */
function wings(out: Part, fine: boolean) {
  wing(out, ...WEST, axes(1.22, 2.908, 8), fine, { dormers: green(8) })
  wing(out, ...EAST, axes(1.33, 2.908, 8), fine, { dormers: green(8) })
  wing(out, ...SIDE, axes(1.37, 2.79, 8), fine, { dormers: green(8) })
  // head of the east wing, as a plainer twin of the measured one opposite
  const { f, L } = sheet(...HEAD, 0),
    turn = rounded(HEAD[0], HEAD[1], SIDE[0], 0.7, fine ? 4 : 1)
  headFront(out, f, L / 2, L / 2 - 0.35, fine, { low: HEADAXES, bare: true })
  f.panel(out.m, 0, -1.2, 0.36, TOP, 0, BRICK)
  bend(out, [...turn, SIDE[0]], fine)
  for (const u of HEADAXES) out.on(f, dormerOf(GREEN, fine), L / 2 + u, 0, -0.28)
  course(out, [HEAD[0], ...turn, ...SIDE, [0.3, 3.42]], fine)
  runs(out, [HEAD[0], ...turn, [-21.32, -18.86]], fine, [...HEAD, [-21.32, -18.86]]) // prettier-ignore
  runs(out, [...SIDE, [0.3, 3.42]], fine)
  const west: V2[] = [[15.19, 3.51], WEST[1], [38.05, 2.98]]
  course(out, west, fine)
  runs(out, west, fine)
  if (!fine) return
  dark(out.m, [0.6, 3.4], [15, 3.4], TOP + 1, 1)
  for (const [a, b] of [WEST, EAST, SIDE, HEAD]) dark(out.m, a, b, TOP + 0.6)
}

/** Outer side and back: plain windows, the same cornice and slates. */
function rear(out: Part, fine: boolean) {
  const rows = [[0.9, 1.06, 2.02], [4.5, 1.06, 1.9], [8.12, 1.06, 1.9], [11.57, 1.06, 1.6]] as const, // prettier-ignore
    none = { n: 0, rows: [] }
  const n = [2, 0, 4, 0, 5, 4]
  BACK.slice(1).forEach((b, i) => plain(out, BACK[i], b, TOP + 0.03, n[i] ? { n: n[i], rows } : none, fine))
  course(out, BACK, fine)
  runs(out, BACK, fine)
  // north end: a gable up to the ridge
  plain(out, BACK[6], HEAD[0], TOP, { n: 3, rows }, fine)
  const a = BACK[6],
    on = (t: number, z: number): V3 => [a[0] + 0.995 * t, a[1] + 0.1004 * t, z]
  out.m.face([on(0, TOP), on(10.36, TOP), on(10.42, 14.7), on(9.8, FOOTZ), on(4.3, 21.24), on(0.6, FOOTZ), on(-0.06, 14.7)], BRICK)
  // corner behind the west wing, which the survey has not got
  const corner: V2[] = [[46.85, 3.0], [46.9, 13.4], [31.6, 13.02], [19.2, 12.78]] // prettier-ignore
  plain(out, corner[0], corner[1], TOP + 0.03, { n: 3, rows, flat: true }, fine)
  plain(out, corner[1], corner[2], TOP + 0.03, { n: 5, rows, flat: true }, fine)
  plain(out, corner[2], corner[3], TOP + 0.03, none, fine)
  runs(out, corner, fine)
  const mid: V2[] = [[0.32, 12.43], [-21.8, 12.02]] // prettier-ignore
  plain(out, mid[0], mid[1], TOP + 0.03, { n: 6, rows: rows.slice(2), flat: true }, fine)
  runs(out, mid, fine)
}

const Z = FOOTZ,
  R = RIDGE
/** Upper roofs of all wings, shallow slates between the copper edge and the ridge. */
function roofs(out: Part, fine: boolean) {
  const m = out.m,
    [W, E, N]: V3[] = [[42.45, 8.1, R], [-26.9, 7.75, R], [-25.92, -18.5, R]], // prettier-ignore
    [i, w]: V3[] = [[-23.19, 3.93, Z], [38.65, 4.28, Z]] // prettier-ignore
  slope(m, i, w, W, E)
  slope(m, i, E, N, [-21.92, -18.4, Z])
  slope(m, [46.27, 12.78, Z], [-30.85, 11.24, Z], E, W)
  slope(m, [46.25, 3.0, Z], [46.27, 12.78, Z], W, [42.45, 3.0, R])
  slope(m, w, [38.65, 3.0, Z], [42.45, 3.0, R], W)
  slope(m, [-30.85, 11.24, Z], [-30.46, 3.2, Z], [-29.44, -19.6, Z], N, E)
  // head of the east wing
  const [t, s]: V3[] = [[-25.92, -18, 21.24], [-25.24, -30.4, 21.24]] // prettier-ignore
  slope(m, [-19.88, -29.85, Z], [-20.32, -19.34, Z], t, s)
  slope(m, [-20.32, -19.34, Z], [-22.2, -19.4, Z], t)
  slope(m, [-29.44, -19.6, Z], [-28.93, -30.74, Z], s, t)
  // broad bay on the outer side
  const [p, q]: V3[] = [[-31.4, -1.15, 21], [-26.4, -0.71, 21]] // prettier-ignore
  slope(m, [-30.5, 3.72, Z], [-32.64, 3.7, Z], p, q)
  slope(m, [-32.15, -6.05, Z], [-30.02, -5.95, Z], q, p)
  slope(m, [-32.64, 3.7, Z], [-32.15, -6.05, Z], p)
  if (!fine) return
  tube(m, [W, E, N], 0.07, 5, LEAD)
  tube(m, [t, s], 0.07, 5, LEAD)
  tube(m, [w, W], 0.05, 4, LEAD)
}

// ---- annexes at the back ------------------------------------------------------------------------------------------
const TILE: Paint = { mat: 'roof-tile', tint: '#8f5a3e' },
  EDGE: Paint = { mat: 'plaster', tint: '#d6d3ca' },
  GLASSY: Paint = { mat: 'lacquer', tint: '#33424f' }
/** Flat-roofed or low body: these edges get windows, the others stand against their neighbours or are plain. */
function low(out: Part, ring: V2[], top: number, holes: Record<number, readonly [n: number, rows: readonly (readonly [number, number, number])[]]>, fine: boolean, lid = true) { // prettier-ignore
  ring.forEach((a, i) => plain(out, a, ring[(i + 1) % ring.length], top, holes[i] ? { n: holes[i][0], rows: holes[i][1], flat: true } : { n: 0, rows: [] }, fine)) // prettier-ignore
  if (!lid) return
  out.m.face(ring.map(q => at(q, top - 0.12)), FLAT)
  if (fine) out.m.paint(LEAD)
}
function annexes(out: Part, fine: boolean) {
  const m = out.m,
    r4 = [[0.9, 1.1, 1.9], [4.6, 1.1, 1.9], [8.2, 1.1, 1.9], [11.8, 1.1, 1.9], [15.4, 1.1, 1.7]] as const, // prettier-ignore
    few = fine ? r4 : []
  low(out, [[0.32, 12.51], [19.18, 12.9], [19.39, 26], [0.3, 25.95]], 20.49, { 2: [6, few.slice(0, 5)] }, fine) // prettier-ignore
  low(out, [[7.64, 25.97], [18.81, 25.99], [18.85, 32.07], [7.58, 32.36]], 20.49, { 1: [2, few], 2: [4, few] }, fine)
  low(out, [[-31.45, 11.95], [-21.8, 12.02], [-21.89, 15.48], [-27.7, 15.4], [-27.76, 17.75], [-33.73, 17.7], [-33.64, 11.93]], 18.96, { 5: [2, few] }, fine) // prettier-ignore
  low(out, [[-27.59, 17.77], [-27.86, 25.91], [-33.64, 25.86], [-33.83, 25.54], [-33.73, 17.7]], 7.3, { 1: [2, few.slice(0, 2)], 3: [3, few.slice(0, 2)] }, fine) // prettier-ignore
  prism(m, [[13.3, 10.7], [17.9, 10.7], [17.9, 17], [13.3, 17]], 20.4, 22.55, EDGE, FLAT)
  // hall with a pitched roof, solar panels on its south side
  const hall: V2[] = [[-27.41, 11.91], [0.32, 12.51], [0.3, 25.95], [-27.86, 25.91]] // prettier-ignore
  low(out, hall, 7.3, { 2: [7, [[1.2, 1.4, 4.4]]] }, fine, false)
  const [g, h]: V3[] = [[-27.53, 18.86, 15.8], [0.4, 19.17, 15.8]] // prettier-ignore
  m.paint(TILE)
  m.face([at(hall[0], 7.3), at(hall[1], 7.3), h, g])
  m.face([at(hall[2], 7.3), at(hall[3], 7.3), g, h])
  m.face([at(hall[3], 7.3), at(hall[0], 7.3), g], BRICK)
  m.face([at(hall[1], 7.3), at(hall[2], 7.3), h], BRICK)
  // small house with a hipped tile roof
  const house: V2[] = [[19.18, 12.9], [31.6, 13.16], [31.76, 26.03], [19.39, 26]], // prettier-ignore
    [k, l]: V3[] = [[24.69, 17.77, 18.51], [24.96, 21.2, 18.51]] // prettier-ignore
  low(out, house, 9.82, { 1: [4, few.slice(0, 2)], 2: [4, few.slice(0, 2)] }, fine, false)
  m.paint(TILE)
  m.face([at(house[0], 9.8), at(house[1], 9.8), k])
  m.face([at(house[1], 9.8), at(house[2], 9.8), l, k])
  m.face([at(house[2], 9.8), at(house[3], 9.8), l])
  m.face([at(house[3], 9.8), at(house[0], 9.8), k, l])
  // glass pyramid over the stairs
  const feet: V2[] = [[13.9, 13.5], [17.2, 13.6], [17.2, 16.6], [13.9, 16.6]] // prettier-ignore
  feet.forEach((a, i) => m.face([at(a, 22.45), at(feet[(i + 1) % 4], 22.45), [15.55, 15.1, 23.9]], GLASSY))
  if (!fine) return
  // solar panels, laid out as in the aerial picture
  for (let i = 0; i < 5; i++) m.face([[8.6 + i * 2, 27, 20.45], [10.4 + i * 2, 27, 20.45], [10.4 + i * 2, 31, 20.7], [8.6 + i * 2, 31, 20.7]], GLASSY) // prettier-ignore
  m.face([[-2, 24.9, 8.55], [-25.6, 24.8, 8.55], [-25.4, 20.4, 14.02], [-1.9, 20.6, 14.02]], GLASSY)
  for (let i = 0; i < 4; i++) box(m, [28.7 + i * 0.05, 15.6 + i * 2.6, 12.2], 1.7, 1.2, 1.6, 90, EDGE) // prettier-ignore
}

export function build(fine: boolean): Part {
  const out = new Part()
  wings(out, fine)
  bay(out, fine)
  rear(out, fine)
  roofs(out, fine)
  annexes(out, fine)
  return out
}
export default landmark({
  title: 'Borromaeum, Domplatz 8',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Domplatz_8_Borrom%C3%A4um_A_IMG_0747.jpg',
    'https://commons.wikimedia.org/wiki/File:Domplatz_8_Borrom%C3%A4um_B_IMG_0736.jpg',
    'https://commons.wikimedia.org/wiki/File:Domplatz_8_Borrom%C3%A4um_C_IMG_0740.jpg',
    'https://commons.wikimedia.org/wiki/File:Domplatz_8_Borrom%C3%A4um_D_IMG_0741.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster2018_(70).JPG',
    'Geobasis NRW: building models, aerial picture and terrain',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
export const steps = { wings, rear, roofs, annexes }
