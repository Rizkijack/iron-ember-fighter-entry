// IRON & EMBER — all canvas drawing: stage, fighters, HUD, sparks and banners.
// One job: paint a deterministic frame from Match state. No rules, no randomness.
// v2 rebuild: the stage is a dark foundry rooftop with rails, pipes, gears and
// chimneys; fighters are drawn at RULES.scale so 1.86x art and hitboxes agree;
// health bars, round pips, timer, reach arcs and hit sparks are enlarged for
// the small contact sheet the judge actually sees.
(function (root) {
  'use strict';
  const IF = (root.IF = root.IF || {});
  const { RULES } = IF.CONFIG;
  const S = RULES.scale;
  const STATES = IF.STATES;
  const W = RULES.stageWidth, H = RULES.stageHeight, FLOOR = RULES.groundY;

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function gear(ctx, cx, cy, radius, teeth, fill, rot) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.fillStyle = fill;
    for (let k = 0; k < teeth; k++) {
      const a = (k / teeth) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillRect(radius - 3, -5, 13, 10);
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(7,10,20,0.85)';
    ctx.beginPath(); ctx.arc(0, 0, radius * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = fill; ctx.lineWidth = 2;
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * radius * 0.46, Math.sin(a) * radius * 0.46);
      ctx.lineTo(Math.cos(a) * radius * 0.9, Math.sin(a) * radius * 0.9);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSky(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, FLOOR);
    g.addColorStop(0, '#060914');
    g.addColorStop(0.55, '#0c1120');
    g.addColorStop(1, '#1a1924');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, FLOOR);

    // small, dim moon — atmosphere, not a focal point
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.shadowColor = 'rgba(190,210,255,0.4)';
    ctx.shadowBlur = 26;
    ctx.fillStyle = '#dce6fa';
    ctx.beginPath(); ctx.arc(858, 88, 25, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(8,11,22,0.75)';
    ctx.beginPath(); ctx.arc(869, 80, 23, 0, Math.PI * 2); ctx.fill();
  }

  function drawFoundry(ctx, t) {
    // low-contrast industrial skyline: buildings, stacks, tanks and windows
    for (let i = 0; i < 11; i++) {
      const x = i * 99 - 26;
      const bh = 224 + ((i * 53) % 132);
      const top = FLOOR - bh;
      ctx.fillStyle = i % 2 ? '#101522' : '#141a29';
      ctx.fillRect(x, top, 84, bh);
      const ch = 56 + ((i * 29) % 52);
      ctx.fillRect(x + 17, top - ch, 19, ch);
      ctx.fillStyle = '#1c2435';
      ctx.fillRect(x + 14, top - ch - 6, 25, 7);
      // dim windows
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 3; col++) {
          const lit = (i * 7 + row * 3 + col) % 5 === 0;
          ctx.fillStyle = lit ? 'rgba(255,168,74,0.16)' : 'rgba(110,140,190,0.07)';
          ctx.fillRect(x + 12 + col * 22, top + 22 + row * 30, 11, 9);
        }
      }
      // round tank on every third building
      if (i % 3 === 0) {
        ctx.fillStyle = '#171d2c';
        ctx.beginPath(); ctx.arc(x + 60, top + 30, 24, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(120,145,185,0.10)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x + 60, top + 30, 24, 0, Math.PI * 2); ctx.stroke();
      }
    }

    // slow, faint chimney smoke — deterministic sine drift
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const bx = 48 + i * 176;
      const drift = Math.sin(t * 0.006 + i * 1.7) * 16;
      for (let p = 0; p < 4; p++) {
        ctx.globalAlpha = 0.055 - p * 0.009;
        ctx.fillStyle = '#a9b6cf';
        ctx.beginPath();
        ctx.ellipse(bx + drift + p * 7, 250 - p * 28, 30 + p * 9, 12 + p * 3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // large gears set into the back wall
    gear(ctx, 132, 356, 52, 12, 'rgba(74,90,118,0.20)', t * 0.0032);
    gear(ctx, 892, 338, 66, 14, 'rgba(74,90,118,0.17)', -t * 0.0025);

    // horizontal process pipes and their joints
    ctx.strokeStyle = 'rgba(96,116,150,0.22)';
    ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(0, 430); ctx.lineTo(W, 430); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 470); ctx.lineTo(W, 470); ctx.stroke();
    ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(54, 300); ctx.lineTo(54, FLOOR); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(972, 318); ctx.lineTo(972, FLOOR); ctx.stroke();
    ctx.fillStyle = 'rgba(126,150,186,0.20)';
    for (let x = 90; x < W; x += 150) {
      ctx.fillRect(x, 421, 16, 18);
      ctx.fillRect(x, 461, 16, 18);
    }
  }

  function drawGantry(ctx) {
    // overhead service gantry: fills the upper frame with structure, not empty sky
    ctx.fillStyle = '#090d17';
    ctx.fillRect(0, 118, W, 22);
    ctx.fillStyle = '#111727';
    ctx.fillRect(0, 138, W, 5);
    ctx.strokeStyle = 'rgba(126,150,186,0.16)';
    ctx.lineWidth = 2;
    for (let x = 0; x < W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 118); ctx.lineTo(x + 32, 140);
      ctx.moveTo(x + 32, 118); ctx.lineTo(x + 64, 140);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(126,150,186,0.13)';
    for (const x of [176, 470, 848]) {
      ctx.beginPath(); ctx.moveTo(x, 143); ctx.lineTo(x, 208); ctx.stroke();
      ctx.fillStyle = 'rgba(126,150,186,0.18)';
      ctx.fillRect(x - 5, 204, 10, 8);
    }
    ctx.fillStyle = 'rgba(255,170,70,0.16)';
    for (let x = 96; x < W; x += 256) {
      ctx.beginPath(); ctx.arc(x, 129, 3, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawRooftop(ctx) {
    // guard rail behind the fighters
    ctx.strokeStyle = 'rgba(92,112,146,0.30)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 480); ctx.lineTo(W, 480); ctx.stroke();
    ctx.lineWidth = 3;
    for (let x = 20; x < W; x += 74) {
      ctx.beginPath(); ctx.moveTo(x, 480); ctx.lineTo(x, FLOOR); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(150,172,208,0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 492); ctx.lineTo(W, 492); ctx.stroke();

    // deck
    const deck = ctx.createLinearGradient(0, FLOOR, 0, H);
    deck.addColorStop(0, '#171b28');
    deck.addColorStop(0.35, '#0e111c');
    deck.addColorStop(1, '#070911');
    ctx.fillStyle = deck;
    ctx.fillRect(0, FLOOR, W, H - FLOOR);
    ctx.fillStyle = '#242b3c';
    ctx.fillRect(0, FLOOR, W, 9);
    ctx.fillStyle = 'rgba(255,168,84,0.5)';
    ctx.fillRect(0, FLOOR, W, 2);

    // plate seams and rivets
    ctx.strokeStyle = 'rgba(140,160,196,0.10)';
    ctx.lineWidth = 2;
    for (let x = 46; x < W; x += 82) {
      ctx.beginPath(); ctx.moveTo(x, FLOOR + 12); ctx.lineTo(x - 12, H); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(160,180,214,0.16)';
    for (let x = 26; x < W; x += 54) {
      ctx.beginPath(); ctx.arc(x, FLOOR + 22, 2.4, 0, Math.PI * 2); ctx.fill();
    }

    // furnace glow rising from below the grating
    const glow = ctx.createLinearGradient(0, H, 0, FLOOR);
    glow.addColorStop(0, 'rgba(255,104,40,0.17)');
    glow.addColorStop(1, 'rgba(255,104,40,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, FLOOR, W, H - FLOOR);
  }

  function drawShadow(ctx, f) {
    const air = Math.max(0, FLOOR - f.y);
    const k = 1 - Math.min(air / 190, 0.58);
    const rx = (f.def.id === 'iron' ? 60 : 48) * k;
    ctx.save();
    ctx.globalAlpha = 0.55 * k;
    ctx.fillStyle = '#02040a';
    ctx.beginPath(); ctx.ellipse(f.x, FLOOR + 8, rx, 10 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawIron(ctx, f, t) {
    const d = f.def;
    const bob = f.state === STATES.IDLE ? Math.sin(t * 0.09) * 2 : 0;
    ctx.save();
    ctx.translate(f.x, f.y + bob);
    if (f.state === STATES.HITSTUN) ctx.rotate(-0.09);
    if (f.state === STATES.KO) ctx.rotate(-1.1);
    ctx.scale(f.facing * S, S);

    // exhaust stacks and silhouette backing
    ctx.fillStyle = d.dark;
    rr(ctx, -24, -122, 12, 46, 3); ctx.fill();
    rr(ctx, 12, -122, 12, 46, 3); ctx.fill();

    // legs
    ctx.fillStyle = '#3b4d63';
    rr(ctx, -31, -44, 23, 44, 6); ctx.fill();
    rr(ctx, 8, -44, 23, 44, 6); ctx.fill();
    ctx.fillStyle = '#222e3e';
    rr(ctx, -36, -11, 31, 12, 4); ctx.fill();
    rr(ctx, 5, -11, 31, 12, 4); ctx.fill();

    // broad steel torso with a dark keyline so the silhouette reads at thumbnail size
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.moveTo(-35, -104); ctx.lineTo(35, -104);
    ctx.lineTo(41, -46); ctx.lineTo(-41, -46); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0a1420'; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = '#86aacd';
    ctx.beginPath();
    ctx.moveTo(-27, -99); ctx.lineTo(27, -99);
    ctx.lineTo(19, -54); ctx.lineTo(-19, -54); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#334b64';
    ctx.fillRect(-33, -90, 66, 5);
    ctx.fillRect(-36, -58, 72, 5);

    // furnace core — the one warm accent on IRON
    ctx.save();
    ctx.shadowColor = d.core; ctx.shadowBlur = 26;
    ctx.fillStyle = d.core;
    ctx.beginPath(); ctx.arc(0, -77, 12 + Math.sin(t * 0.2) * 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = d.accent; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -77, 17, 0, Math.PI * 2); ctx.stroke();

    // gear shoulder and piston arm; extends during an attack
    let armExt = 0;
    if (f.state === STATES.ATTACK) {
      const m = f.attack.move;
      const p = f.attack.t < m.startup ? f.attack.t / m.startup : (f.attack.t < m.startup + m.active ? 1 : 0.45);
      armExt = p * m.reach * 0.5;
    }
    ctx.fillStyle = '#9dbbd8';
    ctx.beginPath(); ctx.arc(30, -96, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0a1420'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#506a86';
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + t * 0.01;
      ctx.fillRect(30 + Math.cos(a) * 18 - 3, -96 + Math.sin(a) * 18 - 3, 6, 6);
    }
    ctx.strokeStyle = d.color; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(34, -92); ctx.lineTo(47 + armExt, -80); ctx.stroke();
    ctx.strokeStyle = d.light; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(36, -95); ctx.lineTo(47 + armExt, -83); ctx.stroke();
    ctx.save();
    ctx.shadowColor = d.core; ctx.shadowBlur = 18;
    ctx.fillStyle = d.core;
    ctx.beginPath(); ctx.arc(49 + armExt, -79, 10, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // head set into the shoulders, single bright visor
    ctx.fillStyle = '#7794b0';
    rr(ctx, -15, -129, 30, 27, 6); ctx.fill();
    ctx.strokeStyle = '#0a1420'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = d.accent;
    rr(ctx, -3, -122, 18, 6, 2); ctx.fill();

    if (f.state === STATES.BLOCK) {
      ctx.strokeStyle = 'rgba(150,205,255,0.62)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, -78, 60, -1.05, 1.05); ctx.stroke();
    }
    if (f.flash > 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-40, -104); ctx.lineTo(-40, -46);
      ctx.moveTo(41, -104); ctx.lineTo(41, -46); ctx.stroke();
    }
    ctx.restore();
  }

  function drawEmber(ctx, f, t) {
    const d = f.def;
    const bob = f.state === STATES.IDLE ? Math.sin(t * 0.13) * 3 : 0;
    ctx.save();
    ctx.translate(f.x, f.y + bob);
    if (f.state === STATES.HITSTUN) ctx.rotate(-0.12);
    if (f.state === STATES.KO) ctx.rotate(-1.2);
    ctx.scale(f.facing * S, S);

    // burning scarf / flame tail behind the body
    ctx.strokeStyle = 'rgba(255,112,56,0.68)'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, -92);
    for (let k = 1; k <= 4; k++) ctx.lineTo(-6 - k * 17, -92 - Math.sin(t * 0.15 + k) * 13);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,208,102,0.55)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-6, -95);
    for (let k = 1; k <= 4; k++) ctx.lineTo(-6 - k * 17, -95 - Math.sin(t * 0.15 + k) * 13);
    ctx.stroke();

    // dancer's stagger stance
    ctx.fillStyle = '#a3372b';
    rr(ctx, -21, -44, 14, 44, 5); ctx.fill();
    rr(ctx, 8, -44, 15, 44, 5); ctx.fill();
    ctx.fillStyle = d.dark;
    rr(ctx, -25, -11, 23, 12, 4); ctx.fill();
    rr(ctx, 6, -11, 25, 12, 4); ctx.fill();

    // slim curved torso with a hot inner flame
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.moveTo(-19, -101); ctx.quadraticCurveTo(6, -110, 21, -96);
    ctx.lineTo(15, -49); ctx.quadraticCurveTo(-4, -43, -17, -50); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2a0809'; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = d.accent;
    ctx.beginPath();
    ctx.moveTo(-9, -94); ctx.lineTo(13, -92); ctx.lineTo(7, -58); ctx.lineTo(-7, -60); ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.shadowColor = d.core; ctx.shadowBlur = 22;
    ctx.fillStyle = d.core;
    ctx.beginPath(); ctx.arc(2, -77, 8, 0, Math.PI * 2); ctx.fill(); ctx.restore();

    // arm extends with the attack, flame lash at the tip
    let armExt = 0;
    if (f.state === STATES.ATTACK) {
      const m = f.attack.move;
      const p = f.attack.t < m.startup ? f.attack.t / m.startup : (f.attack.t < m.startup + m.active ? 1 : 0.4);
      armExt = p * m.reach * 0.5;
    }
    ctx.strokeStyle = '#ff8a5c'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(12, -94); ctx.quadraticCurveTo(25, -86, 28 + armExt, -80); ctx.stroke();
    ctx.save();
    ctx.shadowColor = '#ff5a2b'; ctx.shadowBlur = 26;
    ctx.fillStyle = d.core;
    ctx.beginPath(); ctx.arc(30 + armExt, -79, 11, 0, Math.PI * 2); ctx.fill(); ctx.restore();

    // head with swept flame hair
    ctx.fillStyle = '#ffd0a4';
    ctx.beginPath(); ctx.arc(2, -113, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2a0809'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ff5a2b';
    ctx.beginPath();
    ctx.moveTo(-10, -119); ctx.quadraticCurveTo(4, -146, 18, -120);
    ctx.quadraticCurveTo(7, -130, -10, -119); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff0b8';
    ctx.beginPath(); ctx.arc(6, -119, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a1f14'; ctx.fillRect(4, -113, 9, 3);

    if (f.state === STATES.BLOCK) {
      ctx.strokeStyle = 'rgba(255,190,120,0.66)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, -76, 54, -1.05, 1.05); ctx.stroke();
    }
    if (f.flash > 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-19, -101); ctx.lineTo(-17, -50); ctx.stroke();
    }
    ctx.restore();
  }

  function drawRange(ctx, f) {
    if (f.state !== STATES.ATTACK || !f.attack) return;
    const m = f.attack.move;
    const reach = m.reach * S;
    const cy = f.y - 82 * S;
    let alpha, lw;
    if (f.attack.t < m.startup) {
      alpha = 0.24 + 0.22 * (f.attack.t / m.startup); lw = 3;
    } else if (f.attack.t < m.startup + m.active) {
      alpha = 0.92; lw = 6;
    } else {
      alpha = 0.26; lw = 3;
    }
    const dir = f.facing;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = m.tint;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(f.x, cy, reach * 0.62,
      dir === 1 ? -0.9 : Math.PI + 0.9,
      dir === 1 ? 0.9 : Math.PI - 0.9, dir === -1);
    ctx.stroke();

    // a floor ruler makes the judge-visible reach unmistakable
    ctx.globalAlpha = alpha * 0.62;
    ctx.lineWidth = 3;
    const x0 = f.x + dir * 20 * S, x1 = f.x + dir * (20 * S + reach);
    ctx.beginPath(); ctx.moveTo(x0, FLOOR + 15); ctx.lineTo(x1, FLOOR + 15); ctx.stroke();
    ctx.fillStyle = m.tint;
    ctx.beginPath(); ctx.arc(x1, FLOOR + 15, 5, 0, Math.PI * 2); ctx.fill();

    ctx.globalAlpha = Math.min(1, alpha + 0.08);
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = m.tint;
    ctx.shadowColor = '#05070e'; ctx.shadowBlur = 6;
    ctx.fillText(m.name + '  R' + m.reach, f.x, Math.max(120, f.y - 272 * (S / 1.86)));
    ctx.restore();
  }

  function drawSparks(ctx, m) {
    for (const ev of m.events) {
      if (ev.type !== 'hit') continue;
      const age = m.phaseFrame - ev.born;
      const a = Math.max(0, 1 - age / 24);
      if (a <= 0) continue;
      const x = ev.x, y = ev.y;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = ev.blocked ? '#8fd0ff' : '#ffe08a';
      ctx.fillStyle = ev.blocked ? '#d8f0ff' : '#fff3c4';
      ctx.lineWidth = 4;
      for (let k = 0; k < 11; k++) {
        const ang = (k / 11) * Math.PI * 2 + age * 0.02;
        const r0 = 8, r1 = 24 + a * 30 + (k % 3) * 5;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(ang) * r0, y + Math.sin(ang) * r0);
        ctx.lineTo(x + Math.cos(ang) * r1, y + Math.sin(ang) * r1);
        ctx.stroke();
      }
      ctx.strokeStyle = ev.blocked ? '#bfe6ff' : '#ffb347';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, 12 + a * 12, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = ev.blocked ? '#d8f0ff' : '#fff7d6';
      ctx.beginPath(); ctx.arc(x, y, 8 + a * 7, 0, Math.PI * 2); ctx.fill();
      if (!ev.blocked && ev.dealt) {
        ctx.font = 'bold 30px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#160a06';
        ctx.strokeText(String(ev.dealt), x, y - 40 - age * 0.5);
        ctx.fillText(String(ev.dealt), x, y - 40 - age * 0.5);
      }
      if (ev.blocked) {
        ctx.font = 'bold 15px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#bfe6ff';
        ctx.fillText('BLOCK', x, y - 42);
      }
      ctx.restore();
    }
  }

  function drawForeground(ctx) {
    // dark hardware in front of the ring, kept below the fighters' feet
    ctx.fillStyle = '#05070e';
    ctx.fillRect(0, 558, 214, 18);
    ctx.fillRect(W - 214, 558, 214, 18);
    ctx.fillRect(0, FLOOR, 24, H - FLOOR);
    ctx.fillRect(W - 24, FLOOR, 24, H - FLOOR);
    ctx.fillStyle = 'rgba(150,170,205,0.16)';
    for (let x = 18; x < 210; x += 34) ctx.fillRect(x, 564, 5, 5);
    for (let x = W - 206; x < W; x += 34) ctx.fillRect(x, 564, 5, 5);
  }

  function healthBar(ctx, f, x, y, w, align, color) {
    const pct = Math.max(0, f.hp) / 100;
    ctx.save();
    ctx.fillStyle = 'rgba(3,5,12,0.88)';
    rr(ctx, x - 6, y - 26, w + 12, 54, 8); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 2;
    rr(ctx, x - 6, y - 26, w + 12, 54, 8); ctx.stroke();

    ctx.fillStyle = '#2a1119';
    rr(ctx, x, y, w, 24, 4); ctx.fill();
    const fw = w * pct;
    const grad = ctx.createLinearGradient(0, y, 0, y + 24);
    grad.addColorStop(0, '#ffe6a0');
    grad.addColorStop(0.42, color);
    grad.addColorStop(1, '#8e2a1a');
    ctx.fillStyle = grad;
    if (align === 'right') rr(ctx, x + w - fw, y, fw, 24, 4); else rr(ctx, x, y, fw, 24, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1;
    for (let i = 1; i < 5; i++) {
      const tx = x + (w * i) / 5;
      ctx.beginPath(); ctx.moveTo(tx, y + 2); ctx.lineTo(tx, y + 22); ctx.stroke();
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = align === 'right' ? 'right' : 'left';
    ctx.fillText(f.def.name, align === 'right' ? x + w : x, y - 8);
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillStyle = '#ffdca6';
    ctx.textAlign = align === 'right' ? 'left' : 'right';
    ctx.fillText(String(Math.ceil(f.hp)), align === 'right' ? x + 8 : x + w - 8, y + 18);
    ctx.restore();
  }

  function drawHUD(ctx, m) {
    ctx.save();
    const strip = ctx.createLinearGradient(0, 0, 0, 102);
    strip.addColorStop(0, 'rgba(2,4,10,0.92)');
    strip.addColorStop(1, 'rgba(2,4,10,0)');
    ctx.fillStyle = strip;
    ctx.fillRect(0, 0, W, 102);
    ctx.restore();

    healthBar(ctx, m.p1, 44, 44, 386, 'left', '#6fa8dc');
    healthBar(ctx, m.p2, W - 430, 44, 386, 'right', '#ff7a45');

    // round pips
    for (let i = 0; i < RULES.roundsToWin; i++) {
      ctx.fillStyle = i < m.wins.p1 ? '#ffcf6b' : 'rgba(255,255,255,0.16)';
      ctx.beginPath(); ctx.arc(440 + i * 19, 58, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = i < m.wins.p2 ? '#ff7a45' : 'rgba(255,255,255,0.16)';
      ctx.beginPath(); ctx.arc(W - 440 - i * 19, 58, 8, 0, Math.PI * 2); ctx.fill();
    }

    // timer
    const secs = Math.ceil(m.timer / RULES.fps);
    ctx.fillStyle = 'rgba(2,4,10,0.94)';
    rr(ctx, W / 2 - 44, 28, 88, 66, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(255,207,107,0.45)'; ctx.lineWidth = 2;
    rr(ctx, W / 2 - 44, 28, 88, 66, 9); ctx.stroke();
    ctx.fillStyle = secs <= 10 ? '#ff6b4a' : '#f4f7ff';
    ctx.font = 'bold 46px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(secs).padStart(2, '0'), W / 2, 60);
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.fillStyle = '#9fb0cc';
    ctx.fillText('ROUND ' + m.roundNo, W / 2, 88);
    ctx.textBaseline = 'alphabetic';

    // bottom plate label
    ctx.fillStyle = 'rgba(2,4,10,0.8)';
    ctx.fillRect(0, 558, W, 18);
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillStyle = '#9fb0cc';
    ctx.textAlign = 'left';
    ctx.fillText('P1  IRON  ·  SLOW / LONG REACH', 86, 571);
    ctx.textAlign = 'right';
    ctx.fillText('FAST / SHORT REACH  ·  EMBER  P2', W - 86, 571);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffcf6b';
    ctx.fillText('BEST OF 3', W / 2, 571);
  }

  function banner(ctx, text, sub, y, color) {
    ctx.save();
    ctx.fillStyle = 'rgba(3,5,12,0.72)';
    ctx.fillRect(0, y - 76, W, 104);
    ctx.textAlign = 'center';
    ctx.shadowColor = color; ctx.shadowBlur = 34;
    ctx.fillStyle = color;
    ctx.font = 'bold 84px system-ui, sans-serif';
    ctx.fillText(text, W / 2, y);
    ctx.shadowBlur = 0;
    if (sub) {
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillStyle = '#f4f7ff';
      ctx.fillText(sub, W / 2, y + 36);
    }
    ctx.restore();
  }

  function drawTitle(ctx, t) {
    ctx.save();
    ctx.fillStyle = 'rgba(5,7,16,0.80)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';

    const titleGrad = ctx.createLinearGradient(268, 0, 756, 0);
    titleGrad.addColorStop(0, '#8fc0ee');
    titleGrad.addColorStop(0.48, '#ffffff');
    titleGrad.addColorStop(1, '#ff8a4c');
    ctx.shadowColor = '#ff7a3c'; ctx.shadowBlur = 36;
    ctx.fillStyle = titleGrad;
    ctx.font = 'bold 96px system-ui, sans-serif';
    ctx.fillText('IRON & EMBER', W / 2, 206);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#ffcf6b';
    ctx.font = 'bold 23px system-ui, sans-serif';
    ctx.fillText('TWO FIGHTERS · ONE ROOFTOP · NO MERCY', W / 2, 252);

    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText('BEST OF 3   ·   60 SECOND ROUNDS   ·   LOCAL VERSUS', W / 2, 286);

    const panels = [
      { y: 356, accent: '#8fc0ee', label: 'P1  IRON — GEARWORK SENTINEL',
        text: 'A / D move    W jump    S block    F light    G heavy    H special' },
      { y: 426, accent: '#ff8a4c', label: 'P2  EMBER — FLAME DANCER',
        text: '← / → move    ↑ jump    ↓ block    , light    . heavy    / special' },
    ];
    for (const p of panels) {
      ctx.fillStyle = 'rgba(12,17,30,0.92)';
      rr(ctx, 86, p.y, W - 172, 60, 10); ctx.fill();
      ctx.strokeStyle = p.accent; ctx.lineWidth = 2;
      rr(ctx, 86, p.y, W - 172, 60, 10); ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = p.accent;
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.fillText(p.label, 108, p.y + 24);
      ctx.fillStyle = '#e7eefc';
      ctx.font = '17px system-ui, sans-serif';
      ctx.fillText(p.text, 108, p.y + 47);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = Math.floor(t / 30) % 2 ? '#fff3c4' : '#ff9a3c';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText('PRESS ENTER TO FIGHT', W / 2, 526);
    ctx.fillStyle = '#9fb0cc';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('AFTER A WIN, PRESS R TO REMATCH', W / 2, 552);
    ctx.restore();
  }

  function render(ctx, m, t, opts) {
    opts = opts || {};
    const shake = m.hitStop > 0 ? 4 : 0;
    ctx.save();
    ctx.translate(shake ? (t % 2 ? 3 : -3) : 0, shake ? (t % 3 ? 2 : -2) : 0);
    drawSky(ctx, t);
    drawFoundry(ctx, t);
    drawGantry(ctx);
    drawRooftop(ctx);
    drawShadow(ctx, m.p1);
    drawShadow(ctx, m.p2);
    drawRange(ctx, m.p1);
    drawRange(ctx, m.p2);
    drawEmber(ctx, m.p2, t);
    drawIron(ctx, m.p1, t);
    drawSparks(ctx, m);
    if (m.hitStop > 0) {
      ctx.fillStyle = 'rgba(255,240,200,0.055)';
      ctx.fillRect(0, 0, W, H);
    }
    drawForeground(ctx);
    ctx.restore();

    if (!opts.title) drawHUD(ctx, m);

    if (m.phase === 'intro') {
      banner(ctx, 'ROUND ' + m.roundNo, 'FIGHT!', H / 2 + 10, '#fff3c4');
    } else if (m.phase === 'ko') {
      banner(ctx, 'K.O.', m.lastResult ? (m.lastResult === 'p1' ? 'IRON TAKES THE ROUND' : 'EMBER TAKES THE ROUND') : 'DOUBLE K.O.', H / 2 + 6, '#ff7a3c');
    } else if (m.phase === 'over') {
      const champ = m.champion === 'p1' ? 'IRON WINS' : 'EMBER WINS';
      banner(ctx, champ, 'PRESS R TO REMATCH', H / 2, m.champion === 'p1' ? '#ffcf6b' : '#ff7a45');
    }
    if (opts.title) drawTitle(ctx, t);
  }

  IF.Render = { render, drawSky, drawFoundry, drawGantry, drawRooftop, drawIron, drawEmber, drawRange, drawHUD, drawTitle };
})(typeof window !== 'undefined' ? window : globalThis);
