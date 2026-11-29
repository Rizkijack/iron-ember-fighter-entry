// IRON & EMBER — move tables and round rules.
// Pure data only: no DOM, no randomness. Reach is pixels from a fighter's centre;
// startup/active/recovery are 60 fps frames. Recovery is the window you can be punished in.
(function (root) {
  'use strict';
  const IF = (root.IF = root.IF || {});

  // Two original fighters. IRON is a heavy gearwork sentinel: slow, long reach, big damage.
  // EMBER is a flame dancer: fast, short reach, lower damage, safer recovery.
  const MOVE = (name, kind, reach, startup, active, recovery, damage, hitstun, blockstun, push, tint) => ({
    name, kind, reach, startup, active, recovery, damage, hitstun, blockstun, push, tint,
  });

  const FIGHTERS = {
    iron: {
      id: 'iron',
      name: 'IRON',
      epithet: 'THE GEARWORK SENTINEL',
      color: '#7fa6c9',
      accent: '#f0a13a',
      core: '#ffcf6b',
      speed: 3.1,
      jumpVel: -13,
      weight: 1.25,
      moves: {
        light: MOVE('PISTON', 'mid', 70, 6, 3, 9, 6, 12, 5, 6, '#cfe4f5'),
        heavy: MOVE('ANVIL', 'mid', 98, 13, 4, 20, 14, 20, 9, 14, '#ffcf6b'),
        special: MOVE('FLYWHEEL', 'mid', 148, 18, 6, 26, 20, 26, 12, 22, '#ff8a2b'),
      },
    },
    ember: {
      id: 'ember',
      name: 'EMBER',
      epithet: 'THE FLAME DANCER',
      color: '#ff6b4a',
      accent: '#ffd166',
      core: '#fff0b8',
      speed: 4.4,
      jumpVel: -11.5,
      weight: 0.85,
      moves: {
        light: MOVE('CINDER', 'high', 58, 4, 3, 7, 5, 10, 4, 4, '#ffd8a8'),
        heavy: MOVE('ARC', 'mid', 84, 9, 4, 15, 11, 17, 8, 10, '#ff9a3c'),
        special: MOVE('PHOENIX', 'high', 120, 14, 8, 22, 17, 22, 10, 16, '#ff4d2e'),
      },
    },
  };

  const RULES = {
    fps: 60,
    roundFrames: 3600,          // 60 seconds
    roundsToWin: 2,             // best of three
    hitStopFrames: 6,           // freeze on a clean hit
    blockStopFrames: 3,
    gravity: 0.7,
    groundY: 470,
    stageWidth: 1024,
    stageHeight: 576,
    startGap: 300,
    comboScaling: 0.88,
    minDamage: 2,
  };

  IF.CONFIG = { FIGHTERS, RULES, MOVE };
})(typeof window !== 'undefined' ? window : globalThis);
