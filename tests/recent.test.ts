import { test } from 'node:test'
import assert from 'node:assert/strict'
import { blocksOfTile } from '../pipeline/geo.ts'
import { buildsIn } from '../tools/recent.ts'

const city = 'nw/muenster',
  a = '405_5757_a2',
  b = '405_5757_b3',
  raw = '405_5757_c3'
const entry = (title: string, files: string[], address = 'builder@example.test', status = 'M') =>
  '\0' +
  'a'.repeat(40) +
  '\t2026-12-25T18:50:41+01:00\t' +
  address +
  '\t' +
  title +
  '\n\n' +
  files.map(f => status + '\tworld/' + city + '/' + f + '\n').join('')

test('a later build moves the block to the front and supersedes its earlier entry', () => {
  const past =
    entry('Merge pull request #102 from user/block/' + a, [a + '/recipe.json']) + entry(b + ': church (#74)', [b + '/recipe.json'])
  const now = entry(b + ': bridge (#110)', [b + '/landmarks/bridge.ts'], '11+builder@users.noreply.github.com') + past
  const latest = (log: string) => buildsIn(log, city, new Set([a, b]), new Set([a, b, raw]))
  assert.deepEqual(
    latest(past).map(q => q.pr),
    [102, 74],
  )
  assert.deepEqual(
    latest(now).map(q => q.pr),
    [110, 102],
  )
  assert.equal(latest(now)[0].author, 'builder')
  assert.equal(latest(now)[1].author, undefined)
  assert.ok(!JSON.stringify(latest(now)).includes('@'))
})
test('ignore changes to a neighbouring block, documentation, raw surveys and ambiguous bulk edits', () => {
  const log =
    entry(b + ': bridge (#42)', [a + '/recipe.json', b + '/recipe.json']) +
    entry('rename props', [a + '/recipe.json', b + '/recipe.json']) +
    entry('notes', [a + '/NOTES.md']) +
    entry('survey', [raw + '/recipe.json'])
  assert.deepEqual(
    buildsIn(log, city, new Set([a, b]), new Set([a, b, raw])).map(q => q.id),
    [b],
  )
  assert.deepEqual(buildsIn('', city, new Set([a, b]), new Set([a, b, raw])), [])
})

test('a survey is one entry with the blocks it adds, whatever it renews next door', () => {
  const tile = blocksOfTile('403_5758'),
    files = tile.map(id => id + '/survey.json'),
    known = new Set([a, b, raw, ...tile])
  const title = 'survey:403_5758: 16 new blocks between Coesfelder Kreuz and Orléans-Ring (#169)'
  const opened = entry(title, files, '11+builder@users.noreply.github.com', 'A') + 'M\tworld/' + city + '/' + b + '/survey.json\n'
  const list = (log: string, limit?: number) => buildsIn(log, city, new Set([a, b, tile[0]]), known, limit)
  const [survey, ...rest] = list(opened)
  assert.deepEqual(rest, [])
  assert.deepEqual(survey.survey, { blocks: tile, about: 'between Coesfelder Kreuz and Orléans-Ring' })
  assert.deepEqual([survey.id, survey.pr, survey.author], [tile[0], 169, 'builder'])
  // A block built there later gets an entry of its own, and the survey stays.
  const built = entry(tile[0] + ': Gievenbeck (#180)', [tile[0] + '/recipe.json'])
  assert.deepEqual(
    list(built + opened).map(q => q.pr),
    [180, 169],
  )
  assert.equal(list(built + opened, 1).length, 1)
  assert.equal(list(opened + built, 1).length, 1)
  // Renewed surveys and repairs to the pipeline open nothing.
  assert.deepEqual(list(entry(title, files)), [])
  assert.deepEqual(list(entry('survey: No strip of road below bridges (#61)', files, undefined, 'A')), [])
})
