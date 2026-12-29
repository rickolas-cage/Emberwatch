# A life in Vaneth

An optional life sim laid over the whole city. Press **I** to start one. Until
then, and after you put a life down, the game is the same walk it always was.

You died on the north road. The Cold Assay brought you back and has sent the
bill: 900 cinders. You have fourteen, two loaves and a pair of lock picks.

## What there is

- **Work.** Nine boards in the taverns and guild halls, chalked fresh every
  morning with seventeen kinds of job: parcels you should not open, debts to
  collect, people to follow, stock to spoil, names to take.
- **Other people's houses.** Every door in the city has a lock, a household and
  drawers. By day they may come home. In the Still Hours they are asleep, and
  they hear you.
- **The Swing Board.** Twenty-nine goods and twelve guild shares by the market
  well. Prices turn over each night, move when you trade, follow the news, and
  differ by ward. Residents pass on rumours that are right three times in four.
- **Water.** Five places to fish, fifteen things to land.
- **The Old Graveyard.** Relics and organs. The more you open in one night, the
  more of them notice.
- **Needle's Rooms.** Fifteen graftings, one to a slot, each with a cost you keep.
- **Doors.** All 1,520 can be bought: live in one, let it, run a shop honestly or
  as a front, grow and press your own emberleaf. The Great Hall takes a levy
  every seventh day.
- **Signs.** Twelve cut into the city and the ground round it. Two or three make
  a word, and there are thirteen words.
- **Residents remember.** So do the people they know.
- **The Northwatch** looks for you by ward, and the longer you are talked about
  the harder it looks.
- **The Toller.** After the last bell, get indoors.

## What is at stake

The debt has a reckoning every four days. Miss one and they take the best thing
you carry. Miss two and they take a piece of you. Miss three and they take your
best door, or, with none, the life. Dying is billed. There is a smaller chair
beside the throne, and it is for sale.

## Keys

| Key | |
|---|---|
| I | the ledger: satchel, work, map, prices, doors, body, signs, news |
| C | crouch |
| B | the deed of the nearest door |
| Q / X | say the ready word / change it |
| E, F | everything else, as before |

A life saves itself at every bell and when the window closes, in the browser's
own storage under `emberwatch.life.v1`. It writes nothing to the device. The one
thing it reads is whether a heat cycle is running, which makes words free.

## How it is built

The sources are in `app/life`, one subject to a file, read in order of their
numbers. Files below 80 are the rules and know nothing of the browser; files from
80 up join them to the running city. `tools/build-life.js` packs them into one
marked block at the end of `app/renderer/index.html`. Edit the sources, never the
block. The city's own script gained a short list of hooks (`LIFE_HOOKS`) and
`EMBER.parts`, and nothing in it depends on the layer being there.

```
node tools/build-life.js          pack the layer into the game
node tools/build-life.js --check  is the packed copy up to date
node tools/test-life.js           the rules, checked without a browser
node tools/sim-life.js 8 60       eleven kinds of player, sixty days each
```

The simulation is what the prices were balanced against. Someone who does
nothing loses the life on day 13. Honest work clears the debt in about two and a
half weeks, a good burglar in one. The chair is a goal for a long life.

`tools/life-city.json` is a list of the city's real doors, halls, residents and
graves, written out from the running game for the tests to use. If the streets
move, write it out again.
