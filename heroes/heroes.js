'use strict';

// ============ 角色介紹頁 ============
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const both = (o, tag = 'span') => `<${tag} class="cn">${esc(o.cn)}</${tag}><${tag} class="en" lang="en">${esc(o.en)}</${tag}>`;
  const stack = (s) => [...s].map(c => `<span>${esc(c)}</span>`).join('');   // 直排招牌
  const T = (cn, en) => both({ cn, en });

  // 造型：直接呼叫遊戲的 drawHeroArt（原點在腳底，往上畫）
  function paint(cv, id, t = 0.7, blink = 0) {
    const g = cv.getContext('2d'), w = cv.width, h = cv.height, bob = Math.sin(t * 2.4);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
    g.translate(w / 2, h * 0.84);
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(0, 0, w * 0.24, h * 0.035, 0, 0, Math.PI * 2); g.fill();
    g.scale(1 - bob * 0.018, 1 + bob * 0.022);
    drawHeroArt(g, id, h * 0.27, t, blink);
  }

  const max = (k) => Math.max(...HERO_ORDER.map(id => HEROES[id][k]));
  const M = { hp: max('hp'), speed: max('speed'), atkDmg: max('atkDmg') };
  const bar = (label, v, m, txt) => `${label}<i><b style="width:${Math.round(v / m * 100)}%"></b></i><em>${txt}</em>`;

  // ---------- 招牌街 ----------
  document.getElementById('signs').innerHTML = HERO_ORDER.map((id, i) =>
    `<a class="sign c${i % 3}" href="#${id}" aria-label="${esc(HEROES[id].cn + ' ' + HEROES[id].name)}">
      <span class="board" aria-hidden="true">${stack(HEROES[id].cn)}</span><canvas width="168" height="168" data-id="${id}" aria-hidden="true"></canvas></a>`).join('');

  // ---------- 九攤 ----------
  document.getElementById('stalls').innerHTML = HERO_ORDER.map((id, i) => {
    const h = HEROES[id], L = HERO_LORE[id], F = FOOD_INFO[id];
    const block = (t, body, extra = '') => `<div class="block"><h3>${t}${extra}</h3>${both(body, 'p')}</div>`;
    return `<section class="stall" id="${id}" style="--food:${h.color}">
      <div class="front">
        <div class="awning"></div>
        <div class="window"><canvas width="640" height="600" data-id="${id}" data-live role="img" aria-label="${esc(h.cn + ' ' + h.name)}"></canvas>
          <span class="tag c${i % 3}" aria-hidden="true">${stack(h.cn)}</span></div>
        <div class="counter"><div class="stats">
          ${bar(`<span>${T('血量', 'HP')}</span>`, h.hp, M.hp, h.hp)}
          ${bar(`<span>${T('速度', 'Speed')}</span>`, h.speed, M.speed, h.speed.toFixed(1))}
          ${bar(`<span>${T('攻擊', 'Attack')}</span>`, h.atkDmg, M.atkDmg, h.atkDmg)}
        </div></div>
      </div>
      <div class="info">
        <h2>${both({ cn: h.cn, en: h.name })}</h2>
        <p class="say">${esc(F.say)}${F.sayNote ? `（${both(F.sayNote)}）` : ''}</p>
        <p class="nick">${both({ cn: L.tCn, en: L.tEn })}</p>
        ${block(T('吃起來', 'Taste'), F.taste)}
        ${block(T('這是什麼', 'What it is'), F.what)}
        ${block(T('背後的故事', 'The story'), F.story, F.legend ? `<span class="legend">${T('傳說', 'Legend')}</span>` : '')}
        ${F.photo ? `<figure class="photo"><img src="${esc(F.photo)}" alt="${esc(h.cn + ' ' + h.name)}" loading="lazy"></figure>` : ''}
        ${F.note ? `<div class="block note"><h3>${T('我吃過的感想', 'My own taste test')}</h3>${both(F.note, 'p')}</div>` : ''}
        <div class="block"><h3>${T('食物變成技能', 'From food to skill')}</h3>
          <ul class="skills">${h.abilities.map((a, k) => `<li class="skill"><span class="ic" aria-hidden="true">${esc(a.icon)}</span>
            <div><strong>${both({ cn: L.aCn[k], en: a.name })}</strong>${both(F.skills[k], 'p')}</div></li>`).join('')}</ul></div>
        <a class="play" href="../?hero=${id}">${h.premium ? T('到遊戲裡解鎖', 'Unlock in the game') : T('用' + h.cn + '開打', 'Play as this hero')}</a>
        ${F.src.length ? `<p class="src">${T('延伸閱讀', 'Read more')}：${F.src.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('、')}</p>` : ''}
      </div></section>`;
  }).join('');

  const all = [...document.querySelectorAll('canvas[data-id]')];
  all.forEach(cv => paint(cv, cv.dataset.id));

  // 只有看得到的那幾攤會動，省電
  if (!calm && 'IntersectionObserver' in window) {
    const seen = new Set();
    let raf = 0;
    const tick = (ms) => {
      const t = ms / 1000;
      for (const cv of seen) { const k = (t + HERO_ORDER.indexOf(cv.dataset.id) * 0.7) % 4; paint(cv, cv.dataset.id, t, k < 0.12 ? 0.12 - k : 0); }
      raf = seen.size ? requestAnimationFrame(tick) : 0;
    };
    const io = new IntersectionObserver(es => {
      es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
      if (seen.size && !raf) raf = requestAnimationFrame(tick);
    });
    all.filter(cv => 'live' in cv.dataset).forEach(cv => io.observe(cv));
  }

  // ---------- 語言 ----------
  const KEY = 'nma_heroes_lang';
  function setLang(v) {
    document.documentElement.dataset.lang = v;
    document.documentElement.lang = v === 'en' ? 'en' : 'zh-Hant';
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.set === v));
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.set)));
  try { const s = localStorage.getItem(KEY); if (['both', 'cn', 'en'].includes(s)) setLang(s); } catch (e) {}

  // 內容是 JS 產生的，帶 #tofu 進來時要自己捲過去
  if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView({ behavior: 'instant' }); }
})();
