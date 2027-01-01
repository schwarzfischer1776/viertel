// The street itself: dark kerbs, garden walls and fences, lamps, signs and bins along Hittorfstraße, and the same for the two quiet streets beside it.
import { Part } from '../../../../../kit/landmark.ts'
import type { V2 } from '../../../../../kit/mesh.ts'
import { DRIVE, inPlace } from './fronts.ts'
import { ground } from './plans.ts'
import { gardens } from './gardens.ts'
import { sideStreets } from './side-streets.ts'
import { cycleStreetPost, deadEnd, lantern, noStopping, overBlue } from './signs.ts'
import { bays, covers, grate, hoop, kerbs, on } from './street.ts'

/** Mushrooms of frosted glass on steel poles, all alike: Hittorfstraße, Am Schlossgarten, Rottendorffweg. */
const LAMPS: readonly V2[] = [
  ...([[19, 3.05], [48, 3.3], [82.9, 3.5], [113, 3.4], [147.4, 2.6], [179.3, 1.9]] as const).map(([s, t]) => on(s, t)), [79.5, 197.6], [80, 216.1], [95.5, 228.7],
  [240, 71.5], [220.4, 100.6], [200.8, 129.6], [185.7, 164], [177.75, 197], [167.5, 233.6],
  [121.9, 8.9], [103.6, 33.4], [81.9, 60.5], [59.4, 89.5], [39.3, 137.5], [35.6, 170], [37.2, 205], [42.5, 243],
] // prettier-ignore
/** Turns a sign that is drawn facing south to the compass bearing it faces. */
const facing = (b: number) => ((180 - b) * Math.PI) / 180

export default inPlace('Hittorfstraße: kerbs, gardens, lamps', [125, 125], [DRIVE, 'https://www.mapillary.com/app/?pKey=497404389032834 (miguel_andrade, CC BY-SA 4.0)', 'Aerial picture of Geobasis NRW (dl-de/zero-2-0)'], fine => {
  const out = new Part(),
    stand = (p: Part, [x, y]: V2, b = 180) => out.put(p, [x, y, ground(x, y)], facing(b))
  gardens(out, fine)
  sideStreets(out, fine)
  const lamp = lantern(fine)
  for (const at of LAMPS) stand(lamp, at)
  if (!fine) return out
  kerbs(out)
  covers(out, [on(38.5, -1.4), on(37.5, -2.5), on(85.5, -1.3), on(84.5, -2.6), on(127, -1.1), on(125.5, -2.4), [82, 171], [85.5, 228], [86.5, 229.1], [29.4, 156.2], [33.2, 139.6], [35.4, 128.4], [205.4, 125.8], [180.3, 203]]) // prettier-ignore
  stand(cycleStreetPost(), on(18.3, 3.2), 148)
  stand(deadEnd(), on(21.5, 2.8), 148)
  overBlue(out)
  // three hang on lamps, lower than on a post of their own
  for (const [s, t] of [[18.96, 3.01], [147.36, 2.56], [179.25, 1.87]] as const) out.put(noStopping(false), [...on(s, t), ground(...on(s, t)) - 0.75], facing(148))
  stand(noStopping(false), [87.9, 199.1], 186)
  const bow = hoop()
  for (const [s, t] of [[4.1, 3.35], [7.5, 3.35], [27, 3.35], [30.9, 3.35], [39.4, 3.4], [42.2, 3.4], [54.2, 3.4], [56.9, 3.4], [96.2, 3.35], [99.2, 3.35], [118.4, 3.3], [121.6, 3.3], [151.2, 2.4], [154.3, 2.35]] as const) stand(bow, on(s, t), 148) // prettier-ignore
  const drain = grate()
  for (const [s, t] of [[22, 2.45], [47, 2.45], [71.5, 2.4], [101, 2.4], [127.6, 2.2], [150, 1.7]] as const) out.put(drain, [...on(s, t), ground(...on(s, t)) - 0.06], facing(148)) // prettier-ignore
  bays(out)
  return out
}) // prettier-ignore
