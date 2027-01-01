// Krummer Timpen: the houses on its north-west side, from the bend down to the Bäckergasse, the street in front of them, and opposite the
// brick building of the university library with the way through to its deck.
import bibliothek from './bibliothek.ts'
import ost from './krummer-timpen-ost.ts'
import street from './krummer-timpen-strasse.ts'
import west from './krummer-timpen-west.ts'
import { row } from './row.ts'

export default row('Krummer Timpen', [200, 70], 57, [ost, west, bibliothek, street])
