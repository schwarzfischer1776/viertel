// Hittorfstraße 30 to 44, the east side between the two old rows and the bend.
import { DRIVE, inPlace } from './fronts.ts'
import { Part } from '../../../../../kit/landmark.ts'
import { no38, no40, no42, no44 } from './hittorfstrasse-38-44.ts'
import { no30, no32, no34, no36 } from './hittorfstrasse-30-36.ts'

export default inPlace('Hittorfstraße 30–44', [135, 108], [DRIVE], fine => {
  const out = new Part()
  for (const h of [no30, no32, no34, no36, no38, no40, no42, no44]) out.put(h(fine), [0, 0, 0])
  return out
})
