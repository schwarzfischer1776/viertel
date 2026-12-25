// The glass hall of the government building: twelve panes wide, one storey-high sheet above the other, a roof of glass on
// steel beams with white slats between them, and behind it the stone wall of the higher part with its open foyer.
// It is lit from above and one looks through it from the square, so what stands inside is modelled too.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { lathe, random, tube } from '../../../../../kit/shapes.ts'
import { corner, crate, DEEP, east, FOOT, HIGH, JAMB, north, PANE, rows, south, STONE, wall, west, windowPart, zOf } from './domplatz-1-stein.ts'
import { shine } from './markt-laden.ts'

/** Plane of the glass, its two ends, the lines between the sheets, and the roof. */
export const G = -1.19,
  E0 = -29,
  W0 = 0,
  LINES = [4.63, 9.42],
  LID = 14.05,
  /** The wall behind the hall. */ BACKWALL = 10.55,
  BX: V2 = [-26.1, -3.2],
  /** Floor of the foyer, seven steps up. */ UP = 1.155
const FIELD = (W0 - E0) / 12,
  X = (k: number) => E0 + k * FIELD,
  STEEL: Paint = { mat: 'metal', tint: '#a2a8aa' },
  LINE: Paint = { mat: 'metal', tint: '#2f3639' },
  DOOR: Paint = { mat: 'metal', tint: '#aeb2b6' },
  WHITE: Paint = { mat: 'paint', tint: '#d9dbd7' },
  SLAT: Paint = { mat: 'paint', tint: '#c6cacb' },
  FLOOR: Paint = { mat: 'stone', tint: '#b8ad9b' },
  STEP: Paint = { mat: 'stone', tint: '#b5a78f' },
  ORANGE: Paint = { mat: 'plaster', tint: '#c4552b' },
  AXIS = (BX[0] + BX[1]) / 2,
  AXES = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map(i => AXIS + i * 3.67),
  F = north(G)
const flat = (m: Mesh, x0: number, x1: number, y0: number, y1: number, z: number, p: Paint, down = false) => {
  const q: V3[] = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]
  m.face(down ? q.reverse() : q, p)
}

export function hall(out: Part, fine: boolean) {
  walls(out, fine)
  if (!fine) {
    // from far away: three rows of sheets, and the roof as one plane
    for (const [v0, v1] of [[0.05, LINES[0]], [LINES[0], LINES[1]], [LINES[1], LID]])
      for (let i = 0; i < 4; i++) out.panes.add(F, X(i * 3), v0, X(i * 3 + 3), v1, 0, { ...PANE, sashes: 3, fw: 0.03, frame: '#59666a', room: 'hall' }, 0.4)
    out.panes.add(west(W0), G, 0, 0, LID, 0, { ...PANE, fw: 0.03, frame: '#59666a', room: 'hall' }, 0.4)
    flat(out.m, E0, W0, G, 18.1, LID, { mat: 'metal', tint: '#6f959b' })
    out.hit.face([F.at(E0, FOOT), F.at(W0, FOOT), F.at(W0, LID), F.at(E0, LID)])
    return
  }
  front(out)
  roof(out)
  door(out)
  foyer(out)
  const m = out.m
  flat(m, E0 - 1.4, 1.2, G, 18.1, 0, FLOOR)
  // two slender columns lean against the roof
  for (const s of [-1, 1]) tube(m, [[-14.5 + s * 4.8, 7.3, 0], [-14.5 + s * 5.15, 6.3, 13.25]], 0.2, 12, WHITE)
  const l = lamp()
  for (const y of [2.4, 6.4]) for (const x of [-2.4, 2.4, -7.2, 7.2, -11.95, 11.95]) out.put(l, [-14.5 + x, y, 0])
  const t = tree()
  for (const [x, y, a] of [[-25.9, 0.5, 0.2], [-21.5, 1.3, 1.9], [-7.5, 1.3, 3.4], [-3.1, 0.6, 5]] as const) out.put(t, [x, y, 0], a)
}

/** Stone all round the hall: the ends of the wings and the boxes that stand out of them, the higher part behind. */
function walls(out: Part, fine: boolean) {
  if (!fine) {
    // only what rises above the roof of the hall
    const f = north(BACKWALL)
    wall(out, f, { u0: BX[0], u1: BX[1], n0: 44, foot: zOf(43), top: HIGH, hit: false, holes: rows(out, f, AXES, [44], windowPart(false)) }, false)
    wall(out, east(BX[0]), { u0: -17, u1: -BACKWALL, n0: 44, foot: zOf(43), top: HIGH, hit: false }, false)
    wall(out, west(BX[1]), { u0: BACKWALL, u1: 17, n0: 44, foot: zOf(43), top: HIGH, hit: false }, false)
    wall(out, west(E0), { u0: -2.22, u1: 4.15 }, false)
    return
  }
  const m = out.m,
    four = [4, 14, 24, 34],
    niche = { u0: -0.23, u1: 2.78, n0: 0, n1: 11, bare: true },
    slit = windowPart(fine, 0.9, 8, DEEP, 0.6)
  // the end of the east wing, with the passage into it, and its box
  wall(out, west(E0), { u0: -2.22, u1: 4.15, holes: [niche], open: true, foot: -0.5 }, fine)
  wall(out, south(4.15), { u0: -E0, u1: 30.39, hit: false, foot: 0, cap: false }, fine)
  let [a, b] = corner(out, north(5.5), -27.6, west(-27.6), 5.5, four, fine)
  wall(out, north(5.5), { u0: -30.39, u1: -27.6, holes: a, open: true, foot: 0, hit: false }, fine)
  wall(out, west(-27.6), { u0: 5.5, u1: 18.1, holes: [...b, ...rows(out, west(-27.6), [10.05], [34], slit, 0.9)], open: true, foot: 0, hit: false }, fine)
  // the same on the other side, turned round
  wall(out, east(-0.17), { u0: -6.22, u1: -0.03, open: true, foot: -0.3 }, fine)
  wall(out, south(6.22), { u0: -1.16, u1: 0.17, hit: false, foot: 0, cap: false }, fine)
  ;[a, b] = corner(out, east(-1.6), -7.68, north(7.68), -1.6, four, fine)
  wall(out, north(7.68), { u0: -1.6, u1: 1.16, holes: b, open: true, foot: 0, hit: false }, fine)
  wall(out, east(-1.6), { u0: -18.1, u1: -7.68, holes: [...a, ...rows(out, east(-1.6), [-12.23], [34], slit, 0.9)], open: true, foot: 0, hit: false }, fine)
  // the wall behind stands on nothing but the columns of the foyer
  const win = windowPart(fine, 1.66, 8, 0.2, 0.45),
    f = north(BACKWALL)
  wall(out, f, { u0: BX[0], u1: BX[1], n0: 12, foot: zOf(12), top: HIGH, holes: rows(out, f, AXES, [14, 24, 34, 44], win), open: true, hit: false }, fine)
  for (const [w, u0, u1] of [[east(BX[0]), -17, -BACKWALL], [west(BX[1]), BACKWALL, 17]] as const) wall(out, w, { u0, u1, top: HIGH, foot: 0, hit: false }, fine)
  flat(m, BX[0], BX[1], BACKWALL, BACKWALL + 0.6, zOf(12), STONE, true)
  // a white room behind the passage into the east wing
  const r = new Part(),
    [y0, y1] = [niche.u0, niche.u1],
    v = zOf(niche.n1),
    white: Paint = { mat: 'plaster', tint: '#dfe3d8' }
  west(E0 - 1.2).panel(r.m, y0, 0, y1, v, 0, white)
  south(y0).panel(r.m, -E0, 0, -E0 + 1.2, v, 0, white)
  north(y1).panel(r.m, E0 - 1.2, 0, E0, v, 0, white)
  flat(r.m, E0 - 1.2, E0, y0, y1, v, white, true)
  out.put(shine(r), [0, 0, 0])
  flat(m, E0 - 1.2, E0, y0, y1, 0.01, FLOOR)
}

/** Sheets of glass on slender fins; only the dark joints show from outside. */
function front(out: Part) {
  const m = out.m,
    c = out.clear,
    side = west(W0),
    levels = [0.05, ...LINES, LID],
    [d0, d1] = [X(5) + 0.42, X(7) - 0.62]
  for (let i = 0; i < 3; i++) {
    for (let k = 0; k < 12; k++) {
      if (i === 0 && (k === 5 || k === 6)) continue
      F.panel(c, X(k), levels[i], X(k + 1), levels[i + 1], 0, 'plain')
    }
    side.panel(c, G, levels[i], 0, levels[i + 1], 0, 'plain')
  }
  // beside and above the door
  F.panel(c, X(5), 0.05, d0, LINES[0], 0, 'plain')
  F.panel(c, d1, 0.05, X(7), LINES[0], 0, 'plain')
  for (let k = 1; k < 13; k++) {
    const z0 = k === 6 ? LINES[0] : 0,
      x = k === 12 ? W0 - 0.05 : X(k)
    // the fin behind the glass, 28 cm deep
    crate(m, x - 0.03, x + 0.03, G + 0.02, G + 0.3, z0, LID - 0.1, STEEL)
    F.panel(m, x - 0.022, z0, x + 0.022, LID, 0.012, LINE)
  }
  F.panel(m, E0, 0, E0 + 0.05, LID, 0.012, LINE)
  side.panel(m, G, 0, G + 0.05, LID, 0.012, LINE)
  side.panel(m, -0.07, 0, 0, LID, 0.012, LINE)
  for (const v of LINES) {
    F.block(m, E0, v - 0.03, W0 + 0.01, v + 0.03, 0, 0.02, LINE)
    side.block(m, G, v - 0.03, 0, v + 0.03, 0, 0.02, LINE)
    crate(m, E0, W0, G + 0.02, G + 0.1, v - 0.035, v + 0.035, STEEL, STEEL, true)
  }
  F.block(m, E0, LID - 0.1, W0 + 0.03, LID + 0.06, -0.12, 0.03, LINE)
  side.block(m, G, LID - 0.1, 0, LID + 0.06, -0.12, 0.03, LINE)
  // sill, and the white strip that keeps people from walking into the glass
  for (const [a, b] of [[E0, d0], [d1, W0]]) {
    F.block(m, a, -0.25, b, 0.05, -0.1, 0.02, LINE)
    F.panel(m, a, 1.03, b, 1.12, 0.006, WHITE)
  }
  side.block(m, G, -0.25, 0, 0.05, -0.1, 0.02, LINE)
  out.hit.face([F.at(E0, FOOT), F.at(W0, FOOT), F.at(W0, LID), F.at(E0, LID)])
  out.hit.face([side.at(G, FOOT), side.at(0, FOOT), side.at(0, LID), side.at(G, LID)])
}

function roof(out: Part) {
  const m = out.m,
    c = out.clear,
    q = (x0: number, x1: number, y0: number, y1: number) => flat(c, x0, x1, y0, y1, LID, 'plain'),
    // the boxes of the wings stand in the hall, so it gets narrower towards the back
    ends = (y: number): V2 => [y < 4.15 ? E0 : y < 5.5 ? -30.39 : -27.6, y < 6.22 ? -0.17 : y < 7.68 ? 1.16 : -1.6]
  q(E0, W0, G, 0)
  q(E0, -0.17, 0, 4.15)
  q(-30.39, -0.17, 4.15, 5.5)
  q(-27.6, -0.17, 5.5, 6.22)
  q(-27.6, 1.16, 6.22, 7.68)
  q(-27.6, -1.6, 7.68, BACKWALL)
  q(-27.6, BX[0], BACKWALL, 18.1)
  q(BX[1], -1.6, BACKWALL, 18.1)
  // glazing bars, white from above
  for (let k = 1; k < 12; k++) crate(m, X(k) - 0.035, X(k) + 0.035, G + 0.1, BACKWALL, LID, LID + 0.05, WHITE)
  for (let j = 1; j < 11; j++) {
    const y = G + j * 1.68
    if (y < BACKWALL) {
      const [a, b] = ends(y)
      crate(m, a, b, y - 0.03, y + 0.03, LID, LID + 0.045, WHITE)
    } else for (const [a, b] of [[-27.6, BX[0]], [BX[1], -1.6]]) crate(m, a, b, y - 0.03, y + 0.03, LID, LID + 0.045, WHITE)
  }
  // open beams from the glass to the back wall, white slats across them
  const post = new Part()
  west(0.03).panel(post.m, -0.05, 13.3, 0.05, 13.96, 0, STEEL)
  east(-0.03).panel(post.m, -0.05, 13.3, 0.05, 13.96, 0, STEEL)
  north(-0.05).panel(post.m, -0.03, 13.3, 0.03, 13.96, 0, STEEL)
  const ys = [0, 1, 2, 3, 4, 5, 6].map(j => G + 0.5 + j * 1.68)
  for (let k = 1; k < 12; k++) {
    const x = X(k),
      y0 = G + 0.3,
      y1 = BACKWALL
    for (const [w, v0, v1] of [[0.055, 13.16, 13.34], [0.04, 13.93, 14.02]]) {
      west(x + w).panel(m, y0, v0, y1, v1, 0, STEEL)
      east(x - w).panel(m, -y1, v0, -y0, v1, 0, STEEL)
      flat(m, x - w, x + w, y0, y1, v0, STEEL, true)
      if (v0 < 13.5) flat(m, x - w, x + w, y0, y1, v1, STEEL)
    }
    for (const y of ys) out.put(post, [x, y - 0.09, 0])
  }
  for (const y of ys) {
    const [a, b] = ends(y)
    north(y - 0.03).panel(m, a, 13.42, b, 13.8, 0, SLAT)
    south(y + 0.03).panel(m, -b, 13.42, -a, 13.8, 0, SLAT)
    flat(m, a, b, y - 0.03, y + 0.03, 13.42, WHITE, true)
    flat(m, a, b, y - 0.03, y + 0.03, 13.8, SLAT)
  }
}

/** Four tall leaves in a frame of light metal, behind them a porch of glass with a door on either side. */
function door(out: Part) {
  const m = out.m,
    c = out.clear,
    [a, b] = [X(5) + 0.42, X(7) - 0.62],
    posts = [0, 0.93, 1.82, 2.69, 3.61].map(u => a + u),
    y1 = 2.05,
    [p0, p1] = [X(4), X(8)],
    top = 4.55
  F.block(m, a, 4.17, b, LINES[0] - 0.03, -0.12, 0.12, DOOR)
  for (const [i, u] of posts.entries()) F.block(m, u, -0.2, i === 4 ? b : u + 0.27, 4.17, -0.1, i === 0 || i === 4 ? 0.12 : 0.05, DOOR)
  for (let i = 0; i < 4; i++) {
    const [u0, u1] = [posts[i] + 0.27, posts[i + 1]]
    F.block(m, u0, -0.2, u1, 0.1, -0.03, 0.02, DOOR)
    F.panel(c, u0, 0.1, u1, 4.17, 0, 'plain')
  }
  F.panel(m, a + 0.27, 1.03, b - 0.2, 1.12, -0.02, WHITE)
  // the porch
  const g = north(y1)
  for (const [w, s] of [[west(p1), 1], [east(p0), -1]] as const) {
    const [u0, u1] = s > 0 ? [G + 0.3, y1] : [-y1, -G - 0.3]
    w.panel(c, u0, 0, u1, top, 0, 'plain')
    w.block(m, u0, top - 0.03, u1, top + 0.03, -0.04, 0.01, STEEL)
  }
  flat(c, p0, p1, G, y1, top, 'plain')
  for (const x of [X(5), X(6), X(7)]) crate(m, x - 0.025, x + 0.025, G + 0.05, y1, top - 0.05, top - 0.01, WHITE)
  for (const s of [-1, 1]) {
    const [u0, u1] = s < 0 ? [p0 + 0.05, p0 + 2.15] : [p1 - 2.15, p1 - 0.05],
      mid = (u0 + u1) / 2
    g.block(m, u0, 4.05, u1, 4.55, -0.12, 0.12, JAMB)
    for (const u of [u0, mid - 0.07, u1 - 0.14]) g.block(m, u, 0, u + 0.14, 4.05, -0.08, 0.08, JAMB)
    g.panel(c, u0 + 0.14, 0.02, mid - 0.07, 4.05, 0, 'plain')
    g.panel(c, mid + 0.07, 0.02, u1 - 0.14, 4.05, 0, 'plain')
    crate(m, u0 + 0.1, u1 - 0.1, y1 - 2.2, y1 - 0.4, 0.004, 0.012, { mat: 'paint', tint: '#4a4a48' })
  }
  g.panel(c, p0 + 2.15, 0.02, p1 - 2.15, top, 0, 'plain')
  g.block(m, p0, top - 0.05, p1, top + 0.03, -0.04, 0.04, STEEL)
}

/** The foyer lies seven steps above the hall, open to it over its whole width. */
function foyer(out: Part) {
  const m = out.m,
    [x0, x1] = [BX[0] + 0.35, BX[1] - 0.35],
    n = 7,
    h = UP / n,
    t = 0.32,
    y0 = BACKWALL - (n - 1) * t,
    y1 = 16.4,
    v1 = 3.86
  for (let i = 0; i < n; i++) {
    const y = y0 + i * t
    north(y).panel(m, BX[0], i * h, BX[1], (i + 1) * h, 0, STEP)
    if (i < n - 1) flat(m, BX[0], BX[1], y, y + t, (i + 1) * h, STEP)
    west(BX[1]).panel(m, y, 0, BACKWALL, (i + 1) * h, 0, STEP)
    east(BX[0]).panel(m, -BACKWALL, 0, -y, (i + 1) * h, 0, STEP)
  }
  for (const [a, b] of [[BX[0], x0], [x1, BX[1]]]) {
    north(BACKWALL).panel(m, a, UP, b, zOf(12), 0, STONE)
    ;(a === BX[0] ? west(b) : east(a)).panel(m, ...(a === BX[0] ? [BACKWALL, UP, BACKWALL + 0.5, zOf(12)] as const : [-BACKWALL - 0.5, UP, -BACKWALL, zOf(12)] as const), 0, STONE)
  }
  // handrails
  for (const x of [x0 + 0.5, -14.65, x1 - 0.5]) {
    tube(m, [[x, y0, 0.95], [x, BACKWALL, UP + 0.95], [x, BACKWALL + 0.7, UP + 0.95]], 0.022, 5, WHITE)
    for (const [y, z] of [[y0 + 0.05, 0], [BACKWALL + 0.6, UP]]) tube(m, [[x, y, z], [x, y, z + 0.95]], 0.018, 4, WHITE)
  }
  const r = new Part(),
    i = r.m,
    white: Paint = { mat: 'plaster', tint: '#dcdbd2' }
  flat(i, x0, x1, BACKWALL, y1, UP, FLOOR)
  flat(i, x0, x1, BACKWALL, y1, v1, white, true)
  north(y1).panel(i, x0, UP, x1, v1, 0, white)
  west(x0).panel(i, BACKWALL, UP, y1, v1, 0, white)
  east(x1).panel(i, -y1, UP, -BACKWALL, v1, 0, white)
  const back = north(y1)
  // orange walls with doors of light wood; the painting between them is a plain panel, its painter is not known
  for (const [a, b, d] of [[-17.8, -14.9, 0.55], [-7.6, -4.9, 0.6]]) {
    back.panel(i, a, UP, b, UP + 2.05, 0.05, ORANGE)
    back.panel(i, a + (b - a) * d, UP, a + (b - a) * d + 0.95, UP + 2.02, 0.07, { mat: 'paint', tint: '#b98f5c' })
  }
  back.panel(i, -13.2, UP + 0.5, -10.6, UP + 2, 0.05, { mat: 'paint', tint: '#a9b3a2' })
  // a counter in front of the right hand wall, shelves on the left
  crate(i, -7.9, -4.6, y1 - 1.9, y1 - 1.3, UP, UP + 1.05, { mat: 'paint', tint: '#cfcabd' })
  for (let k = 0; k < 4; k++) crate(i, -24.6, -21.2, y1 - 0.35, y1 - 0.02, UP + 0.35 + k * 0.45, UP + 0.39 + k * 0.45, { mat: 'paint', tint: '#c9b795' })
  for (const a of AXES) for (const dy of [0.75, 3.6]) lathe(i, [a - 1.83, BACKWALL + dy, UP], [[0.17, 0], [0.17, v1 - UP]], 10, white)
  for (const a of AXES) for (const y of [12.2, 13.4, 14.6]) flat(i, a - 0.6, a + 0.6, y, y + 0.14, v1 - 0.012, { mat: 'glow', tint: '#fff6e2' }, true)
  // dark chairs in a row at the edge of the landing
  const chair = new Part(),
    black: Paint = { mat: 'paint', tint: '#33332f' }
  crate(chair.m, -0.24, 0.24, -0.22, 0.22, 0.42, 0.47, black)
  crate(chair.m, -0.23, 0.23, 0.2, 0.24, 0.55, 0.88, black)
  for (const s of [-1, 1]) crate(chair.m, s * 0.22 - 0.012, s * 0.22 + 0.012, -0.2, 0.2, 0, 0.42, { mat: 'metal', tint: '#9fa2a2' })
  const seat = random('stuhl')
  for (let k = 0; k < 16; k++) if (k !== 7 && k !== 8) r.put(chair, [-20.3 + k * 0.72, BACKWALL + 0.9, UP], Math.PI + seat.range(-0.12, 0.12))
  out.put(shine(r, 0, 1), [0, 0, 0])
}

/** Three discs that catch the light of the spots below them. */
function lamp(): Part {
  const p = new Part(),
    m = p.m
  tube(m, [[0, 0, 8.9], [0, 0, 13.9]], 0.018, 4, WHITE)
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094 + 0.5,
      c: V3 = [Math.cos(a) * 0.42, Math.sin(a) * 0.42, 11.35 + i * 0.14],
      ring = Array.from({ length: 10 }, (_, k): V3 => {
        const b = (k / 10) * Math.PI * 2,
          x = Math.cos(b) * 0.4,
          y = Math.sin(b) * 0.4
        return [c[0] + x, c[1] + y, c[2] + 0.2 * (x * Math.cos(a) + y * Math.sin(a))]
      })
    m.face(ring, WHITE)
    m.face(ring.map(([x, y, z]): V3 => [x, y, z - 0.02]).reverse(), { mat: 'glow', tint: '#d9d9d0' })
    const b = a + 1.05
    lathe(m, [Math.cos(b) * 0.17, Math.sin(b) * 0.17, 9.35], [[0.07, 0], [0.07, 0.24]], 6, STEEL)
  }
  lathe(m, [0, 0, 8.85], [[0.06, 0], [0.06, 0.2]], 6, STEEL)
  return p
}

/** The trees in the hall: a clear stem and a round, open crown. */
function tree(): Part {
  const p = new Part(),
    m = p.m,
    r = random('hallenbaum'),
    bark: Paint = { mat: 'bark-smooth', tint: '#6b5a45' }
  tube(m, [[0, 0, 0], [0.04, 0.02, 1.8], [-0.03, 0.05, 3.4], [0.05, 0, 5.2]], 0.07, 6, bark)
  for (const [x, y, z, w, h] of [[0.75, 0.15, 3.6, 0.75, 1], [-0.75, 0.35, 4.1, 0.85, 1.2], [0.15, -0.55, 4.7, 0.95, 1.5], [0.35, 0.5, 5.6, 0.85, 1.4], [-0.35, -0.1, 6.3, 0.7, 1.1]]) {
    tube(m, [[0, 0, z - 1.3], [x * 0.7, y * 0.7, z - 0.1]], 0.03, 4, bark)
    lathe(m, [x, y, z - h / 2], [[0.05, 0], [w * 0.75, h * 0.16], [w, h * 0.45], [w * 0.8, h * 0.8], [0.06, h]], 7, { mat: 'foliage', tint: '#46582f', k: r.range(0.85, 1.12) })
  }
  return p
}
