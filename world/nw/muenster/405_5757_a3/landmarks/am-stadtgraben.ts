// The houses along the big street on the western edge: Am Stadtgraben from Universitätsstraße southwards, and Schlossplatz north of it.
import { Part } from '../../../../../kit/landmark.ts'
import { amStadtgraben13 } from './am-stadtgraben-13.ts'
import { amStadtgraben3 } from './am-stadtgraben-3.ts'
import { amStadtgraben9 } from './am-stadtgraben-9.ts'
import { inPlace } from './fronts.ts'
import { galenscherHof } from './galenscher-hof.ts'
import { grabenSued } from './graben-sued.ts'
import { schlossplatz48 } from './schlossplatz-48.ts'
import { universitaetsstrasse29 } from './universitaetsstrasse-29.ts'

export default inPlace(
  'Am Stadtgraben and Schlossplatz, the houses on the street',
  [48, 130],
  [
    'https://www.mapillary.com/app/?pKey=25657946673906511 (corner café and the crossing, Morina, February 2026, CC BY-SA 4.0)',
    'https://www.mapillary.com/app/?pKey=4205596719679884 (café front, Morina, February 2026, CC BY-SA 4.0)',
    'https://www.mapillary.com/app/?pKey=672512452499711 (nos. 3 and 29, descilla, March 2025, CC BY-SA 4.0)',
    'https://www.mapillary.com/app/?pKey=1456310142034779 (south gable of no. 3, descilla, March 2025, CC BY-SA 4.0)',
    'https://www.mapillary.com/app/?pKey=1256257385455999 (no. 9 from the south, descilla, March 2025, CC BY-SA 4.0)',
    'https://www.mapillary.com/app/?pKey=23863688903317300 (no. 13 with its annexe, descilla, March 2025, CC BY-SA 4.0)',
    'https://www.mapillary.com/app/?pKey=1274599904306275 (Schlossplatz 48, descilla, March 2025, CC BY-SA 4.0)',
    'https://www.mapillary.com/app/?pKey=636318232139401 (Galenscher Hof, descilla, March 2025, CC BY-SA 4.0)',
    'https://www.mapillary.com/app/?pKey=1986668552221107 (the whole row, Morina, April 2026, CC BY-SA 4.0)',
    'https://www.mapillary.com/app/?pKey=852512951215287 (no. 9 from the north, Morina, April 2026, CC BY-SA 4.0)',
    'https://www.mapillary.com/app/?pKey=965400519333766 (the southern end, Morina, April 2026, CC BY-SA 4.0)',
    'https://www.wms.nrw.de/geobasis/wms_nw_dop and the surface model of Geobasis NRW (dl-de/zero-2-0)',
  ],
  fine => {
    const out = new Part()
    for (const h of [universitaetsstrasse29, amStadtgraben3, schlossplatz48, galenscherHof, amStadtgraben9, amStadtgraben13, grabenSued])
      out.put(h(fine), [0, 0, 0])
    return out
  },
)
