// IRON & EMBER — all canvas drawing: stage, fighters, HUD, sparks and banners.
// One job: paint a deterministic frame from Match state. No rules, no randomness.
(function (root) {
  'use strict';
  const IF = (root.IF = root.IF || {});
  const { RULES } = IF.CONFIG;
  const STATES = IF.STATES;
  const W = RULES.stageWidth, H = RULES.stageHeight;

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }

  function drawStage(ctx, t) {
    // sky: cold indigo to warm horizon
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0b1026'); sky.addColorStop(0.55, '#1b1a3a'); sky.addColorStop(1, '#3a2233');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

    // moon with a soft halo
    ctx.save();
    ctx.shadowColor = 'rgba(200,220,255,0.55)'; ctx.shadowBlur = 60;
    ctx.fillStyle = '#e8eefc'; ctx.beginPath(); ctx.arc(786, 118, 44, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(11,16,38,0.5)'; ctx.beginPath(); ctx.arc(800, 106, 40, 0, Math.PI * 2); ctx.fill();

    // parallax skyline of stacks and tanks, pushed far back (low contrast, never fights sprites)
    const far = '#14152f';
    for (let i = 0; i < 13; i++) {
      const x = i * 84 - 20;
      const hgt = 70 + ((i * 37) % 90);
      ctx.fillStyle = far; ctx.fillRect(x, RULES.groundY - hgt, 60, hgt);
      // smokestack
      ctx.fillRect(x + 16, RULES.groundY - hgt - 46, 20, 46);
      // one lit window
      ctx.fillStyle = (i % 3 === 0) ? 'rgba(255,170,70,0.25)' : 'rgba(120,160,220,0.12)';
      ctx.fillRect(x + 12, RULES.groundY - hgt + 18, 10, 8);
    }

    // slow embers drifting up (deterministic sine paths, not random)
    ctx.fillStyle = 'rgba(255,150,60,0.35)';
    for (let i = 0; i < 18; i++) {
      const ex = (i * 71 + Math.sin(t * 0.02 + i) * 26) % W;
      const ey = H - ((t * (0.25 + (i % 5) * 0.07) + i * 43) % (H - 120));
      ctx.beginPath(); ctx.arc(ex, ey, 1.5 + (i % 3) * 0.6, 0, Math.PI * 2); ctx.fill();
    }

    // roof platform: rails, rivets, warm rim light from the furnace below
    ctx.fillStyle = '#0c0d18';
    ctx.fillRect(0, RULES.groundY, W, H - RULES.groundY);
    ctx.fillStyle = '#1a1c2b'; ctx.fillRect(0, RULES.groundY, W, 10);
    ctx.fillStyle = 'rgba(255,140,50,0.55)'; ctx.fillRect(0, RULES.groundY, W, 2);
    ctx.strokeStyle = 'rgba(150,170,210,0.10)'; ctx.lineWidth = 2;
    for (let x = 30; x < W; x += 66) {
      ctx.beginPath(); ctx.moveTo(x, RULES.groundY + 12); ctx.lineTo(x, H); ctx.stroke();
    }
    const glow = ctx.createLinearGradient(0, H, 0, RULES.groundY);
    glow.addColorStop(0, 'rgba(255,90,30,0.16)'); glow.addColorStop(1, 'rgba(255,90,30,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, RULES.groundY, W, H - RULES.groundY);
  }

  function ironPose(ctx, f, t) {
    const d = f.def;
    const x = f.x, y = f.y;
    const bob = f.state === 'idle' ? Math.sin(t * 0.09) * 2 : 0;
    const lean = f.facing;
    ctx.save(); ctx.translate(x, y + bob); ctx.scale(lean, 1);

    // knock-back tilt when hit / down
    if (f.state === STATES.HITSTUN) ctx.rotate(-0.10);
    if (f.state === STATES.KO) ctx.rotate(-1.15);

    // legs
    ctx.fillStyle = '#39485c';
    rr(ctx, -30, -44, 22, 44, 6); ctx.fill();
    rr(ctx, 8, -44, 22, 44, 6); ctx.fill();
    ctx.fillStyle = '#26313f';
    rr(ctx, -34, -10, 30, 12, 4); ctx.fill();
    rr(ctx, 6, -10, 30, 12, 4); ctx.fill();

    // torso: broad angular steel plate
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.moveTo(-34, -104); ctx.lineTo(34, -104); ctx.lineTo(40, -46); ctx.lineTo(-40, -46); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5c7b98';
    ctx.beginPath(); ctx.moveTo(-28, -100); ctx.lineTo(28, -100); ctx.lineTo(20, -54); ctx.lineTo(-20, -54); ctx.closePath(); ctx.fill();
    // glowing furnace core
    ctx.save(); ctx.shadowColor = d.core; ctx.shadowBlur = 22;
    ctx.fillStyle = d.core; ctx.beginPath(); ctx.arc(0, -76, 11 + Math.sin(t * 0.2) * 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#304255'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-30, -66); ctx.lineTo(30, -66); ctx.stroke();

    // gear shoulder + piston arm; extends during an attack
    let armExt = 0;
    if (f.state === STATES.ATTACK) {
      const m = f.attack.move;
      const p = f.attack.t < m.startup ? f.attack.t / m.startup : (f.attack.t < m.startup + m.active ? 1 : 0.5);
      armExt = p * (m.reach * 0.5);
    }
    ctx.fillStyle = '#8aa7c2';
    ctx.beginPath(); ctx.arc(30, -96, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#485d74';
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + t * 0.01;
      ctx.fillRect(30 + Math.cos(a) * 17 - 3, -96 + Math.sin(a) * 17 - 3, 6, 6);
    }
    ctx.strokeStyle = d.color; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(34, -92); ctx.lineTo(46 + armExt, -80); ctx.stroke();
    ctx.fillStyle = '#ffcf6b';
    ctx.beginPath(); ctx.arc(48 + armExt, -79, 9, 0, Math.PI * 2); ctx.fill();

    // head: small, set into the shoulders, single visor eye
    ctx.fillStyle = '#6f8aa5';
    rr(ctx, -14, -128, 28, 26, 6); ctx.fill();
    ctx.fillStyle = d.accent;
    rr(ctx, -2, -122, 16, 5, 2); ctx.fill();

    if (f.state === STATES.BLOCK) { ctx.strokeStyle = 'rgba(160,200,255,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -78, 58, -1.1, 1.1); ctx.stroke(); }
    ctx.restore();
  }

  function emberPose(ctx, f, t) {
    const d = f.def;
    const x = f.x, y = f.y;
    const bob = f.state === 'idle' ? Math.sin(t * 0.13) * 3 : 0;
    const lean = f.facing;
    ctx.save(); ctx.translate(x, y + bob); ctx.scale(lean, 1);
    if (f.state === STATES.HITSTUN) ctx.rotate(-0.12);
    if (f.state === STATES.KO) ctx.rotate(-1.2);

    // flowing scarf / flame tail behind
    ctx.strokeStyle = 'rgba(255,110,60,0.55)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, -92);
    for (let k = 1; k <= 4; k++) {
      ctx.lineTo(-6 - k * 16, -92 - Math.sin(t * 0.15 + k) * 12);
    }
    ctx.stroke();

    // legs in a dancer's stagger
    ctx.fillStyle = '#8e2f2a';
    rr(ctx, -20, -44, 13, 44, 5); ctx.fill();
    rr(ctx, 8, -44, 14, 44, 5); ctx.fill();
    ctx.fillStyle = '#5d1f1e';
    rr(ctx, -24, -10, 22, 11, 4); ctx.fill();
    rr(ctx, 6, -10, 24, 11, 4); ctx.fill();

    // slim curved torso
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.moveTo(-18, -100); ctx.quadraticCurveTo(6, -108, 20, -96);
    ctx.lineTo(14, -50); ctx.quadraticCurveTo(-4, -44, -16, -50); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.moveTo(-8, -94); ctx.lineTo(12, -92); ctx.lineTo(6, -58); ctx.lineTo(-6, -60); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.shadowColor = d.core; ctx.shadowBlur = 18;
    ctx.fillStyle = d.core; ctx.beginPath(); ctx.arc(2, -76, 7, 0, Math.PI * 2); ctx.fill(); ctx.restore();

    // arm extends with the attack, flame lash at the tip
    let armExt = 0;
    if (f.state === STATES.ATTACK) {
      const m = f.attack.move;
      const p = f.attack.t < m.startup ? f.attack.t / m.startup : (f.attack.t < m.startup + m.active ? 1 : 0.4);
      armExt = p * (m.reach * 0.55);
    }
    ctx.strokeStyle = '#ff8a5c'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(12, -94); ctx.quadraticCurveTo(24, -86, 26 + armExt, -80); ctx.stroke();
    ctx.save(); ctx.shadowColor = '#ff5a2b'; ctx.shadowBlur = 24;
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(28 + armExt, -79, 10, 0, Math.PI * 2); ctx.fill(); ctx.restore();

    // head with swept flame hair
    ctx.fillStyle = '#ffcda0';
    ctx.beginPath(); ctx.arc(2, -112, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff5a2b';
    ctx.beginPath(); ctx.moveTo(-8, -118); ctx.quadraticCurveTo(4, -142, 16, -120);
    ctx.quadraticCurveTo(6, -128, -8, -118); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a1f14'; ctx.fillRect(4, -114, 8, 3);

    if (f.state === STATES.BLOCK) { ctx.strokeStyle = 'rgba(255,180,110,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -76, 52, -1.1, 1.1); ctx.stroke(); }
    ctx.restore();
  }

  function drawAttackArc(ctx, f) {
    if (f.state !== STATES.ATTACK || !f.attack) return;
    const m = f.attack.move;
    if (f.attack.t < m.startup || f.attack.t >= m.startup + m.active) return;
    ctx.save(); ctx.globalAlpha = 0.5;
    ctx.strokeStyle = m.tint; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(f.x, f.y - 78, m.reach * 0.62, f.facing === 1 ? -0.85 : Math.PI + 0.85, f.facing === 1 ? 0.85 : Math.PI - 0.85, f.facing === -1);
    ctx.stroke(); ctx.restore();
  }

  function drawSpark(ctx, ev, age) {
    const a = Math.max(0, 1 - age / 18);
    const x = ev.x, y = ev.y;
    ctx.save(); ctx.globalAlpha = a;
    ctx.strokeStyle = ev.blocked ? '#8fd0ff' : '#ffe08a';
    ctx.fillStyle = ev.blocked ? '#bfe6ff' : '#fff3c4';
    ctx.lineWidth = 3;
    for (let k = 0; k < 9; k++) {
      const ang = (k / 9) * Math.PI * 2 + age * 0.02;
      const r0 = 6, r1 = 18 + a * 22;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(ang) * r0, y + Math.sin(ang) * r0);
      ctx.lineTo(x + Math.cos(ang) * r1, y + Math.sin(ang) * r1);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x, y, 7 + a * 6, 0, Math.PI * 2); ctx.fill();
    if (!ev.blocked && ev.dealt) {
      ctx.font = 'bold 22px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#fff3c4'; ctx.fillText(String(ev.dealt), x, y - 30 - age);
    }
    ctx.restore();
  }

  function healthBar(ctx, f, x, y, w, align) {
    const pct = Math.max(0, f.hp) / 100;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; rr(ctx, x - 3, y - 3, w + 6, 24, 5); ctx.fill();
    ctx.fillStyle = '#3a1420'; rr(ctx, x, y, w, 18, 3); ctx.fill();
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, '#ff6b4a'); grad.addColorStop(1, '#ffd166');
    ctx.fillStyle = grad;
    const fw = w * pct;
    if (align === 'right') rr(ctx, x + w - fw, y, fw, 18, 3); else rr(ctx, x, y, fw, 18, 3);
    ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = align === 'right' ? 'right' : 'left';
    ctx.fillText(f.def.name, align === 'right' ? x + w : x, y - 7);
    ctx.restore();
  }

  function drawHUD(ctx, m) {
    healthBar(ctx, m.p1, 40, 44, 380, 'left');
    healthBar(ctx, m.p2, W - 420, 44, 380, 'right');
    // round pips
    for (let i = 0; i < RULES.roundsToWin; i++) {
      ctx.fillStyle = i < m.wins.p1 ? '#ffcf6b' : 'rgba(255,255,255,0.18)';
      ctx.beginPath(); ctx.arc(432 + i * 22, 53, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = i < m.wins.p2 ? '#ff6b4a' : 'rgba(255,255,255,0.18)';
      ctx.beginPath(); ctx.arc(W - 432 - i * 22, 53, 7, 0, Math.PI * 2); ctx.fill();
    }
    // timer
    const secs = Math.ceil(m.timer / RULES.fps);
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; rr(ctx, W / 2 - 40, 26, 80, 52, 8); ctx.fill();
    ctx.fillStyle = secs <= 10 ? '#ff6b4a' : '#eef3ff';
    ctx.font = 'bold 40px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(secs).padStart(2, '0'), W / 2, 53);
    ctx.textBaseline = 'alphabetic';
  }

  function banner(ctx, text, sub, y, color) {
    ctx.save(); ctx.textAlign = 'center';
    ctx.shadowColor = color; ctx.shadowBlur = 30;
    ctx.fillStyle = color; ctx.font = 'bold 78px system-ui, sans-serif';
    ctx.fillText(text, W / 2, y);
    ctx.shadowBlur = 0;
    if (sub) { ctx.fillStyle = '#eef3ff'; ctx.font = 'bold 22px system-ui, sans-serif'; ctx.fillText(sub, W / 2, y + 40); }
    ctx.restore();
  }

  function drawTitle(ctx, t) {
    ctx.save();
    ctx.fillStyle = 'rgba(6,8,20,0.55)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.save(); ctx.shadowColor = '#ff7a3c'; ctx.shadowBlur = 34;
    ctx.fillStyle = '#fff3e0'; ctx.font = 'bold 92px system-ui, sans-serif';
    ctx.fillText('IRON & EMBER', W / 2, 210);
    ctx.restore();
    ctx.fillStyle = '#ffcf6b'; ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('TWO FIGHTERS. ONE ROOFTOP. NO MERCY.', W / 2, 252);

    ctx.fillStyle = '#cfe0f5'; ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('P1  A/D move   W jump   S block   F/G/H  light / heavy / special', W / 2, 470);
    ctx.fillText('P2  \u2190/\u2192 move   \u2191 jump   \u2193 block   , / . / /  light / heavy / special', W / 2, 498);
    ctx.fillStyle = Math.floor(t / 30) % 2 ? '#fff3c4' : '#ff9a3c';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('PRESS ENTER TO FIGHT', W / 2, 546);
    ctx.restore();
  }

  function render(ctx, m, t, opts) {
    opts = opts || {};
    const shake = m.hitStop > 0 ? 4 : 0;
    ctx.save();
    ctx.translate(shake ? (t % 2 ? 3 : -3) : 0, shake ? (t % 3 ? 2 : -2) : 0);
    drawStage(ctx, t);
    drawAttackArc(ctx, m.p1);
    drawAttackArc(ctx, m.p2);
    emberPose(ctx, m.p2, t);
    ironPose(ctx, m.p1, t);
    for (const ev of m.events) if (ev.type === 'hit') drawSpark(ctx, ev, m.phaseFrame - ev.born);
    ctx.restore();

    drawHUD(ctx, m);

    if (m.phase === 'intro') {
      ctx.save(); ctx.fillStyle = 'rgba(6,8,20,0.35)'; ctx.fillRect(0, 0, W, H); ctx.restore();
      banner(ctx, 'ROUND ' + m.roundNo, 'FIGHT!', H / 2 + 10, '#fff3c4');
    } else if (m.phase === 'ko') {
      ctx.save(); ctx.fillStyle = 'rgba(6,8,20,0.45)'; ctx.fillRect(0, 0, W, H); ctx.restore();
      banner(ctx, 'K.O.', m.lastResult ? (m.lastResult === 'p1' ? 'IRON TAKES THE ROUND' : 'EMBER TAKES THE ROUND') : 'DOUBLE K.O.', H / 2 + 6, '#ff7a3c');
    } else if (m.phase === 'over') {
      ctx.save(); ctx.fillStyle = 'rgba(6,8,20,0.62)'; ctx.fillRect(0, 0, W, H); ctx.restore();
      const champ = m.champion === 'p1' ? 'IRON WINS' : 'EMBER WINS';
      banner(ctx, champ, 'PRESS R TO REMATCH', H / 2, m.champion === 'p1' ? '#ffcf6b' : '#ff6b4a');
    }
    if (opts.title) drawTitle(ctx, t);
  }

  IF.Render = { render, drawStage, ironPose, emberPose, drawHUD, drawTitle };
})(typeof window !== 'undefined' ? window : globalThis);
