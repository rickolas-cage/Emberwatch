# Emberwatch

**A first-person dark-fantasy city at night that is also a live Bluetooth
controller for a Puffco Peak Pro or Proxy and a Dr. Dabber Switch 2.**

You walk Vaneth, a walled black city under a cobalt sky: its wards and
avenues, markets, a cathedral whose bells turn the watches, taverns and guild
halls you can walk into, and the woods, ruins and lookouts beyond the wall.
Its people keep shops, go home for the still hours, talk, mourn, and watch the
moon. The device is not a gimmick on top: the heater's real state drives the
lighting, the spell colour and the in-game session, and the game can start and
stop a real heat cycle.

![The Skywatch knoll under the moon](docs/screenshots/skywatch.jpg)

| | |
|---|---|
| ![Residents](docs/screenshots/residents.jpg) | ![The cathedral](docs/screenshots/cathedral.jpg) |
| ![The bridge and the castle](docs/screenshots/bridge.jpg) | ![The ruin under the falls](docs/screenshots/ruin.jpg) |

## Play it

- **In your browser:** [play it here](https://rickolas-cage.github.io/Emberwatch/)
  in Chrome or Edge on a computer, or on a phone with the touch controls. It is
  about 14 MB and takes a few seconds to build the city. This is the game as it
  stands on `main`, so it can be newer than the latest release.
- **Any revision, in a browser:** every revision is a
  [release](../../releases) with the game attached as one `.html` file.
  Download it and open it in Chrome or Edge. The latest is
  [r195 — Feet on the ground](../../releases/latest).
- **Installed, with the device panel:** the newest release also carries the
  Windows desktop app — `Emberwatch-<version>-setup.exe` (an installer) and
  `Emberwatch-<version>-portable.exe`. Chrome can also connect to devices
  from the downloaded HTML on supported systems. The desktop app provides
  its own device chooser and, since r160, Bluetooth pairing prompts.
  Installing a newer version over an older one keeps your save: every version
  is the same app, with the same data folder. The builds are unsigned, so
  Windows will ask before running them.
- **From the source:**

  ```bash
  cd app
  npm install
  npm start
  ```

Every time a revision is sealed, its release appears here on its own: run
`node releases/build-notes.js` and push, and the workflow publishes the tag,
the release, its notes and the installer.

## One Vaneth

The 1.5 km square map is permanent across all four saves. Previous saves keep
their progress. A position from a different layout falls back to the north
gate. The nine floors below the city have fixed passages, rooms and stairs.
Encounters and the contents of caches can change.

From the north gate, walk north to the brass sign, then follow the amber
lamps east. Bell Road winds for 531 metres through five landmarks and ends
near the Standing Stones. Use **E** at the small bells to read the records.
The ledger map shows the route and the compass names each stop.

See [the map editing guide](app/world/README.md) for coordinates and tests.

## Supper and sleight of hand

Choose **Begin a life there** to play with relationships, money and the Watch.

- Ask a resident about supper, or walk into a tavern and meet a regular.
  Different people come in on different watches. **Ledger → Work** records
  your promise, the ingredient and the deadline. A green diamond marks the
  tavern. Bring the ingredient to your guest or choose **Common table** at
  the counter. Share your portion to earn a bowl the next day.
- Press **C** to crouch, then **E** near a resident to inspect their pocket.
  Looking is free. You can leave five cinders, lift a purse or take a keepsake.
  The odds refer to the owner. Someone else can still report you. You get
  one attempt per resident until the next morning, even across saves.
- Find the owner through **Ledger → Work** to return a keepsake. Mother Sump
  buys them at the Back of the Moon. Selling one costs you the owner's
  company until you make amends.

## Ward workshops

In a life, press **I → City → Workshops** to mark a stall on the map.
Try **The Penny Oven** outside the Cinder and Keg in Cinder Market first.
Walk up to the stall and press **E** to visit (**F** if another action comes
first). Mira and Old Vey each have a use for the last bake. Hear them both.
Bring a loaf of bread if you want to feed the lane and fill the orders.

Two stalls open on your first day with workshops. The wheelwright, printer
and weavers arrive over the next three mornings. Each pair settles its own
dispute after two mornings if you leave them to it. Ask the keepers how
things turned out. News also travels through town.

- Work one shift a day. Three shifts at the same bench double your base pay
  there and let you bring estranged keepers back together with supplies.
  Check the ledger for the workshop paying extra for a delivery that day.
- Partners take turns at the counter. Their trade gets a 10% discount in
  that ward. The change applies to both buying and selling.
- During the Still Hours, crouch with **C** and visit a settled workshop
  to inspect its wage box. Each box can be robbed once. Witnesses can
  report you. The workshop shuts and its local trade costs 15% more
  than usual until someone replaces the 16 missing cinders.

## Save slots

Open **Save slots** from the title screen or **Settings → World**. Your
existing game is Slot 1. All four slots share one map. Each has its own life,
resident memories and wilderness progress. The strain journal, grow archive,
device preferences, sound and controls are shared.

- **New game** starts a separate game in an empty slot. Choose **Begin a life
  there** on the title screen for the life campaign.
- **Save now** updates the active slot. **Copy current** makes an independent
  copy in an empty slot and keeps you in the original.
- **Load** saves the current slot and opens the selected game. A valid
  saved street position is restored. Pocket rooms resume at the doorstep.
- **Rename** gives a slot a label. **Erase** asks for confirmation and
  permanently clears just that slot. Erasing the active slot starts a new game in Vaneth.

Saves stay in this browser profile on this site. The desktop app and other
browsers have separate saves. Close older game tabs before switching slots.
Copies share the same browser storage and will also be lost if you clear it.

## What is in it

- **Vaneth** — six districts and 98 authored buildings within the wall, the
  inner city filled in around them, four avenues lit at night, the Cinder
  Market, the Cathedral of Hours with a bell tower you can climb, fifteen
  halls (archives, guild halls, taverns, a shrine, a chapel) each fitted out
  by hand, and 58 homes you can walk into. Beyond the wall: forest, a river
  and its bridge, the Fallen Hall under the falls, the Oathfield, the Rain
  Oath causeway, the Lantern Grove, the Skywatch knoll.
- **The people** — 374 residents. Since r159 each is built from a kit of
  modelled, patterned parts (tartans, knit, striped stockings, painted faces,
  hats and hair) with a look of their own, after PS2/Xbox-era RPG references.
  They keep shops (143 of them), walk errands, go home in the still hours, sit,
  crouch at the hearth, sleep; place-bound characters keep watch at the
  reference places.
- **Night** — physically based lighting, bloom, weather and rare sky events,
  and a procedural sound system (bells first).
- **The Puffco panel** (P) — connects a Peak Pro or a Proxy in Chrome, Edge or
  the desktop app on a PC. After a drop it tries again by itself for about a
  minute and a half, and picks a running heat up by reading it. When a
  connection fails it says what to do next, and *Copy status* gathers the
  details for a report. It heats only on your own press, never on a reconnect
  or a retry, and *Stop heat* works at any time while connected. A dropped
  connection does not stop a heat: use the device's own button. Heating a
  Proxy from the game has not been tried on a real one yet, and a Proxy's
  light cannot be changed from here. Only one app or tab can use the device at
  a time.
- **The Dr. Dabber Switch 2**, reverse engineered from its own frames. The game sends
  the Switch two frames and nothing else: `b1`, and `b9`, rebuilt each time
  from the settings the device itself last reported. Its other write opcodes
  change stored state, and one is a factory reset (`PROJECT.md` §5).
- **The strain journal** — a personal journal, a terpene codex and a smoke-note
  archive with autocomplete.
- **Six variants** (`variants/`) — the same city read as a session clock, a
  temperature dial, a commission ledger, a night of combat, a survival game,
  and a bare tech demo.

## How it is built

- **One HTML file.** `app/renderer/index.html` (about 5 MB at r159) is the whole
  game: three.js r186 inlined, no build step, no modules. The engine block is
  generated by `tools/build-three.js` and never edited by hand.
- **Models from scripts.** The city is built at load from its plan; landmarks,
  interiors and furniture are modelled in Blender from Python
  (`tools/assets/`), packed and inlined into the file as glTF. The residents are built at load from the NPC kit in the file itself.
- **Electron desktop shell.** `app/main.js` registers a secure `app://`
  scheme with a stable origin and fetch/CORS support, and supplies Bluetooth
  discovery and pairing prompts. A local HTML file in Chrome can also use
  Web Bluetooth; browser, OS and adapter support still matter.
- **Verified at runtime.** Static audits (`tools/check-parse.js`,
  `audit-source.js`, `audit-dom.js`, `audit-dead.js`, `audit-comments.js`,
  the Switch frame tests) run before and after every change, and
  `tools/harness` boots the game in Electron, runs a probe inside it and takes
  screenshots, because a file that parses can still be broken.

## The repository

    app/          the desktop app; app/renderer/index.html is the game
    revisions/    every archived revision, in five phases — the history
    releases/     the release manifest, the patch notes, and the scripts that
                  publish them
    variants/     six alternate editions and the builder that makes them
    tools/        audits, the harness and its probes, the asset scripts
    docs/         the device protocol writeups, and these screenshots
    snapshots/    the first loose builds, 2026-08-17
    PROJECT.md    the full rundown: architecture, conventions, the traps, how
                  to ship — read §0 first
    CATALOG.md    the folder map and the per-revision timeline
    CHANGELOG.md  every revision's patch notes, newest first
    NIGHT-LOG.md  the log of unattended work

## History

| phase | revisions | dates (2026) | what it was |
|---|---|---|---|
| 1 | r04–r19 | Aug 17–18 | the Puffco Bluetooth panel — Lorax, auth, reconnect, profiles |
| 2 | r20–r35 | Aug 18–19 | Vaneth, and the strain archive |
| 3 | r36–r52 | Aug 19–20 | residents you can talk to, collision, the city compiler |
| 4 | r53–r69 | Aug 20–21 | streets, crowds, the inner city, Electron |
| 5 | r70–r195 | Aug 31 – Dec 11 | world depth: districts, interiors, beyond the wall, physical light, the reference places, sound, the forest, the halls, the people |

Every revision that survives — 183 of them, r04 to r195 — is published as a
tag and a release with its game file and patch notes (`CHANGELOG.md` has them all
in one place). The repository itself begins at r139; the revisions before it
lived only as files, so each tag points at a commit made for it from the
archive: that revision's game file and its patch notes, dated on the day the
record gives (the time within the day is only there to keep the order). Compare
any two tags on GitHub to see what changed between them. A few revisions were
never archived (r01–r03, r54, r59, r87, r89–r92, r102, r136, r138) and are not
there.

## Working on it

Read `CLAUDE.md`, then `PROJECT.md` §0 and §3, before changing anything. The
rules that matter most: never edit the engine block by hand; never delete or
overwrite an archived revision; run the audits before and after; verify in
the harness, with screenshots, not by reading the code; and the game writes
nothing to the Switch but `b9` and `b1`.

When a revision is sealed, `node releases/build-notes.js` adds it to the
manifest and the changelog, and pushing that publishes its tag and release
(`.github/workflows/publish-revisions.yml`).
