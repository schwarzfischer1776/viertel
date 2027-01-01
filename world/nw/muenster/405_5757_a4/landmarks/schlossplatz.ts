// Schlossplatz: the houses that look at it, the lecture hall, no. 38 and the Vom-Stein-Haus, the street itself from kerb to house, and the bus stop.
import halt from './bushaltestelle.ts'
import halle from './hoersaalgebaeude.ts'
import { row } from './row.ts'
import no38 from './schlossplatz-38.ts'
import street from './schlossplatz-strasse.ts'
import stein from './vom-stein-haus.ts'

export default row('Schlossplatz, east side', [55, 120], 57, [halle, no38, stein, street, halt])
