// Street furniture of the old town that the kit does not have. Every part stands on its own foot at z = 0 and faces south (−y).
import { Part } from '../../../../../kit/landmark.ts'
import { bikeModel, bikeOf } from '../../../../../kit/bikes.ts'
import type { Mesh, Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random, tube } from '../../../../../kit/shapes.ts'

const DARK: Paint = { mat: 'paint', tint: '#34363a' },
  STEEL: Paint = { mat: 'metal', tint: '#a2a6a5' },
  GREY: Paint = { mat: 'metal', tint: '#83888a' }
const pole = (out: Part, r: number, h: number) => box(out.hit, [0, 0, 0], r * 2, r * 2, h, 0, 'plain')
/** Glass tube, seen from both sides. */
function tubeOfGlass(out: Part, x: number, y: number, z: number, r: number, h: number, n = 10) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28319,
      b = ((i + 1) / n) * 6.28319,
      q: V3[] = [[x + Math.cos(a) * r, y + Math.sin(a) * r, z], [x + Math.cos(b) * r, y + Math.sin(b) * r, z], [x + Math.cos(b) * r, y + Math.sin(b) * r, z + h], [x + Math.cos(a) * r, y + Math.sin(a) * r, z + h]]
    out.clear.face(q, 'plain')
    out.clear.face([...q].reverse(), 'plain')
  }
}

/** The lamp of the Domplatz since about 2018: a crossbar on a post, at each end a tube of clear glass, 4.7 m high. The bar runs left and right. */
export function lampTwo(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  pole(out, 0.08, 4.7)
  if (!fine) {
    box(m, [0, 0, 0], 0.1, 0.1, 3.8, 0, DARK)
    box(m, [0, 0, 3.68], 1.12, 0.07, 0.12, 0, DARK)
    for (const s of [-1, 1]) box(m, [s * 0.51, 0, 3.88], 0.18, 0.18, 0.8, 0, { mat: 'metal', tint: '#a9b0ae' })
    return out
  }
  lathe(m, [0, 0, 0], [[0.1, 0], [0.1, 0.015], [0.057, 0.03], [0.057, 3.33], [0.048, 3.34], [0.048, 3.7]], 10, DARK)
  box(m, [0, 0, 3.68], 1.02, 0.062, 0.12, 0, DARK)
  for (const s of [-1, 1]) {
    const x = s * 0.51
    lathe(m, [x, 0, 3.62], [[0, 0], [0.045, 0], [0.045, 0.24], [0.11, 0.25], [0.113, 0.29], [0.09, 0.3]], 10, DARK)
    // louvres above the foot, the reflector under the lid, between them the frosted burner
    lathe(m, [x, 0, 3.92], Array.from({ length: 9 }, (_, i): [number, number] => [i % 2 ? 0.064 : 0.08, i * 0.018]), 8, STEEL)
    lathe(m, [x, 0, 4.07], [[0.034, 0], [0.034, 0.36]], 8, { mat: 'glow', tint: '#d6d8cf', k: 0.7 })
    lathe(m, [x, 0, 4.42], [[0.075, 0], [0.09, 0.05], [0.098, 0.06], [0.098, 0.24], [0.116, 0.245], [0.116, 0.275], [0, 0.29]], 10, STEEL)
    lathe(m, [x, 0, 4.665], [[0.118, 0], [0.12, 0.02], [0.1, 0.04], [0, 0.045]], 10, DARK)
    tubeOfGlass(out, x, 0, 3.91, 0.104, 0.76, 8)
  }
  return out
}

/** Three lanterns on a bundle of blue tubes, as in the Ludgeristraße. */
export function lampThree(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    BLUE: Paint = { mat: 'paint', tint: '#2c3c4d' }
  pole(out, 0.11, 4.2)
  if (!fine) {
    box(m, [0, 0, 0], 0.15, 0.15, 3.6, 0, BLUE)
    for (let i = 0; i < 3; i++) box(m, [Math.sin(i * 2.0944) * 0.49, -Math.cos(i * 2.0944) * 0.49, 3.65], 0.4, 0.4, 0.5, 0, { mat: 'paint', tint: '#6d7c89' })
    return out
  }
  lathe(m, [0, 0, 0], [[0.26, 0], [0.26, 0.05], [0.2, 0.06], [0.2, 0.12], [0.16, 0.13]], 14, { mat: 'concrete', tint: '#a19c90' })
  lathe(m, [0, 0, 0.12], [[0.15, 0], [0.15, 0.03], [0.1, 0.05]], 12, BLUE)
  for (let i = 0; i < 3; i++) {
    const a = i * 2.0944,
      s = Math.sin(a),
      c = -Math.cos(a),
      P = (r: number, z: number): V3 => [s * r, c * r, z],
      at = (z: number): V3 => P(0.49, z)
    tube(m, [P(0.052, 0.14), P(0.052, 3.62)], 0.045, 8, BLUE)
    tube(m, [P(0.06, 3.04), P(0.3, 3.04), P(0.42, 3.09), P(0.485, 3.2), P(0.49, 3.34), P(0.49, 3.5)], 0.024, 7, BLUE)
    tube(m, [P(0.05, 3.55), P(0.49, 3.55)], 0.02, 6, BLUE)
    lathe(m, at(3.46), [[0, 0], [0.05, 0], [0.05, 0.12], [0.085, 0.13], [0.085, 0.17], [0.1, 0.18], [0.1, 0.21], [0.05, 0.215]], 12, BLUE)
    lathe(m, at(3.67), [[0.045, 0], [0.045, 0.28]], 8, { mat: 'glow', tint: '#d9d6c6', k: 0.7 })
    for (let k = 0; k < 4; k++) box(m, [at(0)[0] + Math.cos(k * 1.5708 + 0.5) * 0.098, at(0)[1] + Math.sin(k * 1.5708 + 0.5) * 0.098, 3.67], 0.014, 0.014, 0.34, k * 1.5708 + 0.5, BLUE)
    lathe(m, at(3.95), [[0.285, 0], [0.285, 0.012], [0.12, 0.15], [0.1, 0.16], [0.1, 0.24], [0.125, 0.245], [0.12, 0.275], [0, 0.29]], 16, { mat: 'paint', tint: '#5b6c7c' })
    lathe(m, at(3.945), [[0, 0.13], [0.11, 0.13], [0.28, 0.004]], 16, { mat: 'paint', tint: '#cfd3d2' })
    tubeOfGlass(out, at(0)[0], at(0)[1], 3.67, 0.088, 0.3, 8)
  }
  lathe(m, [0, 0, 3.6], [[0.1, 0], [0.1, 0.05], [0.03, 0.09], [0, 0.1]], 10, BLUE)
  return out
}

/** Old lanterns of the Prinzipalmarkt, two on a crossbar: the post before the Stadthausturm. */
export function lampPair(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    IRON: Paint = { mat: 'paint', tint: '#26292b' }
  pole(out, 0.09, 4.4)
  if (!fine) {
    box(m, [0, 0, 0], 0.12, 0.12, 3.7, 0, IRON)
    for (const s of [-1, 1]) box(m, [s * 0.42, 0, 3.7], 0.3, 0.3, 0.6, 0, { mat: 'plain', tint: '#c9c7bb' })
    return out
  }
  lathe(m, [0, 0, 0], [[0.11, 0], [0.11, 0.7], [0.095, 0.72], [0.062, 0.76], [0.055, 3.62], [0.075, 3.64], [0.075, 3.7], [0, 3.72]], 12, IRON)
  tube(m, [[-0.42, 0, 3.6], [-0.3, 0, 3.5], [0, 0, 3.46], [0.3, 0, 3.5], [0.42, 0, 3.6]], 0.026, 7, IRON)
  for (const s of [-1, 1]) {
    lathe(m, [s * 0.42, 0, 3.58], [[0.03, 0], [0.05, 0.05], [0.1, 0.09], [0.105, 0.12]], 12, IRON)
    lathe(m, [s * 0.42, 0, 3.7], [[0.1, 0], [0.17, 0.5]], 14, { mat: 'glow', tint: '#d9d6c8', k: 0.62 })
    lathe(m, [s * 0.42, 0, 4.2], [[0.17, 0], [0.19, 0.005], [0.19, 0.035], [0.09, 0.09], [0.03, 0.1], [0.02, 0.15], [0, 0.16]], 14, IRON)
  }
  return out
}

/** Steel cylinder with a ring of light on top; a row of them closes the Domplatz towards the Michaelisplatz. */
export function ringPost(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    BODY: Paint = { mat: 'paint', tint: '#47474a' }
  box(out.hit, [0, 0, 0], 0.27, 0.27, 0.93, 0, 'plain')
  if (!fine) {
    lathe(m, [0, 0, 0], [[0.137, 0], [0.137, 0.92], [0, 0.921]], 5, BODY)
    return out
  }
  lathe(m, [0, 0, 0], [[0.137, 0], [0.137, 0.875]], 18, BODY)
  lathe(m, [0, 0, 0.875], [[0.132, 0], [0.132, 0.016]], 18, { mat: 'glow', tint: '#c8502c', k: 0.75 })
  lathe(m, [0, 0, 0.891], [[0.137, 0], [0.137, 0.025], [0.13, 0.032], [0, 0.033]], 18, { mat: 'metal', tint: '#77787a' })
  return out
}

/** Thin iron post along a kerb. */
export function slimPost(fine: boolean): Part {
  const out = new Part()
  box(out.hit, [0, 0, 0], 0.09, 0.09, 0.95, 0, 'plain')
  if (fine) lathe(out.m, [0, 0, 0], [[0.06, 0], [0.06, 0.012], [0.038, 0.02], [0.038, 0.86], [0.044, 0.865], [0.044, 0.9], [0.032, 0.94], [0, 0.955]], 10, DARK)
  return out
}

/** Litter bin of dark polished granite under a bent steel frame. */
export function graniteBin(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  box(out.hit, [0, 0, 0], 0.62, 0.46, 1, 0, 'plain')
  if (!fine) return out
  box(m, [0, 0, 0.02], 0.6, 0.44, 0.76, 0, { mat: 'concrete', tint: '#3f4242' })
  box(m, [0, 0, 0.78], 0.64, 0.48, 0.05, 0, STEEL)
  for (const x of [-0.31, 0.31]) box(m, [x, 0, 0.8], 0.025, 0.46, 0.17, 0, STEEL)
  for (const e of [-1, 1]) {
    const q: V3[] = [[0, -0.25, 1.17], [0, 0.25, 1.17], [-0.34 * e, 0.25, 0.97], [-0.34 * e, -0.25, 0.97]],
      s = e > 0 ? q : [...q].reverse()
    m.face(s, STEEL)
    m.face([...s].reverse().map((p): V3 => [p[0], p[1], p[2] - 0.02]), STEEL)
  }
  return out
}

/** Signs on a galvanised post. `s`: what it shows, `z`: its middle, all facing −y. */
export type Sign = { s: 'no-entry' | 'no-stopping' | 'give-way' | 'crossing' | 'one-way' | 'plate' | 'walk' | 'stop'; z: number }
export function signPost(list: Sign[], h: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m
  pole(out, 0.05, h)
  if (!fine) return out
  lathe(m, [0, 0, 0], [[0.032, 0], [0.032, h], [0, h + 0.015]], 9, GREY)
  const Y = -0.05,
    flat = (ring: [number, number][], z: number, tint: string, y = Y) => m.face(ring.map(([x, v]): V3 => [x, y, z + v]), { mat: 'paint', tint }),
    disc = (r: number, n = 22): [number, number][] => Array.from({ length: n }, (_, i): [number, number] => [Math.cos((i / n) * 6.28319) * r, Math.sin((i / n) * 6.28319) * r]),
    back = (ring: [number, number][], z: number) => m.face([...ring].reverse().map(([x, v]): V3 => [x, Y + 0.004, z + v]), GREY),
    bar = (w: number, t: number, z: number, tint: string, dx = 0, y = Y - 0.004) => flat([[dx - w / 2, -t / 2], [dx + w / 2, -t / 2], [dx + w / 2, t / 2], [dx - w / 2, t / 2]], z, tint, y),
    tri = (r: number, up: boolean): [number, number][] => [0, 1, 2].map((i): [number, number] => [Math.cos((up ? 1.5708 : -1.5708) + i * 2.0944) * r, Math.sin((up ? 1.5708 : -1.5708) + i * 2.0944) * r])
  for (const { s, z } of list) {
    if (s === 'plate') {
      const p: [number, number][] = [[-0.21, -0.12], [0.21, -0.12], [0.21, 0.12], [-0.21, 0.12]]
      flat(p, z, '#d5d5cf')
      back(p, z)
      bar(0.24, 0.02, z + 0.03, '#2b2b2b')
      bar(0.16, 0.02, z - 0.03, '#2b2b2b')
    } else if (s === 'stop') {
      // bus stop: the round sign with an H, seen from both sides along the street, a board with the times below it
      const both = (ring: [number, number][], tint: string, lift: number) => {
        m.face(ring.map(([x, v]): V3 => [x, -0.038 - lift, z + v]), { mat: 'paint', tint })
        m.face([...ring].reverse().map(([x, v]): V3 => [x, 0.038 + lift, z + v]), { mat: 'paint', tint })
      }
      both(disc(0.225), '#2c7048', 0)
      both(disc(0.182), '#cfa92e', 0.003)
      for (const x of [-0.066, 0.066]) both([[x - 0.02, -0.105], [x + 0.02, -0.105], [x + 0.02, 0.105], [x - 0.02, 0.105]], '#2c7048', 0.006)
      both([[-0.047, -0.018], [0.047, -0.018], [0.047, 0.018], [-0.047, 0.018]], '#2c7048', 0.006)
      box(m, [0, -0.06, 1.12], 0.34, 0.05, 0.62, 0, GREY)
      flat([[-0.145, -0.28], [0.145, -0.28], [0.145, 0.28], [-0.145, 0.28]], 1.43, '#d5d5cf', -0.087)
      for (let i = 0; i < 6; i++) flat([[-0.12, -0.008], [0.12 - (i % 3) * 0.04, -0.008], [0.12 - (i % 3) * 0.04, 0.008], [-0.12, 0.008]], 1.62 - i * 0.075, '#55595b', -0.09)
    } else if (s === 'walk') {
      const p: [number, number][] = [[-0.3, -0.3], [0.3, -0.3], [0.3, 0.3], [-0.3, 0.3]]
      flat(p, z, '#d5d5cf')
      flat(disc(0.25), z, '#1f4f8c', Y - 0.003)
      back(p, z)
    } else if (s === 'give-way' || s === 'crossing') {
      const up = s === 'crossing'
      flat(tri(0.4, up), z, '#a8242a')
      flat(tri(0.27, up), z, '#d8d7d0', Y - 0.003)
      back(tri(0.4, up), z)
      if (up) {
        bar(0.045, 0.2, z + 0.01, '#222222', 0, Y - 0.006)
        bar(0.16, 0.04, z - 0.01, '#222222', 0, Y - 0.006)
      }
    } else {
      flat(disc(0.3), z, '#d5d5cf')
      back(disc(0.3), z)
      flat(disc(0.29), z, s === 'one-way' ? '#1f4f8c' : '#a8242a', Y - 0.003)
      if (s === 'no-entry') bar(0.44, 0.095, z, '#dcdbd5', 0, Y - 0.006)
      if (s === 'no-stopping') {
        flat(disc(0.235), z, '#1f4f8c', Y - 0.005)
        for (const e of [-1, 1]) m.face([[-0.2, -0.17 * e - 0.03], [0.2, 0.17 * e - 0.03], [0.2, 0.17 * e + 0.03], [-0.2, -0.17 * e + 0.03]].map(([x, v]): V3 => [x, Y - 0.008 - (e > 0 ? 0.001 : 0), z + v]), { mat: 'paint', tint: '#a8242a' })
      }
      if (s === 'one-way') {
        bar(0.055, 0.3, z - 0.03, '#dcdbd5', 0, Y - 0.006)
        flat([[-0.11, 0.07], [0, -0.02], [0.11, 0.07], [0, 0.19]].map(([x, v]): [number, number] => [x, v]), z, '#dcdbd5', Y - 0.007)
      }
    }
    for (const e of [-0.1, 0.1]) box(m, [0, -0.02, z + e - 0.01], 0.09, 0.075, 0.02, 0, GREY)
  }
  return out
}

/** A bicycle on its stand, in the colour its number gives it. */
export function bicycle(seed: number, lean = 0.09): Part {
  const out = new Part(),
    { kind, paint, basket } = bikeOf(seed),
    src = bikeModel(kind, 2, basket),
    m = out.m,
    c = [1, 3, 5].map(i => parseInt(paint.slice(i, i + 2), 16)),
    s = Math.sin(lean),
    k = Math.cos(lean)
  box(out.hit, [0, 0, 0], 0.3, 1.7, 1, 0, 'plain')
  const solid = m.solid
  m.solid = false
  const f = m.verts
  for (let i = 0; i < src.verts; i++) {
    const [x, y, z] = [src.pos[i * 3], src.pos[i * 3 + 1], src.pos[i * 3 + 2]],
      j = m.vert(x * k + z * s, y, z * k - x * s, 0, 0, 1, src.uv[i * 2], src.uv[i * 2 + 1]),
      nx = src.nor[i * 4],
      nz = src.nor[i * 4 + 2]
    m.nor[j * 4] = Math.round(nx * k + nz * s)
    m.nor[j * 4 + 1] = src.nor[i * 4 + 1]
    m.nor[j * 4 + 2] = Math.round(nz * k - nx * s)
    m.nor[j * 4 + 3] = src.nor[i * 4 + 3]
    m.uv[j * 2] = src.uv[i * 2]
    m.uv[j * 2 + 1] = src.uv[i * 2 + 1]
    const white = src.col[i * 4] > 200 && src.col[i * 4 + 1] > 200 && src.col[i * 4 + 2] > 200
    for (let e = 0; e < 3; e++) m.col[j * 4 + e] = white ? Math.round((src.col[i * 4 + e] * c[e]) / 255) : src.col[i * 4 + e]
    m.col[j * 4 + 3] = src.col[i * 4 + 3]
  }
  for (let i = 0; i < src.inds; i += 3) m.tri(f + src.idx[i], f + src.idx[i + 1], f + src.idx[i + 2])
  m.solid = solid
  return out
}

/** Awning on two folding arms. Its back edge lies on the wall (y = 0) at height `top`, it reaches `d` metres out towards −y. */
export function awning(w: number, d: number, top: number, tint: string, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    low = top - d * 0.32,
    q = (x: number, y: number, z: number): V3 => [x, y, z],
    both = (r: V3[], k = 1) => {
      m.face(r, { mat: 'plain', tint })
      m.face([...r].reverse(), { mat: 'plain', tint, k: 0.88 * k })
    }
  both([q(-w / 2, -d, low), q(w / 2, -d, low), q(w / 2, -0.08, top), q(-w / 2, -0.08, top)])
  if (!fine) return out
  const n = Math.max(4, Math.round(w / 0.3))
  for (let i = 0; i < n; i++) {
    const a = -w / 2 + (w * i) / n,
      b = -w / 2 + (w * (i + 1)) / n,
      c = (a + b) / 2
    both([q(a, -d, low - 0.17), q(c - (b - a) * 0.22, -d, low - 0.215), q(c + (b - a) * 0.22, -d, low - 0.215), q(b, -d, low - 0.17), q(b, -d, low), q(a, -d, low)])
  }
  box(m, [0, -d, low - 0.02], w, 0.05, 0.05, 0, GREY)
  box(m, [0, -0.09, top - 0.02], w + 0.06, 0.14, 0.13, 0, { mat: 'metal', tint: '#b2b3ae' })
  for (const s of [-1, 1]) tube(m, [[s * (w / 2 - 0.3), -0.08, top - 0.12], [s * (w / 2 - 0.75), -d * 0.5, (top + low) / 2 - 0.12], [s * (w / 2 - 0.35), -d + 0.05, low]], 0.02, 5, GREY)
  return out
}

/** Large square parasol of a beer garden, 4 m wide. */
export function squareParasol(size: number, tint: string, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    s = size / 2,
    eave = 2.35,
    top = eave + size * 0.17,
    c: V3[] = [[-s, -s, eave], [s, -s, eave], [s, s, eave], [-s, s, eave]]
  for (let i = 0; i < 4; i++) {
    const a = c[i],
      b = c[(i + 1) % 4],
      low = (p: V3): V3 => [p[0], p[1], p[2] - 0.2]
    m.face([a, b, [0, 0, top]], { mat: 'plain', tint })
    m.face([b, a, [0, 0, top - 0.02]], { mat: 'plain', tint, k: 0.86 })
    if (!fine) continue
    m.face([low(a), low(b), b, a], { mat: 'plain', tint })
    m.face([low(b), low(a), a, b], { mat: 'plain', tint, k: 0.86 })
    tube(m, [[0, 0, top - 0.06], [a[0], a[1], eave - 0.03]], 0.014, 5, GREY)
    tube(m, [[0, 0, 1.75], [a[0] * 0.55, a[1] * 0.55, eave + (top - eave) * 0.45 - 0.05]], 0.011, 5, GREY)
  }
  if (fine) {
    lathe(m, [0, 0, 0], [[0.035, 0], [0.035, top + 0.06], [0, top + 0.09]], 9, GREY)
    box(m, [0, 0, 0], 0.9, 0.9, 0.08, 0, { mat: 'concrete', tint: '#8f8d86' })
  }
  pole(out, 0.05, 2.2)
  return out
}

/** Beams of white steel laid over the corners given in world order, on posts along both long sides. */
export function frameRoof(m: Mesh, hit: Mesh, corners: [V3, V3, V3, V3], n: number, size: number, tint: string, ground: number) {
  const [a, b, c, d] = corners, // a → b one long side, d → c the other
    lin = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t],
    paint: Paint = { mat: 'paint', tint },
    beam = (p: V3, q: V3) => {
      const L = Math.hypot(q[0] - p[0], q[1] - p[1])
      box(m, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, p[2]], L + size, size, size * 1.35, Math.atan2(q[1] - p[1], q[0] - p[0]), paint, true)
    }
  beam(a, b)
  beam(d, c)
  for (let i = 0; i <= n; i++) {
    const p = lin(a, b, i / n),
      q = lin(d, c, i / n)
    beam(p, q)
    for (const e of [p, q]) {
      box(m, [e[0], e[1], ground], size * 0.8, size * 0.8, e[2] - ground, Math.atan2(b[1] - a[1], b[0] - a[0]), paint)
      box(hit, [e[0], e[1], ground], size, size, e[2] - ground, 0, 'plain')
    }
  }
}
export { random }
