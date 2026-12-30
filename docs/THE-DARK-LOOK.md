# The dark look

How Vaneth is dressed: painted stone, crooked gothic houses, four skies, heavy fog,
big hands in the lower frame. The aim is a lost first-person fantasy RPG of about
2002, in the line of Daggerfall and the old Might and Magic games, and not a modern
one.

## Rules of the style

- **Muted base, one loud colour.** Moss, mud, bone, rust, slate; then the sky or some
  magic gets to shout. Never both.
- **The sky does the colour.** The Working Watch is a bruised rose dusk, the Market
  Watch burns orange behind the roofs, the Still Hours are violet under the great
  moon, the Ember Watch is red under soot. Fog takes the sky's colour.
- **Night is never black.** Anything within 25 paces can be read.
- **Chunky, tapered, a little crooked.** Shape in geometry, detail in paint, 32 to 48
  texels a metre. No shiny plastic.
- **Creatures readable at a glance:** one idea, one colour, one light each.

## Where it lives

The sources are in `app/look` and are packed into the game's own script by
`tools/build-life.js`, along with the life layer. Files 10 to 49 run while the city is
being built, so what they add is merged with it and costs no extra draw calls. Files
50 to 99 run afterwards: sky, magic, hands, rooms, things that move. `look.css` is the
interface. A source that fails says so in the console and leaves the rest standing.

| Files | What |
|---|---|
| 11 to 13, 49 | stone, roofs, streets, windows: painted at load, worn by a shader |
| 20 to 24 | houses and rooflines |
| 25 to 29, 38, 65 | streets, yards, the market's stalls |
| 30 to 34, 53 | citadel, walls, gates, cathedral, halls |
| 35 to 39, 80 | the wilds |
| 44, 55 to 58 | halls, homes, shops, tunnels |
| 50 to 52 | stars, far ranges, lamp glow, mist |
| 60 to 64 | spells, fire, embers |
| 70 to 78 | people's lights and breath; hands |
| 85 to 89 | things seen in the dark |
| 90 to 95 | lettering, frames, HUD, title, map |

The bodies of everything that wants you dead are in `app/life/93-beasts-*.js`.

## Keeping it quick

- `SPARE.push(job)` does work in spare moments after loading. Return true while there
  is more. Halls and the near versions of residents are made this way.
- **Settings, Detail: plain** drops relief, puddles, mist, lamp cones and far dressing.
  A weak machine is moved to it once, by itself.
- Materials are shared so that few shaders have to be made ready. The loader waits for
  them. If the engine block is ever replaced, run `node tools/build-three.js --patch`.
