'use strict';

// ============ MAIN LOOP ============
function loop(now) {
  const raw = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0;
  if (lastTime) FX.perf(now - lastTime);
  lastTime = now;
  if (paused) { render(); requestAnimationFrame(loop); return; }
  const dt = FX.tickTime(raw);          // 慢動作：遊戲時間縮放，特效層照跑
  FX.update(raw);
  if (hitStop > 0) {
    hitStop = Math.max(0, hitStop - raw);
  } else if (state === 'playing' || state === 'won' || state === 'lost') {
    update(dt);
  }
  Tutorial.tick(dt);
  UI.cosmeticTick(dt);
  render();
  requestAnimationFrame(loop);
}

// ============ PAUSE ============
function setPaused(on) {
  if (on && window.NetMatch && NetMatch.inMatch) { showMatchBanner('連線中無法暫停', '對手不會等你！'); return; }
  if (state !== 'playing' || paused === on) return;
  paused = on;
  document.body.classList.toggle('paused', on);   // 手機：暫停時收起搖桿與技能鈕，不擋暫停選單
  const el = document.getElementById('pause-screen');
  if (on) {
    mouse.down = false;              // 免得恢復時立刻揮一刀
    el.classList.remove('hidden');
    Sound.setMuffled(true); Sound.uiBack();   // 音樂悶掉而不是停掉
  } else {
    el.classList.add('hidden');
    Sound.ui();
    Sound.setMuffled(false);
  }
}

// 放棄這一場：不結算、不發獎勵，直接回標題
function quitMatch() {
  if (window.NetMatch && NetMatch.active) NetMatch.leaveRoom();
  paused = false; document.body.classList.remove('paused');
  document.getElementById('pause-screen').classList.add('hidden');
  document.getElementById('hud').classList.add('hidden');
  document.body.classList.remove('playing');
  Sound.setMuffled(false); Sound.uiBack(); Sound.setIntensity(0); Sound.startMusic('menu');
  Tutorial.stop(); FX.reset();
  state = 'title';
  enemies = []; projectiles = []; particles = []; zones = []; dmgTexts = []; rings = [];
  selectedHero = null; selectedMode = null;
  document.getElementById('title-screen').classList.remove('hidden');
  UI.renderTitleMeta();
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state === 'playing') { e.preventDefault(); setPaused(!paused); }
});

// ============ FLOW ============
function setSelectHeading(t) { const el = document.getElementById('select-title'); if (el) el.textContent = t; }
function resetHeroPick() {
  selectedHero = null;
  document.querySelectorAll('.hero-card').forEach(c => c.classList.remove('selected'));
  document.getElementById('confirm-hero-btn').classList.add('hidden');
  setSelectHeading('選擇英雄 \u00b7 Choose Your Hero');
}
function goToModeScreen() {
  Sound.ui();
  document.getElementById('select-screen').classList.add('hidden');
  document.getElementById('mode-screen').classList.remove('hidden');
  selectedMode = null;
  document.querySelectorAll('.mode-card').forEach(c => c.classList.remove('selected'));
  document.getElementById('begin-btn').classList.add('hidden');
  document.getElementById('vs-preview').classList.remove('show');
  const mt = document.querySelector('#mode-screen .select-title');
  if (mt) mt.textContent = '選擇賠注 \u00b7 Pick Your Odds';
}
document.getElementById('start-btn').addEventListener('click', () => {
  Sound.init(); Sound.resume(); Sound.ui();
  document.getElementById('title-screen').classList.add('hidden');
  document.getElementById('select-screen').classList.remove('hidden');
  resetHeroPick();
  renderHeroCards('select');
  setSelectHeading('選擇英雄 \u00b7 Choose Your Hero');
});
document.getElementById('confirm-hero-btn').addEventListener('click', () => {
  if (!selectedHero) return;
  if (window.NetMatch && NetMatch.picking) { Sound.ui(); NetMatch.confirmHero(); return; }
  goToModeScreen();
});
document.getElementById('back-to-hero-btn').addEventListener('click', () => {
  Sound.uiBack();
  document.getElementById('mode-screen').classList.add('hidden');
  document.getElementById('select-screen').classList.remove('hidden');
  resetHeroPick();
});
document.getElementById('begin-btn').addEventListener('click', () => quickStart(selectedHero, selectedMode));
document.getElementById('quick-btn').addEventListener('click', () => quickStart(Save.d.lastHero, Save.d.lastMode));
// 結算：同英雄同模式直接再開一場（單機才有）
document.getElementById('again-btn').addEventListener('click', () => {
  document.getElementById('end-screen').classList.add('hidden');
  Tutorial.stop();
  quickStart(Save.d.lastHero, Save.d.lastMode);
});
document.getElementById('restart-btn').addEventListener('click', () => {
  Sound.ui();
  const wasSolo = !(window.NetMatch && NetMatch.active) && currentMode !== 'tutorial' && currentMode !== 'net';
  if (window.NetMatch && NetMatch.active) NetMatch.leaveRoom();
  document.getElementById('rematch-btn').classList.add('hidden');
  document.getElementById('again-btn').classList.add('hidden');
  document.getElementById('end-screen').classList.add('hidden');
  selectedHero = null; selectedMode = null;
  Tutorial.stop(); FX.reset();
  Sound.setIntensity(0); Sound.startMusic('menu');
  if (wasSolo) {   // 單機打完：直接回選角（不用再從標題點進來）
    document.getElementById('select-screen').classList.remove('hidden');
    resetHeroPick(); renderHeroCards('select');
  } else {
    document.getElementById('title-screen').classList.remove('hidden');
    UI.renderTitleMeta();
  }
});

// audio: first-gesture unlock + toggle buttons
(function () {
  const unlock = () => {
    Sound.init(); Sound.resume();
    // 第一次互動就讓選單音樂淡入（瀏覽器要求使用者手勢後才能出聲）
    if (state !== 'playing' && !Sound.currentTheme()) { Sound.setIntensity(0); Sound.startMusic('menu'); }
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, unlock));
  const sfxBtn = document.getElementById('sfx-toggle'), musBtn = document.getElementById('music-toggle');
  if (sfxBtn) sfxBtn.addEventListener('click', () => { Sound.init(); Sound.resume(); const on = Sound.toggleSfx(); sfxBtn.classList.toggle('off', !on); if (on) Sound.ui(); });
  if (musBtn) musBtn.addEventListener('click', () => { Sound.init(); Sound.resume(); const on = Sound.toggleMusic(); musBtn.classList.toggle('off', !on); });
  window.addEventListener('keydown', (e) => { if (e.key && e.key.toLowerCase() === 'm') { const on = Sound.toggleMusic(); if (musBtn) musBtn.classList.toggle('off', !on); } });
})();

// ===== Mobile touch controls =====
function autoAimPoint(p) {
  // 2.5 秒內用過右搖桿 → 技能沿著你瞄的方向出，不搶自動鎖定
  if (mobileAim.active || performance.now() - mobileAim.lastT < 2500) {
    const dx = mobileAim.active ? mobileAim.dx : mobileAim.lastDx;
    const dy = mobileAim.active ? mobileAim.dy : mobileAim.lastDy;
    return { x: p.x + dx * 260, y: p.y + dy * 260 };
  }
  const e = nearestEnemy(p.x, p.y);
  if (e) return { x: e.x, y: e.y };
  return { x: p.x + Math.cos(p.facing) * 240, y: p.y + Math.sin(p.facing) * 240 };
}
function mobileCast(i, ax, ay) {
  if (state !== 'playing' || !players[0] || players[0].dead) return;
  const p = players[0]; player = p;
  if (ax != null) { mouse.x = ax; mouse.y = ay; }
  else { const ap = autoAimPoint(p); mouse.x = ap.x; mouse.y = ap.y; }
  tryCast(i);
}
function buildMobileButtons() {
  if (!players[0]) return;
  const ab = players[0].abilities;
  ['tb-q', 'tb-e', 'tb-r'].forEach((id, i) => {
    const ic = document.querySelector('#' + id + ' .tb-ic');
    if (ic && ab[i]) ic.textContent = ab[i].icon;
  });
}
function initTouch() {
  const zone = document.getElementById('joy-zone');
  const joy = document.getElementById('joy');
  const knob = document.getElementById('joy-knob');
  if (!zone) return;
  function checkOrient() { document.body.classList.toggle('portrait', window.innerHeight > window.innerWidth); }
  function enableTouch() {
    if (touchMode) return;
    touchMode = true;
    document.body.classList.add('touch');
    checkOrient();
  }
  window.addEventListener('touchstart', enableTouch, { passive: true });
  // 手機不用等第一次觸摸：一載入就知道要顯示轉向提示
  if (window.matchMedia && matchMedia('(pointer: coarse)').matches) enableTouch();
  window.addEventListener('resize', checkOrient);
  window.addEventListener('orientationchange', () => setTimeout(checkOrient, 200));

  let joyId = null, ox = 0, oy = 0; const R = 52;
  zone.addEventListener('touchstart', (e) => {
    e.preventDefault(); if (joyId !== null) return;
    const t = e.changedTouches[0];
    joyId = t.identifier; ox = t.clientX; oy = t.clientY;
    joy.style.left = ox + 'px'; joy.style.top = oy + 'px';
    joy.classList.remove('hidden');
    knob.style.left = '62px'; knob.style.top = '62px';
    mobileMove.active = true; mobileMove.dx = 0; mobileMove.dy = 0;
  }, { passive: false });
  zone.addEventListener('touchmove', (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier !== joyId) continue;
      const dx = t.clientX - ox, dy = t.clientY - oy;
      const len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx), cl = Math.min(len, R);
      knob.style.left = (62 + Math.cos(ang) * cl) + 'px';
      knob.style.top = (62 + Math.sin(ang) * cl) + 'px';
      mobileMove.dx = Math.cos(ang) * (cl / R);
      mobileMove.dy = Math.sin(ang) * (cl / R);
      mobileMove.active = len > 6;
    }
  }, { passive: false });
  function endJoy(e) {
    for (const t of e.changedTouches) {
      if (t.identifier !== joyId) continue;
      joyId = null; joy.classList.add('hidden');
      mobileMove.active = false; mobileMove.dx = 0; mobileMove.dy = 0;
    }
  }
  zone.addEventListener('touchend', endJoy, { passive: false });
  zone.addEventListener('touchcancel', endJoy, { passive: false });

  // ===== 右搖桿：瞄準 + 射擊 =====
  const azone = document.getElementById('aim-zone');
  const aimEl = document.getElementById('aim');
  const aimKnob = document.getElementById('aim-knob');
  if (azone) {
    let aimId = null, aox = 0, aoy = 0, aimT0 = 0, aimMoved = false;
    const AR = 46;
    azone.addEventListener('touchstart', (e) => {
      e.preventDefault(); if (aimId !== null) return;
      const t = e.changedTouches[0];
      aimId = t.identifier; aox = t.clientX; aoy = t.clientY;
      aimT0 = performance.now(); aimMoved = false;
      aimEl.style.left = aox + 'px'; aimEl.style.top = aoy + 'px';
      aimEl.classList.remove('hidden');
      aimKnob.style.left = '46px'; aimKnob.style.top = '46px';
    }, { passive: false });
    azone.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier !== aimId) continue;
        let dx = t.clientX - aox, dy = t.clientY - aoy;
        const len = Math.hypot(dx, dy);
        if (len > 12) aimMoved = true;
        const cl = Math.min(len, AR);
        const nx = len ? dx / len : 0, ny = len ? dy / len : 0;
        aimKnob.style.left = (46 + nx * cl) + 'px';
        aimKnob.style.top = (46 + ny * cl) + 'px';
        if (len > 12) {
          mobileAim.active = true;
          mobileAim.dx = nx; mobileAim.dy = ny;
          mobileAim.lastDx = nx; mobileAim.lastDy = ny; mobileAim.lastT = performance.now();
        } else mobileAim.active = false;
      }
    }, { passive: false });
    const endAim = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier !== aimId) continue;
        aimId = null; aimEl.classList.add('hidden');
        if (!aimMoved && performance.now() - aimT0 < 240) {
          mobileAim.lastT = 0;          // 輕點：回到自動鎖定打一下
          mouse.tapAtk = true;
        }
        mobileAim.active = false;
      }
    };
    azone.addEventListener('touchend', endAim, { passive: false });
    azone.addEventListener('touchcancel', endAim, { passive: false });
  }

  const atk = document.getElementById('tb-atk');
  atk.addEventListener('touchstart', (e) => { e.preventDefault(); mouse.down = true; mouse.tapAtk = true; }, { passive: false });
  atk.addEventListener('touchend', (e) => { e.preventDefault(); mouse.down = false; }, { passive: false });
  atk.addEventListener('touchcancel', () => { mouse.down = false; });
  // 技能鍵：輕點＝自動鎖定；按住拖曳＝手動瞄準（跟 ⚔ 攻擊鍵同手感）
  // 技能鍵：輕點＝自動鎖定；按住拖曳＝手動瞄準。
  // 雞排放題進行中的 R 鍵特例：拖曳＝即時轉向光束（不重新施放），輕點＝收攤。
  [['tb-q', 0], ['tb-e', 1], ['tb-r', 2]].forEach(([id, i]) => {
    const b = document.getElementById(id);
    let sid = null, sox = 0, soy = 0, sdx = 0, sdy = 0, smoved = false, steering = false;
    b.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const t = e.changedTouches[0];
      sid = t.identifier; sox = t.clientX; soy = t.clientY; smoved = false;
      steering = (i === 2 && players[0] && players[0].id === 'chicken' && players[0].feastT > 0);
      aimEl.style.left = sox + 'px'; aimEl.style.top = soy + 'px';
      aimKnob.style.left = '46px'; aimKnob.style.top = '46px';
    }, { passive: false });
    b.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier !== sid) continue;
        const dx = t.clientX - sox, dy = t.clientY - soy, len = Math.hypot(dx, dy);
        if (len > 14) {
          smoved = true; sdx = dx / len; sdy = dy / len;
          aimEl.classList.remove('hidden');
          const cl = Math.min(len, 46);
          aimKnob.style.left = (46 + sdx * cl) + 'px'; aimKnob.style.top = (46 + sdy * cl) + 'px';
          // 光束轉向：拖到哪、光束掃到哪（放開也維持這個方向）
          if (steering || (i === 2 && players[0] && players[0].feastT > 0)) {
            mobileAim.lastDx = sdx; mobileAim.lastDy = sdy; mobileAim.lastT = performance.now() + 3000;
          }
        }
      }
    }, { passive: false });
    const endSkill = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier !== sid) continue;
        sid = null; aimEl.classList.add('hidden');
        const p = players[0];
        if (steering) {
          if (!smoved) mobileCast(i);   // 光束中輕點 R＝收攤（走 tryCast 的取消路徑）
          else if (p) { mobileAim.lastT = performance.now(); }   // 拖完：方向已更新，維持
          steering = false;
          return;
        }
        if (smoved) {
          mobileAim.lastDx = sdx; mobileAim.lastDy = sdy; mobileAim.lastT = performance.now();
          if (p) mobileCast(i, p.x + sdx * 260, p.y + sdy * 260);
        } else mobileCast(i);
      }
    };
    b.addEventListener('touchend', endSkill, { passive: false });
    b.addEventListener('touchcancel', endSkill, { passive: false });
  });
  // lock page scroll / synthesized mouse during gameplay (menus stay scrollable)
  document.addEventListener('touchmove', (e) => { if (touchMode && state === 'playing') e.preventDefault(); }, { passive: false });
  const cv = document.getElementById('game');
  if (cv) cv.addEventListener('touchstart', (e) => { if (state === 'playing') e.preventDefault(); }, { passive: false });
}
initTouch();

// ===== 安裝成 App（PWA）=====
(function () {
  const btn = document.getElementById('install-btn');
  if (!btn) return;
  let deferred = null;
  const standalone = matchMedia('(display-mode: standalone)').matches ||
                     matchMedia('(display-mode: fullscreen)').matches || navigator.standalone;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); deferred = e;
    if (!standalone) btn.classList.remove('hidden');
  });
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (isIOS && !standalone) btn.classList.remove('hidden');
  btn.addEventListener('click', async () => {
    Sound.ui();
    if (deferred) { deferred.prompt(); deferred = null; return; }
    let tip = document.getElementById('ios-install-tip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'ios-install-tip';
      tip.innerHTML = '<b>安裝到主畫面：</b><br>用 Safari 開啟本頁 → 點下方「分享」<span style="font-size:18px">⬆️</span> → 「加入主畫面」<div style="margin-top:8px;opacity:.7">（點一下關閉）</div>';
      tip.addEventListener('click', () => tip.remove());
      document.body.appendChild(tip);
    }
  });
  window.addEventListener('appinstalled', () => btn.classList.add('hidden'));
})();

// ===== 玩家名字（S5：跟線上面板共用同一份，重開瀏覽器還記得）=====
const PlayerName = (() => {
  const KEY = 'nma_online_name';
  function get() { try { return (localStorage.getItem(KEY) || '').trim(); } catch (e) { return ''; } }
  function set(n) {
    n = (n || '').trim().slice(0, 16);
    if (window.Online && Online.enabled && Online.enabled()) Online.setName(n);
    else { try { localStorage.setItem(KEY, n); } catch (e) {} }
  }
  const input = document.getElementById('player-name-input');
  if (input) {
    input.value = get();
    input.addEventListener('change', () => set(input.value));
    input.addEventListener('blur', () => set(input.value));
    // 打字時不要觸發遊戲的鍵盤操作
    input.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') input.blur(); });
    // 點輸入框以外的任何地方 → 收起鍵盤、離開打字模式
    document.addEventListener('pointerdown', (e) => {
      if (document.activeElement === input && e.target !== input) input.blur();
    }, true);
  }
  return { get, set };
})();
window.PlayerName = PlayerName;   // top-level const 不會自動掛上 window

// ===== 介紹 / 教學 / 成就 / 攤位 =====
(function () {
  const on = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
  on('howto-btn',    () => { Sound.ui(); UI.openScreen('howto-screen'); UI.renderHowTo(); });
  on('ach-btn',      () => { Sound.ui(); UI.openScreen('ach-screen');   UI.renderAch(); });
  on('shop-btn',     () => { Sound.ui(); UI.openScreen('shop-screen');  UI.renderShop(); });
  on('tutorial-btn', () => { Sound.init(); Sound.resume(); Sound.ui(); Tutorial.start(); });
  on('pause-btn',    () => setPaused(true));
  on('heroes-btn',   () => { location.href = 'heroes/'; });   // 小吃介紹頁
  on('mob-menu-btn', () => { Sound.ui(); document.getElementById('audio-controls').classList.toggle('open'); });
  on('select-home-btn', () => {
    if (window.NetMatch && NetMatch.active) NetMatch.leaveRoom();
    document.getElementById('hero-detail-screen').classList.add('hidden');
    Sound.uiBack(); resetHeroPick();
    document.getElementById('select-screen').classList.add('hidden');
    document.getElementById('title-screen').classList.remove('hidden');
    UI.renderTitleMeta();
  });
  on('resume-btn',   () => setPaused(false));
  on('quit-btn',     quitMatch);
  ['howto-back', 'ach-back', 'shop-back'].forEach(id => on(id, () => { Sound.uiBack(); UI.backToTitle(); }));
})();

// 標題頁飄浮火星（純 CSS 動畫，這裡只負責生成節點）
(function () {
  const ts = document.getElementById('title-screen');
  if (!ts || FX.reduced) return;
  const wrap = document.createElement('div'); wrap.className = 'embers'; wrap.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 16; i++) {
    const e = document.createElement('i');
    e.style.left = (4 + Math.random() * 92) + '%';
    e.style.animationDuration = (7 + Math.random() * 7) + 's';
    e.style.animationDelay = (-Math.random() * 12) + 's';
    e.style.setProperty('--sz', (2 + Math.random() * 3).toFixed(1) + 'px');
    e.style.setProperty('--drift', ((Math.random() - 0.5) * 80).toFixed(0) + 'px');
    wrap.appendChild(e);
  }
  ts.insertBefore(wrap, ts.firstChild);
})();

requestAnimationFrame(loop);
setupModeSelect();
UI.renderTitleMeta();
renderQuickBtn();

// 從介紹頁帶 ?hero=tofu 進來：直接用那個角色選模式；還沒解鎖的就開詳情頁
(function () {
  const id = new URLSearchParams(location.search).get('hero');
  if (!id || !Object.prototype.hasOwnProperty.call(HEROES, id)) return;
  history.replaceState(null, '', location.pathname);   // 重新整理時回到標題
  document.getElementById('title-screen').classList.add('hidden');
  renderHeroCards('select');                            // 按「換英雄」或「返回」時才有卡片
  if (!ownedHero(id)) { openHeroDetail(id); return; }
  selectedHero = id;
  goToModeScreen();
  document.querySelector('#mode-screen .select-title').textContent = HEROES[id].cn + '出戰 \u00b7 Pick Your Odds';
})();

