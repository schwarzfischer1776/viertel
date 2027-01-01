// Hittorfstraße 35 to 45, the west side up to the bend.
import { DRIVE, inPlace } from './fronts.ts'
import { Part } from '../../../../../kit/landmark.ts'
import { no35, no37, no39 } from './hittorfstrasse-35-39.ts'
import { no41, no43, no45 } from './hittorfstrasse-41-45.ts'

export default inPlace('Hittorfstraße 35–45', [97, 122], [DRIVE], fine => {
  const out = new Part()
  for (const h of [no35, no37, no39, no41, no43, no45]) out.put(h(fine), [0, 0, 0])
  return out
})
