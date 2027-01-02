// Verifies the hand-authored market dressing table.  It deliberately reports
// the requested coordinates exactly; unlike offRoad(), it must never move a
// fixture to a nearby location behind the author's back.
//
//   app/node_modules/.bin/electron tools/harness app/renderer/index.html \
//     tools/probes/probe-authored-market.js 20 <shotsDir>
(async () => {
  const E = window.EMBER, wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  await wait(2200);
  const M = E.market;
  const stalls = (M && Array.isArray(M.stalls) ? M.stalls : []).map((s, i) => ({
    name: s.name || s.kind || ('stall-' + i), x: s.x, z: s.z, ry: s.ry || 0, stall: true
  }));
  if (M && M.hearth) stalls.push({ name: 'hearth', x: M.hearth.x, z: M.hearth.z, ry: 0, stall: false });
  if (M && M.well) stalls.push({ name: 'well', x: M.well.x, z: M.well.z, ry: 0, stall: false });
  const halfW = 2.35, back = 1.55, front = 1.65;
  const footprintOnRoad = (x, z, ry) => {
    const co = Math.cos(ry), si = Math.sin(ry);
    for (const [lx, lz] of [[0, 0], [-halfW, -back], [halfW, -back], [-halfW, front], [halfW, front]]) {
      const px = x + lx * co + lz * si, pz = z - lx * si + lz * co;
      if (E.onRoad(px, pz, .25)) return true;
    }
    return false;
  };
  const checks = stalls.map(({ name, x, z, ry, stall }) => ({
    name, at: [+x.toFixed(2), +z.toFixed(2)], roadAtCentre: E.onRoad(x, z, .25),
    stallFootprintTouchesRoad: stall ? footprintOnRoad(x, z, ry) : E.onRoad(x, z, .25),
    blocked: E.colliders.some(c => E.parts.colliderContains(c, x, z, 1.1))
  }));
  const face = (x, z, tx, tz) => Math.atan2(-(tx - x), -(tz - z));
  return {
    revision: E.diagnostics().revision,
    skipped: M && M.built ? M.built.skipped : null,
    checks,
    shots: [
      {name: 'market-authored-overview', x: 0, z: 146, yaw: face(0, 146, 0, 108), pitch: -.15},
      {name: 'market-authored-west', x: -42, z: 108, yaw: face(-42, 108, 0, 108), pitch: -.08},
      {name: 'market-authored-east', x: 42, z: 108, yaw: face(42, 108, 0, 108), pitch: -.08}
    ]
  };
})()
