// IRON & EMBER — boot, fixed-step game loop, restart flow and deterministic screenshot scenes.
// One job: own the canvas and the RAF loop; everything else lives in the other modules.
// v2: scenes use the lowered floor and the new reach values, and a separate ready
// flag is raised only after three settled paints so captures never catch a blank canvas.
(function (root) {
  'use strict';
  const IF = (root.IF = root.IF || {});
  const { RULES, FIGHTERS } = IF.CONFIG;
  const STATES = IF.STATES;

  function boot() {
    const canvas = document.getElementById('stage');
    const ctx = canvas.getContext('2d');
    canvas.width = RULES.stageWidth;
    canvas.height = RULES.stageHeight;
    const match = new IF.Match();
    const input = IF.Input.createInput();
    const params = new URLSearchParams(root.location.search);
    const shot = root.__FORCE_SHOT || params.get('shot');       // fight | hit | title | ko
    const stepMs = 1000 / RULES.fps;
    let acc = 0, last = 0, tick = 0;
    let title = shot === 'title';
    if (title) match.phase = 'fight'; // suppress the ROUND banner over the title card
    let painted = 0;

    function reset() {
      match.wins.p1 = 0; match.wins.p2 = 0; match.roundNo = 1;
      match.champion = null; match.pendingOver = null; match.lastResult = null;
      match.lastMove = null;
      match.startRound();
    }
    root.addEventListener('keydown', function (e) {
      if (e.code === 'Enter') title = false;
      if (e.code === 'KeyR' && match.phase === 'over') { reset(); title = false; }
    });

    // Stage a deterministic, rules-consistent scene for a screenshot.
    function stageScene(name) {
      match.phase = 'fight'; match.phaseFrame = 0; match.hitStop = 0;
      match.champion = null; match.pendingOver = null; match.lastMove = null;
      match.events.length = 0;
      match.timer = 2400;
      match.p1.y = RULES.groundY; match.p2.y = RULES.groundY;
      match.p1.vy = 0; match.p2.vy = 0;
      match.p1.landed = true; match.p2.landed = true;
      match.p1.hitstun = 0; match.p2.hitstun = 0;
      match.p1.blockstun = 0; match.p2.blockstun = 0;
      match.p1.flash = 0; match.p2.flash = 0;
      match.p1.hitThisSwing = false; match.p2.hitThisSwing = false;
      if (name === 'fight') {
        match.p1.hp = 82; match.p2.hp = 66;
        match.p1.x = 390; match.p2.x = 636;
        match.p1.facing = 1; match.p2.facing = -1;
        match.p1.state = STATES.ATTACK;
        match.p1.attack = { move: FIGHTERS.iron.moves.heavy, name: 'ANVIL', t: 14, kind: 'heavy' };
        match.p2.state = STATES.BLOCK;
        match.lastMove = 'ANVIL';
        match.wins.p1 = 1; match.wins.p2 = 0;
      } else if (name === 'hit') {
        match.p1.hp = 70; match.p2.hp = 38;
        match.p1.x = 430; match.p2.x = 590;
        match.p1.facing = 1; match.p2.facing = -1;
        match.p1.state = STATES.ATTACK;
        match.p1.attack = { move: FIGHTERS.iron.moves.special, name: 'FLYWHEEL', t: 20, kind: 'special' };
        match.p1.hitThisSwing = true;
        match.p2.state = STATES.HITSTUN; match.p2.hitstun = 18; match.p2.flash = 9;
        match.lastMove = 'FLYWHEEL';
        match.hitStop = 6;
        match.emit('hit', {
          x: 542, y: RULES.groundY - 82 * RULES.scale,
          blocked: false, dealt: 17, tint: '#ff8a2b', by: 'p1', move: 'FLYWHEEL',
        });
        match.wins.p1 = 1; match.wins.p2 = 1;
      } else if (name === 'ko') {
        match.p1.hp = 34; match.p2.hp = 0;
        match.p1.x = 470; match.p2.x = 650;
        match.p1.facing = 1; match.p2.facing = -1;
        match.p1.state = STATES.IDLE;
        match.p2.state = STATES.KO; match.p2.vy = 0;
        match.p2.y = RULES.groundY + 34; match.p2.landed = false;
        match.roundNo = 3;
        match.phase = 'over'; match.champion = 'p1'; match.lastResult = 'p1';
        match.lastMove = 'ANVIL';
        match.wins.p1 = 2; match.wins.p2 = 1;
      }
    }
    if (shot && shot !== 'title') stageScene(shot);

    function frame(now) {
      if (!last) last = now;
      acc += Math.min(now - last, 100);
      last = now;
      while (acc >= stepMs) {
        acc -= stepMs;
        tick++;
        if (!shot && !title) match.step(input.sample());
      }
      IF.Render.render(ctx, match, tick, { title: title });
      painted++;
      if (painted === 3) {
        root.__shotReady = true;
        root.__sceneReady = true;
      }
      root.requestAnimationFrame(frame);
    }
    root.requestAnimationFrame(frame);
    root.__game = { match, reset };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
