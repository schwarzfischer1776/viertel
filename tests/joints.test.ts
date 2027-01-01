// Where footbridges meet: the game's walker gets from one piece onto the next, and nobody falls off where nothing goes on.
import assert from 'node:assert/strict'
import test from 'node:test'
import * as THREE from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import type { Avatar } from '../engine/avatar.ts'
import type { Fleet } from '../engine/fleet.ts'
import { assemble } from '../kit/block.ts'
import { MAP_CELLS, SURFACE_CODE } from '../kit/ground.ts'
import { eased, railings, type Deck } from '../kit/joints.ts'
import type { Survey } from '../kit/types.ts'

// the engine looks at the address of the page as soon as it is loaded
Object.assign(globalThis, { location: new URL('http://localhost/') })
const { Physics } = await import('../engine/physics.ts'),
  { Walker } = await import('../engine/walker.ts'),
  { World } = await import('../engine/world.ts')

/** The land is level at 60 m; decks lie at `HIGH`, so that whoever falls falls far. */
const LAND = 60,
  HIGH = 66,
  /** A footbridge through these places: x, y and its height above `HIGH`. */
  way = (...at: [number, number, number?][]): Survey['bridges'][number] => ({
    w: 240,
    k: 'footway',
    s: 'paving',
    p: at.flatMap(([x, y, z]) => [x * 100, y * 100, (HIGH + (z ?? 0)) * 100].map(Math.round)),
  }),
  deck = (...at: [number, number, number?][]): Deck => ({ p: at.map(([x, y, z]) => [x, y, HIGH + (z ?? 0)]), w: 1.2 }),
  over = () => LAND,
  survey = (bridges: Survey['bridges']) =>
    ({
      v: 1,
      id: '0_0_a1',
      e: 0,
      n: 0,
      cover: 0,
      terrain: { step: 2, size: 126, lo: LAND * 100, z: Buffer.from(new Int16Array(126 * 126).buffer).toString('base64') },
      paint: [{ s: 'paving', r: 'walk', p: [[0, 0, 25000, 0, 25000, 25000, 0, 25000]] }],
      ...Object.fromEntries(
        ['drops', 'marks', 'buildings', 'near', 'trees', 'props', 'lines', 'cars', 'places', 'art', 'roads'].map(k => [k, []]),
      ),
      bridges,
    }) as unknown as Survey
/** A world with these bridges, and in it somebody who can be sent along a line of places. */
function city(...bridges: Survey['bridges']) {
  const o = assemble(survey(bridges), undefined, true),
    w = new World({ blocks: { '0_0_a1': {} } } as any, [0, 0], {} as any, id => id, 0),
    b = w.blockAt(125, 125)!
  b.heights = o.heights
  b.surface = new Uint8Array(MAP_CELLS * MAP_CELLS).fill(SURFACE_CODE.paving)
  b.bvh = new MeshBVH(
    new THREE.BufferGeometry()
      .setAttribute('position', new THREE.BufferAttribute(o.collider!.pos, 3))
      .setIndex(new THREE.BufferAttribute(o.collider!.idx, 1)),
  )
  b.reach = b.bvh.getBoundingBox(new THREE.Box3())
  const phys = new Physics(w),
    someone = (x: number, y: number) => {
      const body = { root: new THREE.Object3D(), step: 0, update() {}, footfall: () => false } as unknown as Avatar,
        p = new Walker(body, phys, w, { around: () => [] } as unknown as Fleet),
        down = phys.cast(new THREE.Vector3(x, HIGH + 8, -y), new THREE.Vector3(0, -1, 0), 20)!
      p.place(new THREE.Vector3(x, HIGH + 8 - down + 0.02, -y), 0)
      return p
    },
    step = (p: InstanceType<typeof Walker>, dx: number, dy: number, pace: number) =>
      p.update(1 / 60, new THREE.Vector3(dx, 0, -dy).normalize(), pace, false)
  return {
    /** Whether somebody gets from the first place to the last, and stays on the decks on the way. */
    free(...at: [number, number][]) {
      const p = someone(...at[0])
      let k = 1
      for (let t = 0; t < 25 && k < at.length; t += 1 / 60) {
        const [dx, dy] = [at[k][0] - p.pos.x, at[k][1] + p.pos.z]
        if (Math.hypot(dx, dy) < 0.3) k++
        else step(p, dx, dy, 1.45)
        if (p.pos.y < HIGH - 2) return false
      }
      return k === at.length
    },
    /** In how many of 24 directions somebody falls off who runs there for two seconds from any of these places. */
    falls(...from: [number, number][]) {
      let n = 0
      for (const q of from)
        for (let a = 0; a < 24; a++) {
          const p = someone(...q)
          for (let t = 0; t < 2; t += 1 / 60) step(p, Math.cos((a * Math.PI) / 12), Math.sin((a * Math.PI) / 12), 2.4)
          if (p.pos.y < HIGH - 2) n++
        }
      return n
    },
  }
}
/** From every place to every other one, through the joint. */
const all = (c: ReturnType<typeof city>, joint: [number, number], ...arms: [number, number][]) => {
  for (const a of arms) for (const b of arms) if (a !== b) assert.ok(c.free(a, joint, b), `from ${a} to ${b}`)
}

test('where one footbridge ends on another, every way is free, and the railing opposite holds', () => {
  const c = city(way([100, 125], [150, 125]), way([125, 125], [125, 160]))
  all(c, [125, 125], [119, 125], [131, 125], [125, 131])
  assert.equal(c.falls([125, 125], [123, 125], [127, 125], [125, 128]), 0)
})
test('where two cross at one height, all four arms are open to each other, at any angle', () => {
  for (const turn of [90, 60, 35]) {
    const [x, y] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)],
      at = (d: number): [number, number] => [125 + x * d, 125 + y * d],
      c = city(way([100, 125], [150, 125]), way(at(-30), at(30)))
    all(c, [125, 125], [118, 125], [132, 125], at(-7), at(7))
    assert.equal(c.falls([125, 125], [121, 125], at(4)), 0, `at ${turn}°`)
  }
})
test('two pieces that go on into each other at an angle: the way is free and the outer corner is filled and closed', () => {
  for (const turn of [20, 73, 90, 120, -73]) {
    const a = (turn * Math.PI) / 180,
      at = (d: number): [number, number] => [125 + Math.cos(a) * d, 125 + Math.sin(a) * d],
      // mapped towards each other, one after the other, or both away from where they meet
      c = [
        city(way([100, 125], [125, 125]), way([125, 125], at(25))),
        city(way([100, 125], [125, 125]), way(at(25), [125, 125])),
        city(way([125, 125], [100, 125]), way([125, 125], at(25))),
      ]
    for (const w of c) {
      all(w, [125, 125], [118, 125], at(7))
      assert.equal(w.falls([125, 125], [124, 125], [123, 125], at(1)), 0, `at ${turn}°`)
    }
  }
})
test('three pieces that end at one place', () => {
  const c = city(way([100, 125], [125, 125]), way([125, 125], [150, 125]), way([125, 125], [125, 150]))
  all(c, [125, 125], [118, 125], [132, 125], [125, 132])
  assert.equal(c.falls([125, 125], [123, 125], [127, 125], [125, 127]), 0)
})
test('a wider piece that goes on from a narrow one is closed beside it', () => {
  const wide = { ...way([125, 125], [150, 125]), w: 600 },
    c = city(way([100, 125], [125, 125]), wide)
  all(c, [125, 125], [118, 125], [132, 125])
  assert.equal(c.falls([126, 125], [126, 127], [126, 123]), 0)
})
test('a piece that ends just beyond the one it crosses is closed there if it hangs, and open if it rests on the ground', () => {
  const end = (z: number) =>
    railings([deck([100, 125, z], [150, 125, z]), deck([125, 150, z], [125, 123, z])], over).rails[1].filter(r =>
      r.every(q => Math.abs(q[1] - 123) < 0.01),
    ).length
  assert.equal(end(0), 1, 'high up')
  assert.equal(end(LAND - HIGH + 0.05), 0, 'on the ground')
  assert.equal(city(way([100, 125], [150, 125]), way([125, 150], [125, 123])).falls([125, 125], [125, 124]), 0)
})
test('the ends of a bridge that meets no other stay open, and a bridge far above or below another keeps its railings', () => {
  const one = [deck([100, 125], [150, 125])],
    two = [...one, deck([125, 100, 4], [125, 150, 4])]
  for (const l of [one, two]) {
    const { rails, corners } = railings(l, over)
    assert.deepEqual([rails.map(r => r.length), corners.length], [l.map(() => 2), 0])
    for (const [i, r] of rails.entries())
      for (const q of r) assert.equal(q.length, l[i].p.length, 'a rail without a cut has no new corners')
    eased(l).forEach((p, i) => assert.equal(p, l[i].p, 'nothing to level'))
  }
})
test('a step between two pieces is levelled, a storey between them is not', () => {
  const c = city(way([100, 125], [150, 125]), way([125, 125, -0.4], [125, 160, -0.4]))
  all(c, [125, 125], [119, 125], [131, 125], [125, 131])
  const decks = [deck([100, 125], [150, 125]), deck([125, 125, -1.4], [125, 160, -1.4])]
  assert.equal(eased(decks)[1], decks[1].p)
  assert.deepEqual(
    railings(decks, over).rails.map(r => r.length),
    [2, 2],
  )
})
test('a piece that ends on another is level with it where one steps over, and keeps its height a few metres before', () => {
  const [, p] = eased([deck([100, 125], [150, 125]), deck([125, 160, -0.4], [125, 125, -0.4])]),
    at = (y: number) => {
      const k = p.findIndex((q, i) => i > 0 && q[1] <= y + 1e-9),
        [a, b] = [p[k - 1], p[k]]
      return a[2] + ((b[2] - a[2]) * (a[1] - y)) / (a[1] - b[1]) - HIGH
    }
  for (const [y, z] of [
    [125, -0.02],
    [126.2, -0.02],
    [129.3, -0.4],
    [150, -0.4],
  ])
    // prettier-ignore
    assert.ok(Math.abs(at(y) - z) < 0.001, `${at(y).toFixed(3)} m at ${y}`)
})
test('a path half on the deck of a road lies on top of it, without a railing between them, and the outer ones hold', () => {
  const road = { ...way([100, 125], [125, 125, 0.01], [150, 125]), w: 700 },
    c = city(road, way([100, 129], [150, 129])),
    decks = [{ p: deck([100, 125], [125, 125, 0.01], [150, 125]).p, w: 3.5 }, deck([100, 129], [150, 129])],
    path = eased(decks)[1]
  for (const q of path) assert.ok(q[2] > HIGH + 0.015)
  assert.deepEqual(
    railings(decks, over).rails.map(r => r.length),
    [1, 1],
  )
  all(c, [125, 127], [119, 125], [131, 129])
  assert.equal(c.falls([125, 124], [125, 129]), 0)
})
test('the railing of a steep bridge holds from bottom to top', () => {
  const c = city(way([90, 125], [100, 125], [112, 125, 4], [122, 125, 4]))
  assert.equal(c.falls([102, 125], [106, 125], [110, 125]), 0)
})
