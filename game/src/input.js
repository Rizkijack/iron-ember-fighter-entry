// IRON & EMBER — keyboard mapping and deterministic frame inputs.
// One job: turn raw held keys into a per-frame intent object. No rendering, no rules.
(function (root) {
  'use strict';
  const IF = (root.IF = root.IF || {});

  // P1: A/D walk, W jump, S block, F light, G heavy, H special.
  // P2: arrows to move, Down block, comma/period/slash for light/heavy/special.
  const P1 = { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', light: 'KeyF', heavy: 'KeyG', special: 'KeyH' };
  const P2 = { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', light: 'Comma', heavy: 'Period', special: 'Slash' };

  function emptyIntent() {
    return { left: false, right: false, jump: false, block: false, light: false, heavy: false, special: false };
  }

  function createInput() {
    const held = Object.create(null);
    const pressedLight1 = [];
    const listeners = [];
    function onKeyDown(e) {
      if (!held[e.code]) {
        // edge-triggered attacks so a held key does not machine-gun
        if (e.code === P1.light) pressedLight1.push('p1-light');
        if (e.code === P1.heavy) pressedLight1.push('p1-heavy');
        if (e.code === P1.special) pressedLight1.push('p1-special');
        if (e.code === P2.light) pressedLight1.push('p2-light');
        if (e.code === P2.heavy) pressedLight1.push('p2-heavy');
        if (e.code === P2.special) pressedLight1.push('p2-special');
      }
      held[e.code] = true;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Slash'].indexOf(e.code) >= 0) e.preventDefault();
    }
    function onKeyUp(e) { held[e.code] = false; }
    if (root.addEventListener) {
      root.addEventListener('keydown', onKeyDown);
      root.addEventListener('keyup', onKeyUp);
    }
    function read(map, who) {
      const it = emptyIntent();
      it.left = !!held[map.left];
      it.right = !!held[map.right];
      it.jump = !!held[map.jump];
      it.block = !!held[map.block];
      // attacks are consumed once per read
      for (let i = 0; i < pressedLight1.length; i++) {
        const tag = pressedLight1[i];
        if (tag === who + '-light') it.light = true;
        if (tag === who + '-heavy') it.heavy = true;
        if (tag === who + '-special') it.special = true;
      }
      return it;
    }
    function sample() {
      const p1 = read(P1, 'p1');
      const p2 = read(P2, 'p2');
      pressedLight1.length = 0;
      return { p1, p2 };
    }
    return { sample, held, emptyIntent, destroy() {
      for (const l of listeners) { try { root.removeEventListener(l[0], l[1]); } catch (_) {} }
    } };
  }

  // A scripted intent provider used by staged, deterministic screenshots.
  function scripted(frames) {
    let f = 0;
    const blank = { p1: emptyIntent(), p2: emptyIntent() };
    return function next() {
      const row = frames[Math.min(f, frames.length - 1)] || blank;
      f++;
      return row;
    };
  }

  IF.Input = { createInput, emptyIntent, scripted, P1, P2 };
})(typeof window !== 'undefined' ? window : globalThis);
