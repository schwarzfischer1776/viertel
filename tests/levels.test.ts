import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import { QUALITY, sharpness, type Quality } from '../engine/post.ts'

const names = Object.keys(QUALITY) as Quality[]
test('the menu offers exactly the picture levels there are, from fast to beautiful', () => {
  const menu = /<select id="quality">([\s\S]*?)<\/select>/.exec(fs.readFileSync('play/index.html', 'utf8'))![1]
  assert.deepEqual(
    [...menu.matchAll(/value="(\w+)"/g)].map(m => m[1]),
    names,
  )
})
test('no picture level has less of anything than the one below it', () => {
  for (let i = 1; i < names.length; i++) {
    const a = QUALITY[names[i - 1]],
      b = QUALITY[names[i]]
    for (const k of ['ao', 'grass', 'lawn', 'near', 'trees'] as const)
      assert.ok(b[k] >= a[k], `${k}: ${names[i]} has less than ${names[i - 1]}`)
    b.shadows.forEach((s, j) => assert.ok(s >= a.shadows[j], `shadow map ${j}: ${names[i]} is coarser than ${names[i - 1]}`))
    assert.ok(b.says.length > 10)
  }
})
