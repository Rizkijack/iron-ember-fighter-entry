// IRON & EMBER — boot, fixed-step game loop, restart flow and deterministic screenshot scenes.
// One job: own the canvas and the RAF loop; everything else lives in the other modules.
(function (root) {
  'use strict';
  const IF = (root.IF = root.IF || {});
  const { RULES } = IF.CONFIG;
  const STATES = IF.STATES;

  function boot() {
    const canvas = document.getElementById('stage');
    const ctx = canvas.getContext('2d');
    canvas.width = RULES.stageWidth;
    canvas.height = RULES.stageHeight;
    const match = new IF.Match();
    const input = IF.Input.createInput();
    const params = new URLSearchParams(root.location.search);
    // The capture harness forces a scene with __FORCE_SHOT; normal play uses the URL.
    const shot = root.__FORCE_SHOT || params.get('shot');       // title | fight | hit | ko
    const stepMs = 1000 / RULES.fps;
    let acc = 0, last = 0, tick = 0;
    let title = shot === 'title';
    if (title) match.phase = 'fight'; // suppress the ROUND/FIGHT intro banner over the title card
    let painted = 0;

    function reset() {
      match.wins.p1 = 0; match.wins.p2 = 0; match.roundNo = 1;
      match.champion = null; match.pendingOver = null; match.lastResult = null;
      match.startRound();
    }
    root.addEventListener('keydown', function (e) {
      if (e.code === 'Enter') title = false;
      if (e.code === 'KeyR' && match.phase === 'over') { reset(); title = false; }
    });

    // Stage a deterministic, rules-consistent scene for a screenshot.
    function stageScene(name) {
      match.phase = 'fight'; match.phaseFrame = 0; match.hitStop = 0;
      match.champion = null; match.pendingOver = null; match.events.length = 0;
      match.timer = 2400;
      if (name === 'fight') {
        match.p1.hp = 78; match.p2.hp = 63;
        match.p1.x = 430; match.p2.x = 660;
        match.p1.facing = 1; match.p2.facing = -1;
        match.p1.state = STATES.ATTACK; match.p1.attack = { move: IF.CONFIG.FIGHTERS.iron.moves.heavy, name: 'ANVIL', t: 15, kind: 'heavy' };
        match.p2.state = STATES.WALK; match.p2.walkDir = -1;
        match.wins.p1 = 1; match.wins.p2 = 0;
      } else if (name === 'hit') {
        match.p1.hp = 72; match.p2.hp = 41;
        match.p1.x = 470; match.p2.x = 600;
        match.p1.facing = 1; match.p2.facing = -1;
        match.p2.state = STATES.HITSTUN; match.p2.hitstun = 16; match.p2.flash = 8;
        match.hitStop = 5;
        match.emit('hit', { x: 556, y: RULES.groundY - 78, blocked: false, dealt: 14, tint: '#ffcf6b', by: 'p1' });
        match.wins.p1 = 1; match.wins.p2 = 1;
      } else if (name === 'ko') {
        match.p1.hp = 34; match.p2.hp = 0;
        match.p1.x = 520; match.p2.x = 690;
        match.p1.facing = 1; match.p2.facing = -1;
        match.p2.state = STATES.KO; match.p2.vy = 0; match.p2.y = RULES.groundY + 30;
        match.phase = 'over'; match.champion = 'p1'; match.lastResult = 'p1';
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
        if (!shot) {
          if (!title) match.step(input.sample());
        }
      }
      IF.Render.render(ctx, match, shot ? tick : tick, { title: title });
      painted++;
      if (shot && painted === 3) root.__shotReady = true; // settled after two paints
      root.requestAnimationFrame(frame);
    }
    root.requestAnimationFrame(frame);
    root.__game = { match, reset };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
