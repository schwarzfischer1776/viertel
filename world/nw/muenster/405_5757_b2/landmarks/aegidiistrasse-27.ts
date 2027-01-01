// Aegidiistraße 27: the long house of the eighties between Grüne Gasse and no. 30, broken up into nine stepped pieces. Brown brick,
// slate from the third storey up, steep gables side by side, an oriel, a glazed staircase, grey concrete over the recessed shops.
//
// Outline: survey, whose steps of 0.3 to 1.7 m all lie square to one line (s along the front from the corner of Grüne Gasse, e into the
// plot). Ridges, valleys and terraces: surface model read every metre along s and e, good to 0.3 m; all slopes rise 1.05 m per metre.
// Storeys, windows, slate, concrete: pictures of Mapillary user "Morina" of 10 August and 19 September 2025 (CC BY-SA 4.0), seen from
// both ends of the street; cameras solved from the house corners opposite, which they hit within 4 pixels. Places along the front are
// good to about 0.5 m, heights to 0.2 m. ASSUMED: the yard side, what stands behind the recess under the oriel, the names on the shops.
import { type Opening, wall } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, prism, tube } from '../../../../../kit/shapes.ts'
import { type Fenster, fenster } from './fassade.ts'
import { ccw, evenly, facing, portal, set } from './teile.ts'

const AT = [70.61, 108.6] as const,
  Z = 56.8,
  LOW = -0.8,
  /** Brick ends here and slate begins. */ TOP = 8.6,
  RISE = 1.05,
  FLAT = 12.7
const BRICK: Paint = { mat: 'brick', tint: '#694940' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#565a60' },
  ROOF: Paint = { mat: 'roof-slate', tint: '#43464b' },
  TILES: Paint = { mat: 'roof-tile', tint: '#3f4043' },
  BETON: Paint = { mat: 'concrete', tint: '#9a9891' },
  WHITE: Paint = { mat: 'plaster', tint: '#dcdad3' },
  FRAME: Paint = { mat: 'paint', tint: '#e9e7e0' },
  PAVE: Paint = { mat: 'paving', tint: '#a39a8a' },
  ZINC: Paint = { mat: 'metal', tint: '#6f7376' },
  DARK: Paint = { mat: 'metal', tint: '#3b3d40' },
  GLASS: Paint = { mat: 'metal', tint: '#55636c' }
const P = (s: number, e: number): V2 => [-0.565 * s + 0.825 * e, -0.825 * s - 0.565 * e],
  at = (s: number, e: number, z: number): V3 => [...P(s, e), z],
  OUT: V3 = [-0.825, 0.565, 0],
  IN: V3 = [0.825, -0.565, 0],
  /** Towards Grüne Gasse, and away from it. */ NE: V3 = [0.565, 0.825, 0],
  SW: V3 = [-0.565, -0.825, 0],
  UP: V3 = [0, 0, 1],
  DOWN: V3 = [0, 0, -1]
/** Ridges: place along the front and height. */
const ridge = (s0: number, top: number) => (s: number) => top - RISE * Math.abs(s - s0),
  A = ridge(5.45, 16.5),
  B = ridge(11.5, 16.5),
  C = ridge(12.5, 14.25),
  F = ridge(25.5, 17.6),
  G = ridge(31.4, 17.6),
  CX = -2.6,
  /** Terrace between the two pairs of gables. */ T0 = 15.1,
  T1 = 20.83

export default landmark({
  title: 'Aegidiistraße 27',
  sources: [
    'Geobasis NRW: LoD2 (outline), DOM (heights) and DOP of 27 February 2026, dl-de/zero-2-0',
    'Mapillary pictures 1445768459985152, 686259641139945 and their neighbours, Morina, 2025, CC BY-SA 4.0',
  ],
  at: [AT[0], AT[1]],
  bearing: 180,
  z: Z,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      win = (w: number, h: number, o: Partial<Fenster> = {}) =>
        fenster(fine, { w, h, reveal: BRICK, sashes: 1, low: Math.min(0.5, h * 0.3), deep: 0.11, ...o }),
      onSlate = (w: number, h: number, sashes = 1) => win(w, h, { reveal: SLATE, sashes, deep: 0.06 }),
      /** Two windows over each other with a slate field between them: the strips that run through both brick storeys. */
      strip = (s: number, w: number, sashes = 1): Opening[] => [win(w, 1.9, { sashes })(s, 4.05), win(w, 1.85, { sashes })(s, 6.75)],
      field = (f: Face, u: number, w: number) => fine && f.block(m, u - w / 2, 5.95, u + w / 2, 6.75, 0, 0.03, SLATE)

    /** Front from s0 to s1 at depth e. Brick to TOP, slate above up to the line `roof`. */
    const piece = (s0: number, s1: number, e: number, roof: V2[], low: Opening[], high: Opening[] = [], foot = LOW) => {
      const f = new Face([...P(0, e), 0], OUT),
        put = (ring: V2[], p: Paint, list: Opening[]) => {
          m.face(
            ring.map(q => f.at(...q)),
            p,
            fine ? list.map(o => o.ring(f, o.u, o.v)) : [],
          )
          for (const o of list) out.on(f, o.part, o.u, o.v)
        }
      put(
        [
          [s0, foot],
          [s1, foot],
          [s1, TOP],
          [s0, TOP],
        ],
        BRICK,
        low,
      )
      put([[s0, TOP], [s1, TOP], ...roof], SLATE, high)
      // the slate hangs a little over the bricks
      if (fine) f.block(m, s0, TOP - 0.05, s1, TOP + 0.03, 0, 0.05, SLATE)
      return f
    }
    /** Side of a step. It looks to Grüne Gasse (`ne`) or away from it, from the front edge e0 to e1. */
    const side = (s: number, e0: number, e1: number, z1: number, ne: boolean, low: Opening[] = [], foot = LOW, split = TOP) => {
      const f = ne ? new Face([...P(s, e1), 0], NE) : new Face([...P(s, e0), 0], SW),
        w = e1 - e0
      m.face([f.at(0, foot), f.at(w, foot), f.at(w, split), f.at(0, split)], BRICK, fine ? low.map(o => o.ring(f, o.u, o.v)) : [])
      for (const o of low) out.on(f, o.part, o.u, o.v)
      if (z1 > split) m.face([f.at(0, split), f.at(w, split), f.at(w, z1), f.at(0, z1)], SLATE)
      return f
    }
    /** Roof slope between s0 and s1 from the front edge e0 back to e1, with an underside and a dark board along its front. */
    const slope = (z: (s: number) => number, s0: number, s1: number, e0: number, e1: number) => {
      const q = (s: number, e: number, d = 0) => at(s, e, z(s) + d),
        o = 0.14
      facing(m, [q(s0, e0 - o, 0.1), q(s1, e0 - o, 0.1), q(s1, e1, 0.1), q(s0, e1, 0.1)], UP, ROOF)
      facing(m, [q(s0, e0 - o, -0.12), q(s1, e0 - o, -0.12), q(s1, e0 - o, 0.1), q(s0, e0 - o, 0.1)], OUT, DARK)
      facing(m, [q(s0, e0 - o, -0.12), q(s1, e0 - o, -0.12), q(s1, e0 + 0.02, -0.12), q(s0, e0 + 0.02, -0.12)], DOWN, DARK)
    }
    /** Beam of fair concrete over the recessed shops, its foot bevelled back to the wall. */
    const beam = (f: Face, u0: number, u1: number, d = 0.45) => {
      if (!fine) return f.block(m, u0, 2.5, u1, 3.4, 0, d, BETON)
      const q = (u: number, v: number, k: number) => f.at(u, v, k)
      facing(m, [q(u0, 2.95, d), q(u1, 2.95, d), q(u1, 3.4, d), q(u0, 3.4, d)], f.n, BETON)
      facing(m, [q(u0, 2.5, 0.06), q(u1, 2.5, 0.06), q(u1, 2.95, d), q(u0, 2.95, d)], DOWN, BETON)
      facing(m, [q(u0, 3.4, d), q(u1, 3.4, d), q(u1, 3.48, 0), q(u0, 3.48, 0)], UP, BETON)
      for (const [u, n] of [
        [u0, [-f.t[0], -f.t[1], 0]],
        [u1, [f.t[0], f.t[1], 0]],
      ] as [number, V3][])
        facing(m, [q(u, 2.5, 0), q(u, 2.5, 0.06), q(u, 2.95, d), q(u, 3.4, d), q(u, 3.48, 0)], n, BETON)
    }
    /** Shop window or door to the floor under a beam. */
    const shop = (w: number, h: number, n: number, room: 'shop' | 'hall' = 'shop', deep = 0.45) => {
      const o = fenster(fine, { w, h, sashes: n, low: 0, transom: 0.18, frame: '#e4e2dc', fw: 0.07, deep, room, reveal: BRICK })
      return (s: number, v = 0.1) => o(s, v)
    }
    const pipe = (pts: V3[]) => fine && tube(m, pts, 0.05, 6, ZINC)
    const sign = (f: Face, text: string, u: number, z: number, w: number, h: number, fg: string, d = 0.47) => {
      const c = f.at(u, z, d)
      out.signs.push({
        text,
        at: [c[0], c[1], c[2]],
        bearing: ((Math.atan2(f.n[0], f.n[1]) * 180) / Math.PI + 360) % 360,
        w,
        h,
        kind: 'letters',
        fg,
      })
    }

    // 1: the corner of Grüne Gasse, half a gable to the street and a long slope over the lane
    const fa = piece(
      0,
      5.39,
      0,
      [
        [5.39, A(5.39)],
        [0, A(0)],
      ],
      [...strip(1.95, 1.75, 2), shop(2.6, 2.35, 4)(1.85)],
      [onSlate(1.15, 2.2)(2.95, 9.6), onSlate(0.5, 2.2)(3.95, 9.6)],
    )
    field(fa, 1.95, 1.75)
    beam(fa, 0.35, 4.5)
    sign(fa, 'Café Grüne Ecke', 2.4, 3.18, 2.6, 0.34, '#3a3a38')
    pipe([fa.at(5.2, A(5.2) - 0.4, 0.1), fa.at(5.2, 0, 0.1)])
    {
      const w = 4.51,
        f = new Face([...P(0, w), 0], NE),
        list = [...strip(1, 1.5), shop(2.4, 2.1, 2)(1.9, 0.35)]
      m.face([f.at(0, LOW), f.at(w, LOW), f.at(w, TOP), f.at(0, TOP)], BRICK, fine ? list.map(o => o.ring(f, o.u, o.v)) : [])
      m.face([f.at(0, TOP), f.at(w, TOP), f.at(w, A(0)), f.at(0, A(0))], SLATE)
      for (const o of list) out.on(f, o.part, o.u, o.v)
      field(f, 1, 1.5)
      beam(f, 0, 3.3, 0.3)
      if (fine) f.block(m, 0, TOP - 0.05, w, TOP + 0.03, 0, 0.05, SLATE)
      pipe([f.at(3.9, A(0) - 0.15, 0.3), f.at(3.9, A(0) - 0.6, 0.09), f.at(3.9, 0, 0.09)])
      // the last piece before no. 23 turns a little out of line
      const g = wall(out, P(-0.74, 8.85), P(0, w), LOW, TOP, BRICK, [...strip(2.3, 1.1)], fine)
      m.face([g.at(0, TOP), g.at(4.4, TOP), g.at(4.4, A(0)), g.at(0, A(0))], SLATE)
      // three-cornered dormer with slanted panes
      const [e, z0, z1] = [3.6, 10.6, 13.2],
        p = (x: number, z: number, d: number) => f.at(w - e + x, z, d),
        back = (z: number) => -(z - A(0)) / RISE
      facing(m, [p(-0.95, z0, 0.12), p(0.95, z0, 0.12), p(0, z1, 0.12)], NE, SLATE)
      for (const x of [-1, 1]) {
        facing(
          m,
          [p(x * 1.15, z0 - 0.1, 0.25), p(0, z1 + 0.15, 0.25), p(0, z1 + 0.15, back(z1 + 0.15)), p(x * 1.15, z0 - 0.1, back(z0 - 0.1))],
          UP,
          ROOF,
        )
        if (fine)
          facing(m, [p(x * 0.08, z0 + 0.15, 0.14), p(x * 0.72, z0 + 0.15, 0.14), p(x * 0.08, z1 - 0.55, 0.14)], NE, {
            mat: 'metal',
            tint: '#7f8f9c',
          })
      }
    }
    // gable of 1 above the roof of 2
    facing(m, [at(5.39, 0, B(5.39)), at(5.39, 0, A(5.39)), at(8.475, 0, A(8.475))], OUT, SLATE)

    // 2: steps out by 1.3 m, with a window in the step
    const sb = side(5.39, -1.27, 0, B(5.39), true, strip(0.66, 0.72))
    field(sb, 0.66, 0.72)
    const fb = piece(
      5.39,
      9.36,
      -1.27,
      [
        [9.36, B(9.36)],
        [5.39, B(5.39)],
      ],
      [...strip(6.55, 0.95), shop(2.4, 2.35, 2)(7.5)],
      [onSlate(1, 1.9)(7.9, 9.4)],
    )
    field(fb, 6.55, 0.95)
    beam(fb, 5.9, 9.3)
    // gable of 2 above the roof of 3
    facing(
      m,
      [
        at(9.36, -1.27, C(9.36)),
        at(12.5, -1.27, C(12.5)),
        at(15.67, -1.27, C(15.67)),
        at(15.67, -1.27, B(15.67)),
        at(11.5, -1.27, 16.5),
        at(9.36, -1.27, B(9.36)),
      ],
      OUT,
      SLATE,
    )

    // 3: the piece with the oriel, standing out over the pavement on its concrete beam
    side(9.36, CX, -1.27, C(9.36), true, [], 2.5)
    side(15.67, CX, -1.27, C(15.67), false, [], 2.5)
    const fc = piece(
      9.36,
      15.67,
      CX,
      [
        [15.67, C(15.67)],
        [12.5, 14.25],
        [9.36, C(9.36)],
      ],
      [...strip(13.05, 1.5), ...strip(10.5, 0.7)],
      [],
      2.5,
    )
    field(fc, 13.05, 1.5)
    field(fc, 10.5, 0.7)
    beam(fc, 9.36, 15.67, 0.4)
    beam(new Face([...P(9.36, -1.27), 0], NE), 0, 1.33, 0.3)
    beam(new Face([...P(15.67, CX), 0], SW), 0, 1.33, 0.3)
    facing(m, [at(9.36, CX, 2.5), at(15.67, CX, 2.5), at(15.67, -1, 2.5), at(9.36, -1, 2.5)], DOWN, BETON)
    {
      // wall behind the recess
      const f = new Face([...P(0, -1.2), 0], OUT),
        list = [shop(1.5, 2.2, 1, 'hall', 0.3)(11), shop(1.9, 2.3, 2)(13.9)]
      m.face([f.at(9.36, LOW), f.at(15.67, LOW), f.at(15.67, 2.6), f.at(9.36, 2.6)], BRICK, fine ? list.map(o => o.ring(f, o.u, o.v)) : [])
      for (const o of list) out.on(f, o.part, o.u, o.v)
      // oriel: one wide window between two slanted cheeks of slate, tapering to the wall below
      const q = (s: number, z: number, d: number) => fc.at(s, z, d),
        D = 0.95,
        [a0, a1, b0, b1] = [9.9, 15.3, 11.05, 14.05],
        [z0, z1] = [8.55, 11.25],
        foot = 7.55
      facing(m, [q(b0, z0, D), q(b1, z0, D), q(b1, z1, D), q(b0, z1, D)], OUT, SLATE)
      facing(m, [q(a0, z0, 0), q(b0, z0, D), q(b0, z1, D), q(a0, z1, 0)], NE, SLATE)
      facing(m, [q(b1, z0, D), q(a1, z0, 0), q(a1, z1, 0), q(b1, z1, D)], SW, SLATE)
      facing(m, [q(b0, z0, D), q(b1, z0, D), q(13.1, foot, 0.02), q(12, foot, 0.02)], DOWN, SLATE)
      facing(m, [q(a0, z0, 0), q(b0, z0, D), q(12, foot, 0.02)], DOWN, SLATE)
      facing(m, [q(a1, z0, 0), q(b1, z0, D), q(13.1, foot, 0.02)], DOWN, SLATE)
      const tip = q(12.55, 13.95, 0.1)
      facing(m, [q(b0 - 0.1, z1 - 0.05, D + 0.14), q(b1 + 0.1, z1 - 0.05, D + 0.14), tip], OUT, ROOF)
      facing(m, [q(a0 - 0.1, z1 - 0.05, 0), q(b0 - 0.1, z1 - 0.05, D + 0.14), tip], [0.4, 0.58, 0.7], ROOF)
      facing(m, [q(a1 + 0.1, z1 - 0.05, 0), q(b1 + 0.1, z1 - 0.05, D + 0.14), tip], [-0.4, -0.58, 0.7], ROOF)
      facing(m, [q(a0, z1 - 0.06, 0), q(b0 - 0.1, z1 - 0.06, D + 0.14), q(b1 + 0.1, z1 - 0.06, D + 0.14), q(a1, z1 - 0.06, 0)], DOWN, FRAME)
      const g = new Face(q(0, 0, D + 0.01), OUT),
        o = fenster(fine, { w: 2.7, h: 1.95, low: 0.5, sashes: 2, reveal: SLATE, deep: 0.02 })((b0 + b1) / 2, 9.15)
      out.on(g, o.part, o.u, o.v)
    }

    // 4: the low piece under the roof terrace
    const fd = piece(
      15.67,
      19.35,
      -1.4,
      [
        [19.35, 11.05],
        [15.67, 11.05],
      ],
      [...strip(18, 1), shop(2.2, 2.35, 2)(17.3)],
    )
    field(fd, 18, 1)
    beam(fd, 15.8, 19.2)
    facing(m, [at(15.4, -1.62, 10.95), at(19.35, -1.62, 10.95), at(19.35, 0.35, FLAT + 0.1), at(15.1, 0.35, FLAT + 0.1)], UP, ROOF)
    if (fine) tube(m, [at(15.7, -1.72, 10.92), at(19.3, -1.72, 10.92)], 0.07, 6, ZINC)
    pipe([at(15.85, -1.72, 10.9), at(15.85, -1.5, 10.4), at(15.85, -1.5, 0)])

    // 5: staircase, glass from the door to the roof
    const fe = piece(
      19.35,
      22.47,
      -1.88,
      [
        [22.47, F(22.47)],
        [19.35, F(19.35)],
      ],
      [
        set(portal(1.05, 2.15, 0.35, BRICK, { mat: 'paint', tint: '#dddbd5' }), 1.05, 2.15, 20.1, 0.05),
        shop(1.3, 2.15, 1, 'hall', 0.35)(21.45, 0.05),
      ],
    )
    side(19.35, -1.88, -1.4, F(19.35), true)
    side(22.47, -1.88, -1.38, F(22.47), false)
    for (const [z0, z1] of [
      [3.55, 5.35],
      [5.4, 7.05],
      [7.1, 8.8],
      [8.85, 10.7],
    ]) {
      const g = new Face([...P(0, -1.9), 0], OUT)
      for (const [s, w] of [
        [20.2, 1],
        [21.55, 1.6],
      ]) {
        const o = fenster(fine, { w, h: z1 - z0, reveal: FRAME, deep: 0.02, room: 'hall', fw: 0.06 })(s, z0)
        out.on(g, o.part, o.u, o.v)
      }
      if (fine) g.block(m, 19.65, z1 - 0.06, 22.4, z1 + 0.12, 0, 0.06, FRAME)
    }
    beam(fe, 19.4, 22.4, 0.7)
    sign(fe, '27', 21, 3.17, 0.42, 0.3, '#5a5955', 0.72)

    // 6: behind the next step; its ridge stands on the edge of 7
    const ff = piece(
      22.47,
      25.1,
      -1.38,
      [
        [25.1, F(25.1)],
        [22.47, F(22.47)],
      ],
      [...strip(23.6, 0.8), shop(1.6, 2.35, 1)(23.7)],
      [onSlate(0.9, 2)(24.1, 9.6)],
    )
    field(ff, 23.6, 0.8)
    beam(ff, 22.6, 25)
    facing(m, [at(25.1, -1.38, G(25.1)), at(25.1, -1.38, F(25.1)), at(25.5, -1.38, 17.6), at(28.45, -1.38, F(28.45))], OUT, SLATE)

    // 7: the widest step, 1.7 m, with the supermarket
    const sg = side(25.1, -3.11, -1.38, G(25.1), true, strip(0.95, 0.8))
    field(sg, 0.95, 0.8)
    pipe([sg.at(0.25, G(25.1) - 0.3, 0.1), sg.at(0.25, 0, 0.1)])
    const fg = piece(
      25.1,
      31.53,
      -3.11,
      [
        [31.53, G(31.53)],
        [31.4, 17.6],
        [25.1, G(25.1)],
      ],
      [...strip(27.15, 2.3, 2), ...[4.05, 6.95].map(z => win(0.55, 1.55, { low: 0 })(30.55, z)), shop(4.7, 2.35, 4)(28.3)],
      [onSlate(1.9, 2.2, 2)(28.6, 9.5), onSlate(0.9, 1.9)(30.5, 12.9)],
    )
    field(fg, 27.15, 2.3)
    beam(fg, 25.5, 31.2)
    sign(fg, 'Frischmarkt', 28.3, 3.18, 2.6, 0.36, '#2f4f86')
    {
      // the shop's sign hangs square to the street
      const p = at(25.5, -3.13, 0),
        q = (d: number, x: number): V2 => [p[0] + OUT[0] * d + NE[0] * x, p[1] + OUT[1] * d + NE[1] * x]
      prism(m, ccw([q(0.15, -0.07), q(1.05, -0.07), q(1.05, 0.07), q(0.15, 0.07)]), 2.9, 3.8, { mat: 'paint', tint: '#274a80' })
      if (fine)
        for (const x of [-0.075, 0.075])
          facing(
            m,
            [
              [...q(0.24, x), 2.99],
              [...q(0.96, x), 2.99],
              [...q(0.96, x), 3.71],
              [...q(0.24, x), 3.71],
            ],
            x > 0 ? NE : SW,
            { mat: 'paint', tint: '#e2b93c' },
          )
    }

    // 8: the other half of the last gable
    side(31.53, -3.11, -2.65, G(31.53), false)
    const fh = piece(
      31.53,
      36.72,
      -2.65,
      [
        [36.72, G(36.72)],
        [31.53, G(31.53)],
      ],
      [...strip(32.85, 1.75, 2), ...[4.05, 6.95].map(z => win(0.55, 1.55, { low: 0 })(35.4, z)), shop(3.4, 2.35, 3)(33.9)],
      [onSlate(1.5, 2, 2)(33.3, 9.5)],
    )
    field(fh, 32.85, 1.75)
    beam(fh, 31.8, 36.4)
    pipe([fh.at(36.5, G(36.5) - 0.3, 0.1), fh.at(36.5, 0, 0.1)])

    // 9: the corner towards no. 30, with a slanted bay and a hipped roof of tiles
    {
      const EAVE = 10.55,
        K: V2[] = [
          [36.72, -2.65],
          [36.72, -3.25],
          [38.31, -4.71],
          [41.98, -4.72],
          [41.95, -3.9],
        ],
        edge = (i: number, list: Opening[] = []) => {
          const f = wall(out, P(...K[i]), P(...K[i + 1]), LOW, EAVE, BRICK, list, fine)
          for (const o of list) if (o.v === 4.05) field(f, o.u, o.part === list[0].part ? 1.45 : 2.5)
          return f
        }
      edge(0)
      const bay = edge(1, strip(1.08, 1.45, 2)),
        fi = edge(2, [...strip(1.85, 2.5, 3), shop(3, 2.35, 2)(1.85)])
      edge(3)
      beam(bay, 0.1, 2.05, 0.35)
      beam(fi, 0.1, 3.5, 0.35)
      sign(fi, 'Backstube', 1.85, 3.18, 1.6, 0.32, '#6b3e26', 0.37)
      const r0 = at(40.6, 0.35, 15.7),
        r1 = at(42, 0.35, 15.7),
        ze = EAVE - 0.15,
        o = 0.35,
        c = [at(36.6, -3.45, ze), at(38.2, -4.71 - o, ze), at(41.98, -4.72 - o, ze)]
      facing(m, [c[1], c[2], r1, r0], UP, TILES)
      facing(m, [c[0], c[1], r0], UP, TILES)
      facing(m, [c[0], at(36.6, 0.35, 12.1), r0], UP, TILES)
      facing(m, [r0, r1, at(41.9, 6, 12), at(37, 6, 12), at(36.6, 0.35, 12.1)], UP, TILES)
      facing(m, [c[0], c[1], c[2], at(41.98, -4.7, ze), at(38.3, -4.7, ze), at(36.72, -3.25, ze)], DOWN, DARK)
      if (fine) {
        tube(m, [c[0], c[1], c[2]], 0.08, 6, ZINC)
        tube(m, [r0, r1], 0.1, 6, TILES)
        tube(m, [c[1], r0], 0.08, 6, TILES)
      }
      pipe([at(38.15, -5, ze), at(38.25, -4.85, ze - 0.4), at(38.25, -4.85, 0)])
      // flat dormer
      const f = new Face([...P(0, -3.6), 0], OUT)
      f.block(m, 39.2, 11.3, 41.2, 13.2, -3, 0, SLATE)
      f.block(m, 39.05, 13.2, 41.35, 13.32, -3.2, 0.15, DARK)
      const w = fenster(fine, { w: 1.6, h: 1.2, sashes: 2, reveal: SLATE, deep: 0.02 })(40.2, 11.85)
      out.on(new Face([...P(0, -3.62), 0], OUT), w.part, w.u, w.v)
    }

    // roofs, each from its own front edge back to the long rear slope
    const END = 7.6
    slope(A, -0.25, 5.45, 0, END)
    slope(A, 5.45, 8.475, 0, END)
    slope(B, 5.2, 8.475, -1.27, 0)
    slope(B, 8.475, 11.5, -1.27, END)
    slope(B, 11.5, T0, -1.27, END)
    slope(B, T0, 15.67, -1.27, 0.3)
    slope(C, 9.15, 12.5, CX, -1.2)
    slope(C, 12.5, 15.88, CX, -1.2)
    slope(F, 19.35, T1, -1.88, 0.3)
    slope(F, T1, 22.47, -1.88, END)
    slope(F, 22.47, 25.5, -1.38, END)
    slope(F, 25.5, 28.45, -1.38, END)
    slope(G, 24.9, 28.45, -3.11, -1.38)
    slope(G, 28.45, 31.4, -3.11, END)
    slope(G, 31.4, 36.8, -2.65, END)
    for (const [z, s0, s1, top, e0] of [
      [A, 0, 8.475, 5.45, 0],
      [B, 8.475, T0, 11.5, -1.27],
      [F, T1, 28.45, 25.5, -1.38],
      [G, 28.45, 36.8, 31.4, -3.11],
    ] as const) {
      facing(m, [at(s0, END, 10.8), at(s1, END, 10.8), at(s1, END, z(s1)), at(top, END, z(top)), at(s0, END, z(s0))], IN, SLATE)
      if (fine) tube(m, [at(top, e0 - 0.1, z(top) + 0.12), at(top, END, z(top) + 0.12)], 0.09, 6, DARK)
    }

    // terraces with their white parapets
    facing(m, [at(T0, 0.2, FLAT), at(T1, 0.2, FLAT), at(T1, 8, FLAT), at(T0, 8, FLAT)], UP, PAVE)
    for (const [s0, e0, s1, e1, h] of [
      [T0, 0.4, T1, 0.4, 0.55],
      [17.2, 0.45, 17.2, 7.9, 0.8],
      [T0 - 0.3, 4.2, 17.2, 4.2, 1.1],
      [T0, 3.4, T0, 7.9, 1],
    ]) {
      const w = 0.1,
        across = Math.abs(s1 - s0) > Math.abs(e1 - e0)
      prism(
        m,
        ccw(
          across
            ? [P(s0, e0 - w), P(s1, e1 - w), P(s1, e1 + w), P(s0, e0 + w)]
            : [P(s0 - w, e0), P(s0 + w, e0), P(s1 + w, e1), P(s1 - w, e1)],
        ),
        FLAT - 0.4,
        FLAT + h,
        WHITE,
      )
    }
    // glazed hall in the last roof
    prism(m, ccw([P(34.5, -0.5), P(38.9, -0.5), P(38.9, 4.05), P(34.5, 4.05)]), 11.5, 16, WHITE)
    prism(m, ccw([P(34.8, -0.2), P(38.6, -0.2), P(38.6, 3.75), P(34.8, 3.75)]), 15.9, 16.1, GLASS)
    if (fine)
      for (let i = 0; i <= 4; i++) {
        const s = 34.8 + i * 0.94
        prism(m, ccw([P(s, -0.2), P(s + 0.07, -0.2), P(s + 0.07, 3.75), P(s, 3.75)]), 16, 16.16, WHITE)
      }

    // rear: one long slope falling to the yard, and the plain wall under it
    const rear = (e: number) => FLAT - 0.65 * (e - 7.6),
      R: V2[] = [
        [4.9, 8.8],
        [5.75, 9.7],
        [9.28, 11.54],
        [25.85, 11.54],
        [25.84, 10.93],
        [37.35, 10.92],
        [37.36, 9.25],
        [41.1, 9.24],
      ]
    facing(m, [at(36.7, END, 12), at(42, 5.9, 12.05), at(41.1, 9.24, 11.6), at(37.3, 9.25, 11.6)], UP, TILES)
    const plain = win(1.05, 1.5, { low: 0 })
    for (let i = 0; i + 1 < R.length; i++) {
      const [a, b] = [R[i], R[i + 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        [z0, z1] = [rear(a[1]), rear(b[1])]
      wall(
        out,
        P(...b),
        P(...a),
        LOW,
        Math.min(z0, z1),
        BRICK,
        l > 4 ? evenly(l, 2.9, 1.6).flatMap(u => [1.4, 4.35, 7.35].map(v => plain(u, v))) : [],
        fine,
      )
      if (b[0] - a[0] > 0.5) {
        facing(m, [at(a[0], END, FLAT), at(b[0], END, FLAT), at(b[0], b[1] + 0.25, z1 - 0.1), at(a[0], a[1] + 0.25, z0 - 0.1)], UP, ROOF)
        facing(m, [at(...a, Math.min(z0, z1)), at(...b, Math.min(z0, z1)), at(...b, z1), at(...a, z0)], IN, BRICK)
        if (fine && l > 4) tube(m, [at(a[0], a[1] + 0.3, z0 - 0.12), at(b[0], b[1] + 0.3, z1 - 0.12)], 0.07, 6, ZINC)
      }
    }
    // against no. 30
    facing(
      m,
      [at(41.95, -3.9, LOW), at(41.1, 9.24, LOW), at(41.1, 9.24, 11.5), at(41.9, 5.9, 12), at(42, 0.35, 15.6), at(41.98, -4.7, 10.5)],
      SW,
      BRICK,
    )
    prism(
      out.hit,
      ccw([
        P(0, 0),
        P(0, 4.5),
        P(-0.74, 8.85),
        ...R.map(q => P(...q)),
        P(41.98, -4.72),
        P(38.31, -4.71),
        P(36.72, -3.25),
        P(36.72, -2.65),
        P(31.53, -2.65),
        P(31.53, -3.11),
        P(25.1, -3.11),
        P(25.1, -1.38),
        P(22.47, -1.38),
        P(22.47, -1.88),
        P(19.35, -1.88),
        P(19.35, -1.4),
        P(5.39, -1.27),
        P(5.39, 0),
      ]),
      LOW,
      TOP,
    )
    return out
  },
})
