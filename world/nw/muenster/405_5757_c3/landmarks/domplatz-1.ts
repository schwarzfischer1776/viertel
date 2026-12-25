// Government building, Domplatz 1 to 3: a hall of glass between two wings of travertine, and the parts behind it.
// Everything lies on one grid of courses (domplatz-1-stein.ts). Lettering, flags and works of art are left out.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { eastWing, westWing } from './domplatz-1-fluegel.ts'
import { hall } from './domplatz-1-halle.ts'
import { rear } from './domplatz-1-hinten.ts'
import { SITE } from './domplatz-1-plan.ts'
import { site } from './markt-parts.ts'

export function build(fine: boolean): Part {
  const out = new Part()
  westWing(out, fine)
  eastWing(out, fine)
  hall(out, fine)
  rear(out, fine)
  return out
}
export default landmark({
  title: 'Bezirksregierung, Domplatz 1–3',
  sources: ['Geobasis NRW: building models, terrain and aerial picture'],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
