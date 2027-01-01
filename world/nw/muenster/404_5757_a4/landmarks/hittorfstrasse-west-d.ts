// Hittorfstraße 47 to 53, the west side north of the bend.
import { Part } from '../../../../../kit/landmark.ts'
import { DRIVE, inPlace } from './fronts.ts'
import { no47 } from './hittorfstrasse-47.ts'
import { no49 } from './hittorfstrasse-49.ts'
import { no51, no53 } from './hittorfstrasse-51-53.ts'

export default inPlace('Hittorfstraße 47–53', [66, 200], [DRIVE], fine => {
  const out = new Part()
  for (const h of [no47, no49, no51, no53]) out.put(h(fine), [0, 0, 0])
  return out
})
