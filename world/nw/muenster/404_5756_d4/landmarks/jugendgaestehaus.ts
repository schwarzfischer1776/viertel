// The western corner of the block: the youth hostel on the lake, the house at Bismarckallee 25, the saw-tooth block on
// Richard-Schirrmann-Weg and the office house Scharnhorststraße 40.
import { Part } from '../../../../../kit/landmark.ts'
import { DRIVE, inPlace } from './fronts.ts'
import { glashaus, kern, saege, terrasse } from './west-apotheke.ts'
import { altbau, gaestehaus } from './west-gaestehaus.ts'
import { no40 } from './west-no40.ts'

export default inPlace(
  'Jugendgästehaus am Aasee, Bismarckallee 25, Richard-Schirrmann-Weg 4–6 und Scharnhorststraße 40',
  [36, 76],
  [
    DRIVE,
    'https://www.mapillary.com/app/?sequenceKey=Os3bGIS75hVdupYxDUN8WK (Morina, CC BY-SA 4.0)',
    'https://www.mapillary.com/app/?sequenceKey=XR0jQFOhmx6aqLY5N74SM2 (Morina, CC BY-SA 4.0)',
    'https://www.mapillary.com/app/?sequenceKey=iU5gb2EvYa6mrPAdHkex4O (VIA_KK, CC BY-SA 4.0)',
    'https://commons.wikimedia.org/wiki/File:20230521_xl_125307873_Jugendherberge_Münster.jpg (Molgreen, CC BY-SA 4.0)',
    'OpenStreetMap: materials and storeys (ODbL)',
  ],
  fine => {
    const out = new Part()
    for (const h of [gaestehaus, altbau, glashaus, kern, terrasse, saege, no40]) out.put(h(fine), [0, 0, 0])
    return out
  },
)
