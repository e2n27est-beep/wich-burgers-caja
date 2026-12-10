/* Wich Burgers · panel del local: ingreso, estructura, ventanas, sonido y sincronización. */
(function () {
  'use strict';
  WB.init();
  var e = WB.esc;
  var SESSION = 'wich.caja.sesion';
  var DEMO_USER = 'encargado', DEMO_PASS = 'wich2026';

  var PB = window.PB = {
    views: {},
    sound: sessionStorage.getItem('wich.caja.sonido') !== '0',
    flash: false,
    freshIds: [],
    I: {
      menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11h16M5 11a7 5 0 0 1 14 0M4 15h16M6 19h12"/></svg>',
      orders: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
      stats: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 20V11M12 20V5M19 20v-6"/></svg>',
      sound: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9v6h4l5 4V5L9 9H5z"/><path d="M17 9a4 4 0 0 1 0 6"/></svg>',
      mute: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9v6h4l5 4V5L9 9H5z"/><path d="M17 9l4 6M21 9l-4 6"/></svg>',
      bell: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2z"/><path d="M10 21h4"/></svg>',
      wa: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 0 1-11.8 7L4 20l1.1-4A8 8 0 1 1 20 12z"/></svg>',
      check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
      print: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="7"/></svg>',
      down: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
      chev: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
      trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
      photo: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/></svg>',
      ok: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
    }
  };

  /* ---------- Sonido de pedido nuevo (sin archivos: se genera con Web Audio) ---------- */
  var ctx = null;
  PB.unlockAudio = function () {
    try { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (x) { /* sin audio */ }
  };
  PB.ding = function () {
    if (!PB.sound) return;
    PB.unlockAudio();
    if (!ctx) return;
    var t0 = ctx.currentTime;
    [[880, 0], [1320, 0.18], [880, 0.5], [1320, 0.68]].forEach(function (n) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = n[0];
      g.gain.setValueAtTime(0.0001, t0 + n[1]);
      g.gain.exponentialRampToValueAtTime(0.35, t0 + n[1] + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + n[1] + 0.32);
      o.connect(g); g.connect(ctx.destination);
      o.start(t0 + n[1]); o.stop(t0 + n[1] + 0.35);
    });
  };
  document.addEventListener('pointerdown', PB.unlockAudio, { once: true });
  document.addEventListener('keydown', PB.unlockAudio, { once: true });

  PB.say = function (msg) { var r = document.getElementById('sr-live'); r.textContent = ''; setTimeout(function () { r.textContent = msg; }, 50); };

  /* ---------- Ventanas (modal) ---------- */
  var lastFocus = null;
  PB.modal = function (html, opts) {
    lastFocus = document.activeElement;
    var root = document.getElementById('modal-root');
    root.innerHTML = '<div class="overlay" data-overlay><div class="dialog' + (opts && opts.wide ? ' wide' : '') + '" role="dialog" aria-modal="true" aria-labelledby="dlg-t">' + html + '</div></div>';
    var first = root.querySelector('[data-autofocus]') || root.querySelector('button, a, input, select, textarea');
    if (first) first.focus();
  };
  PB.closeModal = function () {
    document.getElementById('modal-root').innerHTML = '';
    if (lastFocus && document.body.contains(lastFocus)) lastFocus.focus();
  };
  document.addEventListener('keydown', function (ev) {
    var root = document.getElementById('modal-root');
    if (!root.firstChild) return;
    if (ev.key === 'Escape') { PB.closeModal(); return; }
    if (ev.key === 'Tab') { // mantener el foco dentro de la ventana
      var f = root.querySelectorAll('button, a[href], input, select, textarea');
      if (!f.length) return;
      if (ev.shiftKey && document.activeElement === f[0]) { ev.preventDefault(); f[f.length - 1].focus(); }
      else if (!ev.shiftKey && document.activeElement === f[f.length - 1]) { ev.preventDefault(); f[0].focus(); }
    }
  });
  document.addEventListener('click', function (ev) {
    if (ev.target.matches('[data-overlay]')) PB.closeModal();
    if (ev.target.closest('[data-close]')) PB.closeModal();
  });

  /* ---------- Fechas ---------- */
  PB.longDate = function (t) {
    var d = WB.DIAS[t.dow];
    return d.charAt(0).toUpperCase() + d.slice(1) + ' ' + t.d + ' de ' + WB.MESES[t.m - 1];
  };

  /* ---------- Ingreso de demo ---------- */
  function loggedIn() { return sessionStorage.getItem(SESSION) === '1'; }
  function renderLogin(err) {
    document.title = 'Wich Burgers · Ingresar al panel';
    document.getElementById('app').innerHTML =
      '<main class="login"><form class="login-card" id="login" novalidate>' +
      '<div style="display:flex;align-items:center;gap:12px"><span class="logo" aria-hidden="true"><b>WICH</b><b>BURGERS</b></span><span style="font-size:13px;color:#A8A8A8;line-height:1.3">Panel<br>del local</span></div>' +
      '<h1>Ingresar al panel</h1>' +
      '<div class="demo-creds" role="note"><b>Demo:</b> entrá con usuario <code>' + DEMO_USER + '</code> y contraseña <code>' + DEMO_PASS + '</code>.<br>Es solo para mostrar cómo se ve. El sistema real usa el login de WordPress con verificación en dos pasos.</div>' +
      '<div style="display:flex;flex-direction:column;gap:6px"><label for="u" class="lb">Usuario</label><input id="u" class="in" autocomplete="username" value="' + DEMO_USER + '"></div>' +
      '<div style="display:flex;flex-direction:column;gap:6px"><label for="pw" class="lb">Contraseña</label><input id="pw" class="in" type="password" autocomplete="current-password" value="' + DEMO_PASS + '"' + (err ? ' aria-invalid="true" aria-describedby="login-err"' : '') + '></div>' +
      (err ? '<p class="fe" id="login-err" role="alert" style="margin:0">' + e(err) + '</p>' : '') +
      '<button class="btn" type="submit" style="min-height:48px;font-size:15px">Entrar</button></form></main>';
    var f = document.getElementById('login');
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      PB.unlockAudio();
      if (f.u.value.trim().toLowerCase() === DEMO_USER && f.pw.value === DEMO_PASS) {
        sessionStorage.setItem(SESSION, '1');
        if (!location.hash || location.hash === '#/') location.hash = '#/pedidos';
        renderShell();
      } else renderLogin('Usuario o contraseña incorrectos. Usá los de la demo, que figuran arriba.');
    });
    document.getElementById(err ? 'pw' : 'u').focus();
  }
  function logout() {
    sessionStorage.removeItem(SESSION);
    PB.closeModal();
    history.replaceState(null, '', location.pathname);
    renderLogin();
  }

  /* ---------- Estructura y navegación ---------- */
  function current() {
    var h = (location.hash || '').replace('#/', '');
    return PB.views[h] ? h : 'pedidos';
  }
  PB.newCount = function () { return WB.orders().list.filter(function (o) { return o.st === 'new'; }).length; };
  function sidebar() {
    var cur = current(), n = PB.newCount();
    var item = function (id, label, icon, extra) {
      return '<a href="#/' + id + '" class="nav"' + (cur === id ? ' aria-current="page"' : '') + '>' + icon + '<span style="flex:1">' + label + '</span>' + (extra || '') + '</a>';
    };
    return '<div class="side-brand"><span class="logo" aria-hidden="true"><b>WICH</b><b>BURGERS</b></span><span>Panel<br>del local</span></div>' +
      '<nav aria-label="Secciones del panel" style="display:flex;flex-direction:column;gap:6px">' +
      item('menu', 'Menú', PB.I.menu) +
      item('pedidos', 'Pedidos', PB.I.orders, n ? '<span class="count" aria-label="' + n + ' nuevos">' + n + '</span>' : '') +
      item('analisis', 'Análisis', PB.I.stats) + '</nav>' +
      '<span style="flex:1"></span>' +
      '<button class="reset-btn" data-act="reset" title="Vuelve el menú y los pedidos a los datos de ejemplo">Reiniciar demo</button>' +
      '<div class="side-foot"><strong>Encargado (demo)</strong><button data-act="logout">Cerrar sesión</button></div>';
  }
  PB.refreshSidebar = function () { var s = document.getElementById('side'); if (s) s.innerHTML = sidebar(); updateTitle(); };
  function updateTitle() {
    var n = PB.newCount();
    var v = PB.views[current()];
    document.title = (n ? '(' + n + ') ' : '') + v.title + ' · Panel Wich Burgers';
  }
  function renderShell() {
    if (!loggedIn()) return renderLogin();
    document.getElementById('app').innerHTML = '<div class="shell"><aside class="side" id="side"></aside><main class="main" id="main" tabindex="-1"></main></div>';
    PB.renderView(true);
  }
  PB.renderView = function (fresh) {
    var main = document.getElementById('main');
    if (!main) return;
    PB.refreshSidebar();
    var v = PB.views[current()];
    var y = window.scrollY;
    v.render(main);
    if (fresh) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
    else window.scrollTo(0, y);
  };
  window.addEventListener('hashchange', function () { if (loggedIn()) { PB.closeModal(); PB.renderView(true); } });

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-act]');
    if (!b) return;
    var a = b.getAttribute('data-act');
    if (a === 'logout') logout();
    if (a === 'reset') {
      PB.modal('<h2 id="dlg-t">¿Reiniciar la demo?</h2><p class="sub" style="margin:0;line-height:1.5">Vuelven el menú, las promos y los pedidos a los datos de ejemplo. Se borran los pedidos hechos desde la web y los cambios del menú. También se vacía el carrito del sitio del cliente.</p>' +
        '<div class="dialog-btns"><button class="btn ghost" data-close>Volver</button><button class="btn" data-act="reset-ok" data-autofocus>Sí, reiniciar</button></div>');
    }
    if (a === 'reset-ok') {
      WB.reset(); PB.closeModal(); PB.syncSeen();
      Object.keys(PB.views).forEach(function (k) { if (PB.views[k].reset) PB.views[k].reset(); });
      PB.renderView(true);
      PB.say('La demo volvió a los datos de ejemplo.');
    }
  });

  /* ---------- Sincronización con el sitio del cliente ---------- */
  function idsNew() { return WB.orders().list.filter(function (o) { return o.st === 'new'; }).map(function (o) { return o.id; }); }
  var knownIds = idsNew();
  var lastOrdersRaw = localStorage.getItem(WB.K.orders);
  var lastMenuRaw = localStorage.getItem(WB.K.menu);
  function checkChanges() {
    var o = localStorage.getItem(WB.K.orders), m = localStorage.getItem(WB.K.menu);
    var oChanged = o !== lastOrdersRaw, mChanged = m !== lastMenuRaw;
    lastOrdersRaw = o; lastMenuRaw = m;
    if (!oChanged && !mChanged) return;
    if (oChanged) {
      var now = idsNew();
      var arrived = now.filter(function (id) { return knownIds.indexOf(id) < 0; });
      knownIds = now;
      if (arrived.length && loggedIn()) {
        PB.flash = true;
        PB.freshIds = arrived;
        PB.ding();
        PB.say('Entró un pedido nuevo: #' + arrived.join(', #'));
      }
    }
    if (!loggedIn() || !document.getElementById('main')) return;
    var v = PB.views[current()];
    if (v.onData) v.onData({ orders: oChanged, menu: mChanged }); else PB.renderView();
    PB.refreshSidebar();
  }
  // Los cambios propios también pasan por acá, para no avisar dos veces.
  PB.syncSeen = function () { lastOrdersRaw = localStorage.getItem(WB.K.orders); lastMenuRaw = localStorage.getItem(WB.K.menu); knownIds = idsNew(); };
  WB.onChange(checkChanges);
  setInterval(checkChanges, 3000);

  PB.start = function () { if (loggedIn()) renderShell(); else renderLogin(); };
})();
