// IRON & EMBER — move tables and round rules.
// Pure data only: no DOM, no randomness. Reach is measured in LOCAL art units and
// multiplied by RULES.scale for world pixels; startup/active/recovery are 60 fps frames.
// v2: the whole stage was rebuilt at 1.86x, so every geometry number derives
// from one scale constant instead of being scattered through the drawing code.
(function (root) {
  'use strict';
  const IF = (root.IF = root.IF || {});

  const MOVE = (name, kind, reach, startup, active, recovery, damage, hitstun, blockstun, push, tint) => ({
    name, kind, reach, startup, active, recovery, damage, hitstun, blockstun, push, tint,
  });

  // Two original fighters: IRON is a heavy gearwork sentinel — slow, long reach, big damage.
  // EMBER is a flame dancer — fast, short reach, lower damage, safer recovery.
  const FIGHTERS = {
    iron: {
      id: 'iron',
      name: 'IRON',
      epithet: 'THE GEARWORK SENTINEL',
      color: '#5f86ae',
      light: '#a9c9e8',
      dark: '#1b2a3d',
      accent: '#f0a13a',
      core: '#ffcf6b',
      speed: 3.4,
      jumpVel: -16.5,
      weight: 1.25,
      moves: {
        light: MOVE('PISTON', 'mid', 70, 6, 3, 10, 6, 12, 5, 7, '#cfe4f5'),
        heavy: MOVE('ANVIL', 'mid', 98, 13, 4, 21, 14, 20, 9, 16, '#ffcf6b'),
        special: MOVE('FLYWHEEL', 'high', 148, 18, 6, 27, 20, 26, 12, 24, '#ff8a2b'),
      },
    },
    ember: {
      id: 'ember',
      name: 'EMBER',
      epithet: 'THE FLAME DANCER',
      color: '#e8502f',
      light: '#ff9a4d',
      dark: '#5a1518',
      accent: '#ffd166',
      core: '#fff0b8',
      speed: 4.9,
      jumpVel: -15.5,
      weight: 0.85,
      moves: {
        light: MOVE('CINDER', 'high', 58, 4, 3, 8, 5, 10, 4, 5, '#ffd8a8'),
        heavy: MOVE('ARC', 'mid', 84, 9, 4, 16, 11, 17, 8, 12, '#ff9a3c'),
        special: MOVE('PHOENIX', 'high', 120, 14, 8, 23, 17, 22, 10, 18, '#ff4d2e'),
      },
    },
  };

  const RULES = {
    fps: 60,
    roundFrames: 3600,          // 60 seconds
    roundsToWin: 2,             // best of three
    hitStopFrames: 7,           // freeze on a clean hit
    blockStopFrames: 4,
    gravity: 0.85,
    groundY: 520,               // floor lowered; fighters now fill the lower two thirds
    stageWidth: 1024,
    stageHeight: 576,
    scale: 1.86,                // one art-to-world scale for sprites, boxes, arcs and sparks
    startLeft: 330,
    startRight: 694,            // 364px gap: close enough to read, wide enough to dodge
    minGap: 92,                 // bodies must not overlap at the new size
    comboScaling: 0.88,
    minDamage: 2,
  };

  IF.CONFIG = { FIGHTERS, RULES, MOVE };
})(typeof window !== 'undefined' ? window : globalThis);
