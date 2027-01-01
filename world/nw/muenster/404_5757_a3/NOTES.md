# Hittorfstraße south, Hüfferstraße, Möserweg and Paul-Wulf-Weg

The southern end of Hittorfstraße with its eleven houses, built one by one, the north side of Hüfferstraße from there to the ring, and the quiet streets behind it. The state shown is February 2026, in summer leaf.

## Sources

Official open data (Geobasis NRW, dl-de/zero-2-0): survey, terrain and surface model, aerial picture of 27 February 2026 (10 cm, close-ups of 15 px to the metre). The surface model is older than the aerial picture: over the campus it still shows a building site with a crane.

Photos by RoxFuchs on Wikimedia Commons, July 2019, CC BY-SA 4.0: "Hittorfstraße 3 Wohnhaus A IMG 0606", "B IMG 0607", "Hittorfstraße 8 Wohnhaus A IMG 0668", "B IMG 0610", "Hittorfstraße 10 Wohnhaus A IMG 0615", "B IMG 0614".

Street pictures on Mapillary, CC BY-SA 4.0:

- Morina, 10 February 2026, a drive along the whole of Hittorfstraße, sequence F8wClqs0XDRdLT79UcBZb1. Most fronts there were measured on it.
- descilla, 28 January 2022, a walk along Hüfferstraße, sequence gGDzhFfUvyqZ5awQHJXjuY, and 4 March 2018, rOuTcDjQyxAU7OXcS4C-HQ.
- VIA_KK, 20 August 2023, the cycle path of Hüfferstraße to the ring, sequence YaAfFy5LrTqzZK3nHWcisS.
- miguel_andrade, 25 November 2022, Möserweg and Paul-Wulf-Weg, sequence bsyQCT6eAcOMSdmgWDru7x.
- descilla, 29 August 2016, Paul-Wulf-Weg and Hittorfstraße, sequence SsNkR9r1X6Ssk9LTcp3hpQ.

OpenStreetMap for the names of streets and house numbers. Nothing was looked up in sources that [RULES.md](../../../../spec/RULES.md) forbids.

## Coordinates along the street

Most things in Hittorfstraße and Hüfferstraße were measured as `s` and `t`, the same as in 404_5757_a4 but with the corner of this block: x = 187.74 − 0.5263 s + 0.8503 t, y = 250 + 0.8503 s + 0.5263 t (`landmarks/street.ts`, `on(s, t)`). In Hittorfstraße `s` runs along the red lane from 0 at the northern edge to −116 at Hüfferstraße and `t` across it, positive to the east. In Hüfferstraße `t` runs along the street, from 0 at Hittorfstraße to −290 at the ring, and the houses stand at about `s` −118.5.

## Solved cameras

Position, bearing, pitch and opening were worked out from upright corners and ridges of houses in the survey.

- Drive of 2026: 36 frames, one every 3 m. Corners of houses lie within 10 to 15 px of 2048 in the frames that were solved, those between were placed between their neighbours. They agree along the street within half a metre.
- Walk of 2022: ten frames along Hüfferstraße, solved on corners, eaves and ridges. Four of them had to be lowered by 0.4 to 1.65 m after the foot and the eaves of the houses.
- Commons photos of nos. 3, 8 and 10: laid flat on the surveyed fronts, lines within 4 to 5 cm.
- The pictures of Möserweg, Paul-Wulf-Weg and of 2023 have the rough position of their data, a few metres off. They were used to count and to compare, not to measure.

## Measured

- Hittorfstraße, how sure the openings are: about 5 cm nos. 3, 8 and 10, about 10 cm nos. 1, 3a, 5, 6, 7 and 9, about 15 cm no. 15, about 25 cm nos. 11 and 13. What is guessed stands at the head of every file.
- Hüfferstraße 40 to 56: windows, dormers and flues on fronts laid flat from seven places, about 15 cm, west of no. 52 about 40 cm. The red brick house between Möserweg and the balcony house: about 20 cm.
- Outlines, eaves and ridges are the surveyed ones. They were laid over the unrolled aerial picture, house by house.
- Street: red lane, parking strip, kerbs and pavement of Hittorfstraße continue those of 404_5757_a4 (kerbs at t −4.4 and 2.8). Dark kerbs with two rows of setts are laid over the kit's own pale ones, read out of the kit by a script (`landmarks/kerbs.ts`).
- Hüfferstraße: red cycle path 2.1 to 2.6 m wide, from the aerial picture unrolled along the street. In the west a strip of dark pavers 0.6 m wide lies between path and kerb. Seven lamps stand 27 m apart, three with two arms on the island.
- Colours, red and blue as shares of green, photo and game: red lane 1.76 1.18 and 1.78 1.09; slabs 1.04 0.99 and 1.04 0.98; small pavers 1.08 0.99 and 1.05 0.98; plaster of nos. 11 and 13 1.09 0.92 and 1.06 0.87, of no. 10 1.14 0.87 and 1.08 0.77; pale brick of no. 3a 1.07 0.96 and 1.10 0.87; brick of nos. 7 and 9 1.56 0.93 and 1.57 0.84; dark brick of no. 6 1.25 0.98 and 1.55 0.91; garden wall of no. 8 1.42 0.92 and 1.59 0.82. The photos are from grey days, the game has sun, so its bright sides come out warmer. The two dark bricks are still redder than the photos.

## Inferred or guessed

- Backs of all houses on Hittorfstraße and Hüfferstraße, apart from roofs, annexes and terraces in the aerial picture.
- Eastern Möserweg (houses 1 to 8): no free street picture. Roof colours are from the aerial picture, walls and windows are guesses.
- The square new houses behind Hüfferstraße 72 and the flats of Sertürnerstraße 12 to 16 and 23: seen from above only.
- New campus building: no free photo. The window grid is taken over from its sister building in 404_5757_b3. The height of the sixth storey (22.4 m) comes from the length of its shadow, give or take half a metre.
- Hüfferstraße 72: how deep the open ground floor is, its back wall, the northern and eastern fronts.
- Foot of the red ramp: it ends 2.4 m under the yard, so it must lead in there, but no free photo shows how.
- What hedges and cars hide: cellar windows and most doors of Hüfferstraße 42 to 56, the lower windows of Hittorfstraße 15, the free ends of nos. 11 and 13 with their doors, the garden walls in the west of Hittorfstraße.

## Left out or changed on purpose

- Names of shops, hotel and doctors, number plates, names at doorbells. The chemist's shows only "Apotheke", the hotel "HOTEL", the yellow board before the ring has arrows and no names.
- The cycle street sign stands 2 m further north than in reality. Its true place lies in 404_5757_b3.
- The crane, fences and mobile signs of building sites on the pictures of 2018 and 2022.

## Doubts

- No. 8: the survey gives the wing of its stairs 1.3 m, photos show more, 1.95 m are built.
- No. 40 Hüfferstraße: its hipped end is simpler than the real one.
- The survey draws the lane dashes in the west of Hüfferstraße about 0.9 m too far north. A recipe cannot take them away. Before the ring the dashes and arrows were drawn anew after the aerial picture, so a few short pieces of the old ones are left beside them.
- The house at 174, 132 reaches into the carriageway of Möserweg by the survey.

## How it is built

- Hittorfstraße: `fronts.ts` holds the tools (a wall as a sheet with openings, sashes, dormers, roofs), taken over from 404_5757_a4, `stuck.ts` plaster and mouldings, `klinker.ts` brick, `plain.ts` houses after 1950. One file for each house or pair. Three landmarks gather them: `-west-a`, `-west-b`, `-east`. The fourth is the street with kerbs, gardens, signs, lamps and two cedars.
- Hüfferstraße: a block may have eight landmarks, so `balkone` gathers everything on that street: the balcony house with its shops, `zeile.ts` nos. 40 to 56, `hotel.ts` the red brick front, `hueffer.ts` lamps, signs, mast, arrows.
- `langhaus.ts` Hüfferstraße 72, `campus.ts` the western building of the new campus with its bicycle stands, `rampe.ts` the foot of the red ramp.
- `pavement.ts` lays level slabs before nos. 6 and 8. The survey's terrain has a hump there that no photo shows, so the pavement, the dry wall and the hedge stand on a height smoothed along the street.
- `joints.ts` closes slits of sky between neighbouring roofs of the kit, see For the kit.
- `plans.ts` repeats outlines and roofs from the survey, because a landmark cannot read it, and `kerbs.ts` the kit's kerb lines. After a new survey or a change of the road edges they have to be made again, and `joints.ts` too.
- One surveyed part, UUID_9d4520ee-123e-4c0a-8b74-9f5defcec165, is hidden: a sliver a few centimetres wide that stuck out of a roof.
- The side streets have the kit's houses, with colours, plinths, storeys, windows, roofs and dormers after the photos.

## For the kit

- A bright hairline shows along the edge between two blocks where lawn or paving meets lawn, for example at 249.9, 163 and 249.9, 100, seen from the west.
- Kerb and gutter cannot be given a colour, and no kerb is lowered at a drive.
- Garden walls are brick or stone, never plaster. The plastered wall at the bend of Möserweg is therefore part of a landmark.
- There are no arrows among the road markings.
- Where two houses share a wall and one roof lies a few centimetres higher, a slit of sky stays between them: the tiles float 13 cm over the surveyed planes and the kit closes that edge only where no neighbour stands.

## Neighbours

- North, 404_5757_a4: lanes, kerbs, pavements and the red of the lane go on without a step. The grey wedge that its notes mention is gone.
- East, 404_5757_b3: on Hittorfstraße the red lane, the hedge and the kerb of this block stop in a slanting line at x = 250, y 145 to 152, because that block has not drawn its side yet. Cycle paths and pavements of Hüfferstraße meet at y 140 and 120. The west end of the old hospital reaches into this block around x 240 to 250, y 88 to 115, and belongs to that block. The foot of the ramp reaches 1.4 m into it at y 62 to 67.
- South, 404_5757_a2: the southern half of the campus building lies there, and so do its low wings.
- West, 403_5757_d3: the crossing at the ring.

## Detail check

- Level: Ultra
- Buildings: all 161 surveyed parts have been looked at. The eleven houses of Hittorfstraße were built one by one from their photos: openings, sashes, bays, doors, steps, dormers, roofs, gutters and chimneys. Nos. 40 to 56 and the balcony house on Hüfferstraße, the red brick front beside it, Hüfferstraße 72 and the campus building are landmarks as well. 110 more parts have a look of their own, with colours, storeys, windows and roofs after photos where there are any. The rest are sheds and garages in yards.
- Ground: red lane, parking strip, gutter, kerbs, slabs and small pavers of Hittorfstraße, cycle path, strip of dark pavers, parking and islands of Hüfferstraße, the bend of Möserweg and the crossings were drawn after the aerial picture and compared with the street pictures. Edges to the north, south and west go on without a step. In the east one seam is left, see Neighbours.
- Green: 280 trees of the survey, with rows of small ones, two cedars, the plane trees and a few kinds corrected after photos. Forty hedges with heights from the street pictures, clipped yews, ivy, 41 beds. Summer leaf stands for the bare trees of February.
- Street: lamps, signs, hoops, lids, boxes, the mast, the painted bicycles, arrows and dashes stand where the pictures have them. The garden walls, piers, gates and fences of every house on Hittorfstraße were built by their kind. 73 cars stand in the marked places, clear of drives and crossings.
- Materials: brick, plaster, red lane, slabs and pavers were measured against photos, see Measured, and looked at in sun and shade from both ends of the street.
- Movement: played by a script with the physics of the game. Thirteen walks along every pavement, path and side street, 1,797 m, without a stop; they pass beside the post of the dead-end sign at 201, 114. 741 runs straight against fronts, fences and hedges, walking, running and jumping: nobody got through a wall or below the ground. Thirteen of them ended under a roof, all in the open ground floor of Hüfferstraße 72, which is meant to be open. Seven drives by car through Hittorfstraße, Hüfferstraße and Paul-Wulf-Weg in both directions and along Sertürnerstraße, up to 29 km/h, without a touch or a jump. From the air and from 400 m away outlines, colours and roofs stay as they are near by.
- Views: 240.3,167.3,332 | 209.3,217.6,330 | 190,243,150 | 137,58,258 | 50,169,315
- Cost: before (the High version) and after, 1600x900, high, draws and triangles with shadows, on a Mac in low power mode. Before no. 6: 418 to 412 draws, 5.36 to 6.27 M triangles; before no. 10: 425 to 423, 4.96 to 5.84 M; from the northern edge to the south: 454 to 455, 5.73 to 6.61 M; Hüfferstraße to the ring: 360 to 348, 3.13 to 4.04 M. Before and after 16.7 ms a picture in all four, which is the limit of the screen. The eight landmarks have 304,000 triangles near and 15,900 far, and weigh 1.1 MB near and 0.14 MB far.
- Remaining: five pins in the recipe. Fronts of the campus building and walls in the eastern Möserweg are guessed because no free photo shows them, and so is the foot of the red ramp. Short pieces of the surveyed lane dashes are left beside the drawn ones, and kerbs are not lowered at drives. Backs of houses are simple.
- Measurements: 47 street pictures with a camera, the solved ones within 10 to 15 px of 2048, those between them placed between their neighbours. Openings on Hittorfstraße within 5 to 15 cm, nos. 11 and 13 within 25 cm, on Hüfferstraße within 15 to 40 cm. Anchors, counts, colours and their uncertainty are listed above.
- Review: a fresh agent that had built nothing here walked the block beside the photos and found fifteen faults, among them a gap under the roof of no. 6, a hole at the eaves of no. 15, slits of sky between roofs, a pavement with a hump, name boards that did not meet their posts, a cycle path that ended too early, wrong brick colours and a front on Möserweg without its yellow. All were repaired and looked at again, except that the cycle street sign stays 2 m north of its true place. Searching the whole survey for slits like the two that were seen then gave 70 short joints, which are closed now. Walks, drives, cost and pictures were done again afterwards.
