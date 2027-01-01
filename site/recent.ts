import { BLOCK, blockOrigin, tileOf } from '../pipeline/geo.ts'
import type { Board } from '../tools/board.ts'
import type { RecentBuild } from '../tools/recent.ts'
import type { livingMap } from './city.ts'
import { recentCredit } from './attribution.ts'
import { $, base, el } from './common.ts'
import { COLOUR, LEVELS, levelName } from './levels.ts'
import './recent.css'

const day = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'Europe/Berlin' })
const shortDay = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'Europe/Berlin' })
const clock = new Intl.DateTimeFormat('en-GB', { timeStyle: 'short', timeZone: 'Europe/Berlin' })
const first = 6
// A survey and a later build of its first block can both be on the list, so a survey goes by its square kilometre.
const keyOf = (t: RecentBuild) => (t.survey ? tileOf(t.id) : t.id)
const blocksOf = (t?: RecentBuild) => t?.survey?.blocks ?? (t ? [t.id] : [])

export function recentBuilds(b: Board, map: ReturnType<typeof livingMap>, closePlace: () => void) {
  const panel = $('#builds'),
    toggle = $('#recent'),
    board = $('.board'),
    area = $('#map'),
    list = $('.build-list', panel),
    rows = $('ol', list),
    more = $('button.more', list),
    heading = $('#recent-title')
  let selected: string | undefined,
    expanded = false
  const entries = () => (b.recent ?? []).slice(0, expanded ? undefined : first)

  // Keep the streets in place while comparing nearby builds. Only move the map
  // if the selected square has been panned out of view or is behind the drawer.
  function frame(reveal?: string) {
    if (panel.hidden) return
    const mobile = board.clientWidth <= 700,
      bounds = board.getBoundingClientRect(),
      drawer = panel.getBoundingClientRect()
    const top = mobile ? 105 : Math.min(bounds.width < 1040 ? 164 : 108, board.clientHeight * 0.27)
    const right = mobile ? bounds.width : drawer.left - bounds.left
    const bottom = mobile ? drawer.top - bounds.top : bounds.height - (bounds.width <= 1080 || bounds.height < 590 ? 20 : 92)
    const margin = Math.min(48, right * 0.065)
    const shown = blocksOf(entries().find(t => keyOf(t) === reveal))
    if (shown.length && shown.every(id => map.visible(id, 4, top - 5, right - 4, bottom + 5))) return
    const ids = [...entries().flatMap(blocksOf), ...map.working()]
    if (ids.length) map.frame(ids, margin, top + 6, right - margin, bottom - 6)
  }
  function choose(id?: string) {
    selected = id
    rows.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.id === id)))
    if (id) frame(id)
    map.select(...blocksOf(entries().find(t => keyOf(t) === id)))
  }
  function render() {
    const items = entries()
    toggle.hidden = !items.length
    if (!items.length) {
      hide()
      return
    }
    const latest = day.format(new Date(items[0].date))
    heading.textContent = latest
    const extra = b.recent.length - first
    more.hidden = extra <= 0
    more.textContent = expanded ? 'Show latest 6 ↑' : 'Show ' + extra + ' older ' + (extra === 1 ? 'build' : 'builds') + ' ↓'
    rows.replaceChildren(
      ...items.map(t => {
        const { id, date, pr, revision, author, survey } = t,
          key = keyOf(t)
        const k = b.blocks[id],
          count = survey && survey.blocks.length + ' new block' + (survey.blocks.length === 1 ? '' : 's'),
          name = survey ? [count, survey.about].filter(Boolean).join(' ') : k.title || id,
          when = new Date(date)
        const credit = recentCredit(k, pr, author)
        // A survey opens its blocks at Low, whatever has been built there since.
        const level = survey ? 1 : k.level
        const grade = el('span', { className: 'grade' }, levelName(level, survey ? 0 : k.polished?.length))
        grade.style.setProperty('--color', COLOUR[LEVELS[level].key])
        const pick = el(
          'button',
          { type: 'button', data: { id: key }, title: name, onclick: () => choose(key === selected ? undefined : key) },
          el(
            'span',
            { className: survey ? 'miniature opened' : 'miniature' },
            !survey && k.card && el('img', { src: base + 'data/' + b.city + '/' + id + '/postcard.webp?v=' + revision, alt: '' }),
          ),
          el(
            'span',
            { className: 'build-name' },
            el('strong', {}, count ?? (name.length > 22 ? name.split(/, | und | and /)[0] : name)),
            survey
              ? el(
                  'small',
                  { className: 'about' },
                  survey.about && el('span', {}, survey.about),
                  el('span', {}, author ? '@' + author : 'Community survey'),
                )
              : el('small', {}, el('span', {}, credit.name), el('span', {}, credit.model)),
          ),
          grade,
        )
        const label = day.format(when) === latest ? clock.format(when) : shortDay.format(when)
        const source = el(
          'a',
          {
            className: 'merge',
            href: 'https://github.com/' + b.repo + (pr ? '/pull/' + pr : '/commit/' + revision),
            target: '_blank',
            rel: 'noopener',
            title: day.format(when) + ' · ' + clock.format(when) + ' in Münster · View on GitHub',
          },
          el('time', { dateTime: date }, label),
        )
        // Use the ordinary block link as a fallback when no street view is available.
        const [e, n] = blockOrigin(id),
          v = survey ? undefined : k.view
        const at =
          survey?.at ??
          (v && v[0] >= 0 && v[0] < BLOCK && v[1] >= 0 && v[1] < BLOCK ? [e + v[0], n + v[1], v[2]] : [e + BLOCK / 2, n + BLOCK / 2])
        const jump = el(
          'a',
          { className: 'teleport', target: '_blank', rel: 'noopener', href: base + 'play/?at=' + at.join(',') },
          'Teleport there',
        )
        jump.setAttribute('aria-label', 'Teleport to ' + name + ' in a new tab')
        return el('li', {}, pick, source, jump)
      }),
    )
    choose(items.some(t => keyOf(t) === selected) ? selected : undefined)
  }
  more.onclick = () => {
    expanded = !expanded
    render()
    list.scrollTop = expanded ? rows.children[first].getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop : 0
    frame()
  }
  function hide() {
    if (panel.hidden) return
    panel.inert = false
    map.clearLanding()
    panel.hidden = true
    area.classList.remove('browsing')
    toggle.setAttribute('aria-expanded', 'false')
    choose()
    map.redraw()
  }
  function show() {
    panel.inert = false
    area.classList.add('browsing')
    toggle.setAttribute('aria-expanded', 'true')
  }
  function open() {
    if (toggle.hidden) return
    closePlace()
    // Measure the list before landing so it can appear without moving the streets.
    panel.hidden = false
    if (map.entering) panel.inert = true
    else show()
    frame()
  }
  toggle.onclick = () => {
    map.halt()
    if (panel.hidden) open()
    else hide()
  }
  $('header > button', panel).onclick = () => {
    hide()
    toggle.focus()
  }
  for (const control of ['#find', '#layers', '#replay', '#center', '#ladder']) $(control).addEventListener('click', hide, true)
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) {
      hide()
      toggle.focus()
    }
  })
  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#tasks')) hide()
  })
  const resize = new ResizeObserver(() => frame())
  resize.observe(board)
  resize.observe(panel)
  render()
  if (!location.hash.startsWith('#tasks')) open()
  return {
    hide,
    open,
    introEnd(arrived: boolean) {
      if (panel.inert) arrived ? show() : hide()
    },
    frame,
    update(fresh: Board) {
      if (!fresh.recent?.length || JSON.stringify(fresh.recent) === JSON.stringify(b.recent)) return
      const focus = rows.querySelector<HTMLButtonElement>('button:focus')?.dataset.id
      b = fresh
      render()
      if (focus)
        Array.from(rows.querySelectorAll('button'))
          .find(r => r.dataset.id === focus)
          ?.focus({ preventScroll: true })
      if (!panel.hidden) frame()
    },
  }
}
