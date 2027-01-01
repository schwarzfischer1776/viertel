// The trunk of the old plane that stands in the middle of Schlossplatz, where the median ends. The kit grows the tree, but its trunk is as thin
// and as pale as that of any other plane. This one is 0.7 m thick, brown, with flakes of pale bark that get more towards the top, and a burl full
// of shoots at its foot (street photo 186 of December 2021, KartaView 4007709). It is a sleeve round the trunk of the kit and follows its bends,
// which come from the number the kit draws for this tree (64184). If a new kit draws another one, only the limbs start a hand beside the axis.
import type { Mesh, V3 } from '../../../../../kit/mesh.ts'
import { random } from '../../../../../kit/shapes.ts'

const SEED = 64184,
  HIGH = 17.4,
  WIDE = 5.2 / 6.6,
  TURN = (SEED % 628) / 100
/** The axis of the kit's trunk `h` metres above its foot, from there. */
const axis = (() => {
  const r = random(`plane${SEED % 2}`),
    lean = [r.range(-0.05, 0.05) * 18, r.range(-0.05, 0.05) * 18],
    [c, s] = [Math.cos(TURN), Math.sin(TURN)]
  return (h: number) => {
    const t = h / HIGH,
      v = SEED % 2,
      x = (lean[0] * t * t + Math.sin(t * 5 + v) * 0.36 * t) * WIDE,
      y = (lean[1] * t * t + Math.cos(t * 4.3 + v) * 0.324 * t) * WIDE
    return [x * c - y * s, x * s + y * c]
  }
})()
const radius = (h: number, a: number) => {
  const foot = Math.max(0, 1 - h / 0.9) ** 2,
    burl = Math.max(0, Math.cos(a - 3.6)) ** 3 * Math.max(0, 1 - h / 1.05) ** 0.7,
    top = Math.max(0, (h - 4) / 3.6)
  const own = 0.36 - 0.008 * h - 0.1 * Math.min(1, top) ** 1.5 + foot * (0.2 + 0.06 * Math.sin(a * 5 + 1)) + burl * 0.34
  // never inside the trunk of the kit, which is straight between its first two rings
  const kit = (t: number) => 0.33 * ((1 - t) ** 0.75 * 0.95 + 0.05),
    t = h / 13.57
  return Math.max(own, (h < 1.7 ? 0.48 + ((kit(0.125) - 0.48) * (h + 0.15)) / 1.85 : kit(t)) + 0.02)
}

export function trunk(m: Mesh, [x, y, z]: V3) {
  const N = 36,
    STEP = 0.08,
    q = random('bark of the plane'),
    rows = Math.round(7.5 / STEP),
    // waves of different length, so that flakes hang together and never repeat
    noise = (a: number, h: number) =>
      Math.sin(a * 3 + h * 2.3) * 0.5 +
      Math.sin(a * 5 - h * 6.1 + 2) * 0.6 +
      Math.sin(a * 2 + h * 11.3 + 1) * 0.45 +
      Math.sin(a * 9 + h * 4.7) * 0.4,
    grid = Array.from({ length: rows + 1 }, (_, j) =>
      Array.from({ length: N }, (_, i) => {
        const h = j * STEP + (j && j < rows ? q.range(-0.03, 0.03) : 0),
          a = ((i + q.range(-0.36, 0.36)) / N) * 6.2832,
          r = radius(h, a) * (1 + 0.016 * noise(a * 2, h)) + (h < 1 ? q.range(0, 0.03) * (1 - h) : 0),
          [u, v] = axis(h),
          pale = noise(a, h) + q.range(-0.45, 0.45) + Math.min(1, (h - 2.2) * 0.45)
        // every corner has a colour of its own, so the flakes get soft and crooked edges
        m.paint({
          mat: 'concrete',
          tint:
            pale > 1.1
              ? q.pick(['#b0a06f', '#a5986f', '#b39c66'])
              : pale > 0.5
                ? q.pick(['#877b5f', '#7d725b'])
                : q.pick(['#62553f', '#6a5c48', '#5d503e']),
        })
        const light = q.range(0.94, 1.05) * (h < 0.35 ? 0.72 : 1)
        return m.vert(
          x + u + Math.cos(a) * r,
          y + v + Math.sin(a) * r,
          z + h - (j ? 0 : 0.12),
          Math.cos(a),
          Math.sin(a),
          0.05,
          a * 0.45,
          h,
          light,
        )
      }),
    )
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < N; i++) {
      const k = (i + 1) % N
      m.tri(grid[j][i], grid[j][k], grid[j + 1][k])
      m.tri(grid[j][i], grid[j + 1][k], grid[j + 1][i])
    }
}
