# Hittorfstraße

The old part of Hittorfstraße between Sertürnerstraße and the bend, built house by house, with the two quiet streets beside it: Rottendorffweg in the west and Am Schlossgarten at the edge of the park in the east. The state shown is February 2026, in summer leaf.

## Sources

Official open data (Geobasis NRW, dl-de/zero-2-0): survey, terrain and surface model, aerial picture of late winter (10 cm, close-ups of 15 px to the metre).

Photos by RoxFuchs on Wikimedia Commons, all CC BY-SA 4.0. Taken on 25 June 2019: "Hittorfstr17", "Hittorfstr17-21a", "Hittorfstr19", "Hittorfstr21", "Hittorfstr21a" (IMG 0477 to 0487). Taken on 3 July 2019: "Hittorfstraße 23-25", "23", "25", "26", "27-31", "28", "31", "46", "46a" (IMG 0621 to 0652), "Am Schlossgarten 28" and "32" (IMG 0658 to 0664).

Street pictures on Mapillary, all CC BY-SA 4.0:

- Morina, 10 February 2026, one drive along the whole of Hittorfstraße, sequence F8wClqs0XDRdLT79UcBZb1, about a hundred frames. Most fronts were measured on it.
- miguel_andrade, 25 November 2022, Rottendorffweg, from 497404389032834 on.
- descilla, 29 August 2016, Am Schlossgarten, from 129129299209949 on.

OpenStreetMap for the names of streets and house numbers. Nothing was looked up in sources that [RULES.md](../../../../spec/RULES.md) forbids.

## Coordinates along the street

Most things along Hittorfstraße were measured as `s`, metres along the red lane from the south, and `t`, metres across it, positive to the north-east (`landmarks/street.ts`, `on(s, t)`): x = 187.74 − 0.5263 s + 0.8503 t, y = 0.8503 s + 0.5263 t. The street runs at 328.2° and holds that line up to s 178, then it bends to the north.

## Solved cameras

Position, bearing, pitch and opening were worked out from upright corners of houses in the survey, and for the drive from the edges of the red lane as well. Errors are in pixels of the full picture.

| Picture | Anchors | Error |
|---|---|---|
| IMG 0641, nos. 27 to 31, in `compared` | six upright edges, heights of eaves | within 10 of 1920, one 17 |
| IMG 0486, nos. 17 to 21a | the same | within 13 of 1920 |
| IMG 0624, nos. 23 and 25 | the same | within 9 of 1920 |
| IMG 0627, no. 26, and IMG 0635, no. 28 | the same | within 7 and 17 of 1920 |
| IMG 0484, no. 21a | the same | within 25 of 1920, used for the door only |
| Drive, frames p4, p10, p16, p22, n2, n8 | 5 to 10 corners, edges of the lane | corners within 10 of 2048, edges mostly within 10 |
| Drive, frame p28 | six corners | within 15 of 2048 |
| Drive, frame p34, at the southern corner | six corners | 6 to 71 of 2048: only for what stands close to it |
| Drive, frames n31 and n33 after the bend | five and six corners | within 4 of 2048 |
| Drive, frame n25 in the bend | five corners | within 17 of 2048 |

Frames between these were placed between their neighbours. From n14 to n24, where trees hide the corners, they lie up to 1.4 m too far to the right. The pictures of Rottendorffweg and Am Schlossgarten have the position of their GPS, corrected by eye.

## Measured

- Outlines, ridges and roof breaks of all 39 houses on Hittorfstraße come from the survey and were compared with the surface model. Eaves and openings were read from fronts that were laid flat to scale out of the solved pictures.
- Eaves in metres over the foot of the house. West side: 33 9.05, 37 9.4, 39 6.65 (tower and terrace above), 41 7.35, 43 9.4, 45 8.95, 47 11.4 (flat), 53 12.15. East side: 12 7.75, 14 7.55, 16 6.3 (terrace above), 24 8.65, 30 7.85, 32 8.28, 34 9.1, 36 8.32, 38 7.8, 40 7.55, 44 7.9, 46 6.62, 46a 6.6, 52 9.15.
- How sure the openings are is written at the head of every file. About 5 cm: 21a, 26, 28. About 10 cm: 19, 21, 23, 25, 27, 29, 31, 38, 49. About 15 cm: 17, 24, 30 to 39, 46, 51. About 20 to 30 cm: 12 to 16, 40 to 45, 47, 53. About 50 cm: 42, which stands far back behind hedges.
- No. 24: seven axes, symmetric within 15 cm. No. 46: nine axes with the door in the middle one. No. 27: four fluted pilasters through two floors. No. 31: two round bays of three windows each.
- Street, straight part: red lane 4.5 to 4.8 m wide (t −2.0 to 2.7), a grey strip for parking west of it, 2.4 m wide in the south and 3 m towards the bend, kerbs at t −4.4 and 3.0. Pavement of slabs of 30 cm with rows along the street and small pavers at drives. Garden walls stand at t −7.0 in the south to −7.5 at no. 27 in the west and at about 5.2 in the east.
- Kerbs are dark stones about 1 m long and 18 cm wide, 13 cm over the gutter of two rows of setts. They are laid over the kit's own pale kerb by `landmarks/kerbs.ts`, which was read out of the kit.
- Garages between 21a and 23 on two solved pictures, which agree within 0.3 m along the street and 0.1 m in height: beam from 2.34 to 2.74 m, parapet of 23 at 2.5 m.
- Roofs: the 39 hand-built ones were laid over the survey and over the surface model. Ridges lie within 0.45 m of the survey on all but six. Nos. 26 and 34 are 0.6 and 0.7 m lower, but within 0.35 m of the surface model. No. 42 is 3 m higher and no. 49a 1.5 m, because the survey has them too low: the surface model agrees with the heights built within 0.15 m. No. 30 is 1 m higher after photos, and 0.45 m under the top of the surface model. No. 47 has its roof floor set back behind a railing of glass: the survey gives the height of that floor for the whole house.
- Brick, measured as the share of red to green on 38 fronts, photo against game from the same cameras. Before the last correction the dark houses were 10 to 25 % too red. Now the middle value is 0.95, from 0.82 (no. 25) to 1.14 (no. 49). White and grey things come out 0.95 to 0.98 as well, so what is left is mostly the warmer light of the game. Nos. 23 and 25 look redder in the sunny photo of 2019 than on the grey day of 2026 and were set between the two.
- Other samples, red and blue as shares of green, photo and game: red lane 1.80 1.08 and 1.80 1.13; cream plaster of no. 29 1.07 0.86 and 1.05 0.89; white plaster of no. 31 1.01 0.85 and 1.01 0.98; pavement 1.06 0.95 and 1.08 0.86; fence of no. 24 in the shade 1.03 0.98 and 1.08 0.98.
- Six lamps along the straight part (s 18, 48, 82.9, 113, 147.4, 179.3), three in the northern part, fourteen in the two side streets. Fourteen bicycle hoops, six flat grates, fourteen lids.

## Inferred or guessed

- The backs of the houses, apart from roofs, annexes and terraces in the aerial picture. Windows there follow the floors of the front.
- Back gardens: terraces, hedges and trees from the aerial picture, everything lower is made up.
- No. 17 towards Rottendorffweg, the depth of the garage of 21a, the rear of the small lean-to behind no. 23.
- What cars, hedges and trees hide below 2 m of nos. 23, 25, 27, 41, 43 and 45.
- The houses of Rottendorffweg and Am Schlossgarten have colours, roofs and rows of windows after photos, but the general look of the kit. Only Rottendorffweg 25 is built by hand.

## Left out on purpose

- The reliefs between the floors and over the door of no. 26 and the carving of nos. 29 and 53. Nobody is named as their maker, so the stones are plain or the ornament is only hinted at.
- The text of the plaque on no. 23, letters and years in the pediment of no. 27, names at doorbells, number plates.
- The building site of February 2026 in the northern bay and the mobile signs of that week.

## Doubts

- The survey gives three buildings under trees the height of the crowns above them: Rottendorffweg 25 (20.7 m), a shed (23.7 m) and the garages at 147, 206 (15.3 m). They are replaced with their real heights. The same may be true in neighbouring blocks.
- The survey has a stray piece of road before no. 17 and a sliver at 25.8, 178. Both are painted over.
- The tree list counts some crowns twice, once as a registered tree and once as a guess from the surface model. Six such guesses were taken out, and a seventh on the lane of Am Schlossgarten, where the aerial picture has no tree. Seven trunks that stood on a lane or a path were moved to where photos or the aerial picture have them.
- The red lane has another red in each block: a3 in the south `#7c3436`, here `#784647`, a1 in the north `#885b5a`. Within the first 7 m from the south the colour goes over in one step.

## How it is built

- `landmarks/fronts.ts` holds the tools: a wall as a sheet with openings, sashes, shutters, dormers, roofs that swing out. `stuck.ts` has plaster and mouldings, `klinker.ts` brick, `plain.ts` houses after 1950, `garages.ts` the garages between 21a and 23.
- One file for each house or pair, `hittorfstrasse-<number>.ts`. Seven landmarks gather them, because a block may have eight.
- Sides that can be seen from the street are built as well: no. 23 with the tall window of its stairs, nos. 17 and 21a at the ends of their row, no. 39 with its tall windows, no. 44 with dormers and solar panels, no. 51 with the way into the yard.
- The eighth is the street: `street.ts` kerbs, setts and grates, `gardens.ts` walls and fences, `side-streets.ts` the two other streets, `signs.ts` signs.
- The red lane is painted as `tartan`. In the kit that is the same asphalt, but without the grey mended strips and tar seams it scatters over `asphalt`; the real lane has a coat without any.
- The registered hornbeams carry the shape of `Pyrus`. The kit draws a hornbeam like a beech, with branches from an eighth of its height, and those hung over the lane at the height of a head. The street trees here are pruned up to about 3 m.
- `plans.ts` repeats outlines and roofs from the survey, because a landmark cannot read it. After a new survey it has to be made again, and so has `kerbs.ts`.

## Missing

Seven pins in the recipe say what is known to be wrong and where.

## For the kit

- Kerb and gutter cannot be given a colour, and no kerb is lowered at a drive.
- There are no setts smaller than `sett` for areas, and none laid in arcs.
- Street names are always white on blue. In Münster they are black on white, so here each board is covered by a white one.
- Tall conifers have needles on a few boughs only and can be seen through from near by (230.6, 117.5 and 227.3, 116.2).
- Distant trees: the game draws 9,000 at most, in the order of the list of blocks (`cap.far` in `engine/trees.ts`). On 1 January 2027 76 blocks with 22,498 trees are loaded here, so beyond about 100 m this block, like the Schloss and its park, has no trees at all.
- Light in the shade is a little pink: a white fence comes out 5 % redder than in the photo.
- Pantiles are a picture on a flat roof. At the eaves, seen from the pavement, real ones show their waves.

## Neighbours

South: 404_5757_a3, north: 404_5758_a1, west: 403_5757_d4, east: 404_5757_b4. Lanes, pavements and kerbs were looked at on all four edges. What is left there lies on the other side:

- South, 404_5757_a3: its red lane ends 0.9 m before the edge in the west and leaves a grey wedge.
- North, 404_5758_a1: the kerb island with its white slabs belongs to it, and the lane changes its red at the edge.
- East, 404_5757_b4: both edges of Am Schlossgarten meet within 5 cm.

## Detail check

- Level: Ultra
- Buildings: all 139 surveyed parts have been looked at. 56 of them, every house on Hittorfstraße with its garages and Rottendorffweg 25, stand in seven landmarks, 50 more have a look of their own, the rest are sheds and garages in gardens. Axes, dormers and openings were counted for every floor of every front on photos laid flat to scale, doors, steps, balconies, bays and gables included. Ridges and roof breaks were compared with survey and surface model. Axes of no. 42 are the least sure, it stands far behind its hedges. Of the less visible sides, those that a photo shows are built after it (17, 21a, 23, 39, 44, 49, 51); the others follow the floors of the front.
- Ground: red lane, parking strip, gutter of two rows of setts, kerbs, slabs and small pavers, drives, tree beds, the two parking bays, Rottendorffweg with its edge of soil, Am Schlossgarten with its kerb, footpath to the barracks and path in the park were drawn after the aerial picture and measured on the drive. All four edges of the block were compared on foot with the neighbours.
- Green: 365 trees of the survey, 17 taken out and 11 moved or added after photos and aerial picture, 18 hornbeams with a pruned crown. Hedges along the streets with heights from photos, those in back gardens from the aerial picture, clipped yews before no. 26, weeping tree before no. 23, beds before the houses, leaf litter under the trees of Rottendorffweg. Summer leaf stands for the bare trees of the drive in February.
- Street: 23 lamps, fourteen hoops, fourteen lids, six grates, signs, and the walls, fences and pillars of every front garden stand where the pictures have them. Fences were built by their kind: wrought iron of no. 34, rods of no. 38, bars of no. 26, boards of no. 24 with their slanting tops. 69 cars stand in the marked places, clear of every drive, door and crossing.
- Materials: brick of 38 fronts, plaster, red lane, slabs and fence measured against photos, see Measured. Looked at in sun and shade from both ends of the street.
- Movement: played by a script with the physics of the game. Eight walks along every pavement and path, 1,321 m, without a stop. 492 runs straight against fronts, fences and hedges, walking, running and jumping, and 1,296 runs slantwise from both sides, 1.5 m apart: nobody got through a wall or below the ground. Ten of them ended under a roof, all in two open places, the way into the yard of no. 51 and the canopy at the footpath. Steps at nos. 12, 14, 33, 34, 36 and 39 were climbed from the side on these runs. Gates are fixed parts of the fences, none of them opens. Drives by car through all three streets and back, 1,406 m: one light touch, no stop; the narrowest way beside parked cars is 3.1 m. The far model was loaded from 285 m away and compared with the near one: outlines, colours and roofs stay, small windows and some cars go.
- Views: 127,102.5,158 | 166,37.5,330 | 90.5,159.5,325 | 204.5,134.4,330 | 80,221,275 | 89.1,229.9,6
- Cost: before (survey only) and after, Apple M5 Pro in low power mode, 1600x900, high, draws and triangles with shadows. Middle of the street 406 to 432 draws, 5.80 to 6.57 M triangles; before no. 24 415 to 449, 7.10 to 7.92 M; bend 393 to 424, 7.66 to 8.21 M; park side 403 to 424, 8.05 to 8.80 M. After: 16.7 ms a picture in all four, which is the limit of the screen. Before: 16.7 ms in the first two, 23.6 and 20.9 ms in the others, because other work ran on the same computer, so the times say only that it is not slow. The eight landmarks have 295,000 triangles near and 19,600 far, and weigh 1.5 MB near and 0.2 MB far.
- Remaining: seven pins in the recipe. The biggest: backs of the houses without a photo, kerbs that are not lowered at drives, setts that should lie in arcs, simpler ornaments on 27 to 31.
- Measurements: 17 solved cameras, most within 10 to 17 px of 1920 or 2048. Openings on the best fronts within 5 cm, on most within 10 to 20 cm, no. 42 within 50 cm. Anchors, heights, counts, colours and their uncertainty are listed above.
- Review: a fresh agent that had built nothing here walked the block beside the photos and found fifteen faults, among them a hole in the side of no. 42, hollow boxes on roofs, a tree in the lane, bare sides of nos. 39 and 44 and a wrong corner of signs. Thirteen were repaired and looked at again; the other two lie in the blocks to the south and north. A second round by the builder, with every roof against the surface model, every front against its colour and slanting runs, then found six ridges up to 0.9 m too low, the rear slope of no. 53 2 m too low, two walls that were missing beside the balconies of no. 49 and the stairs of no. 51, a lamp in the way on Am Schlossgarten, grey strips in the red lane, branches at the height of a head and trunks on the lane. All of it was repaired, and walks, drives, costs and pictures were done again afterwards.
