// Prinzipalmarkt 34: a broad sandstone front, five windows in a row, a straight gable under a block with a bowed cornice.
import { mould } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { shop } from './markt-laden.ts'
import {
  archStones, back, type Arch, COURSE, coping, course, edges, F, front, frontRing, hangBoard, houseNo, lampOf, name, passage, pier, pipe, roof, row, saddle, site, solid, spotOf, THIN, valley, windowOf,
} from './markt-parts.ts'

const L = 8.06,
  M = 4.12, // the axis of the gable
  T = 0.45,
  WALL: Paint = { mat: 'dressed', tint: '#b4a48a' },
  STONE: Paint = { mat: 'stone', tint: '#b0a085' },
  SLATE: Paint = { mat: 'stone', tint: '#5d5a55' },
  TILE: Paint = { mat: 'roof-tile', tint: '#84503b' },
  GREEN: Paint = { mat: 'copper', tint: '#4f6a60' }

export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    arches: Arch[] = [-1, 0, 1].map(i => ({ u0: M + 0.03 + i * 2.745 - 1.07, u1: M + 0.03 + i * 2.745 + 1.07, spring: 2.41 }))
  // ---- ground floor
  passage(out, { L, arches, t: 0.6, D: 3.5, top: 3.85 }, fine)
  shop(
    out,
    {
      L, D: 3.5, top: 3.85, wall: { mat: 'stone', tint: '#9a9184' }, goods: 'schuhe', seed: 34, frame: '#3b2f28',
      bays: [
        { u0: 0.4, u1: 2.95, kind: 'glass', v0: 0.3 },
        { u0: 3.25, u1: 4.95, kind: 'door' },
        { u0: 5.25, u1: 7.7, kind: 'glass', v0: 0.3 },
      ],
    },
    fine,
  )
  const pin = { spring: 2.41, round: true, t: 0.6, p: STONE, head: 0.14 }
  pier(out, { ...pin, u: 0, r: 0.33, side: -1 }, fine)
  for (const s of [-1, 1]) pier(out, { ...pin, u: M + 0.03 + s * 1.3725, r: 0.31 }, fine)
  pier(out, { ...pin, u: L, r: 0.12, side: 1, round: false }, fine)

  // ---- the front with its gable
  const foot = 12.75,
    gable: V2[] = [[L, 11], [L - 0.05, 11], [L - 0.05, foot], [M + 3.68, foot], [M + 1.15, 17.35], [M - 1.15, 17.35], [M - 3.68, foot], [0.05, foot], [0.05, 11], [0, 11]],
    look = { p: STONE, sillP: SLATE, sillOut: [0.05, 0.05, 0.07] as [number, number, number], fw: 0.085, deep: 0.14, w: 1.1 },
    low = windowOf({ ...look, h: 2.03, bars: [2, 6], seed: 1 }, fine),
    mid = windowOf({ ...look, h: 2.05, bars: [2, 6], seed: 2 }, fine),
    top = windowOf({ ...look, w: 0.98, h: 1.72, bars: [2, 5], seed: 3 }, fine),
    small = windowOf({ ...look, w: 0.62, h: 0.98, bars: [1, 3], seed: 4 }, fine),
    axes = [-2, -1, 0, 1, 2].map(i => M - 0.03 + i * 1.412)
  front(out, frontRing(L, arches, gable, fine), WALL, [...row(low, 5, axes), ...row(mid, 8.3, axes), ...row(top, 11.73, [-1, 0, 1].map(i => M - 0.03 + i * 1.23)), { u: M - 0.01, v: 14.94, win: small }], fine)
  if (fine) arches.forEach((a, i) => archStones(m, a, { w: 0.2, t: 0.6, p: STONE, n: 10, seed: 34 + i, lip: 0.012 }))
  back(m, gable.slice(1, -1), T, WALL)
  edges(m, gable, T, WALL)
  for (const u of [0, L - 0.05]) valley(m, u, u + 0.05, 10.9, 12)

  // ---- string courses, kneelers, copings
  course(out, 0, L, 4.75, COURSE, STONE, fine)
  course(out, 0, L, 8.11, COURSE, STONE, fine)
  course(out, 0.05, L - 0.05, 11.56, COURSE, STONE, fine, 0.6)
  course(out, M - 2.56, M + 2.56, 14.79, THIN, STONE, fine)
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-0.02, 0.76] : [L - 0.76, L + 0.02]
    solid(m, a, foot - 0.18, b, foot - 0.05, -T - 0.05, 0.08, STONE)
    solid(m, a - 0.02, foot - 0.05, b + 0.02, foot + 0.04, -T - 0.1, 0.13, STONE)
  }
  coping(out, [[M - 3.66, foot + 0.04], [M - 1.15, 17.35]], { T, p: STONE, over: 0.06, h: 0.13, up: 0.05 }, fine)
  coping(out, [[M + 1.15, 17.35], [M + 3.66, foot + 0.04]], { T, p: STONE, over: 0.06, h: 0.13, up: 0.05 }, fine)

  // ---- the block on top, deeper than the wall, its cornice bowed in the middle
  const D = 0.7,
    bow = (v: number, n = fine ? 10 : 4): V2[] => [[M - 1.15, v], ...Array.from({ length: n + 1 }, (_, i): V2 => {
      const t = (i / n) * 2 - 1
      return [M + t * 0.83, v + 0.37 * (1 - t * t)]
    }), [M + 1.15, v]],
    ring: V2[] = [[M - 1.15, 17.3], [M + 1.15, 17.3], ...bow(18.95).reverse()]
  m.face(ring.map(q => F.at(q[0], q[1])), WALL)
  m.face([...ring].reverse().map(q => F.at(q[0], q[1], -D)), WALL)
  for (const s of [-1, 1]) {
    F.block(m, M + s * 1.15 - 0.001, 17.3, M + s * 1.15 + 0.001, 18.95, -D, 0, WALL)
    // the cornice returns round the sides
    for (const [e, v0, v1] of [[0.07, 18.76, 18.92], [0.13, 18.92, 19.12], [0.21, 19.12, 19.36]] as const) solid(m, s < 0 ? M - 1.15 - e : M + 1.15, v0, s < 0 ? M - 1.15 : M + 1.15 + e, v1, -D - e, e, STONE)
  }
  mould(m, F, bow(19.36), [[0, -0.6], [0.05, -0.58], [0.07, -0.44], [0.13, -0.4], [0.15, -0.26], [0.2, -0.22], [0.21, -0.02], [0.18, 0]], STONE)
  coping(out, bow(19.36), { T: D, p: STONE, over: 0.21, h: 0.05, up: 0.03 }, fine)
  if (fine) {
    // two strips of carved leaves; the figure between them and the lines below are left out, their maker is not known
    for (const s of [-1, 1]) {
      const c = M + s * 0.8
      for (const e of [-0.15, 0.13]) F.block(m, c + e, 17.42, c + e + 0.02, 18.72, 0, 0.03, STONE)
      for (let i = 0; i < 7; i++)
        for (const k of [-1, 1]) {
          const v = 17.46 + i * 0.18,
            leaf = [F.at(c, v, 0.012), F.at(c + k * 0.1, v + 0.09, 0.05), F.at(c, v + 0.2, 0.02)]
          m.face(k > 0 ? leaf : leaf.reverse(), STONE)
        }
    }
    F.block(m, M - 0.42, 17.42, M + 0.42, 18.9, 0, 0.025, STONE)
  }

  // ---- roofs: the piece behind the gable, and the house itself
  roof(out, { left: [[0, 0.2, 11.9], [-0.12, 3.6, 11.9]], ridge: [[4.07, 0.2, 18.55], [4.07, 3.6, 18.55]], right: [[L, 0.2, 11.9], [8.12, 3.6, 11.9]], tile: TILE }, fine)
  saddle(
    out,
    {
      id: 'prinzipalmarkt-34',
      left: [[-0.12, 3.6], [-0.26, 16.38], [0.09, 25.25]],
      right: [[8.12, 3.6], [8.72, 24.77]],
      ridge: [[4.07, 3.6, 18.62], [4.41, 25.05, 18.62]],
      pitch: [1.43, 1.43],
      near: [
        { top: 18.3, ring: [[16.7, 3.2], [8.1, 3.6], [8.7, 25.2], [16.7, 25.3]] },
        { top: 16.7, ring: [[-6.2, 18.2], [-5.5, 25.9], [0.1, 25.2], [-0.3, 16.4], [-0.1, 3.8], [-6.8, 3.3]] },
      ],
      edit: { style: 'town-plaster', wall: { mat: 'plaster', tint: '#cfc9bc' }, roof: TILE, chimneys: 2, skylights: 3, sides: { s: { rows: [] } } },
    },
    fine,
  )

  // ---- pipes, lamps, names
  pipe(out, L - 0.02, 0.1, 11.7, { p: GREEN }, fine)
  out.on(F, lampOf(fine), 0.02, 3.35)
  const spot = spotOf(fine)
  for (const s of [-1, 1]) out.on(F, spot, M + 0.03 + s * 1.3725, 3.02)
  name(out, 'Schuhhaus Westrup', M + 0.03, 4.22, 3.3, 0.36)
  houseNo(out, '34', M + 0.03 - 1.3725, 2.75, 0.02)
  hangBoard(out, 'Schuhhaus Westrup', M, 2.1, 3.85, { w: 1.4, h: 0.3, bg: { mat: 'lacquer', tint: '#4a2c22' } }, fine)
  return out
}
export default landmark({
  title: 'Prinzipalmarkt 34',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2017_--_6882-9999.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site([233.16, 218.78], [235.84, 226.38], 60.94),
  build: ({ fine }) => build(fine),
})
