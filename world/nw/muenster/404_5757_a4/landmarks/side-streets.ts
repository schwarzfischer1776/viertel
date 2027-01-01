// Beside Rottendorffweg and Am Schlossgarten: what the survey measured through the crowns of trees, and the walls, fences and rails of the gardens.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, tube } from '../../../../../kit/shapes.ts'
import { body, curb, fence, house, line, pillar, solid, type P3 } from './fronts.ts'
import { ground } from './plans.ts'

const paint = (tint: string): Paint => ({ mat: 'paint', tint }),
  concrete = (tint: string): Paint => ({ mat: 'concrete', tint }),
  WHITEWASH: Paint = { mat: 'brick', tint: '#d5d2c9' },
  CAP = concrete('#77726a')

/** A garage: walls round a ring, a flat roof with an edge of sheet metal, and doors `[from corner, from metre, to metre]`. */
function garage(
  out: Part,
  ring: readonly V2[],
  h: number,
  wall: Paint,
  roof: Paint,
  doors: readonly [number, number, number][],
  door: Paint,
  fine: boolean,
) {
  const z = Math.min(...ring.map(q => ground(...q))),
    n = ring.length
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % n],
      { f, L } = line(a, b, z)
    out.m.face([f.at(0, -0.3), f.at(L, -0.3), f.at(L, h), f.at(0, h)], wall)
    out.hit.face([f.at(0, -0.3), f.at(L, -0.3), f.at(L, h), f.at(0, h)], 'plain')
    f.block(out.m, -0.04, h - 0.14, L + 0.04, h + 0.05, -0.1, 0.05, { mat: 'metal', tint: '#7c7f80' })
    if (fine)
      for (const [k, u, v] of doors)
        if (k === i) {
          f.block(out.m, u, 0, v, 2.08, -0.02, 0.02, door)
          for (let q = 0.3; q < 2; q += 0.34)
            f.block(out.m, u + 0.03, q, v - 0.03, q + 0.02, 0.02, 0.028, { mat: 'paint', tint: '#6b6a66' })
        }
  })
  out.m.face(ring.map(([x, y]): V3 => [x, y, z + h]), roof) // prettier-ignore
}

/** Rottendorffweg 25: white brick, one storey under a steep dark roof, in two parts set off against each other, and an open black shelter for cars. */
function no25(out: Part, fine: boolean) {
  const Z = 62.06,
    TILE: Paint = { mat: 'roof-tile', tint: '#4b4745' },
    EDGE = {
      wall: WHITEWASH,
      roof: TILE,
      eave: 0.55,
      verge: 0.12,
      floors: 1,
      ground: 2.7,
      style: 'house-brick',
      win: { w: 1.3, h: 1.35, frame: '#4a3b31', sashes: 2, bars: [1, 1] as [number, number] },
      dormers: 'none' as const,
      chimneys: 1,
    },
    gable = (id: string, a: V2, b: V2, ridge: number, back: number, low: number, top: number, rear: number) => {
      const { f, L } = line(a, b, Z)
      return house(
        body(id, f, [[0, 0], [L, 0], [L, -back], [0, -back]], [
          [[0, 0, low], [L, 0, low], [L, -ridge, top], [0, -ridge, top]],
          [[0, -ridge, top], [L, -ridge, top], [L, -back, rear], [0, -back, rear]],
        ] as P3[][]), // prettier-ignore
        EDGE as Parameters<typeof house>[1],
        [],
        fine,
      )
    }
  out.put(gable('r25n', [20.6, 149.95], [19.5, 158.9], 4.6, 8.1, 2.9, 7.6, 3.5), [0, 0, 0])
  out.put(gable('r25s', [21.1, 140.55], [20.0, 149.9], 2.9, 5.3, 2.9, 6.3, 3.3), [0, 0, 0])
  // the shelter: a roof on posts, open to the street
  const BOARD: Paint = { mat: 'wood', tint: '#2c2724' },
    c: V2[] = [[21.5, 140.5], [27.3, 141.25], [26.8, 145.6], [21, 144.9]], // prettier-ignore
    z = ground(26.8, 143.4)
  c.forEach((a, i) => {
    const b = c[(i + 1) % 4],
      { f, L } = line(a, b, z)
    f.block(out.m, -0.02, 2.3, L + 0.02, 2.62, -0.05, 0.02, BOARD)
  })
  out.m.face(c.map(([x, y]): V3 => [x, y, z + 2.58]), { mat: 'roof-flat', tint: '#55524e' }) // prettier-ignore
  out.m.face([...c].reverse().map(([x, y]): V3 => [x, y, z + 2.34]), BOARD) // prettier-ignore
  for (const [x, y] of [
    [27.1, 141.45],
    [26.62, 145.38],
    [24, 140.95],
    [23.6, 145.05],
  ]) {
    box(out.m, [x, y, z - 0.2], 0.13, 0.13, 2.6, 0.13, BOARD)
    box(out.hit, [x, y, z - 0.2], 0.16, 0.16, 2.6, 0.13)
  }
}

/** A box tree clipped to a ball. */
function ball(out: Part, [x, y]: V2, r: number, fine: boolean) {
  const z = ground(x, y) + r * 0.8,
    n = fine ? 14 : 6,
    at = (i: number, j: number): V3 => { const a = (i / n) * 6.2832, b = (j / (n / 2) - 0.5) * Math.PI; return [x + Math.cos(a) * Math.cos(b) * r, y + Math.sin(a) * Math.cos(b) * r, z + Math.sin(b) * r] } // prettier-ignore
  out.m.solid = true
  for (let j = 0; j < n / 2; j++) for (let i = 0; i < n; i++) out.m.face(j === 0 ? [at(0, 0), at(i + 1, 1), at(i, 1)] : j === n / 2 - 1 ? [at(i, j), at(i + 1, j), at(0, n / 2)] : [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], { mat: 'foliage', tint: '#46552f', k: 0.7 + (j / n) * 0.7 }) // prettier-ignore
  out.m.solid = false
}
/** The low rail of blue-grey tubes along the park in Am Schlossgarten. */
function rail(out: Part, path: readonly V2[], fine: boolean) {
  const P = { mat: 'paint', tint: '#7d8b93' } as Paint,
    z = (q: V2, h: number): V3 => [q[0], q[1], ground(q[0], q[1]) + h]
  solid(out, path, 0.6)
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(L / 2.5)),
      at = (k: number): V2 => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]
    tube(out.m, [z(a, 0.58), z(b, 0.58)], 0.028, fine ? 7 : 3, P)
    if (fine) for (let k = 0; k < n; k++) tube(out.m, [z(at(k), -0.1), z(at(k), 0.58)], 0.026, 7, P)
  }
}

export function sideStreets(out: Part, fine: boolean) {
  no25(out, fine)
  const DOOR = paint('#8d8f8c')
  garage(out, ([[45.38, 139.73], [50.37, 132.38], [52.05, 129.9], [50.7, 128.98], [52.59, 126.2], [47.33, 122.86], [46.31, 125.99], [42.77, 138.18]] as V2[]).reverse(), 2.45, { mat: 'plaster', tint: '#bdb7aa' }, { mat: 'roof-flat', tint: '#4e4c49' }, [[3, 0.3, 2.8], [5, 0.4, 2.7]], DOOR, fine) // prettier-ignore
  garage(out, ([[144.96, 208.51], [151.64, 209.71], [152.79, 203.77], [146.81, 202.62]] as V2[]).reverse(), 2.5, { mat: 'plaster', tint: '#c9c5ba' }, { mat: 'roof-flat', tint: '#54524e' }, [[0, 0.4, 2.9], [0, 3.2, 5.7]], DOOR, fine) // prettier-ignore
  // Rottendorffweg: sandstone round the bed of no. 25, the white garden wall further north
  const SAND: Paint = { mat: 'rustic', tint: '#a08a62' }
  curb(out, [[26.5, 155.2], [25.9, 161], [25.3, 168]], 0.35, 0.8, SAND, concrete('#6d675e'), fine) // prettier-ignore
  curb(out, [[28.3, 212.8], [30.2, 221], [31.6, 230], [32.4, 235.2]], 0.24, 2.15, WHITEWASH, CAP, fine) // prettier-ignore
  // the curved ramp behind no. 47
  const PALE = concrete('#bdb9af')
  curb(out, [[43.35, 156.9], [43.5, 153], [45.3, 149.9], [48.9, 148.4], [53, 148.2]], 0.25, 0.55, PALE, null, fine) // prettier-ignore
  curb(out, [[43.3, 157.1], [39.95, 157], [40.1, 151.3], [42.4, 146.5], [47.6, 144.1], [52.6, 144.2]], 0.25, 0.55, PALE, null, fine) // prettier-ignore
  for (const [x, y, r] of [
    [36.7, 110.8, 0.55],
    [35.6, 113.9, 0.62],
    [34.6, 117, 0.58],
  ] as const)
    ball(out, [x, y], r, fine)
  // Am Schlossgarten, from the north
  rail(out, [[181.2, 234.5], [183.4, 219.8], [184.8, 207.5], [186.6, 194], [189.6, 180], [193.5, 166.5], [198.8, 152.6], [206.1, 138.2], [214.8, 123.4], [224.6, 108]], fine) // prettier-ignore
  fence(out, [[249.6, 73.6], [242.6, 84.1], [235.4, 94.5]], { h: 1.55, kind: 'grid', p: paint('#3a4340') }, fine) // prettier-ignore
  const WHITE = paint('#d9d7d0'),
    BROWN = { mat: 'wood', tint: '#6b5140' } as Paint
  fence(out, [[184.35, 159.5], [188, 148.9]], { h: 1, kind: 'slats', p: WHITE, pitch: 0.16 }, fine) // prettier-ignore
  fence(out, [[178.6, 179.4], [181.1, 170]], { h: 1, kind: 'slats', p: BROWN, pitch: 0.14 }, fine) // prettier-ignore
  const wall: V2[] = [[205.9, 116.3], [212, 106.9], [218.2, 97.8]] // prettier-ignore
  curb(out, wall, 0.25, 0.5, WHITEWASH, CAP, fine)
  fence(out, wall, { h: 1.3, base: 0.57, kind: 'bars', p: paint('#26282a') }, fine)
  for (const q of wall) pillar(out, q, Math.atan2(9.3, -6.2), 0.45, 1.45, WHITEWASH, CAP, fine)
}
