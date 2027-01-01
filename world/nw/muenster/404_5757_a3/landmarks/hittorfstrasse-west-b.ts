// Hittorfstraße 11–15: the west side from the round bays to the end of the block.
import { Part } from '../../../../../kit/landmark.ts'
import { DRIVE, inPlace } from './fronts.ts'
import { no11, no13 } from './hittorfstrasse-11-13.ts'
import { no15 } from './hittorfstrasse-15.ts'

export default inPlace('Hittorfstraße 11–15', [188, 228], [DRIVE], fine => {
  const out = new Part()
  for (const h of [no11, no13, no15]) out.put(h(fine), [0, 0, 0])
  return out
})
