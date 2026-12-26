// Lids of concrete, a round one of iron and the row of narrow stones between footpath and court. The finished ground lies a few centimetres over the plain
// terrain, not everywhere the same, so these heights were read out of the built ground. Whoever changes the paving there has to read them anew.
import type { V3 } from '../../../../../kit/mesh.ts'

/** Four corners of each plate, and whether its frame is red with rust. */
export const PLATES: readonly (readonly [corners: readonly V3[], rusty: boolean])[] = [
  [
    [
      [41.417, 131.627, 62.435],
      [42.147, 131.797, 62.441],
      [42.023, 132.333, 62.44],
      [41.293, 132.163, 62.439],
    ],
    false,
  ],
  [
    [
      [12.326, 126.994, 62.396],
      [13.214, 127.137, 62.394],
      [13.074, 128.006, 62.444],
      [12.186, 127.863, 62.447],
    ],
    false,
  ],
  [
    [
      [60.885, 135.96, 62.35],
      [61.901, 136.224, 62.357],
      [61.715, 136.94, 62.378],
      [60.699, 136.676, 62.37],
    ],
    true,
  ],
]
/** Four corners of the gully beside the parking strip. */
export const GRATE: readonly V3[] = [
  [94.57, 139.493, 61.837],
  [95.087, 139.65, 61.832],
  [94.93, 140.167, 61.854],
  [94.413, 140.01, 61.857],
]
/** Middle and height of the round lid in the cycle path. */
export const DISK: V3 = [73.8, 138.12, 62.259]
/** Middle, height, length and direction of each narrow stone. */
export const NARROW: readonly (readonly [x: number, y: number, z: number, long: number, turn: number])[] = [
  [28.313, 131.912, 62.445, 1.125, 0.022],
  [29.438, 131.938, 62.434, 1.125, 0.022],
  [30.5, 132.014, 62.439, 1.008, 0.128],
  [31.5, 132.143, 62.444, 1.008, 0.128],
  [32.5, 132.271, 62.448, 1.008, 0.128],
  [33.5, 132.4, 62.45, 1.008, 0.128],
  [34.5, 132.529, 62.451, 1.008, 0.128],
  [35.5, 132.657, 62.452, 1.008, 0.128],
  [36.5, 132.786, 62.453, 1.008, 0.128],
  [37.469, 132.887, 62.453, 0.94, 0.08],
  [38.406, 132.963, 62.451, 0.94, 0.08],
  [39.344, 133.037, 62.449, 0.94, 0.08],
  [40.281, 133.112, 62.448, 0.94, 0.08],
  [41.219, 133.188, 62.446, 0.94, 0.08],
  [42.156, 133.262, 62.444, 0.94, 0.08],
  [43.094, 133.337, 62.443, 0.94, 0.08],
  [44.031, 133.412, 62.441, 0.94, 0.08],
  [45.013, 133.572, 62.443, 1.054, 0.234],
  [46.037, 133.816, 62.446, 1.054, 0.234],
]
