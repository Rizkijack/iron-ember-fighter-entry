// IRON & EMBER — match flow: hit detection, hitstop, rounds, best-of-three and results.
// One job: advance the whole match by one frame and emit visible events for the renderer.
// v2: starting spacing and body separation follow the enlarged scale, and every
// hit event carries the move name so the HUD can show what connected.
(function (root) {
  'use strict';
  const IF = (root.IF = root.IF || {});
  const { FIGHTERS, RULES } = IF.CONFIG;
  const { Fighter, STATES } = IF;

  function rectsOverlap(a, b) {
    return a && b && a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  class Match {
    constructor() {
      this.p1 = new Fighter(FIGHTERS.iron, 'p1');
      this.p2 = new Fighter(FIGHTERS.ember, 'p2');
      this.wins = { p1: 0, p2: 0 };
      this.roundNo = 1;
      this.timer = RULES.roundFrames;
      this.phase = 'intro';           // intro | fight | ko | over
      this.phaseFrame = 0;
      this.hitStop = 0;
      this.events = [];               // transient: sparks, damage numbers, banners
      this.lastResult = null;
      this.champion = null;
      this.pendingOver = null;
      this.lastMove = null;
      this.resetPositions();
    }

    resetPositions() {
      this.p1.x = RULES.startLeft;
      this.p2.x = RULES.startRight;
      this.hitStop = 0;
      this.events.length = 0;
    }

    startRound() {
      this.p1.reset(RULES.startLeft);
      this.p2.reset(RULES.startRight);
      this.timer = RULES.roundFrames;
      this.phase = 'intro';
      this.phaseFrame = 0;
      this.resetPositions();
    }

    emit(type, data) { this.events.push(Object.assign({ type, born: this.phaseFrame }, data)); }

    resolveHits(attacker, defender) {
      const hb = attacker.hitbox();
      const hurt = defender.hurtbox();
      if (!hb || attacker.hitThisSwing) return;
      if (!rectsOverlap(hb, hurt)) return;
      // a low block still guards highs and mids in this game; blocking must be held and grounded
      const blocked = defender.state === STATES.BLOCK && defender.landed;
      const move = attacker.attack.move;
      const dealt = defender.takeHit(move, attacker.x, blocked);
      attacker.hitThisSwing = true;
      const cx = (Math.max(hb.x, hurt.x) + Math.min(hb.x + hb.w, hurt.x + hurt.w)) / 2;
      const cy = Math.min(hb.y + hb.h * 0.5, hurt.y + hurt.h * 0.45);
      this.emit('hit', { x: cx, y: cy, blocked, dealt, tint: move.tint, by: attacker.side, move: move.name });
      this.lastMove = move.name;
      this.hitStop = blocked ? RULES.blockStopFrames : RULES.hitStopFrames;
    }

    finishRound(winner) {
      this.phase = 'ko';
      this.phaseFrame = 0;
      if (winner) this.wins[winner] = (this.wins[winner] || 0) + 1;
      this.lastResult = winner;
      this.emit('ko', { winner });
      if (winner && this.wins[winner] >= RULES.roundsToWin) this.pendingOver = winner;
    }

    step(intents) {
      this.phaseFrame++;
      // expire short-lived visual events
      for (let i = this.events.length - 1; i >= 0; i--) {
        if (this.phaseFrame - this.events[i].born > 44) this.events.splice(i, 1);
      }

      if (this.hitStop > 0) { this.hitStop--; return; }

      if (this.phase === 'intro') {
        if (this.phaseFrame > 96) { this.phase = 'fight'; this.phaseFrame = 0; }
        return;
      }
      if (this.phase === 'ko') {
        this.p1.step(IF.Input.emptyIntent(), this.p2.x);
        this.p2.step(IF.Input.emptyIntent(), this.p1.x);
        if (this.phaseFrame > 120) {
          if (this.pendingOver) { this.phase = 'over'; this.phaseFrame = 0; this.champion = this.pendingOver; }
          else { this.startRound(); this.roundNo++; }
        }
        return;
      }
      if (this.phase === 'over') {
        this.p1.step(IF.Input.emptyIntent(), this.p2.x);
        this.p2.step(IF.Input.emptyIntent(), this.p1.x);
        return;
      }

      // fight
      const i1 = intents.p1 || IF.Input.emptyIntent();
      const i2 = intents.p2 || IF.Input.emptyIntent();
      this.p1.step(i1, this.p2.x);
      this.p2.step(i2, this.p1.x);
      // push boxes apart so fighters never overlap
      const gap = Math.abs(this.p1.x - this.p2.x);
      if (gap < RULES.minGap) {
        const push = (RULES.minGap - gap) / 2;
        if (this.p1.x < this.p2.x) { this.p1.x -= push; this.p2.x += push; }
        else { this.p1.x += push; this.p2.x -= push; }
      }
      this.p1.x = Math.max(60, Math.min(RULES.stageWidth - 60, this.p1.x));
      this.p2.x = Math.max(60, Math.min(RULES.stageWidth - 60, this.p2.x));
      this.resolveHits(this.p1, this.p2);
      this.resolveHits(this.p2, this.p1);
      this.timer = Math.max(0, this.timer - 1);

      if (this.p2.isDown) this.finishRound('p1');
      else if (this.p1.isDown) this.finishRound('p2');
      else if (this.timer === 0) {
        const winner = this.p1.hp === this.p2.hp ? null : (this.p1.hp > this.p2.hp ? 'p1' : 'p2');
        this.finishRound(winner);
      }
    }
  }

  IF.Match = Match;
})(typeof window !== 'undefined' ? window : globalThis);
