# Hauptbahnhof and Berliner Platz

Whoever arrives in Münster by train steps into this block: the glass hall of 2017, the forecourt with its conical stones, the bicycle station, and Windthorststraße leading into the old town. Every house between Achtermannstraße and the tracks is modelled by hand, and so is the street. A block may have eight landmarks, so eight files put everything together; the others in `landmarks/` are parts they share. The head of every file says what is measured and what is assumed.

| File | What it holds |
|---|---|
| `bahnhof.ts` (with `halle.ts`), `gleise.ts` | hall and what one sees inside it, south wing; north wing, platforms, tracks |
| `radstation.ts` | the glass triangle and its two small entrances |
| `bahnhofstrasse.ts`, `berliner-platz.ts` (with `turm.ts`) | west side of the main street; the red tower in the south |
| `windthorststrasse.ts` (with `gasse.ts`), `achtermannstrasse.ts` | fronts of both streets; floor and furniture of Windthorststraße |
| `strasse.ts` (with `fahrbahn.ts`, `rinnen.ts`, `stadt.ts`, `bus.ts`, `hecke.ts`) | road, kerbs, marks; shelters, signals, conical stones, buses, hedges on the median |
| `teile.ts`, `fronts.ts`, `haus.ts`, `plans.ts` | materials, openings in walls, shops and roofs, outlines |

## Sources

- Outlines, heights, addresses: the survey and [OpenStreetMap](https://www.openstreetmap.org/#map=19/51.95650/7.63393). Roofs, kerbs, road marks, lamps, bicycle stands, yards: the [orthophoto of Geobasis NRW](https://www.wms.nrw.de/geobasis/wms_nw_dop?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=nw_dop_rgb&STYLES=&CRS=EPSG:25832&BBOX=406000,5757000,406250,5757250&WIDTH=1400&HEIGHT=1400&FORMAT=image/jpeg). Eaves, ridges, platform roofs: laser points and the [heights above ground](https://www.wcs.nrw.de/geobasis/wcs_nw_ndom) (dl-de/zero-2-0).
- Station: three photos by Clic on Commons, [the front](https://commons.wikimedia.org/wiki/File:Bahnhof_M%C3%BCnster_(Westf)_Hbf_1910030911.jpg), [its south end](https://commons.wikimedia.org/wiki/File:Bahnhof_M%C3%BCnster_(Westf)_Hbf_1910030913.jpg) and [the hall](https://commons.wikimedia.org/wiki/File:Bahnhof_M%C3%BCnster_(Westf)_Hbf_1910030914.jpg); inside it [one photo](https://commons.wikimedia.org/wiki/File:M%C3%BCnster_-_Hauptbahnhof_(1).jpg) by Michael Schmalenstroer, 18 April 2018, CC BY-SA 4.0; the brick wing from a walk by changchun1 on Mapillary, [25 September 2022](https://www.mapillary.com/app/?pKey=617663220067070), CC BY-SA 4.0. Tracks: [platform roofs](https://commons.wikimedia.org/wiki/File:MunsterHBFneu.JPG).
- Bicycle station: [front](https://commons.wikimedia.org/wiki/File:Fassade_der_Radstation_M%C3%BCnster.jpg), [from the south](https://commons.wikimedia.org/wiki/File:Muenster_Radstation7847.jpg), [second entrance](https://commons.wikimedia.org/wiki/File:Entrance_to_the_underground_bicycle_station_M%C3%BCnster_oppsite_the_railway_station.jpg).
- Berliner Platz and Bahnhofstraße: rides by Morina on Mapillary, 30 March 2026 ([one](https://www.mapillary.com/app/?pKey=1616115262607203), [two](https://www.mapillary.com/app/?pKey=2032823487271990)), and by descilla, 12 January 2025, CC BY-SA 4.0; the hedges also from [this photo](https://commons.wikimedia.org/wiki/File:M%C3%BCnster_-_Hauptbahnhof_(2).jpg) of 2018; the [red tower](https://commons.wikimedia.org/wiki/File:Metropolis_Hochhaus.jpg) and the [hotel](https://commons.wikimedia.org/wiki/File:(20250310)_M%C3%BCnster_04.jpg) on Commons.
- Windthorststraße: a ride by Morina, 27 September 2024 ([beside the tables](https://www.mapillary.com/app/?pKey=543223058289747), [at the crossing](https://www.mapillary.com/app/?pKey=1123423725966598)), and the [hotel at the corner](https://commons.wikimedia.org/wiki/File:Windthorststra%C3%9Fe_12,_1,_Bahnhof_(Stadtteil),_M%C3%BCnster.jpg).
- Achtermannstraße: a ride by descilla, [16 July 2015](https://www.mapillary.com/app/?pKey=1848204592007137). Nothing newer is free. The white house in that picture has gone since; its plot is the car park.

All names on shops, hotels and buses are invented. Names of public places are real.

## What the survey gets wrong here

- Nos. 9a to 17 on the east side of Achtermannstraße are several metres too low. One has 8.3 m; the height model shows eaves at 12.5 m and a ridge at 18 m. Another has 4.8 m in front instead of 13.7 and 19.4 m, a third 10.2 m at the eaves instead of 13.7 m.
- One big hip roof lies over the culture house and its yard. The fronts of Berliner Platz 24 to 28 are cut into strips of a few metres.
- The houses at about 88,226 and 95,240 are demolished; the orthophoto shows bare sand. The second one belongs to the next block north.
- About 31 of its trees are edges of roofs or have been felled. Five signals for pedestrians and the stop lines near 98,48 do not exist. Lanes and arrows on Berliner Platz are a few metres off or missing.
- The small steps of 30 cm in the back wall east of the car park are really in the outlines. Thin sunlit lines there are no fault.
- The register of trees says pear for Windthorststraße. The kit's small tree has a low dense crown that hides the fronts, so `set` in the recipe makes them ash, which has the height and airiness of the photos.

## How it was measured

Cameras of street photos were solved from house corners that the survey knows, mostly with 1 to 2 pixels left over. Windows of the brick wing are good to 0.05 m, the hall to 0.15 m, widths of single windows elsewhere to about 0.2 m. In a winter orthophoto every post throws a long shadow from its foot: lamps, signals and conical stones come from there, good to 0.2 m. Numbers of Mapillary pictures that come from a list are often one or two pictures off, so open each before you quote it.

Colours are compared only as ratios inside one picture. From above, roofs of the kit come out lighter and warmer than written: `#596168` on `roof-flat` looks like the grey of the orthophoto.

## To know before you change something

- **Road**: `fahrbahn.ts` lays a skin 2 cm above the ground of the kit, with its own marks; `rinnen.ts` is the gutter worked out from it. Where old lines of the survey lie below, the skin is raised 2 to 5 cm (`ALT`). Whoever moves a kerb changes the outline in `recipe.json` and in `fahrbahn.ts`.
- **Windthorststraße**: `gasse.ts` counts in metres along the street from the crossing with its own axes, and `inStreet` turns these into the block's. Rows of bicycles, tubs and trees in the recipe use the same axes.
- **Taxis** stand in `recipe.json`, because parked cars of the kit can be driven. Their roof signs stand in `strasse.ts` at the same places. Move both.
- **Hall**: `halle.ts` is a stage set. The surveyed ground climbs from the glass to the tracks by 3.5 m and no block can cut it, so 15.5 m of hall are squeezed into 4 m along the sight lines of an eye 14 m before the glass and 1.8 m high. Give places as width, height and real depth; `at` does the rest. Seen from the side the hall looks less deep than it is.
- **Light in the hall**: the engine brings no daylight into houses, so everything in there glows. `lamp` in `teile.ts` takes the brightness one wants to see and turns round what the engine does to glowing colours. `shine` adds the green of the glass and, high up, the mirrored sky. Lines thinner than a pixel sparkle black there, so the floor has slabs of different tone and no joints.
- **Layers** closer than 8 mm flicker, and the set makes gaps in the depth of the hall smaller.
- **Hedges** on the median are nine pieces of 1.2 m in `hecke.ts`, drawn by lot along `HEDGES` in `strasse.ts`. The recipe removes the kit's hedges there and lays bare earth under the same lines. More leaves cost a lot: 180 pieces stand in the block.
- **Openings** in one `skin` must not touch, or the wall between them breaks.
- **Far versions** may have 8,000 triangles each. `bahnhofstrasse`, `strasse` and `windthorststrasse` have 5,000 to 6,600.
- **Road and terrain**: the kit spans its roads in long triangles that lie up to 6 cm above the terrain. `HEBUNG` in `rinnen.ts` holds that height every 0.6 m, so that the gutter stays on top.
- **Shops** get lamps, goods, sheets on the glass and foil from `shop` in `haus.ts`, drawn by lot from their measures. Change a width and the window is dressed anew.
- **Brick**: `clinker` and then `bond`, not the plain `brick`, whose stones are shorter.

## What the kit cannot do yet

Cut the ground open: the underpass, the stairs to the garage and the way down into the bicycle station are dark floors behind rails. Lay small paving blocks by recipe (Windthorststraße has its own floor for that). Lower a kerb. Put covers on a road that a landmark draws. Lime and plane leaves of a real size, and a pear. Bicycles that lean, lie or have baskets in a row. Flags and posters that move.

## What no free photo shows

Yards between Achtermannstraße and Berliner Platz, the track side of the station, the house at the building site from the street, the building site itself after 2025. They are assumed from orthophoto and height model. Tubs in Windthorststraße stand where the photos of 2024 show them, give or take half a metre.

## Left out on purpose

Logos, names of firms and the advertisement on the glass of the bicycle station. Two works of neon letters, `The Moon in Alabama`, one of them at about 103.7,95.4, and two painted gables in Achtermannstraße: their artists are alive or died only recently. Cameras on masts. People.

## Detail check

- Level: Polished
- Buildings: Hall, brick wing, bicycle station and every front on Berliner Platz, Bahnhofstraße, Windthorststraße and Achtermannstraße were laid beside street photos. Bays, storeys, frames, blinds, shop windows with goods, doors, canopies, gutters, pipes, oriels and balconies are modelled one by one. Behind the glass of the hall stand two lit shops, the way to the platforms, two white galleries with railings, columns, a departure board, ticket machines and a ceiling with its skylight, laid beside the photo from inside and the one from across the street. Their depth is by eye. Roofs with their plant, dormers and skylights were compared with the orthophoto from above.
- Ground: Roads, kerbs, stone gutter, red cycle path, slabs of the forecourt, blocks and bands of Windthorststraße, parking bays and the car park follow orthophoto and photos. Old lines of the survey under the new road were searched for and covered. There is no water.
- Green: Planes and limes on the median, hedges round low railings with single leaves, stems and daylight at the foot, bare earth below, ash-like trees in gratings, planted tubs and creepers stand where orthophoto and photos show them. About 31 trees that only the survey has are gone.
- Street: Conical stones, signals with arms, lamps, shelters, displays, bicycle stands, signs, cabinets, tables, tubs and taxis were placed from their shadows in the orthophoto and from sight lines.
- Materials: Three kinds of brick, render, sandstone, concrete, glass, steel, slabs, setts and asphalt, compared in sun and in shade as ratios. Roofs were set against the colours of the orthophoto.
- Movement: The game's own car drove five routes without touching anything: Berliner Platz to Bahnhofstraße on the main road (265 m) and on the bus lane (185 m), back to Von-Steuben-Straße (249 m), and Achtermannstraße in both directions (178 m each). The game's own walker went eleven without getting stuck: along the hedges of both strips (19 and 71 m), three ways along Windthorststraße (185, 109 and 100 m), the front of the station (138 m), from the taxi rank to Von-Steuben-Straße (134 m), the west pavement of Bahnhofstraße (254 m), both pavements of Achtermannstraße (86 and 80 m) and once round the bicycle station (149 m). The first runs had shown two rows of bicycles inside a house, which now stand on the pavement.
- Views: 143,92,62 | 132.7,117.9,104 | 37.5,159.9,115 | 30,79,28 | 157.5,70,195 | 96.5,45,36
- Cost: 920,000 triangles near and 44,000 far, 8 landmarks. Four views in the block draw 3.8 to 4.6 million triangles in 211 to 260 calls. One frame on an Apple M5 Pro in low power mode, main before and this block after: `high` at 1920×1080 14.7 → 17.5 ms at 143,92,62, 14.9 → 19.9 at 97,90,20 and 14.4 → 16.8 at 30,162,112; `medium` at 1600×900 11.6 → 21.7, 20.1 → 20.3 and 18.6 → 19.4. Other programs were running, so single numbers are good to a few milliseconds only. The hedges with leaves are 160,000 of these triangles; at 112,70,30, where they fill the picture, a frame took 6.0 → 6.7 ms at `medium` and 11.1 → 11.1 at `high`. Looking into the hall from 157,104,95 costs no more than the plain wall did: 14.4 → 14.3 ms at `medium`, and at `high` it was even quicker in two runs (17.7 → 11.6 and 19.3 → 10.7), though other programs were busy.
- Remaining: See `problems` in the recipe.
- Measurements: Brick wing 0.05 m, hall 0.15 m with nine bays of 2.84 m and columns 8.52 m apart; posts, signals and conical stones 0.2 m; single windows elsewhere about 0.2 m. Platform roofs 69.2 m at the edge and 67.9 m in the valley above sea level. Windthorststraße: lane 4.15 m between the dashed lines, bands every 5.2 m. Roof of the corner house in the orthophoto 92, 99, 105.
- Review: Somebody who had not built the block walked it through 25 pictures with the photos beside them and named 14 faults. Mended since: window bands cut off at the corner of the office block, the hall's roof open at its ends, sunlight falling through door niches in Achtermannstraße, a gutter that vanished in places, grey station glass that is teal in the photos, slabs where the mouth of Windthorststraße has small blocks and a red field, a hotel tower nearly white, invented windows in the hotel's gable over the car park, dark empty shops, kinked lines at the taxi rank, boxy buses, missing manhole covers, deep window reveals and grey stone at the south wing, too few bicycles on the median. All 25 pictures were taken again afterwards. Not mended, because the kit draws them: large leaves of the trees, bicycles that all stand upright, the metallic paint of the taxis.
