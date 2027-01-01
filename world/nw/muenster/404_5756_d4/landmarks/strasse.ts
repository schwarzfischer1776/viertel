// The streets themselves: kerbs, trunks of the planes, lamps, signs, posts and what is painted on the road.
import { Part } from '../../../../../kit/landmark.ts'
import { facing } from '../../../../../kit/shapes.ts'
import { DRIVE, inPlace } from './fronts.ts'
import { ground } from './plans.ts'
import { NAMES } from './street-data.ts'
import { GONE, HATCH } from './street-paint.ts'
import { blacked, boards, bollard, carport, covers, cycleStreet, giveWay, grate, hoop, kerbs, lakeStairs, lantern, nameOf, noStopping, post, ribbons, stone, stop, sunshade, tall, wheelie, zoneEnd } from './street-things.ts' // prettier-ignore
import { crown } from './street-crown.ts'
import { seams } from './street-seams.ts'
import { planes } from './street-trees.ts'
import { rampWall } from './street-yard.ts'

/** [x, y, bearing it reaches to] */
type Spot = readonly [number, number, number]
/** On the house side of Bismarckallee. The one at 162 was measured in two photos. */
const ALLEE: readonly Spot[] = [[40.7, 138.78, 332], [97.05, 169.19, 332], [162.1, 212.3, 319]], // prettier-ignore
  /** Scharnhorststraße, three between Richard-Schirrmann-Weg and number 32 measured in photos; the rest from the register of the city. */
  SCHARNHORST: readonly Spot[] = [[35.2, 8.35, 325], [42.6, 24.9, 148], [66.4, 41.9, 148], [94.4, 60.2, 148], [153.7, 81.1, 161], [172.91, 87.43, 161], [209.01, 91.07, 333], [233.42, 113.42, 153]], // prettier-ignore
  /** Körnerstraße: three measured in photos; the rest from the register. */
  KOERNER: readonly Spot[] = [[143.31, 173.53, 60], [160.55, 143.81, 60], [177.39, 109.92, 60], [191.35, 79.82, 90], [194.74, 15.88, 90], [218.7, 42.75, 5], [30.31, 129.15, 90], [36.87, 97.24, 270], [28.78, 65.5, 90]] // prettier-ignore

export default inPlace(
  'Bismarckallee, Körnerstraße, Scharnhorststraße: kerbs, planes, lamps',
  [125, 125],
  [DRIVE, 'https://www.mapillary.com/app/?pKey=XR0jQFOhmx6aqLY5N74SM2 (Morina, CC BY-SA 4.0)'],
  fine => {
    const out = new Part(),
      /** Puts a thing on the pavement or the verge, its front to a bearing. */
      set = (p: Part, [x, y, b]: Spot, sink = 0) => out.put(p, [x, y, ground(x, y) - sink], facing(b))
    planes(out, fine)
    rampWall(out, fine)
    const [high, near, cup] = [tall(fine), tall(fine, 1.1), lantern(fine)]
    for (const s of ALLEE) set(high, s)
    for (const s of SCHARNHORST) set(near, s)
    for (const s of KOERNER) set(cup, s)
    crown(out)
    seams(out, fine)
    if (!fine) return out
    kerbs(out)
    lakeStairs(out)
    blacked(out, GONE)
    ribbons(out, HATCH)
    covers(out, [[151.6, 211.1], [135.4, 201.1], [148.6, 210.2], [176, 125.3], [161.9, 148.3], [186.4, 102.3], [43.2, 17.4], [43.2, 21.2], [26.6, 8.1], [88.6, 50.1], [128.5, 64.4], [101.3, 177.4], [56.4, 154.2]]) // prettier-ignore
    // posts in the verge before the square, and stones
    for (const [i, [x, y]] of ([[147.7, 215.6], [143.8, 212.1], [140.4, 209.4], [137, 206.9], [152.2, 221.1], [130.2, 201.5], [126.9, 199.4], [156.1, 224.2]] as const).entries()) set(post(0.72 + (i % 3) * 0.06, i), [x, y, 150 + i * 31]) // prettier-ignore
    for (const [i, [x, y, r]] of ([[142.2, 211.7, 0.2], [173.9, 238.3, 0.24], [174.6, 238.8, 0.19], [88.9, 177.4, 0.24], [104.6, 185.7, 0.2]] as const).entries()) set(stone(r, i), [x, y, i * 70]) // prettier-ignore
    for (const [i, s] of ([[181.3, 226.7, 150], [180.6, 230.1, 150], [180.6, 232.8, 150], [184.6, 100.9, 60], [184.3, 101.9, 60], [183.95, 102.8, 60]] as const).entries()) set(bollard(i === 1 ? 0.09 : 0), s) // prettier-ignore
    // signs
    set(cycleStreet(), [109.9, 190.6, 62])
    set(cycleStreet(), [141, 208.9, 232])
    set(noStopping(1), [168.1, 233.2, 54])
    set(noStopping(-1), [37.4, 147.6, 62])
    set(noStopping(-1), [163.6, 161.2, 330])
    set(noStopping(0), [182.5, 128.4, 330])
    set(noStopping(1, true), [160, 85.3, 60])
    set(noStopping(0, true), [154.9, 81.9, 60])
    set(giveWay(), [182, 106.9, 330])
    set(zoneEnd(), [194.3, 101.8, 330])
    set(stop(), [150.3, 159.1, 330])
    set(stop(), [36.2, 4.1, 55])
    for (const s of [[46, 11, 325], [46.7, 10.5, 322], [47.35, 10, 328], [43.5, 23.5, 150], [43.95, 24.0, 146], [43.75, 24.75, 139], [149.2, 155.6, 60], [149.6, 154.9, 62], [158.6, 167.2, 50], [159.2, 166.5, 48]] as const) set(wheelie(), s) // prettier-ignore
    // the café at the crossing behind its boards
    set(boards(), [184.3, 79.1, 354])
    set(sunshade(4.2), [187.4, 75.3, 30])
    set(sunshade(3), [182, 75.9, 35])
    set(noStopping(0), [183.5, 82.1, 250])
    set(noStopping(0), [178.9, 87.3, 150])
    // in the yard behind Scharnhorststraße 31, which the survey leaves empty
    set(carport(12.4, 5.2, 2.45), [139.3, 45.4, 184])
    set(carport(14.6, 5.4, 2.45), [136, 32.3, 180])
    // where bicycles lean
    for (const [x, y, b] of [[168.4, 217.4, 54], [170, 218.8, 54], [171.6, 220.2, 54], [173.2, 221.6, 54], [176.4, 229.3, 54], [178, 230.7, 54], [150.9, 203.2, 54], [152.5, 204.5, 54]] as const) set(hoop(), [x, y, b]) // prettier-ignore
    for (const [x, y, b] of [[172.2, 127.1, 150], [151.3, 162.9, 150], [101.1, 52.55, 151], [70.53, 34.03, 147]] as const) set(grate(), [x, y, b], 0.12) // prettier-ignore
    // the names of the streets are black on white here, and the kit has hung up blue boards
    for (const [text, x, y, z, b, w] of NAMES) nameOf(out, text, [x, y, z], b, w + 0.04)
    return out
  },
)
