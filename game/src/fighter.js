// IRON & EMBER — one fighter's state machine, movement and collision geometry.
// One job: advance a single fighter by one frame given an intent and the opponent's position.
// v2: hurtbox, hitbox and knockback all derive from RULES.scale so the enlarged
// artwork and the rules agree on where a blow actually lands.
(function (root) {
  'use strict';
  const IF = (root.IF = root.IF || {});
  const { RULES } = IF.CONFIG;
  const S = RULES.scale;

  const STATES = { IDLE: 'idle', WALK: 'walk', JUMP: 'jump', ATTACK: 'attack', BLOCK: 'block', HITSTUN: 'hitstun', KO: 'ko' };

  class Fighter {
    constructor(def, side) {
      this.def = def;
      this.side = side;                 // 'p1' starts on the left, 'p2' on the right
      this.reset(side === 'p1' ? RULES.startLeft : RULES.startRight);
    }

    reset(x) {
      this.x = x;
      this.y = RULES.groundY;
      this.vy = 0;
      this.facing = this.side === 'p1' ? 1 : -1;
      this.hp = 100;
      this.state = STATES.IDLE;
      this.frame = 0;                   // frames in current state
      this.attack = null;               // { move, name, t }
      this.hitstun = 0;
      this.blockstun = 0;
      this.hitThisSwing = false;
      this.combo = 0;
      this.flash = 0;
      this.walkDir = 0;
      this.landed = true;
    }

    get isDown() { return this.state === STATES.KO || this.hp <= 0; }
    get canAct() {
      return this.state === STATES.IDLE || this.state === STATES.WALK || this.state === STATES.BLOCK;
    }

    hurtbox() {
      const w = (this.def.id === 'iron' ? 46 : 36) * S;
      const h = (this.def.id === 'iron' ? 126 : 132) * S;
      return { x: this.x - w / 2, y: this.y - h, w, h };
    }

    hitbox() {
      if (this.state !== STATES.ATTACK || !this.attack) return null;
      const m = this.attack.move;
      if (this.attack.t < m.startup || this.attack.t >= m.startup + m.active) return null;
      const reach = m.reach * S;
      const h = 30 * S;
      const x = this.facing === 1 ? this.x + 20 * S : this.x - 20 * S - reach;
      return { x, y: this.y - 82 * S, w: reach, h };
    }

    startAttack(kind) {
      const move = this.def.moves[kind];
      if (!move || !this.canAct) return false;
      this.state = STATES.ATTACK;
      this.attack = { move, name: move.name, t: 0, kind };
      this.hitThisSwing = false;
      return true;
    }

    takeHit(move, fromX, blocked) {
      const scaled = Math.max(RULES.minDamage, Math.round(move.damage * Math.pow(RULES.comboScaling, this.combo)));
      this.combo++;
      this.hp = Math.max(0, this.hp - (blocked ? Math.max(1, Math.round(scaled * 0.25)) : scaled));
      this.flash = blocked ? 5 : 9;
      const dir = this.x >= fromX ? 1 : -1;
      if (blocked) {
        this.blockstun = move.blockstun;
        this.x += dir * move.push * S * 0.4;
      } else {
        this.state = STATES.HITSTUN;
        this.hitstun = move.hitstun;
        this.frame = 0;
        this.x += dir * move.push * S;
      }
      if (this.hp <= 0) {
        this.state = STATES.KO;
        this.hitstun = 0;
        this.vy = -12;
        this.facing = -dir;
      }
      this.x = Math.max(60, Math.min(RULES.stageWidth - 60, this.x));
      return scaled;
    }

    step(intent, oppX) {
      if (this.flash > 0) this.flash--;
      if (this.isDown) {
        this.y += this.vy;
        this.vy += RULES.gravity;
        if (this.y > RULES.groundY) { this.y = RULES.groundY; this.vy = 0; }
        this.frame++;
        return;
      }

      // face the opponent whenever grounded and free
      if (this.canAct && Math.abs(oppX - this.x) > 4) this.facing = oppX > this.x ? 1 : -1;

      if (this.hitstun > 0) {
        this.hitstun--;
        this.frame++;
        if (this.hitstun === 0 && !this.isDown) { this.state = STATES.IDLE; this.frame = 0; this.combo = 0; }
        return;
      }
      if (this.blockstun > 0) {
        this.blockstun--;
        this.frame++;
        this.state = STATES.BLOCK;
        return;
      }

      if (this.state === STATES.ATTACK) {
        this.attack.t++;
        const m = this.attack.move;
        if (this.attack.t >= m.startup + m.active + m.recovery) {
          this.state = STATES.IDLE; this.attack = null; this.frame = 0;
        } else {
          this.frame++;
          return; // committed: no movement or blocking mid-swing
        }
      }

      // jump physics (works from any non-attack state)
      if (!this.landed || (this.canAct && intent.jump && this.y >= RULES.groundY)) {
        if (this.landed && intent.jump) { this.vy = this.def.jumpVel; this.landed = false; }
      }
      if (!this.landed) {
        this.y += this.vy;
        this.vy += RULES.gravity;
        if (this.y >= RULES.groundY) { this.y = RULES.groundY; this.vy = 0; this.landed = true; }
      }

      if (!this.canAct) { this.frame++; return; }

      if (intent.special && this.startAttack('special')) return;
      if (intent.heavy && this.startAttack('heavy')) return;
      if (intent.light && this.startAttack('light')) return;

      if (intent.block) { this.state = STATES.BLOCK; this.walkDir = 0; this.frame++; return; }

      const dir = (intent.right ? 1 : 0) - (intent.left ? 1 : 0);
      this.walkDir = dir;
      if (dir !== 0) {
        this.state = STATES.WALK;
        this.x += dir * this.def.speed;
      } else if (this.landed) {
        this.state = STATES.IDLE;
      }
      this.x = Math.max(60, Math.min(RULES.stageWidth - 60, this.x));
      this.frame++;
    }
  }

  IF.Fighter = Fighter;
  IF.STATES = STATES;
})(typeof window !== 'undefined' ? window : globalThis);
