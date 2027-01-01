# Households and recovery

Local audit of [99f3137](https://github.com/rickolas-cage/Emberwatch/commit/99f3137). This is an unreleased change to the live HTML. Archived releases and generated variant files are untouched.

## What changed

**Changing controls inside a house could send the player to the gate.** Temporary saves used the player's raw position, even when the room was built outside the map. One observed room was at (996, −599), well beyond the 700 m recovery limit. The game now saves the doorway for those rooms just as it does in the normal save. Other locations retain their coordinates. The existing collision, seed, layout and distance checks still apply.

A controls reload, graphics restart and phone suspension now have distinct reasons. A phone's pagehide event cannot replace an intentional reload with a suspension. Changing controls resumes silently. Graphics recovery still explains the restart. Returning after a phone discards the page still goes through the title. Existing boolean recovery records remain readable. A normal cold start is unchanged.

**Households froze as soon as they were placed.** In a three-person home, all three head poses were identical three seconds apart. Awake residents now turn toward a nearby visitor, easing back when the visitor leaves their field of view. Sleeping residents breathe without following the player. Only the current room's household and nearby seated residents need this work. The burglary scene keeps control of its own poses. Its wake-up handler now checks whether a resident was lying down before resetting the body's rotation.

**A bench sitter could jump back to the door.** The game now checks for standing room before taking a bench, folds the legs while the hips settle, waits for conversation to finish, then starts the next route at the bench. The initial appearance at the bench is still scheduled by the watch. There is no walk from the door to the seat.

**Leaving by another route could leave people and offers active.** Returning to the gate and changing rooms now clean up the previous household even if the player skipped the door.

## Verification

- Run `npm run audit` in `app`. The audit includes the new `tools/test-resume.js` and checks that both live HTML copies agree. All four script blocks parsed. The reachability check found 1,016 reachable functions and no dead functions. The source scanner still flags the same 306 possible undefined calls as the baseline, including shader functions. Those are heuristic results, not 306 confirmed errors. The DOM check still flags two unused SVG IDs.
- Run `node tools/test-life.js` and `node tools/build-life.js --check` at the repository root. All 502 life checks passed and the packed sources matched.
- In a fresh Chromium profile with Bluetooth disabled, enter a home at the Still Hours and change Controls in Settings. Check that the new mode takes effect at the doorstep without a renderer warning. The browser run returned to the expected coordinates.
- Run `tools/probes/probe-rest.js` in a disposable profile using the project harness. It stages a resident at a suitable door. In Chromium, the seated resident turned 0.76 radians toward a visitor, the sleeper never tracked them, and the bench test recorded 18 distinct leg angles during sitting and 14 intermediate frames while rising. Returning to the gate cleared the family's offers.
- The six variants built and parsed in a temporary directory. Only the main build was playtested. Tests used headless Chromium with software WebGL, simulated Bluetooth devices and recorded frames. Windows packaging, physical phones and real heaters were outside this run.
