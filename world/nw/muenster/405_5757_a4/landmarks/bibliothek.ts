// University library, the brick building on Krummer Timpen: a drum wall without windows, a glazed corner, and beside the pier a slot as high
// as the house. It narrows into a passage, where nine steps lead up to the raised deck in front of the main door.
// Outline and heights come from the survey, whose curved wall lies within 9 cm of one circle. Door, lintel, glass corner and letters were
// measured in a photo whose camera was solved from the corners of the house. No free photo shows the inside of the passage: where it runs,
// the nine steps, their handrail and the lift are in OpenStreetMap, what they look like is assumed.
import { landmark, Part, type Context } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, compass, Face, prism, tube } from '../../../../../kit/shapes.ts'
import type { Opening } from '../../../../../kit/classical.ts'
import { bond, clinker, foot, grid, line, rect, skin, windows, type Grid } from './fronts.ts'
import { walk } from './strasse.ts'

const BRICK = clinker('#6a483b'),
  /** The lowest three metres are pointed in a paler mortar. */
  LOW = clinker('#694c47'),
  CONCRETE: Paint = { mat: 'concrete', tint: '#8d8981' },
  PALE: Paint = { mat: 'concrete', tint: '#a9a59b' },
  PLASTER: Paint = { mat: 'plaster', tint: '#bcb9b1' },
  COPING: Paint = { mat: 'metal', tint: '#a4a8aa' },
  FRAME: Paint = { mat: 'paint', tint: '#3b3838' },
  BAND: Paint = { mat: 'paint', tint: '#57514f' },
  DOOR: Paint = { mat: 'paint', tint: '#40312e' },
  STEEL: Paint = { mat: 'metal', tint: '#aaa9a4' },
  DARK: Paint = { mat: 'paint', tint: '#2f3134' },
  SLABS: Paint = { mat: 'paving', tint: '#6b6661' },
  DECK: Paint = { mat: 'paving', tint: '#706e70', uv: 0.6 },
  GLOW: Paint = { mat: 'glow', tint: '#e9e2cb' }

// ---- plan, in the block's own metres; heights above the sea
const [CX, CY, R] = [212.102, 29.063, 33.674],
  rad = (a: number) => (a * Math.PI) / 180,
  /** A point on the drum wall. Angles grow southwards along the street. */
  on = (a: number, r = R): V2 => [CX + r * Math.cos(rad(a)), CY + r * Math.sin(rad(a))],
  [A_PIER, A_NORTH, A_SOUTH, A_BAY, A_END] = [135.4, 141, 151.43, 168.05, 171],
  SW = on(A_END),
  S: V2 = [187.76, 28.3],
  E: V2 = [199.23, 45.21],
  N: V2 = [188.16, 52.69],
  /** Corners of the slot: its mouth on the drum, a fold in each side, and the way into the passage. */
  MOUTH_S = on(A_SOUTH),
  MOUTH_N = on(A_NORTH),
  FOLD_S: V2 = [190.95, 43.95],
  FOLD_N: readonly V2[] = [
    [188.15, 48.76],
    [188.24, 48.89],
  ],
  IN_S: V2 = [191.46, 43.6],
  IN_N: V2 = [192.9, 45.73]

const DIG = 56.3,
  TOP = 69.7,
  PIER_TOP = 69.92,
  /** Underside of the roof over the slot. */ LID = 69.2,
  /** Where the pale mortar ends. */ TONE = 60.2,
  /** Floor of the slot, and the deck that the steps reach. */ FLOOR = 57.44,
  UP = 58.98,
  /** Ceiling of the passage. */ HEAD = 61.43,
  STEPS = 9,
  TREAD = 0.31,
  /** From the mouth of the passage to its first riser, and its whole length. */ START = 0.42,
  DEEP = 5.52

/** A piece of the drum wall, seen from the street: its stones run on round the bend and lie level with those of the straight walls. */
function drum(m: Mesh, a0: number, a1: number, z0: number, z1: number, n: number, p: Paint) {
  m.paint(p)
  m.sheet(2, n + 1, (row, c) => {
    const a = a0 + ((a1 - a0) * c) / n,
      [x, y] = on(a),
      z = row ? z1 : z0
    return { p: [x, y, z], n: [Math.cos(rad(a)), Math.sin(rad(a)), 0], u: rad(a) * R, v: z }
  })
}
const level = (ring: readonly V2[], z: number) => ring.map(([x, y]): V3 => [x, y, z])
/** A wall in its two shades of mortar. Where the change runs through a window, both pieces are notched round it. */
function brick(out: Part, f: Face, u0: number, u1: number, top: number, list: readonly Opening[], fine: boolean) {
  const reach = (o: Opening) => {
      const q = o.ring(f, o.u, o.v).map(p => f.uv(p)),
        [a, b] = [q.map(p => p[0]), q.map(p => p[1])]
      return [Math.min(...a), Math.max(...a), Math.min(...b), Math.max(...b)] as const
    },
    across = fine ? list.filter(o => reach(o)[2] < TONE && reach(o)[3] > TONE).sort((a, b) => a.u - b.u) : [],
    rest = list.filter(o => !across.includes(o)),
    /** Along the change of mortar from left to right, down or up round every window. */
    edge = (k: 2 | 3) =>
      across
        .map(o => reach(o))
        .flatMap((r): V2[] => [
          [r[0], TONE],
          [r[0], r[k]],
          [r[1], r[k]],
          [r[1], TONE],
        ]),
    low: V2[] = [[u0, DIG], [u1, DIG], [u1, TONE], ...edge(2).reverse(), [u0, TONE]],
    high: V2[] = [[u0, TONE], ...edge(3), [u1, TONE], [u1, top], [u0, top]]
  for (const [ring, p, part] of [
    [low, LOW, rest.filter(o => o.v < TONE)],
    [high, BRICK, rest.filter(o => o.v >= TONE)],
  ] as const)
    skin(out, f, ring, p, part, fine, 0, 0)
  for (const o of across) out.on(f, o.part, o.u, o.v)
}
const solid = (out: Part, a: V2, b: V2, z0: number, z1: number) =>
  out.hit.face([
    [a[0], a[1], z0],
    [b[0], b[1], z0],
    [b[0], b[1], z1],
    [a[0], a[1], z1],
  ])

/** The glazed corner, three storeys of it between bands of sheet metal. */
function corner(out: Part, side: Face, fine: boolean) {
  const m = out.m,
    /** The same flat piece of glass stands on the chord of the drum. */
    { L, f: west } = line(on(A_BAY), SW, 0),
    storeys: readonly V2[] = [
      [58.9, 62.14],
      [62.49, 65.83],
      [66.17, 69.38],
    ],
    w = 4.56,
    make = (o: Pick<Grid, 'w' | 'h' | 'cols' | 'seed'>) =>
      grid({ ...o, frame: FRAME, side: FRAME, e: 0.07, deep: 0.07, room: 'office', sill: null }, fine)
  storeys.forEach(([v0, v1], i) => {
    const h = v1 - v0
    out.on(west, make({ w: L, h, seed: i, cols: [[1.3, [[0, 'glass']]], [0, [[0, 'glass']]]] }), 0, v0) // prettier-ignore
    out.on(
      side,
      make({
        w,
        h,
        seed: i + 5,
        cols: [
          [0.36, [[0, 'glass']]],
          [1.76, [[0, 'glass']]],
          [1.16, [[0.14, 'solid'], [2.6, 'glass'], [0, 'glass']]], // prettier-ignore
          [0, [[0, 'glass']]],
        ],
      }),
      0,
      v0,
    )
    // the sash that opens has nine white bars in front of it
    if (fine)
      for (let k = 0; k < 9; k++) {
        const v = v0 + 0.19 + k * 0.118
        tube(m, [side.at(2.2, v, 0.05), side.at(3.24, v, 0.05)], 0.014, 5, { mat: 'paint', tint: '#dedfdc' }, true)
      }
  })
  // sill, two bands and the head, each folded round the corner
  for (const [v0, v1, d] of [
    [58.78, 58.9, 0.05],
    [62.14, 62.49, 0.09],
    [65.83, 66.17, 0.09],
    [69.38, 69.52, 0.03],
  ]) {
    west.block(m, -0.06, v0, L + d * 0.8, v1, -0.1, d, BAND)
    side.block(m, -d * 0.8, v0, w + 0.06, v1, -0.1, d)
  }
  // the post in the corner itself
  box(m, [SW[0] + 0.05, SW[1] + 0.02, 58.9], 0.13, 0.13, 10.5, Math.atan2(S[1] - SW[1], S[0] - SW[0]), FRAME)
}

/** Rails of a landing and of a flight: a round bar for the hand, two thinner ones below. */
function guard(out: Part, a: V3, b: V3, fine: boolean) {
  const at = (t: number, h: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + h],
    run = Math.hypot(b[0] - a[0], b[1] - a[1]),
    turn = Math.atan2(b[1] - a[1], b[0] - a[0])
  out.hit.face([a, b, at(1, 1.02), at(0, 1.02)])
  if (!fine) return
  tube(out.m, [at(0, 1.012), at(1, 1.012)], 0.028, 8, STEEL, true)
  for (const h of [0.14, 0.9]) tube(out.m, [at(0, h), at(1, h)], 0.014, 5, DARK, true)
  for (const t of [0.03, 0.5, 0.97]) box(out.m, at(t, 0), 0.043, 0.039, 1, turn, DARK)
  for (let i = 1, n = Math.round(run / 0.12); i < n; i++) box(out.m, at(i / n, 0.14), 0.012, 0.016, 0.76, turn, DARK)
}

function build({ fine }: Context): Part {
  const out = new Part(),
    m = out.m,
    h = out.hit
  h.solid = true
  const pieces = (n: number) => (fine ? n : Math.ceil(n * 0.35))

  // ---- the drum wall, its glazed corner, and the pier beyond the slot
  const n1 = pieces(26),
    n2 = pieces(5),
    n3 = pieces(9)
  drum(m, A_SOUTH, A_BAY, DIG, TONE, n1, LOW)
  drum(m, A_SOUTH, A_BAY, TONE, TOP, n1, BRICK)
  drum(m, A_BAY, A_END, DIG, 58.82, n2, LOW)
  drum(m, A_BAY, A_END, 69.5, TOP, n2, BRICK)
  drum(m, A_PIER, A_NORTH, DIG, TONE, n3, LOW)
  drum(m, A_PIER, A_NORTH, TONE, PIER_TOP, n3, BRICK)
  for (const [a0, a1, n] of [
    [A_PIER, A_NORTH, 2],
    [A_SOUTH, A_END, 6],
  ])
    for (let i = 0; i < n; i++) solid(out, on(a0 + ((a1 - a0) * i) / n), on(a0 + ((a1 - a0) * (i + 1)) / n), DIG, TOP)

  const south = line(SW, S, 0),
    east = line(S, E, 0),
    north = line(E, N, 0),
    bay = 4.56
  skin(out, south.f, rect(0, DIG, bay, 58.82), LOW, [], fine, 0, 0)
  skin(out, south.f, rect(0, 69.5, bay, TOP), BRICK, [], fine, 0, 0)
  brick(out, south.f, bay, south.L, TOP, [], fine)
  // the opening's side: the glass stands a hand back from the face of the wall
  m.face([south.f.at(bay, 58.82, -0.14), south.f.at(bay, 58.82, 0), south.f.at(bay, 69.5, 0), south.f.at(bay, 69.5, -0.14)], BRICK)
  corner(out, south.f, fine)
  solid(out, SW, S, DIG, TOP)

  // ---- narrow windows towards the yard; three columns on the north side were measured, those on the east side are assumed
  const win = windows(
      { w: 0.54, h: 1.25, frame: '#2c2b2c', e: 0.05, deep: 0.2, side: BRICK, sill: CONCRETE, room: 'office', seed: 4 },
      fine,
    ),
    rows = [59.46, 62.88, 66.04],
    lintels = (f: Face, us: readonly number[], vs: readonly number[]) => {
      if (fine)
        for (const u of us)
          for (const v of vs) f.block(m, u - 0.36, v + 1.25, u + 0.36, v + 1.42, 0, 0.012, { mat: 'concrete', tint: '#6f675f' })
      return us.flatMap(u => vs.map(v => win(u, v)))
    }
  brick(out, north.f, 0, north.L, TOP, lintels(north.f, [9.78, 10.66, 11.66], rows), fine)
  solid(out, E, N, DIG, TOP)

  // ---- the passage comes out between u 14.74 and 17.31 of the east side
  const [X0, X1] = [14.74, 17.31],
    out0 = east.f.at(X0, 0),
    out1 = east.f.at(X1, 0)
  brick(out, east.f, 0, X0, TOP, lintels(east.f, [2.1, 5.3, 8.5, 11.7], rows), fine)
  skin(out, east.f, rect(X0, DIG, X1, UP), LOW, [], false)
  skin(out, east.f, rect(X0, HEAD, X1, TOP), BRICK, [], false)
  brick(out, east.f, X1, east.L, TOP, [], fine)
  const at2 = (q: V3): V2 => [q[0], q[1]]
  solid(out, S, at2(out0), DIG, TOP)
  solid(out, at2(out1), E, DIG, TOP)
  solid(out, at2(out0), at2(out1), DIG, UP)
  solid(out, at2(out0), at2(out1), HEAD, TOP)
  // a steel angle carries the bricks over the way out
  east.f.block(m, X0 - 0.14, HEAD - 0.02, X1 + 0.14, HEAD + 0.13, -0.05, 0.012, BAND)

  // ---- the slot: pier side with its door, the far side, and the wall over the passage
  const pier = line(MOUTH_N, FOLD_N[0], 0),
    far = line(FOLD_N[1], IN_N, 0),
    over = line(IN_N, IN_S, 0),
    fold = line(IN_S, FOLD_S, 0),
    left = line(FOLD_S, MOUTH_S, 0)
  const [D0, D1, D2, D3] = [1.05, 2.07, 57.48, 59.42]
  m.face(
    rect(0, DIG, pier.L, TONE).map(q => pier.f.at(...q)),
    LOW,
    fine ? [rect(D0, D2, D1, D3).map(q => pier.f.at(...q))] : [],
  )
  skin(out, pier.f, rect(0, TONE, pier.L, LID), BRICK, [], false)
  door(out, pier.f, D0, D2, D1, D3, fine)
  const jog = line(FOLD_N[0], FOLD_N[1], 0)
  brick(out, jog.f, 0, jog.L, LID, [], false)
  brick(out, far.f, 0, far.L, LID, [], false)
  brick(out, fold.f, 0, fold.L, LID, [], false)
  brick(out, left.f, 0, left.L, LID, [], false)
  skin(out, over.f, rect(0, HEAD, over.L, LID), BRICK, [], false)
  over.f.block(m, 0, HEAD, over.L, HEAD + 0.24, -0.02, 0.012, PALE)
  for (const [a, b] of [
    [MOUTH_N, FOLD_N[0]],
    [FOLD_N[0], FOLD_N[1]],
    [FOLD_N[1], IN_N],
    [IN_S, FOLD_S],
    [FOLD_S, MOUTH_S],
  ])
    solid(out, a, b, DIG, LID)
  solid(out, IN_N, IN_S, HEAD, LID)
  for (const [s, d] of [
    [pier, 0.45],
    [far, 0.5],
    [left, 0.6],
  ] as const)
    if (fine) foot(out, s.f, s.L, d)

  // floor of the slot: level at the passage, and at the pavement as high as the pavement
  const inN: V2 = [IN_N[0] + 0.13, IN_N[1] + 0.19],
    cols = fine ? 8 : 2,
    rowsIn = fine ? 3 : 1,
    /** Place along and across the passage, so that the joints run with its walls. */
    joints = (x: number, y: number): V2 => [x * 0.828 - y * 0.56, x * 0.56 + y * 0.828],
    ground = (r: number, c: number): V3 => {
      const a = on(A_SOUTH + 0.2 + ((A_NORTH - 0.35 - A_SOUTH) * c) / cols, R + 0.04),
        b: V2 = [IN_S[0] + ((inN[0] - IN_S[0]) * c) / cols, IN_S[1] + ((inN[1] - IN_S[1]) * c) / cols],
        t = r / rowsIn,
        zA = walk(...a) + 0.004
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, zA + (FLOOR - zA) * Math.min(1, t * 3)]
    }
  m.paint(SLABS)
  m.sheet(
    rowsIn + 1,
    cols + 1,
    (r, c) => {
      const p = ground(r, c),
        [u, v] = joints(p[0], p[1])
      return { p, n: [0, 0, 1], u, v }
    },
    true,
  )
  h.sheet(2, 3, (r, c) => ({ p: ground(r * rowsIn, (c * cols) / 2), n: [0, 0, 1], u: 0, v: 0 }), true)

  // ---- the passage: nine steps up, a landing, and out over the yard to the deck
  const way = (s: number, w: number, z: number): V3 => [IN_S[0] + 0.8285 * s + 0.56 * w, IN_S[1] - 0.56 * s + 0.8285 * w, z],
    W = Math.hypot(IN_N[0] - IN_S[0], IN_N[1] - IN_S[1]),
    rise = (UP - FLOOR) / STEPS,
    /** A level field of slabs, its corners counter-clockwise, whose joints run with the passage. */
    slabs = (a: V3, b: V3, c: V3, d: V3, p: Paint) => {
      m.paint(p)
      m.sheet(2, 2, (r, k) => {
        const q = r ? (k ? c : d) : k ? b : a,
          [u, v] = joints(q[0], q[1])
        return { p: q, n: [0, 0, 1], u, v }
      })
    },
    end = START + TREAD * (STEPS - 1)
  for (const [a, b] of [
    [way(DEEP, 0, 0), way(0, 0, 0)],
    [way(0, W, 0), way(DEEP, W, 0)],
  ]) {
    const { f, L } = line(at2(a), at2(b), 0)
    m.face([f.at(0, DIG), f.at(L, DIG), f.at(L, HEAD), f.at(0, HEAD)], LOW)
    solid(out, at2(a), at2(b), DIG, HEAD)
  }
  slabs(way(0, 0, FLOOR), way(START, 0, FLOOR), way(START, W, FLOOR), way(0, W, FLOOR), SLABS)
  h.face([way(-0.1, 0, FLOOR), way(START, 0, FLOOR), way(START, W, FLOOR), way(-0.1, W, FLOOR)])
  for (let i = 0; i < STEPS; i++) {
    const s0 = START + TREAD * i,
      s1 = i === STEPS - 1 ? DEEP : s0 + TREAD,
      z0 = FLOOR + rise * i,
      z1 = z0 + rise,
      riser = [way(s0, W, z0), way(s0, 0, z0), way(s0, 0, z1), way(s0, W, z1)],
      tread = [way(s0, 0, z1), way(s1, 0, z1), way(s1, W, z1), way(s0, W, z1)]
    m.face(riser, { mat: 'concrete', tint: '#8d8981', k: 0.9 })
    if (i < STEPS - 1) m.face(tread, CONCRETE)
    else slabs(tread[0], tread[1], tread[2], tread[3], SLABS)
    h.face(riser)
    h.face(tread)
    // a strip that one feels underfoot along every edge
    if (fine) m.face([way(s0 + 0.03, 0.02, z1 + 0.003), way(s0 + 0.075, 0.02, z1 + 0.003), way(s0 + 0.075, W - 0.02, z1 + 0.003), way(s0 + 0.03, W - 0.02, z1 + 0.003)], DARK) // prettier-ignore
  }
  m.face([way(0, W, HEAD), way(DEEP, W, HEAD), way(DEEP, 0, HEAD), way(0, 0, HEAD)], PLASTER)
  h.face([way(0, W, HEAD), way(DEEP, W, HEAD), way(DEEP, 0, HEAD), way(0, 0, HEAD)])
  const lie = Math.atan2(-0.56, 0.8285)
  if (fine) {
    for (const s of [1.35, 4.1]) {
      box(m, way(s, W / 2, HEAD - 0.07), 1.24, 0.17, 0.07, lie, STEEL)
      box(m, way(s, W / 2, HEAD - 0.085), 1.18, 0.12, 0.016, lie, GLOW, true)
    }
    for (const w of [0.075, W - 0.075]) {
      const wall = w < 1 ? 0 : W,
        hand = (s: number): V3 =>
          way(s, w, FLOOR + 0.9 + Math.max(0, Math.min(1, (s - START + TREAD) / (end - START + TREAD))) * (UP - FLOOR))
      tube(m, [hand(START - TREAD - 0.3), hand(START - TREAD), hand(end), hand(end + 0.35)], 0.021, 8, STEEL, true)
      for (const s of [START - 0.25, START + 0.75, START + 1.65, end + 0.2]) {
        const q = hand(s)
        tube(m, [q, [q[0], q[1], q[2] - 0.06], way(s, wall, q[2] - 0.06)], 0.008, 5, STEEL)
      }
    }
    lift(out, far.f, far.L - 1.5)
  }

  // ---- from the way out over to the library wing and the deck
  const yard: V2[] = [out0, way(DEEP + 2.72, 0, 0), way(DEEP + 2.72, 5.7, 0), E].map(q => [q[0], q[1]])
  prism(m, yard, UP - 0.28, UP, CONCRETE, false)
  slabs(...(level(yard, UP) as [V3, V3, V3, V3]), DECK)
  m.face(level(yard, UP - 0.28).reverse(), CONCRETE)
  prism(h, yard, UP - 0.28, UP)
  guard(out, way(DEEP + 0.03, 0.07, UP), way(DEEP + 2.69, 0.07, UP), fine)

  // ---- roof: gravel within a broad pale coping that also runs across the slot
  const rim: V2[] = Array.from({ length: (fine ? 30 : 9) + 1 }, (_, i, l = fine ? 30 : 9): V2 =>
      on(A_NORTH + ((A_END - A_NORTH) * i) / l, R + 0.03),
    ),
    ring = [...rim, S, E, N, on(A_PIER)]
  prism(m, ring, TOP - 0.02, TOP, BRICK, { mat: 'gravel', tint: '#8f8474' })
  const inner = (q: V2): V2 => {
    const [x, y] = [q[0] - 190.6, q[1] - 41.2],
      l = Math.hypot(x, y)
    return [q[0] - (x / l) * 0.72, q[1] - (y / l) * 0.72]
  }
  m.paint(COPING)
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      [A, B] = [inner(a), inner(b)],
      z = TOP + 0.13
    m.face([[...a, z], [...b, z], [...B, z], [...A, z]]) // prettier-ignore
    m.face([[...a, TOP - 0.02], [...b, TOP - 0.02], [...b, z], [...a, z]]) // prettier-ignore
    m.face([[...B, TOP], [...A, TOP], [...A, z], [...B, z]]) // prettier-ignore
  })
  const cap: V2[] = [on(A_PIER), on(138.2), on(A_NORTH), FOLD_N[0], FOLD_N[1], [189.98, 51.46]]
  prism(m, cap, TOP, PIER_TOP + 0.06, COPING)
  // over the slot one sees the edge of that roof and its underside
  drum(m, A_NORTH, A_SOUTH, LID, TOP, pieces(14), PALE)
  m.face(level([MOUTH_N, FOLD_N[0], FOLD_N[1], IN_N, IN_S, FOLD_S, MOUTH_S, ...[149, 146.5, 144].map(a => on(a))], LID), PLASTER)

  // Shadows are cast by the backs of things. The sun would shine in through roof and east side and out again into the slot, so the house
  // gets an inside: a ceiling, and a second sheet behind the sunny walls.
  m.paint({ mat: 'plain', tint: '#1d1b19' })
  m.face(
    level(
      [on(A_PIER + 0.5, R - 0.1), on(A_NORTH), on(146), on(A_SOUTH), on(161, R - 0.1), on(A_END - 0.5, R - 0.1), S, E, N],
      TOP - 0.16,
    ).reverse(),
  )
  const inside = (f: Face, u0: number, v0: number, u1: number, v1: number) =>
    m.face([f.at(u1, v0, -0.35), f.at(u0, v0, -0.35), f.at(u0, v1, -0.35), f.at(u1, v1, -0.35)])
  inside(east.f, 0.3, DIG, X0, TOP)
  inside(east.f, X0, HEAD + 0.05, X1, TOP)
  inside(east.f, X1, DIG, east.L - 0.3, TOP)
  inside(north.f, 0.3, DIG, north.L - 0.5, TOP)

  // ---- its name in letters of steel, low on the drum
  for (const [a0, a1, text] of [
    [155.57, 159.76, 'UNIVERSITÄTS-'],
    [160.02, 161.26, 'UND'],
    [161.44, 166.97, 'LANDESBIBLIOTHEK'],
  ] as const) {
    const a = (a0 + a1) / 2,
      nrm: V3 = [Math.cos(rad(a)), Math.sin(rad(a)), 0]
    out.signs.push({
      text,
      at: [...on(a, R + 0.02), 58.9],
      bearing: compass(nrm),
      w: (rad(a1 - a0) * R) / 0.92,
      h: 0.36,
      kind: 'letters',
      fg: '#b9b7b0',
    })
  }
  if (fine) {
    // the small lamp on the pier
    const q = on(140.3, R)
    const f = new Face([q[0], q[1], 0], [Math.cos(rad(140.3)), Math.sin(rad(140.3)), 0])
    f.block(m, -0.07, 60.12, 0.07, 60.3, 0, 0.1, { mat: 'paint', tint: '#d8cf9a' })
  }
  return new Part().put(bond(out), [-190, -42, -57])
}

/** The steel door in the side of the pier: a wide leaf and a narrow one with the card reader, a block of concrete over both. */
function door(out: Part, f: Face, u0: number, v0: number, u1: number, v1: number, fine: boolean) {
  const m = out.m
  f.block(m, u0 - 0.02, v1, u1 + 0.17, v1 + 0.2, -0.02, 0.01, PALE)
  if (!fine) return f.panel(m, u0, v0, u1, v1, 0.02, DOOR)
  const d = -0.11,
    k = u0 + 0.84
  m.paint(LOW)
  m.face([f.at(u0, v0, 0), f.at(u0, v0, d), f.at(u0, v1, d), f.at(u0, v1, 0)])
  m.face([f.at(u1, v0, d), f.at(u1, v0, 0), f.at(u1, v1, 0), f.at(u1, v1, d)])
  m.face([f.at(u0, v1, d), f.at(u1, v1, d), f.at(u1, v1, 0), f.at(u0, v1, 0)], PALE)
  m.face([f.at(u0, v0, 0), f.at(u1, v0, 0), f.at(u1, v0, d), f.at(u0, v0, d)], CONCRETE)
  f.panel(m, u0, v0, u1, v1, d, { mat: 'paint', tint: '#40312e', k: 0.55 })
  f.block(m, u0 + 0.05, v0 + 0.02, k - 0.006, v1 - 0.05, d, d + 0.03, DOOR)
  f.block(m, k + 0.006, v0 + 0.02, u1 - 0.04, v1 - 0.05, d, d + 0.03, DOOR)
  for (const [a, b, c, e] of [
    [u0, v0, u0 + 0.045, v1],
    [u1 - 0.035, v0, u1, v1],
    [u0, v1 - 0.045, u1, v1],
  ])
    f.block(m, a, b, c, e, d, d + 0.045, DOOR)
  tube(m, [f.at(k - 0.1, v0 + 1.02, d + 0.03), f.at(k - 0.1, v0 + 1.02, d + 0.09)], 0.027, 8, STEEL, true)
  f.block(m, k + 0.05, v0 + 1.12, k + 0.11, v0 + 1.28, d + 0.03, d + 0.06, { mat: 'paint', tint: '#3d5f8c' })
  f.block(m, k - 0.34, v0 + 1.42, k - 0.2, v0 + 1.6, d + 0.03, d + 0.034, { mat: 'paint', tint: '#dcdad2' })
}
/** The lift beside the steps: two leaves of steel, a button. */
function lift(out: Part, f: Face, u: number) {
  const m = out.m,
    v = FLOOR
  for (const [a, b, c, e] of [
    [u - 0.08, v, u, v + 2.18],
    [u + 1, v, u + 1.08, v + 2.18],
    [u - 0.08, v + 2.1, u + 1.08, v + 2.18],
  ])
    f.block(m, a, b, c, e, 0, 0.035, STEEL)
  f.panel(m, u, v, u + 1, v + 2.1, 0.006, { mat: 'paint', tint: '#1d1e20' })
  for (const [a, b] of [
    [0.004, 0.497],
    [0.503, 0.996],
  ])
    f.panel(m, u + a, v + 0.01, u + b, v + 2.095, 0.012, { mat: 'metal', tint: '#8f9294' })
  f.block(m, u - 0.3, v + 0.98, u - 0.2, v + 1.2, 0, 0.02, STEEL)
  f.block(m, u - 0.265, v + 1.07, u - 0.235, v + 1.1, 0.02, 0.026, GLOW)
}

export default landmark({
  title: 'University library: building on Krummer Timpen with the passage up to the deck',
  sources: [
    'Florian Adler, ULB Münster, 19 April 2009, CC BY-SA 3.0: https://commons.wikimedia.org/wiki/File:ULB_Münster.jpg',
    'Mapillary, rides by Morina, 25 June 2024 and 10 February 2026, CC BY-SA 4.0: https://www.mapillary.com/app/?pKey=260944130434887, https://www.mapillary.com/app/?pKey=891219187011331',
    'OpenStreetMap, ways 229263648, 229263639, 1138797509 and node 2378838523: passage, nine steps with a handrail, lift, ODbL',
    'Building survey, terrain and aerial picture: Geobasis NRW, dl-de/zero-2-0',
  ],
  at: [190, 42],
  bearing: 180,
  z: 57,
  build,
})
