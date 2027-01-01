// Run with tools/harness on a fresh profile. Exercise the real frame loop,
// including the change of watch, without waiting an entire night.
(async () => {
  const frame = () => new Promise(requestAnimationFrame);
  const check = (condition, what) => { if (!condition) throw new Error(what); };
  while (!window.EMBER?.cells) await frame();
  const E = window.EMBER, C = E.cells;
  E.setPixel(.45);
  E.setWatch('still');
  await frame();
  const rec = C.doors.find(r => !r.residents?.length && !r.cell.trade && C.folk(r).length === 3);
  C.knock(rec);
  E.parts.syncInterior();
  const family = rec.cell.folk;
  const asleep = family.find(f => f.pose === 'lie'), sitter = family.find(f => f.pose === 'sit');
  const angle = sitter.g.rotation.y + .8;
  E.player.x = sitter.g.position.x + 1.6 * Math.sin(angle);
  E.player.z = sitter.g.position.z + 1.6 * Math.cos(angle);
  const samples = new Set();
  for (let i = 0; i < 12; i++) {
    await frame();
    samples.add(asleep.parts.leftArm.rotation.x);
    check(asleep.parts.headPivot.rotation.y === 0, 'sleeper tracked visitor');
  }
  const gaze = sitter.parts.headPivot.rotation.y;
  check(samples.size > 1 && gaze > 0 && gaze <= .96, 'no breathing or wrong gaze');
  document.getElementById('unstuckBtn').click();
  check(family.every(f => !f.offer && !f.g.visible), 'household left active after return to gate');

  // Put one ordinary resident just inside a door with a clear bench.
  const npc = E.villagers.find(n => n.doorway && !n.dwelling && !n.shop && !n.referenceBuild &&
    !n.atHome && !n.outing && !n.stay && !n.activityAnchor && n.parts?.leftKnee);
  const step = Math.max(.55, (npc.kitHip || .9) * npc.g.scale.y * .55);
  const seat = C.benches.find(s => !s.taken &&
    !E.parts.colliderBlocked(s.x + step * Math.sin(s.ry), s.z + step * Math.cos(s.ry), .24));
  npc.doorway = [seat.x, seat.z];
  npc.indoors = true;
  npc.g.visible = false;
  E.setWatch('ember');
  for (let i = 0; i < 8 && !npc.benchSeat; i++) await frame();
  check(npc.benchSeat, 'no seat taken');
  const bench = npc.benchSeat, angles = new Set();
  for (let i = 0; i < 240 && npc.benchProgress < 1; i++) {
    await frame();
    angles.add(npc.parts.leftLeg.rotation.x);
  }
  check(angles.size > 2 && npc.benchProgress === 1, 'sit cut short');
  bench.until = 0;
  npc.talking = true;
  await frame();
  check(npc.benchProgress === 1, 'stood during conversation');
  npc.talking = false;
  let rising = 0;
  for (let i = 0; i < 240 && npc.benchSeat; i++) {
    await frame();
    if (npc.benchProgress > 0 && npc.benchProgress < 1) rising++;
  }
  check(rising > 1 && !npc.indoors && !bench.taken && !npc.homePoseDrop, 'failed to rise');
  check(Math.hypot(npc.g.position.x - bench.x, npc.g.position.z - bench.z) < 1, 'jumped back to door');
  return {gaze, breaths: samples.size, sittingFrames: angles.size, risingFrames: rising, name: npc.name};
})()
