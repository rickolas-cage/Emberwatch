# A life in Vaneth

An optional life laid over the whole city. Press **I**, or choose “Begin a life
there” on the title screen. Until then, and after you put a life down, the game is
the same walk it always was.

You died on the north road. The Cold Assay brought you back and has sent the bill:
900 cinders. You have fourteen, two loaves and a pair of lock picks.

## The first morning

You can watch it happen, a minute or so, or skip it with any key. The clerk then asks
two things.

- **What you were.** A burglar, a wall guard, a bookkeeper, a gravedigger, or nobody.
  Each gives you something and costs you something, and both are said first.
- **How you will pay.** As written; two more days for sixty cinders more; or 140 off
  for ten blood you never get back.

After that a short list of fourteen first things shows top right, one at a time, with
the way to it. Do them in any order. **O** puts the list away and brings it back. When
it is done, the same corner suggests something you have not tried.

## A day

There are four watches: Working, Market, the Still Hours, the Ember Watch. A new day
starts with the Working Watch, and so does a sleep, whichever bed it is in.

- **Work by day.** Boards hang in every tavern and in several guild halls. An early
  job pays 20 to 60 cinders. You can hold three.
- **Eat.** You need about a third of your belly every day. At nothing it starts on
  your blood.
- **Be indoors after the last bell**, or be quiet. In the Still Hours every door is
  locked, everybody is asleep, and the Toller walks.
- **Sleep somewhere.** The Wayhouse keeps a free bunk until day 4. Taverns let beds.
  Your own is better. Some nights you dream, and you can walk about in it.
- **The reckoning is every four days.** Miss one and they take the best thing you
  carry. Miss two and they take a part of you. Miss three and they take your best
  door, or, with none, the life. Dying is billed as well.

## What there is

- **Money by day:** jobs, the Swing Board by the market well, fishing, warrants from
  Northwatch, carts from Ferrier’s Yard, glass blown at the Glasshouse near the Assay.
- **Money by night:** other people’s houses, the Old Graveyard, and the big jobs
  Mother Sump plans at the Back of the Moon.
- **Under the city:** six grates, nine courses down. Die there and what you carried
  stays there.
- **Fights:** the Pit, under the Cinder and Keg, and anybody who starts one.
- **Games:** Knell, a card game with a deck of your own, in the taverns; dice; beetle
  races, and beetles big enough to ride, behind the Drovers’ Rest.
- **Doors:** all 1,520 can be bought. Live in one and furnish it, let it, or keep shop.
  Stand at a door and press B, or ask Chamberlain Ash in the Great Hall, who also has
  the book of the great houses. There is a levy every seventh day.
- **People:** they remember, and they talk. Some become friends, or more. Some animals
  will have you too, if you feed them.
- **Signs, graftings, masks and the kettle:** odd ways to be better at all of it.
- **The Vaneth Clapper** prints what you did. There is a ward council to stand for.
- **Weather**, some of it wrong. The Almanac page is right three days in four.
- **Old Tarry**, some nights, round the outside of the walls.
- **The smaller chair**, beside the throne. It is for sale.

## Keys

| Key | |
|---|---|
| W A S D, Shift, Space, mouse | walk, run, jump, look |
| E | use, speak, open, pick up |
| F | the second thing, when the prompt offers two |
| I | your ledger, under five ribbons: Self, Work, City, Home, Play |
| O | put the list of things to try away, or bring it back |
| C | crouch; quieter, and harder to see |
| B | the deed of the nearest door |
| N | read the newspaper in your coat |
| V | take your weapon out, or put it away |
| T, or 1 to 6 with it out | change weapon |
| Left click | swing; with no weapon out, throw an ember |
| Right click, held, weapon out | guard |
| K | kick |
| Space and a direction, weapon out | step aside |
| H | bind a wound, with clean linen |
| G | throw a bottle of marsh fire |
| Q / X | say the ready word / change it |
| R | ring the bell, once you have one |
| Y | whistle for your riding beetle, or get down from it |
| U | call your animal; hold it for more |
| L | hold up a piece of glass you are carrying, and the next one |
| M, Esc | the menu; close what is open |

Anything with keys of its own (a card table, the glass bench, a race, furnishing a
room, a big job) shows them on the screen while you are at it.

On a phone or a tablet the same things are on the glass: a stick to walk (push past its
ring to run), a big button to throw or swing, one to use what is in front of you, and
Guard, Kick and Step while a weapon is out. **More** holds the rest. A key that is named
in a small game can be pressed where it is written. The card table wants the phone on
its side.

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
