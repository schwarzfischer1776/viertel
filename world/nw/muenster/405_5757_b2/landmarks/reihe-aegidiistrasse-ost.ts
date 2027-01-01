// Neighbouring houses, put together here: a block may name eight landmarks, and these belong side by side.
import { landmark } from '../../../../../kit/landmark.ts'
import { h11, h12 } from './aegidiistrasse-11-12.ts'
import a from './aegidiistrasse-16.ts'
import b from './aegidiistrasse-14.ts'
import c from './aegidiistrasse-13.ts'
import d from './aegidiistrasse-27.ts'
import { h19, h20, h20a } from './aegidiistrasse-19-20.ts'
import { aegidii } from './gauben.ts'
import { h17, h18 } from './haeuser-aegidii.ts'
import { a33 } from './haeuser-gruene-gasse.ts'
import { row } from './teile.ts'

export default landmark(row('Aegidiistraße 11 to 14, 16 to 20, 27 and 33', [a, b, c, h12, h11, h17, h18, h19, h20, h20a, d, a33, aegidii]))
