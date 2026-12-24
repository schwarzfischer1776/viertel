// The southern gate house, Schlossplatz 1: the northern one, mirrored. The house itself is drawn in wachthaus.ts.
import { landmark } from '../../../../../kit/landmark.ts'
import { wachthaus } from './wachthaus.ts'

export default landmark({
  title: 'Südliches Wachthaus',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Schlossplatz_01_S%C3%BCdliches_Wachthaus_A_IMG_3070.jpg',
    'https://commons.wikimedia.org/wiki/File:Schlossplatz_01_S%C3%BCdliches_Wachthaus_B_IMG_3068.jpg',
    'https://commons.wikimedia.org/wiki/File:Schlossplatz_01_S%C3%BCdliches_Wachthaus_C_IMG_3071.jpg',
    'official survey and 3D mesh of Land NRW (outline, eaves and ridge)',
  ],
  at: [155.12, 75.88],
  bearing: 183.9,
  z: 59.13,
  build: c =>
    wachthaus(
      {
        side: -1,
        A: 18.2,
        B: 18.07,
        W1: 9.85,
        W2: 9.83,
        ridge: 9.53,
        chimneys: [
          [12.3, 4.93, 1.9, 1.1, 10.7],
          [5.6, 4.93, 1.1, 0.8, 10.35],
          [4.92, 12.8, 0.9, 1.1, 10.35],
        ],
      },
      c,
    ),
})
