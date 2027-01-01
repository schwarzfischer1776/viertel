// Every tree that is loaded stands somewhere: as a full model, as a light one or as a card. Once there were only 9,000 cards, handed out in the
// order of the blocks, and when more of the city was surveyed whole districts stood without a tree.
import assert from 'node:assert/strict'
import test from 'node:test'
import * as THREE from 'three'
import { SPECIES } from '../kit/species.ts'

// the engine looks at the address of the page as soon as it is loaded
Object.assign(globalThis, { location: new URL('http://localhost/') })
const { share, Trees } = await import('../engine/trees.ts'),
  { World } = await import('../engine/world.ts')
type World = InstanceType<typeof World>
type Trees = InstanceType<typeof Trees>

const mat = new THREE.MeshBasicMaterial(),
  SIDE = 9,
  PER_BLOCK = 330
/** A city of 9 × 9 blocks that have not been loaded yet, 26,730 trees in all, a few more than stand around the middle of Münster. */
function city() {
  const ids = Array.from({ length: SIDE * SIDE }, (_, i) => {
      const [x, y] = [i % SIDE, Math.floor(i / SIDE)]
      return `${x >> 2}_${y >> 2}_${'abcd'[x % 4]}${(y % 4) + 1}`
    }),
    world = new World({ blocks: Object.fromEntries(ids.map(id => [id, {}])) } as any, [0, 0], {} as any, id => id, 0),
    trees = new Trees(world)
  trees.grow(mat, mat, mat)
  trees.paintCards(mat, mat)
  return { world, trees, ids }
}
/** Loads a block with so many trees spread over it, or with the ones given: x, y, species. */
function load(world: World, id: string, own: number | number[][] = PER_BLOCK, as: 'near' | 'far' = 'far') {
  const list =
    typeof own === 'number'
      ? Array.from({ length: own }, (_, i) => [(i * 97.3) % 250, (i * 41.9) % 250, 50, 6 + (i % 17), 4, i % SPECIES.length, i * 37])
      : own.map(([x, y, k]) => [x, y, 50, 12, 4, k, 0])
  world.blocks.get(id)![as] = { inst: { trees: list.flat() } } as any
  world.onChange.forEach(f => f())
}
/** One tree as text: where it stands, how high it is and which kind. */
const key = (x: number, z: number, h: number, k: number) => `${x.toFixed(1)},${z.toFixed(1)},${h.toFixed(1)},${k}`

/** What lies on the graphics card. It gets a buffer as a whole when it sees it for the first time, later only the ranges that are marked. */
const sent = new WeakMap<THREE.BufferAttribute, { version: number; array: THREE.TypedArray }>()
function onCard(a: THREE.BufferAttribute) {
  const old = sent.get(a)
  if (!old) sent.set(a, { version: a.version, array: a.array.slice() })
  else if (old.version !== a.version) {
    for (const r of a.updateRanges) old.array.set(a.array.subarray(r.start, r.start + r.count), r.start)
    if (!a.updateRanges.length) old.array.set(a.array)
    a.clearUpdateRanges()
    old.version = a.version
  }
  return sent.get(a)!.array
}
/** The trees in the picture, read from what the graphics card has by then. */
function drawn(trees: Trees) {
  const { cards, kinds } = trees as any,
    seen = (m: THREE.InstancedMesh) => {
      assert.ok(m.parent === trees.group && m.visible && !m.frustumCulled && m.count <= m.instanceMatrix.count, 'it gets into the picture')
      const tint = m.geometry.getAttribute('leafTint') as THREE.BufferAttribute | undefined
      if (tint) {
        const t = onCard(tint)
        for (let i = 0; i < m.count; i++) assert.ok(t[i * 4 + 1] && t[i * 4 + 3], 'leaves have a colour')
      }
    },
    all = { near: [] as string[], mid: [] as string[], card: [] as string[] }
  const { spot, dims } = cards.geometry.attributes,
    [p, d, m] = [onCard(spot), onCard(dims), onCard(cards.instanceMatrix)]
  seen(cards)
  for (let i = 0; i < cards.count; i++) {
    assert.ok([0, 5, 10, 15].every(j => m[i * 16 + j] === 1))
    if (d[i * 4] && d[i * 4 + 1]) all.card.push(key(p[i * 4], p[i * 4 + 2], d[i * 4 + 1] / 1.06, d[i * 4 + 2]))
  }
  kinds.forEach((k: any, n: number) => {
    for (const level of ['near', 'mid'] as const) {
      const [leaves, wood] = k[level] as THREE.InstancedMesh[]
      assert.equal(leaves.count, wood.count, 'every crown has its trunk')
      if (!leaves.count) continue
      seen(leaves)
      seen(wood)
      const [a, b] = [onCard(leaves.instanceMatrix), onCard(wood.instanceMatrix)]
      for (let i = 0; i < leaves.count * 16; i++) assert.equal(a[i], b[i], 'and stands on it')
      for (let i = 0; i < leaves.count; i++) all[level].push(key(a[i * 16 + 12], a[i * 16 + 14], a[i * 16 + 5] * k.h, n))
    }
  })
  return all
}
/** The trees of all blocks that are loaded. */
const standing = (world: World) =>
  [...world.blocks.values()].flatMap(b => {
    const t = ((b.near ?? b.far)?.inst.trees ?? []) as number[],
      p = world.pos(b.e, b.n)
    return Array.from({ length: t.length / 7 }, (_, i) => {
      const [x, y, , h, , k, seed] = t.slice(i * 7, i * 7 + 7)
      return key(p.x + x, p.z - y, h, k * 2 + (seed % 2))
    })
  })
const sorted = (l: string[]) => l.slice().sort()
/** Goes there and counts: every tree once, in one form, and none that is not loaded. */
function check(world: World, trees: Trees, e: number, n: number, what: string) {
  trees.update(world.pos(e, n, 52))
  const d = drawn(trees),
    loaded = standing(world)
  assert.equal(trees.count, loaded.length, what)
  assert.deepEqual(sorted([...d.near, ...d.mid, ...d.card]), sorted(loaded), what)
  return d
}

test('no tree is dropped, however many are loaded and wherever one stands', () => {
  const { world, trees, ids } = city()
  // blocks arrive one after the other, and the game draws in between
  ids.forEach((id, i) => {
    load(world, id)
    if (i % 20 === 0) check(world, trees, 1100, 1100, `${i + 1} blocks`)
  })
  assert.ok(standing(world).length > 9000 * 2)
  const middle = check(world, trees, 1100, 1100, 'in the middle')
  assert.ok(middle.near.length > 20 && middle.mid.length > middle.near.length, 'the near ones are models')
  // walking on, a few metres at a time and then across the city, turns models into cards and back
  for (const [e, n] of [[1105, 1100], [1140, 1120], [60, 2200], [2240, 10], [1100, 1100]]) check(world, trees, e, n, `at ${e}, ${n}`) // prettier-ignore
})
test('trees follow the blocks that come nearer, go back and leave', () => {
  const { world, trees, ids } = city()
  for (const id of ids) load(world, id)
  check(world, trees, 1100, 1100, 'all far')
  // close by a block brings more trees than from afar, and those behind it move up in the list
  const here = world.blockAt(1100, 1100)!
  load(world, here.id, PER_BLOCK + 70, 'near')
  check(world, trees, 1100, 1100, 'one near')
  check(world, trees, 1120, 1100, 'one near, a step on')
  here.near = undefined
  world.onChange.forEach(f => f())
  check(world, trees, 1120, 1100, 'far again')
  for (const id of ids.slice(0, 50)) world.blocks.get(id)!.far = undefined
  world.onChange.forEach(f => f())
  check(world, trees, 1100, 1100, 'after 50 blocks have gone')
  for (const id of ids.slice(0, 50)) load(world, id, PER_BLOCK + 300)
  check(world, trees, 1100, 1100, 'after they have come back with more trees, for which new buffers are needed')
})
test('where too many trees of one kind stand close together, the nearest ones are the full models', () => {
  const { world, trees } = city(),
    lime = SPECIES.indexOf('lime'),
    grove = Array.from({ length: 1400 }, (_, i) => [5 + (i % 40) * 2, 5 + Math.floor(i / 40) * 2, lime]) // 78 × 68 m, one tree every two metres
  load(world, '0_0_a1', grove)
  const d = check(world, trees, 84, 74, 'the corner that comes last in the list'),
    away = (k: string) => {
      const [x, z] = k.split(',').map(Number)
      return Math.hypot(x - 84, z + 74)
    },
    far = (l: string[]) => Math.max(...l.map(away)),
    close = (l: string[]) => Math.min(...l.map(away))
  assert.deepEqual([d.near.length, d.mid.length], [220, 900], 'both rings are full')
  assert.ok(far(d.near) <= close(d.mid), 'nobody further away is finer')
  assert.ok(far(d.mid) <= close(d.card), 'nor here')
})
test('a tree exactly where a ring ends is in one of them only', () => {
  const at = (x: number) => ({ x, y: 0, z: 0, h: 10, r: 3, k: 0, turn: 0, tone: 0 }),
    { near, mid } = share([at(0), at(47.9), at(48), at(149.9), at(150)], { x: 0, z: 0 }, 1, [48, 150], [9, 9])
  assert.deepEqual([near, mid], [[[0, 1]], [[2, 3]]])
})
