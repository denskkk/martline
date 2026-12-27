(function () {
  'use strict';
  var TG = 'MartLine_7777';
  var TG_URL = 'https://t.me/' + TG;
  var PHONE = '+380 50 494 77 77';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- catalog data ---------- */
  var CATS = { filter: 'Фільтри', hose: 'Шланги та патрубки', belt: 'Ремені ГРМ', sensor: 'Датчики температури', buffer: 'Відбійники та буфери', brake: 'Гальмівні колодки' };
  var PRODUCTS = [
    { code: '32123200001', brand: 'Meyle', name: 'Фільтр салону вугільний', cat: 'filter', price: 648.75 },
    { code: '051336', brand: 'Gates', name: 'Патрубок радіатора', cat: 'hose', price: 286.25 },
    { code: '053264', brand: 'Gates', name: 'Патрубок радіатора', cat: 'hose', price: 370 },
    { code: '054454', brand: 'Gates', name: 'Патрубок системи охолодження', cat: 'hose', price: 1740 },
    { code: '5288', brand: 'Gates', name: 'Ремінь ГРМ', cat: 'belt', price: 1211.99 },
    { code: '73552', brand: 'Facet', name: 'Датчик температури охолоджуючої рідини', cat: 'sensor', price: 443.75 },
    { code: 'HS102', brand: 'Tama', name: 'Датчик температури охолоджуючої рідини', cat: 'sensor', price: 275 },
    { code: 'A9B020MT', brand: 'Magnum Technology', name: 'Відбійники задні', cat: 'buffer', price: 496.2 },
    { code: '915002', brand: 'Kayaba', name: 'Відбійники та пильовики', cat: 'buffer', price: 698.75 },
    { code: 'SP1240', brand: 'Hi-Q', name: 'Колодки гальмівні KIA Cerato / Ceed', cat: 'brake', price: 1245.99 }
  ];
  var ICONS = {
    filter: '<rect x="6" y="12" width="36" height="24" rx="3"/><path d="M12 12v24M18 12v24M24 12v24M30 12v24M36 12v24"/>',
    hose: '<path d="M6 34h10c8 0 8-20 16-20h10M6 42h10c14 0 14-20 16-20h10M6 32v12M42 12v12"/>',
    belt: '<circle cx="14" cy="32" r="8"/><circle cx="34" cy="16" r="10"/><path d="M8 26L27 8M20 38l21-15"/>',
    sensor: '<path d="M18 6h12v10H18zM14 16h20v10H14zM19 26h10v10H19zM22 36v8h4v-8"/>',
    buffer: '<path d="M16 6h16l-3 8 6 6-6 6 7 7-5 9H17l-5-9 7-7-6-6 6-6z"/>',
    brake: '<path d="M5 20c10-10 28-10 38 0l-5 16c-8-6-20-6-28 0zM14 17v14M34 17v14"/>'
  };
  function byCode(c) { for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].code === c) return PRODUCTS[i]; return null; }
  function money(n) { return n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- toast ---------- */
  var toastEl, toastT;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 3200);
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallback(); });
    return Promise.resolve(fallback());
    function fallback() {
      try { var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); var ok = document.execCommand('copy'); document.body.removeChild(t); return ok; } catch (e) { return false; }
    }
  }
  function sendToTelegram(text) {
    copy(text).then(function (ok) {
      toast(ok ? 'Текст скопійовано — вставте його в чат Telegram' : 'Відкриваємо Telegram…');
      setTimeout(function () { window.open(TG_URL, '_blank', 'noopener'); }, 600);
    });
  }

  /* ---------- cart ---------- */
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem('ml_cart') || '{}') || {}; } catch (e) { cart = {}; }
  function save() { try { localStorage.setItem('ml_cart', JSON.stringify(cart)); } catch (e) {} }
  function count() { var n = 0; for (var k in cart) n += cart[k]; return n; }
  function total() { var s = 0; for (var k in cart) { var p = byCode(k); if (p) s += p.price * cart[k]; } return s; }
  function add(code) { cart[code] = (cart[code] || 0) + 1; save(); refresh(); var p = byCode(code); toast('Додано в кошик: ' + (p ? p.name : code)); bump(); }
  function setQty(code, q) { if (q <= 0) delete cart[code]; else cart[code] = q; save(); refresh(); }
  function bump() { var b = $('.cart-btn'); if (!b || (reduce && reduce.matches) || !b.animate) return; b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 400 }); }

  function refresh() {
    $$('.cart-count').forEach(function (el) { var n = count(); el.textContent = n; el.style.display = n ? 'flex' : 'none'; });
    $$('[data-add]').forEach(function (b) {
      var on = !!cart[b.getAttribute('data-add')];
      b.classList.toggle('on', on); b.textContent = on ? '✓ У кошику' : 'Купити';
    });
    var box = $('#cartItems'); if (!box) return;
    var keys = Object.keys(cart);
    if (!keys.length) { box.innerHTML = '<div class="empty">Кошик порожній. Додайте деталі з каталогу або напишіть нам — підберемо за кодом чи VIN.</div>'; }
    else {
      box.innerHTML = keys.map(function (k) {
        var p = byCode(k); if (!p) return '';
        return '<div class="item"><div class="t"><b>' + esc(p.brand) + ' · ' + esc(p.code) + '</b><small>' + esc(p.name) + '</small></div>' +
          '<div class="qty"><button type="button" aria-label="Менше" data-q="' + esc(k) + '" data-d="-1">−</button><span>' + cart[k] + '</span><button type="button" aria-label="Більше" data-q="' + esc(k) + '" data-d="1">+</button></div>' +
          '<div class="price" style="font-size:15px;min-width:92px;text-align:right">' + money(p.price * cart[k]) + ' ₴</div></div>';
      }).join('');
    }
    $('#cartSum').textContent = money(total()) + ' ₴';
    $('#orderBtn').disabled = !keys.length;
    $('#orderBtn').style.opacity = keys.length ? '1' : '.5';
  }
  function orderText() {
    var lines = ['Добрий день! Хочу замовити:'];
    Object.keys(cart).forEach(function (k, i) { var p = byCode(k); if (p) lines.push((i + 1) + '. ' + p.brand + ' ' + p.code + ' — ' + p.name + ' × ' + cart[k] + ' = ' + money(p.price * cart[k]) + ' грн'); });
    lines.push('Разом: ' + money(total()) + ' грн');
    return lines.join('\n');
  }

  /* drawer */
  function openCart() { $('#drawer').classList.add('open'); $('#ovl').classList.add('open'); $('#drawer').setAttribute('aria-hidden', 'false'); setTimeout(function () { $('#drawer .x').focus(); }, 50); }
  function closeCart() { $('#drawer').classList.remove('open'); $('#ovl').classList.remove('open'); $('#drawer').setAttribute('aria-hidden', 'true'); }

  /* ---------- stars canvas ---------- */
  function stars(canvas, density) {
    if (!canvas) return;
    var ctx = canvas.getContext('2d'), list = [], w, h, dpr, raf, shoot = null, last = 0;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(w * h / density); list = [];
      for (var i = 0; i < n; i++) list.push({ x: Math.random() * w, y: Math.random() * h * 0.7, r: Math.random() < 0.88 ? Math.random() * 1 + 0.4 : Math.random() * 1.2 + 1.2, p: Math.random() * Math.PI * 2, s: 0.6 + Math.random() * 1.6 });
      draw(0);
    }
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < list.length; i++) {
        var s = list[i], a = reduce && reduce.matches ? 0.8 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s.p + t / 1000 * s.s));
        ctx.globalAlpha = a * (1 - s.y / (h * 0.85));
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fillStyle = '#fff'; ctx.fill();
      }
      if (shoot) {
        var k = (t - shoot.t) / 900;
        if (k > 1) shoot = null; else {
          var x = shoot.x + shoot.dx * k, y = shoot.y + shoot.dy * k;
          var g = ctx.createLinearGradient(x, y, x - shoot.dx * 0.25, y - shoot.dy * 0.25);
          g.addColorStop(0, 'rgba(255,255,255,' + (1 - k) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - shoot.dx * 0.25, y - shoot.dy * 0.25); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }
    function loop(t) {
      if (!shoot && t - last > 3500 && Math.random() < 0.02) { last = t; shoot = { t: t, x: Math.random() * w * 0.7 + w * 0.1, y: Math.random() * h * 0.3, dx: 300 + Math.random() * 200, dy: 120 + Math.random() * 80 }; }
      draw(t); raf = requestAnimationFrame(loop);
    }
    function start() { cancelAnimationFrame(raf); if (reduce && reduce.matches) draw(0); else raf = requestAnimationFrame(loop); }
    size(); start();
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); start(); }, 150); });
    if (reduce && reduce.addEventListener) reduce.addEventListener('change', start);
    document.addEventListener('visibilitychange', function () { if (document.hidden) cancelAnimationFrame(raf); else start(); });
  }

  /* ---------- rocket launch ---------- */
  function launch(canvas) {
    if (!canvas) return;
    var ctx = canvas.getContext('2d'), glow = $('.pad-glow');
    var w, h, dpr, raf, parts = [], t0 = 0, running = false, visible = true;
    var FLIGHT = 7600, PAUSE = 2200, CYCLE = FLIGHT + PAUSE;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function ease(k) { return k < 0 ? 0 : Math.pow(k, 2.15); }
    function state(time) {
      var k = (time % CYCLE) / FLIGHT;
      var sc = Math.max(0.8, Math.min(1.4, w / 1100));
      var baseX = w * (w < 760 ? 0.8 : 0.72);
      var startY = h + 40, endY = -260 * sc;
      var y = startY + (endY - startY) * ease(k);
      var sway = Math.sin(k * 5.2) * 6 * sc + k * 26 * sc;
      var tilt = Math.cos(k * 5.2) * 0.025 + 0.02 * k;
      return { k: k, x: baseX + sway, y: y, sc: sc, tilt: tilt, flying: k <= 1 };
    }
    function rocket(r, time) {
      var s = r.sc;
      ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.tilt); ctx.scale(s, s);
      // flame
      var fl = 46 + Math.sin(time / 30) * 6 + Math.random() * 8;
      var g = ctx.createLinearGradient(0, 30, 0, 30 + fl);
      g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(0.25, 'rgba(255,214,120,.95)'); g.addColorStop(0.6, 'rgba(255,120,50,.7)'); g.addColorStop(1, 'rgba(255,80,40,0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-7, 30); ctx.quadraticCurveTo(-9, 30 + fl * 0.45, 0, 30 + fl); ctx.quadraticCurveTo(9, 30 + fl * 0.45, 7, 30); ctx.closePath(); ctx.fill();
      var rg = ctx.createRadialGradient(0, 40, 0, 0, 40, 70);
      rg.addColorStop(0, 'rgba(255,190,110,.55)'); rg.addColorStop(1, 'rgba(255,140,70,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 40, 70, 0, 6.283); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      // fins
      ctx.fillStyle = '#1b2bb8';
      ctx.beginPath(); ctx.moveTo(-9, 10); ctx.lineTo(-17, 30); ctx.lineTo(-17, 36); ctx.lineTo(-8, 28); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(9, 10); ctx.lineTo(17, 30); ctx.lineTo(17, 36); ctx.lineTo(8, 28); ctx.closePath(); ctx.fill();
      // body
      var bg = ctx.createLinearGradient(-9, 0, 9, 0);
      bg.addColorStop(0, '#9aa3d6'); bg.addColorStop(0.35, '#ffffff'); bg.addColorStop(0.7, '#e6e9ff'); bg.addColorStop(1, '#7f88c4');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.moveTo(0, -46); ctx.bezierCurveTo(9, -34, 9, -20, 9, -8); ctx.lineTo(9, 28); ctx.lineTo(-9, 28); ctx.lineTo(-9, -8); ctx.bezierCurveTo(-9, -20, -9, -34, 0, -46); ctx.closePath(); ctx.fill();
      // nose band + window + nozzle
      ctx.fillStyle = '#2F55FF'; ctx.beginPath(); ctx.moveTo(0, -46); ctx.bezierCurveTo(5, -40, 7, -33, 7.6, -28); ctx.lineTo(-7.6, -28); ctx.bezierCurveTo(-7, -33, -5, -40, 0, -46); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0b0f3a'; ctx.beginPath(); ctx.arc(0, -12, 4, 0, 6.283); ctx.fill();
      ctx.strokeStyle = '#FFB98E'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#2a2f5c'; ctx.fillRect(-6, 28, 12, 4);
      ctx.restore();
    }
    function emit(r, n) {
      for (var i = 0; i < n; i++) {
        var a = r.tilt + (Math.random() - 0.5) * 0.5;
        var sp = (1.2 + Math.random() * 2.2) * r.sc;
        var nx = r.x - Math.sin(r.tilt) * 32 * r.sc, ny = r.y + Math.cos(r.tilt) * 32 * r.sc;
        parts.push({ x: nx + (Math.random() - 0.5) * 6 * r.sc, y: ny, vx: Math.sin(a) * sp * 0.6 + (Math.random() - 0.5) * 0.6, vy: Math.cos(a) * sp, life: 0, max: 1600 + Math.random() * 1800, r: (3 + Math.random() * 4) * r.sc, spark: Math.random() < 0.07 });
      }
      if (parts.length > 900) parts.splice(0, parts.length - 900);
    }
    function drawParts(dt) {
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i]; p.life += dt;
        if (p.life > p.max) { parts.splice(i, 1); continue; }
        var k = p.life / p.max;
        p.x += p.vx * dt / 16; p.y += p.vy * dt / 16;
        p.vx *= 0.985; p.vy *= 0.975; p.vy -= 0.004 * dt / 16; // smoke slowly drifts
        p.vx += 0.012 * dt / 16; // light wind
        if (p.spark) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = 'rgba(255,' + Math.round(220 - 120 * k) + ',120,' + (1 - k) + ')';
          ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, 6.283); ctx.fill();
          continue;
        }
        var rad = p.r + k * 34 * (p.r / 5);
        if (k < 0.12) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = 'rgba(255,' + Math.round(200 - k * 600) + ',' + Math.round(120 - k * 400) + ',' + (0.55 * (1 - k / 0.12)) + ')';
        } else {
          ctx.globalCompositeOperation = 'source-over';
          var a = 0.22 * (1 - k) * (1 - k);
          ctx.fillStyle = 'rgba(255,222,205,' + a + ')';
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, 6.283); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    var last = 0;
    function frame(now) {
      if (!t0) t0 = now; var time = now - t0, dt = Math.min(50, now - (last || now)); last = now;
      ctx.clearRect(0, 0, w, h);
      var r = state(time);
      if (r.flying) emit(r, r.k < 0.15 ? 9 : 6);
      drawParts(dt);
      if (r.flying && r.y > -120) rocket(r, now);
      if (glow) {
        var gk = r.flying ? Math.max(0, 1 - r.k * 1.6) : 0;
        glow.style.opacity = (gk * (0.85 + Math.random() * 0.15)).toFixed(3);
      }
      raf = requestAnimationFrame(frame);
    }
    function still() {
      cancelAnimationFrame(raf); running = false; ctx.clearRect(0, 0, w, h);
      var r = { x: w * (w < 760 ? 0.8 : 0.72), y: h * 0.42, sc: Math.max(0.8, Math.min(1.4, w / 1100)), tilt: 0.02 };
      rocket(r, 0); if (glow) glow.style.opacity = '0';
    }
    function start() {
      if (reduce && reduce.matches) { still(); return; }
      if (running || !visible || document.hidden) return;
      running = true; last = 0; raf = requestAnimationFrame(frame);
    }
    function stop() { cancelAnimationFrame(raf); running = false; }
    size(); start();
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); if (reduce && reduce.matches) still(); }, 150); });
    if (reduce && reduce.addEventListener) reduce.addEventListener('change', function () { stop(); parts = []; start(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); else stop(); }).observe(canvas);
  }

  /* ---------- optional photos: shown only if the file exists ---------- */
  function photos() {
    $$('[data-img]').forEach(function (el) {
      var src = el.getAttribute('data-img'), im = new Image();
      im.onload = function () { el.style.backgroundImage = 'url("' + src + '")'; el.classList.add('has-img'); };
      im.src = src;
    });
  }

  /* ---------- product cards ---------- */
  function prodCard(p) {
    return '<article class="prod rv"><div class="top"><span>' + esc(p.brand.toUpperCase()) + '</span><span class="ok">● В НАЯВНОСТІ</span></div>' +
      '<div class="pimg" data-img="img/products/' + esc(p.code) + '.jpg" role="img" aria-label="' + esc(p.name) + '"><svg viewBox="0 0 48 48" aria-hidden="true">' + ICONS[p.cat] + '</svg></div>' +
      '<div class="code">Код ' + esc(p.code) + '</div><div class="nm">' + esc(p.name) + '</div>' +
      '<div class="bot"><span class="price">' + money(p.price) + ' ₴</span><button type="button" class="add" data-add="' + esc(p.code) + '">Купити</button></div></article>';
  }
  function listRow(p, i) {
    return '<article class="lrow" style="animation-delay:' + Math.min(i * 40, 400) + 'ms"><div class="b"><b>' + esc(p.brand) + '</b><small>' + esc(p.code) + '</small></div>' +
      '<div class="d"><b>' + esc(p.name) + '</b><small>' + esc(CATS[p.cat]) + '</small></div>' +
      '<div class="s ok">● В НАЯВНОСТІ</div><div class="price">' + money(p.price) + ' ₴</div>' +
      '<button type="button" class="add" data-add="' + esc(p.code) + '">Купити</button></article>';
  }

  /* ---------- catalog page ---------- */
  function catalog() {
    var list = $('#list'); if (!list) return;
    var params = new URLSearchParams(location.search);
    var state = { q: params.get('q') || '', cat: params.get('cat') || 'all' };
    var input = $('#q'); input.value = state.q;
    var side = $('#cats');
    function renderCats() {
      var html = '<div class="h">Категорія</div>' + chip('all', 'Усі', PRODUCTS.length);
      Object.keys(CATS).forEach(function (k) { html += chip(k, CATS[k], PRODUCTS.filter(function (p) { return p.cat === k; }).length); });
      side.innerHTML = html;
    }
    function chip(k, label, n) { return '<button type="button" class="chip' + (state.cat === k ? ' on' : '') + '" data-cat="' + k + '" aria-pressed="' + (state.cat === k) + '">' + esc(label) + '<em>' + n + '</em></button>'; }
    function render() {
      var s = state.q.trim().toLowerCase();
      var rows = PRODUCTS.filter(function (p) { return (state.cat === 'all' || p.cat === state.cat) && (p.code + ' ' + p.brand + ' ' + p.name).toLowerCase().indexOf(s) !== -1; });
      $('#found').textContent = rows.length ? 'Знайдено: ' + rows.length : '';
      list.innerHTML = rows.length ? rows.map(listRow).join('') :
        '<div class="card" style="min-height:0"><h3>Не знайшли потрібну деталь?</h3><p>Ми знаходимо рідкісні та нестандартні рішення. Надішліть код або VIN — підберемо під замовлення.</p><div class="row"><a class="btn" href="' + TG_URL + '" target="_blank" rel="noopener">Написати в Telegram</a><a class="btn ghost" href="tel:+380504947777">' + PHONE + '</a></div></div>';
      renderCats(); refresh();
      var u = new URL(location.href); state.q ? u.searchParams.set('q', state.q) : u.searchParams.delete('q'); state.cat !== 'all' ? u.searchParams.set('cat', state.cat) : u.searchParams.delete('cat');
      history.replaceState(null, '', u);
    }
    input.addEventListener('input', function () { state.q = input.value; render(); });
    side.addEventListener('click', function (e) { var b = e.target.closest('[data-cat]'); if (b) { state.cat = b.getAttribute('data-cat'); render(); } });
    $('#searchForm').addEventListener('submit', function (e) { e.preventDefault(); });
    render();
  }

  /* ---------- init ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    stars($('#stars'), 9000);
    launch($('#launch'));
    var home = $('#homeProducts');
    if (home) home.innerHTML = ['5288', 'SP1240', '32123200001', '915002'].map(function (c) { return prodCard(byCode(c)); }).join('');
    catalog();
    photos();
    refresh();

    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-add]'); if (a) { add(a.getAttribute('data-add')); return; }
      var q = e.target.closest('[data-q]'); if (q) { var k = q.getAttribute('data-q'); setQty(k, (cart[k] || 0) + Number(q.getAttribute('data-d'))); return; }
      if (e.target.closest('.cart-btn')) { openCart(); return; }
      if (e.target.closest('#ovl') || e.target.closest('#drawer .x')) { closeCart(); return; }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeCart(); });
    $('#orderBtn').addEventListener('click', function () { if (count()) sendToTelegram(orderText()); });

    var burger = $('.burger'), mnav = $('.mnav');
    if (burger) burger.addEventListener('click', function () { var o = mnav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
    $$('.mnav a').forEach(function (a) { a.addEventListener('click', function () { mnav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }); });

    var hs = $('#heroSearch');
    if (hs) hs.addEventListener('submit', function (e) { e.preventDefault(); var v = $('#heroQ').value.trim(); location.href = 'catalog.html' + (v ? '?q=' + encodeURIComponent(v) : ''); });

    var vf = $('#vinForm');
    if (vf) vf.addEventListener('submit', function (e) {
      e.preventDefault();
      var vin = $('#vin').value.trim(), part = $('#part').value.trim(), tel = $('#tel').value.trim();
      if (!vin && !part) { toast('Вкажіть VIN або яку деталь шукаєте'); return; }
      sendToTelegram('Добрий день! Потрібен підбір запчастини.\nVIN: ' + (vin || '—') + '\nДеталь: ' + (part || '—') + '\nТелефон: ' + (tel || '—'));
    });

    $$('.card').forEach(function (c) {
      c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vis'); io.unobserve(x.target); } }); }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      $$('.rv').forEach(function (el) { io.observe(el); });
    } else $$('.rv').forEach(function (el) { el.classList.add('vis'); });

    var hero = $('.hero');
    if (hero && !(reduce && reduce.matches)) {
      var orb = $('.orb'), halo = $('.halo'), tower = $('.tower'), tick = false;
      window.addEventListener('scroll', function () {
        if (tick) return; tick = true;
        requestAnimationFrame(function () {
          var y = Math.min(window.scrollY, 900);
          if (tower) tower.style.transform = 'translateY(' + (y * 0.25) + 'px)';
          if (halo) halo.style.marginTop = (y * 0.15) + 'px';
          if (orb) orb.style.marginTop = (y * 0.15) + 'px';
          tick = false;
        });
      }, { passive: true });
    }
  });
})();
