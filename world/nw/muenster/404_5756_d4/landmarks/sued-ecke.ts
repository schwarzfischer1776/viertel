// Scharnhorststraße 47 and the house round the corner, Hoppendamm 1: grey plaster, white frames, a red roof with small gabled dormers, and
// three stacks of steel balconies that were hung before the fronts later.
//
// MEASURED: outlines and ridges from the survey, the north front laid flat from four frames of the drive of 21 May 2026, the west front from
// one frame of a ride of 20 August 2023: about 15 cm along the street, 20 cm in height; balconies from two directions at once, 10 cm. The
// western half of the west front is hidden behind a plane tree and a bus shelter: its upper windows are seen, its ground floor is guessed.
// The house goes on to the south beyond the edge of the block.
import type { Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face, random, tube } from '../../../../../kit/shapes.ts'
import {
  bar,
  clinker,
  dormerBox,
  gap,
  gridAt,
  line,
  pipe,
  recess,
  rect,
  grid,
  roofWindow,
  skin,
  windows,
  wing,
  type Slope,
} from './fronts.ts'
import { border, DIM, plaster, sash, TAR, vent, WHITE, type Haus, type Row } from './haus.ts'
import { shift } from './plain.ts'
import { arched } from './stuck.ts'
import { raised, solid, stackOf } from './sued-mitte.ts'
import { night } from './sued-ost.ts'

const Z = 57.3,
  wall = plaster('#9a9b9b'),
  light = plaster('#a9aaaa'),
  pale = plaster('#cfcfcb'),
  side = plaster('#b4b5b3'),
  brick = clinker('#74463b'),
  tile: Paint = { mat: 'roof-tile', tint: '#8a4a3a' },
  red: Paint = { mat: 'roof-tile', tint: '#94483d' },
  white: Paint = { mat: 'paint', tint: '#dcdcd8' },
  steel: Paint = { mat: 'paint', tint: '#6d787a' },
  sheet: Paint = { mat: 'paint', tint: '#d0d3d6' },
  brown: Paint = { mat: 'paint', tint: '#4d4240' },
  common = {
    z: Z,
    roof: { eave: 10.2, ridge: 16, at: 0.5 },
    reach: 0.45,
    wall,
    tile,
    streaks: 0.25,
    plinth: { h: 0.42, p: brick, d: 0.03, gaps: [] as V2[] },
    edit: {
      floors: 3,
      storey: 2.85,
      win: { frame: WHITE, w: 1.3, h: 1.5, sashes: 2, transom: 0, bars: [1, 1] as [number, number] },
      sides: { N: { rows: [] }, E: { rows: [] }, NE: { rows: [] } },
    },
  }

/** One balcony of steel: a floor of ribbed sheet, grey panels under bars that cross, a rail above them. Its floor lies at v. */
function balcony(m: Mesh, f: Face, u0: number, u1: number, d1: number, v: number, n: number, fine: boolean) {
  const [lo, hi, top] = [v - 0.12, v + 1.02, v + 1.15],
    panel = (g: Face, a: number, b: number, k: number) => {
      // seen from outside and from the balcony itself
      solid(m, g, a, lo, b, hi, -0.012, 0, sheet)
      if (!fine) return
      g.block(m, a, top - 0.02, b, top + 0.02, -0.03, 0.02, steel)
      for (const y of [lo, lo + 0.2, hi]) g.block(m, a, y - 0.018, b, y + 0.018, 0, 0.022, steel)
      for (let i = 0; i <= k; i++) {
        const u = a + ((b - a) * i) / k
        g.block(m, u - 0.022, lo - 0.04, u + 0.022, top, -0.02, 0.028, steel)
        if (i === k) continue
        const e = a + ((b - a) * (i + 1)) / k
        bar(m, g, [u, lo + 0.2], [e, hi], 0.026, 0, 0.016, steel)
        bar(m, g, [e, lo + 0.2], [u, hi], 0.026, 0, 0.02, steel)
      }
    },
    front = shift(f, d1),
    left = new Face(f.at(u0, 0, 0.04), [-f.t[0], -f.t[1], 0]),
    right = new Face(f.at(u1, 0, d1), f.t)
  f.block(m, u0, lo, u1, v, 0.04, d1, { mat: 'metal', tint: '#8f9496' })
  panel(front, u0, u1, n)
  panel(left, 0, d1 - 0.04, 1)
  panel(right, 0, d1 - 0.04, 1)
  if (!fine) return
  // the ribs of the sheet, seen from the pavement
  for (let u = u0 + 0.15; u < u1 - 0.1; u += 0.3)
    f.block(m, u - 0.05, lo - 0.05, u + 0.05, lo, 0.06, d1 - 0.05, { mat: 'metal', tint: '#74797b' })
  f.block(m, u0 - 0.03, lo - 0.14, u1 + 0.03, lo - 0.02, 0, 0.07, steel)
}
/** Three balconies over each other on slim posts, held back by rods. */
function stack(out: Part, f: Face, u0: number, u1: number, d1: number, floors: readonly number[], n: number, fine: boolean) {
  const m = out.m
  for (const v of floors) balcony(m, f, u0, u1, d1, v, n, fine)
  for (const u of [u0 - 0.06, u1 + 0.06]) {
    f.block(m, u - 0.04, floors[0] - 0.2, u + 0.04, floors[floors.length - 1] + 0.3, d1 - 0.38, d1 - 0.3, steel)
    if (!fine) continue
    for (const v of floors) {
      f.block(m, u - 0.07, v - 0.2, u + 0.07, v + 0.02, d1 - 0.42, d1 - 0.26, steel)
      tube(m, [f.at(u, v + 1.95, 0), f.at(u, v - 0.02, d1 - 0.4)], 0.01, 4, steel)
    }
  }
}
/** Boxes of flowers hung outside a rail. */
function boxes(out: Part, f: Face, d: number, v: number, list: readonly number[], fine: boolean) {
  if (!fine) return
  const m = out.m,
    r = random(`boxes ${v} ${list[0]}`)
  for (const u of list) {
    f.block(m, u - 0.28, v, u + 0.28, v + 0.17, d + 0.03, d + 0.2, {
      mat: 'paint',
      tint: r.pick(['#8b8a84', '#5a4a6b', '#7c5a4a', '#8f8d80']),
    })
    for (let i = 0; i < 46; i++) {
      const [x, y, z] = [u + r.range(-0.34, 0.34), v + r.range(0.08, 0.42), d + 0.11 + r.range(-0.13, 0.17)],
        [s, a, k] = [r.range(0.035, 0.075), r.range(0, 6.28), r.range(-0.7, 0.7)],
        [c, n] = [Math.cos(a) * s, Math.sin(a) * s]
      m.face([f.at(x - c, y - n, z - s * k), f.at(x + n, y - c, z), f.at(x + c, y + n, z + s * k), f.at(x - n, y + c, z)], { mat: 'plain', tint: i % 11 ? r.pick(['#4b6a2e', '#5d7d38', '#6f8a45', '#3d5727']) : r.pick(['#b5567a', '#d8d2c0', '#a8443a']), k: r.range(0.85, 1.15) }) // prettier-ignore
    }
  }
}
/** A narrow dormer with a gable, its front and sides hung with the same red tiles as the roof. */
function gable(out: Part, f: Face, s: Slope, u: number, fine: boolean, w = 1.5) {
  const [u0, u1, d, v, top] = [u - w / 2, u + w / 2, -0.16, 11.95, 12.45],
    foot = s.eave - d * s.tan
  skin(out, f, [[u0, foot], [u1, foot], [u1, v], [u, top], [u0, v]], red, [windows(sash(0.92, 1.05, red, { deep: 0.08, sill: null, e: 0.08, seed: u }), fine)(u, 10.72)], fine, d, 0) // prettier-ignore
  wing(out, f, s, { u0, u1, d, v, top, over: 0.07, fore: 0.1, wall: red, tile: red, soffit: { mat: 'paint', tint: '#9a938c' } }, fine)
}
const borders = (m: Mesh, f: Face, list: readonly (readonly [number, number, number, number])[]) => {
  for (const [u, v, w, h] of list) border(m, f, u - w / 2, v, u + w / 2, v + h, 0.11, pale, 0.014)
}
/** A door and a window side by side behind a balcony. */
const way = (fine: boolean, seed: number) =>
  gridAt({ w: 2.45, h: 2.3, cols: [[0.92, [[0, 'leaf']]], [0, [[0.82, 'bare'], [0, 'glass']]]], frame: white, fill: wall, door: white, side, deep: 0.2, e: 0.08, room: 'home', seed }, fine) // prettier-ignore

export function no47(fine: boolean) {
  const V = [2.02, 4.82, 7.62],
    one: Row = { o: sash(1.14, 1.5, side, { deep: 0.26, sill: white, ledge: [0.05, 0.04, 0.06], seed: 141 }), at: [1.6], v: V },
    last: Row = { o: sash(1.2, 1.5, side, { deep: 0.26, sill: white, ledge: [0.05, 0.04, 0.06], seed: 143 }), at: [14.72], v: V },
    wide: Row = { o: sash(2.45, 1.5, side, { deep: 0.26, sashes: [0.42, 0.58], sill: white, ledge: [0.05, 0.04, 0.06], seed: 145 }), at: [5.05, 11.37], v: [2.02] }, // prettier-ignore
    stair: Row = { o: sash(1.2, 1.15, side, { deep: 0.26, sill: white, ledge: [0.05, 0.04, 0.06], seed: 147, room: 'home' }), at: [8.2], v: [5.3, 8.1] }, // prettier-ignore
    floors = [4.12, 6.92, 9.57],
    [d0, d1] = [7.45, 9.0],
    house: Haus = {
      ...common,
      id: 'batn7',
      c: [
        [62.3, 23.6],
        [47.2, 12.5],
        [55.1, 3.2],
        [69.6, 13.9],
      ],
      plinth: { ...common.plinth, gaps: [[d0, d1]] },
      soffit: plaster('#c5c4be'),
      board: { mat: 'paint', tint: '#45484a' },
      gutter: { mat: 'metal', tint: '#4f5356' },
      rows: [one, last, wide, stair],
      holes(out, f, fine) {
        const over = arched({ w: 1.3, h: 0.98, arch: 0.16, surround: 0, sill: 0, trim: side, deep: 0.26, sashes: 1, transom: 0, bars: [1, 1], frame: WHITE, fw: 0.1, room: 'home', seed: 149 }, fine), // prettier-ignore
          list: Opening[] = [gap(d0, 0.12, d1, 2.42), over(8.2, 2.72)],
          door = way(fine, 151)
        for (const v of floors.slice(0, 2)) for (const u of [3.83, 10.15]) list.push(door(u, v + 0.02))
        if (!fine) {
          f.panel(out.m, d0, 0.12, d1, 2.42, 0.02, { mat: 'plain', tint: '#33322f' })
          return list
        }
        const r = recess(out, f, d0, 0.12, d1, 2.42, 0.75, side, { mat: 'stone', tint: '#82807a' })
        out.on(r, grid({ w: d1 - d0, h: 2.27, cols: [[0.42, [[0, 'glass']]], [0, [[0, 'leaf']]]], frame: brown, door: brown, fill: brown, side, deep: -0.02, e: 0.07, hand: -1, seed: 153 }, true), 0, 0.01, 0) // prettier-ignore
        return list
      },
      more(out, f, L, s, fine) {
        const m = out.m
        for (const r of [one, last, wide, stair])
          borders(
            m,
            f,
            r.v.flatMap(v => r.at.map(u => [u, v, r.o.w, r.o.h] as const)),
          )
        for (const [a, b] of [
          [d0 - 0.1, d0],
          [d1, d1 + 0.1],
        ])
          f.block(m, a, 0.12, b, 2.52, 0, 0.014, pale)
        f.block(m, d0, 2.42, d1, 2.52, 0, 0.014, pale)
        f.block(m, d0 - 0.1, -0.4, d1 + 0.1, 0.12, 0, 0.3, { mat: 'concrete', tint: '#8c8a84' })
        stack(out, f, 3.13, 6.85, 1.35, floors, 3, fine)
        stack(out, f, 9.65, 13.45, 1.35, floors, 3, fine)
        boxes(out, f, 1.35, floors[0] + 1.02, [3.85, 5.0, 6.2], fine)
        boxes(out, f, 1.35, floors[1] + 1.02, [3.8, 4.8, 5.95, 10.6, 11.7, 12.9], fine)
        for (const u of [2.0, 5.2, 8.1, 10.9, 14.5]) gable(out, f, s, u, fine)
        stackOf(m, f, 0.02, 0.62, -7.1, -4.7, 13, 17.1)
        stackOf(m, f, 11.9, 12.5, -6.4, -5.75, 14.5, 17)
        stackOf(m, f, 16.05, 16.65, -7.2, -4.4, 13, 17.1)
        if (!fine) return
        night(m, f, rect(0, -0.6, L, 10.2))
        for (const u of [4.95, 11.4]) {
          f.block(m, u - 0.45, 0.5, u + 0.45, 0.95, 0, 0.012, { mat: 'plain', tint: '#232426' })
          for (let i = 1; i < 5; i++) f.block(m, u - 0.45 + i * 0.18 - 0.01, 0.5, u - 0.45 + i * 0.18 + 0.01, 0.95, 0.012, 0.03, DIM)
        }
        for (const u of [0.45, 7.18, 13.98]) pipe(out, f, u, 9.75, 0.05, 0.5, brown)
        pipe(out, f, L - 0.28, 9.75, 0.05, 0.5)
        f.block(m, 9.22, 2.42, 9.34, 2.56, 0, 0.08, white)
      },
    }
  const out = raised(house, fine),
    { f: g } = line([55.1, 3.2], [69.6, 13.9], Z),
    slate: Paint = { mat: 'roof-slate', tint: '#54484a' }
  // three flat boxes on the garden side
  for (const [u, w] of [
    [4.5, 3.4],
    [10.2, 2.0],
    [14.5, 3.4],
  ]) {
    const pane = windows(sash(w > 3 ? 2.5 : 1.3, 1.1, slate, { deep: 0.05, sill: null, sashes: [0.5, 0.5], seed: u }), fine)
    dormerBox(out, g, { u0: u - w / 2, u1: u + w / 2, v0: 11.25, v1: 12.95, eave: 10.2, tan: 0.97, skin: slate, lid: slate, over: 0.15, list: [pane(u, 11.65)] }, fine) // prettier-ignore
  }
  return out
}

/** The corner house, seen over the crossing. */
export function hoppendamm(fine: boolean) {
  const V = [1.95, 4.62, 7.35],
    two: Row = { o: sash(1.55, 1.38, side, { deep: 0.2, sashes: [0.5, 0.5], shutter: '#d2d1cb', sill: white, ledge: [0.05, 0.04, 0.06], seed: 161 }), at: [3.14], v: V, shut: (_, k) => (k === 1 ? 0.55 : 0) }, // prettier-ignore
    slim: Row = { o: sash(0.9, 1.38, side, { deep: 0.2, sill: white, ledge: [0.05, 0.04, 0.06], seed: 163 }), at: [9.53, 11.95], v: V },
    behind: Row = { o: sash(1.95, 1.38, side, { deep: 0.2, sashes: [0.5, 0.5], sill: white, ledge: [0.05, 0.04, 0.06], seed: 165 }), at: [6.45], v: [1.95] }, // prettier-ignore
    floors = [3.87, 6.67, 9.5],
    house: Haus = {
      ...common,
      id: 'b6dc8',
      c: [
        [47.2, 12.5],
        [46.4, -1.4],
        [55.0, -1.0],
        [55.1, 3.2],
      ],
      soffit: { mat: 'paint', tint: '#8a4f43' },
      board: { mat: 'paint', tint: '#8a4f43' },
      gutter: { mat: 'metal', tint: '#4f5356' },
      rows: [two, slim, behind],
      holes: (_out, _f, fine) => floors.slice(0, 2).map(v => way(fine, 167)(5.2, v + 0.02)),
      more(out, f, _L, s, fine) {
        const m = out.m
        for (const r of [two, slim, behind])
          borders(
            m,
            f,
            r.v.flatMap(v => r.at.map(u => [u, v, r.o.w, r.o.h] as const)),
          )
        stack(out, f, 4.1, 8.3, 1.35, floors, 4, fine)
        boxes(out, f, 1.35, floors[0] + 1.02, [4.6, 5.3], fine)
        // flat-topped boxes with a window each, skylights over them
        const pane = windows(sash(0.95, 1.1, red, { deep: 0.08, sill: null, e: 0.08, seed: 169 }), fine)
        for (const u of [4.45, 8.35, 12.3])
          dormerBox(out, f, { u0: u - 0.7, u1: u + 0.7, v0: s.eave + 0.25, v1: 11.95, eave: s.eave, tan: s.tan, skin: red, lid: TAR, over: 0.12, list: [pane(u, 10.72)] }, fine) // prettier-ignore
        if (!fine) return
        roofWindow(out, f, 2.7, 0.3, s.eave, s.tan)
        for (const u of [4.5, 8.4, 12.0]) roofWindow(out, f, u, 2.3, s.eave, s.tan)
        for (const u of [2.9, 6.4, 11.9]) vent(m, f, u, 0.5, 0.7, 0.3, DIM, 0.012)
        for (const u of [0.1, 8.85]) pipe(out, f, u, 9.75, 0.05, 0.5, brown)
      },
    }
  return raised(house, fine)
}
