// Hittorfstraße 17 to 25, the brick houses at the southern end.
import { COMMONS, DRIVE, inPlace } from './fronts.ts'
import { Part } from '../../../../../kit/landmark.ts'
import { garages } from './garages.ts'
import { no17 } from './hittorfstrasse-17.ts'
import { twins } from './hittorfstrasse-19-21.ts'
import { no21a } from './hittorfstrasse-21a.ts'
import { back23, no23, no25 } from './hittorfstrasse-23-25.ts'

export default inPlace(
  'Hittorfstraße 17–25',
  [156, 33],
  [
    COMMONS('Hittorfstr17-21a_Wohnhaus_A_IMG_0486.jpg'),
    COMMONS('Hittorfstr21a_Wohnhaus_A_IMG_0484.jpg'),
    COMMONS('Hittorfstra%C3%9Fe_23-25_Wohnh%C3%A4user_B_IMG_0624.jpg'),
    DRIVE,
  ],
  fine => {
    const out = new Part()
    for (const h of [no17, twins, no21a, garages, no23, back23, no25]) out.put(h(fine), [0, 0, 0])
    return out
  },
)
