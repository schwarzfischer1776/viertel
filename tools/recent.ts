import { spawnSync } from 'node:child_process'
import { ROOT } from './world.ts'

export type RecentBuild = {
  /** The block. For a survey the first of its new blocks, so that pages opened before surveys were listed can still show it. */ id: string
  date: string
  revision: string
  pr?: number
  author?: string
  /** A whole survey is one entry, or its 16 blocks would push everything else off the list. */ survey?: {
    blocks: string[]
    about: string
    /** A street to start from, in metres of the world grid. */ at?: [number, number]
  }
}

// One entry per place, newest first. A merge can touch a neighbouring recipe to
// clear space, so prefer the block named in the title or the source branch.
// A survey names its square kilometre and counts by the blocks it adds: renewing old ones is no news.
export function buildsIn(log: string, city: string, eligible: Set<string>, surveyed: Set<string>, limit = 12) {
  const result: RecentBuild[] = []
  const seen = new Set<string>()
  const prefix = 'world/' + city + '/'
  for (const entry of log.split('\0')) {
    const [header, ...files] = entry.split('\n')
    if (!header) continue
    const [revision, date, login, subject] = header.split('\t')
    if (!subject || !/^[a-f0-9]{40,64}$/.test(revision) || !Number.isFinite(Date.parse(date))) continue
    const changed = new Set<string>(),
      added: string[] = []
    const tile = subject.match(/^survey:(\d+_\d+)\b/)?.[1]
    for (const line of files) {
      const [status, file] = line.split('\t')
      if (!file?.startsWith(prefix)) continue
      const [, id, name] = /^(\d+_\d+_[a-d][1-4])\/(recipe\.json|survey\.json|landmarks\/.+\.ts)$/.exec(file.slice(prefix.length)) ?? []
      if (!id) continue
      if (name !== 'survey.json') changed.add(id)
      else if (status === 'A' && surveyed.has(id) && id.startsWith(tile + '_')) added.push(id)
    }
    // Only expose a public GitHub handle, never a commit email or a person's name.
    const author = login.match(/^(?:\d+\+)?([a-z0-9-]+)@users\.noreply\.github\.com$/i)?.[1]
    const pr = subject.match(/(?:^Merge pull request |\()#(\d+)/)?.[1]
    const merge = { date, revision, ...(pr ? { pr: Number(pr) } : {}), ...(author ? { author } : {}) }
    if (tile) {
      if (!added.length || seen.has(tile)) continue
      const text = subject
        .replace(/^survey:\S+\s*/, '')
        .replace(/\s*\(#\d+\)$/, '')
        .replace(/^\d+ new blocks\s*/i, '')
      result.push({ id: added.sort()[0], ...merge, survey: { blocks: added, about: text } })
      seen.add(tile)
      if (result.length === limit) break
      continue
    }
    const primary = subject.match(/\b\d+_\d+_[a-d][1-4]\b/)?.[0]
    const id = primary ?? (changed.size === 1 ? [...changed][0] : undefined)
    if (!id || !changed.has(id) || !eligible.has(id) || seen.has(id)) continue
    result.push({ id, ...merge })
    seen.add(id)
    if (result.length === limit) break
  }
  return result
}

export function recentOf(city: string, eligible: Set<string>, surveyed: Set<string>) {
  const root = 'world/' + city
  const log = spawnSync(
    'git',
    [
      'log',
      '--first-parent',
      '--diff-merges=first-parent',
      '--name-status',
      '--no-renames',
      '-n',
      '100',
      '--format=%x00%H%x09%cI%x09%ae%x09%s',
      '--',
      root + '/*/recipe.json',
      root + '/*/landmarks/*',
      root + '/*/survey.json',
    ],
    { cwd: ROOT, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 },
  )
  // Source archives have no Git history. The rest of the map still works.
  return log.status === 0 ? buildsIn(log.stdout, city, eligible, surveyed) : []
}
