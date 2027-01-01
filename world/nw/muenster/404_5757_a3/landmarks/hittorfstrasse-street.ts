// The street itself: dark kerbs, garden walls and fences, lamps, signs and bins along Hittorfstraße from Hüfferstraße to the border of 404_5757_a4.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box } from '../../../../../kit/shapes.ts'
import { cedar } from './cedar.ts'
import { DRIVE, inPlace } from './fronts.ts'
import { gardens } from './gardens.ts'
import { joints } from './joints.ts'
import { ground } from './plans.ts'
import { children, cycleStreetPost, fireDrive, glassCase, guests, lantern, noStopping, overBlue, stump } from './signs.ts'
import { covers, grate, hoop, kerbs, on } from './street.ts'

/** Mushrooms of frosted glass on steel poles, all on the east side. The next one to the south stands beyond the border of the block. */
const LAMPS: readonly V2[] = [on(-16.3, 3.35), on(-49.9, 3.3), on(-81.2, 3.35)]
/** The brown plastered wall beside the garage at the bend of Möserweg, with its pale coping and two grey doors for meters. */
function yardWall(out: Part, fine: boolean) {
  const [a, b]: [V2, V2] = [[130.9, 158.75], [135.2, 161.62]], // prettier-ignore
    L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    turn = Math.atan2(b[1] - a[1], b[0] - a[0]),
    at = (u: number, v: number): V2 => [
      a[0] + ((b[0] - a[0]) * u - (b[1] - a[1]) * v) / L,
      a[1] + ((b[1] - a[1]) * u + (b[0] - a[0]) * v) / L,
    ],
    z = ground(...at(L / 2, 0)),
    slab = (u: number, v: number, lo: number, w: number, d: number, h: number, paint: Paint) =>
      box(out.m, [...at(u, v), z + lo], w, d, h, turn, paint, true)
  slab(L / 2, 0, -0.3, L, 0.24, 2.3, { mat: 'plaster', tint: '#7d6f60' })
  slab(L / 2, 0, 2, L, 0.34, 0.07, { mat: 'metal', tint: '#8d8f8e' })
  box(out.hit, [...at(L / 2, 0), z - 0.3], L, 0.3, 2.4, turn)
  if (fine) for (const u of [0.95, 1.95]) slab(u, 0.13, 0.25, 0.96, 0.04, 0.95, { mat: 'metal', tint: '#6f7f7f' })
}
/** Turns a sign that is drawn facing south to the compass bearing it faces. */
const facing = (b: number) => ((180 - b) * Math.PI) / 180

export default inPlace(
  'Hittorfstraße: kerbs, gardens, lamps',
  [125, 125],
  [DRIVE, 'Aerial picture of Geobasis NRW (dl-de/zero-2-0)'],
  fine => {
    const out = new Part(),
      stand = (p: Part, [x, y]: V2, b = 180) => out.put(p, [x, y, ground(x, y)], facing(b))
    gardens(out, fine)
    const lamp = lantern(fine)
    for (const at of LAMPS) stand(lamp, at)
    stand(cedar(18.8, 6.6, fine), on(-46.9, 8.9))
    stand(cedar(13, 5, fine), [131.8, 178])
    yardWall(out, fine)
    joints(out)
    if (!fine) return out
    kerbs(out)
    covers(out, [on(-92.7, -1.2), on(-93.9, -2.35), on(-48.7, -1.45), on(-49.9, -2.45), on(-4.3, -1.35), on(-5.9, -2.5)])
    // signs on the lamps, and two on posts. The cycle street sign really stands 2 m further south, just beyond the border
    const [low, no, child] = [guests(2.62), noStopping(false), children(2.35)],
      hang = (p: Part, [x, y]: V2, up = 0) => out.put(p, [x, y, ground(x, y) + up], facing(148))
    hang(low, LAMPS[2])
    hang(child, LAMPS[0])
    out.put(no, [...on(-49.96, 3.26), ground(...on(-49.96, 3.26)) - 0.75], facing(148))
    stand(cycleStreetPost(), on(-112.3, 3.45), 148)
    stand(fireDrive(), on(-17.9, 6.3), 148)
    stand(stump(), on(-82.05, 3.45))
    stand(glassCase(), [248.4, 141.4], 70)
    const bow = hoop()
    for (const [s, t] of [[-30.3, 3.2], [-10.8, 3.25], [-8.1, 3.25]] as const) stand(bow, on(s, t), 58) // prettier-ignore
    // the rain runs off through gratings in the pavement, right behind an opening in the kerb
    const drain = grate()
    for (const s of [-47.6, -91.4, -3.6]) stand(drain, on(s, 3.24), 148)
    overBlue(out)
    return out
  },
)
