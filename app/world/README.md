# Editing Vaneth

All four save slots load the same geography. The original map combined authored
streets with procedural scenery. The older scenery is preserved here as fixed
records from one playfield. Bell Road and the nine underground plans were drawn
by hand. Edit the records directly. No generator is needed.

## Coordinates

The origin is the citadel. East is positive X, north is positive Z and Y is
height, all in metres. The map runs from −750 to 750 on each horizontal axis.

- `relief.json` stores 251 rows of elevations in centimetres, south to north.
  Samples run west to east at six-metre intervals. The renderer blends in
  the named landforms, watercourses, roads and station yards.
- `bell-road.json` contains [x,z,height] bends, [x,z] lamps and station records.
  A station sits on a bend. Its local X follows the road and local Z crosses
  it. Keep IDs and order stable for saved progress. Landmark geometry,
  orientation, compass names and interactions live in `bell-road.js`.
- `trees.json` stores [model,x,z,scale,height multiplier,yaw,tree,solid].
  Clear the path and sightlines by moving the actual trees. `wood.json`
  holds model, light and collision records. Move their corresponding halos,
  beams and flames with them.
- `lowmere.json` holds cottage arguments in the order accepted by
  `hamletCottage`. The other buildings use the renderer's street and lot
  tables, plus wall houses, front decorations and yards here. Preserve
  home slot numbers and lot order to keep deeds and residents attached.
- `app/life/63-under.js` holds the nine room and corridor plans. Loot and
  enemies can change between visits. Geometry and cache sites stay put.

Run from the repository root after editing.

```sh
node tools/build-life.js
cp app/renderer/index.html index.html
node tools/build-life.js --check
node tools/test-map.js
node tools/test-life.js
```

The desktop and Pages copies must match. When changing collision boundaries
that invalidate saved positions, advance WORLD_LAYOUT_VERSION in the renderer.
