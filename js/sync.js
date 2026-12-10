/*
 * Wich Burgers · sincronización entre dispositivos (idéntico en cliente y caja).
 *
 * localStorage solo se comparte dentro del mismo navegador. Para que un pedido
 * hecho desde un celular llegue a la caja de otra computadora, los dos sitios se
 * mandan mensajes por ntfy.sh, un servicio público y gratuito que no pide cuenta.
 *
 *   cliente → caja: pedidos nuevos
 *   caja → cliente: estado del pedido, abierto/cerrado, menú (precios, ofertas,
 *                   stock, promos; las fotos subidas en el panel no viajan)
 *   caja → todos:   "Reiniciar demo"
 *
 * SOLO PARA LA DEMO: el canal es público (cualquiera que lea este código puede
 * leerlo) y ntfy.sh guarda los mensajes 12 horas. Usar solo datos ficticios.
 * El sistema real usa el servidor de WordPress.
 */
(function () {
  'use strict';
  if (!window.WB || !window.fetch || !window.JSON) return;

  var script = document.currentScript;
  var ROLE = (script && script.getAttribute('data-role')) || 'cliente';
  var CANAL = 'https://ntfy.sh/wich-burgers-demo-imwzlk1xxi8s';
  var KS = 'wich.v1.sync';
  var ME = Math.random().toString(36).slice(2, 10);   // esta pestaña: lo propio no se vuelve a aplicar
  var seen = {};          // mensajes ya procesados
  var lastMsg = '';       // último mensaje visto, para pedir lo que falte al reconectar
  var remoteMax = 0;      // número de pedido más alto que circuló desde el último reinicio
  var queue = Promise.resolve();
  var orig = {
    addOrder: WB.addOrder, updateOrder: WB.updateOrder, saveMenu: WB.saveMenu,
    saveSettings: WB.saveSettings, reset: WB.reset
  };

  function st() { return WB.read(KS, {}); }
  function setSt(p) { var s = st(); Object.assign(s, p); WB.write(KS, s); }
  function newUid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function notify(key) {
    try { window.dispatchEvent(new CustomEvent('wb-remote', { detail: key })); } catch (e) { /* navegador viejo */ }
  }

  /* ---------- Enviar ---------- */
  function publish(msg, tries) {
    msg.from = ME;
    var body = JSON.stringify(msg);
    if (body.length > 4000) console.warn('Wich sync: mensaje demasiado grande para ntfy.sh (' + body.length + ' bytes)');
    tries = tries || 0;
    // Sin Content-Type propio: es un pedido "simple" y no necesita permiso previo (CORS).
    return fetch(CANAL, { method: 'POST', body: body }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      if (j && j.id) { seen[j.id] = 1; }
      return j;
    }).catch(function () {
      if (tries < 4) {
        return new Promise(function (res) { setTimeout(res, 2000 * (tries + 1)); }).then(function () { return publish(msg, tries + 1); });
      }
      console.warn('Wich sync: no se pudo enviar', msg.t);
      return null;
    });
  }

  /* El menú entero pesa ~8 KB; comprimido entra en un mensaje (~2 KB). */
  function b64(buf) { var s = '', a = new Uint8Array(buf); for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); }
  function unb64(str) { var s = atob(str), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  function pack(json) {
    if (!window.CompressionStream) return Promise.resolve({ j: json });
    var cs = new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'));
    return new Response(cs).arrayBuffer().then(function (b) { return { z: b64(b) }; });
  }
  function unpack(p) {
    if (p.j) return Promise.resolve(JSON.parse(p.j));
    if (!window.DecompressionStream) return Promise.reject(new Error('sin DecompressionStream'));
    var ds = new Blob([unb64(p.z)]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(ds).text().then(JSON.parse);
  }
  function menuForWire() {
    var m = WB.clone(WB.menu());
    var noData = function (v) { return /^data:/.test(v || '') ? '' : v; };
    (m.products || []).forEach(function (p) { p.img = noData(p.img); p.photo = noData(p.photo); });
    (m.promos || []).forEach(function (p) { p.img = noData(p.img); });
    return JSON.stringify(m);
  }
  function sendMenu(force) {
    var json = menuForWire();
    if (!force && st().menuSent === json) return;
    setSt({ menuSent: json });
    pack(json).then(function (p) { publish({ t: 'menu', m: p }); });
  }
  var menuTimer = null;
  function sendMenuSoon() { clearTimeout(menuTimer); menuTimer = setTimeout(function () { sendMenu(false); }, 700); }

  /* ---------- Recibir ---------- */
  function addRemoteOrder(ord) {
    if (!ord || !ord.uid) return;
    var o = WB.orders();
    if (o.list.some(function (x) { return x.uid === ord.uid; })) return;   // ya está (mismo navegador)
    if (o.list.some(function (x) { return x.id === ord.id; })) {
      // Dos pedidos con el mismo número: la caja le da uno nuevo y le avisa al cliente.
      var nid = Math.max(o.lastId, remoteMax) + 1;
      publish({ t: 'renum', uid: ord.uid, old: ord.id, id: nid });
      ord.id = nid;
      remoteMax = nid;
    }
    o.lastId = Math.max(o.lastId, ord.id);
    o.list.unshift(ord);
    WB.saveOrders(o);
    notify(WB.K.orders);
  }
  function renum(m) {
    var o = WB.orders(), hit = false;
    o.list.forEach(function (x) { if (x.uid === m.uid && x.id !== m.id) { x.id = m.id; hit = true; } });
    if (!hit) return;
    o.lastId = Math.max(o.lastId, m.id);
    WB.saveOrders(o);
    var mine = WB.read(WB.K.mine, []);
    WB.write(WB.K.mine, mine.map(function (id) { return id === m.old ? m.id : id; }));
    if (location.hash === '#/listo/' + m.old) location.replace('#/listo/' + m.id);
    notify(WB.K.orders);
  }
  function updRemote(m) {
    var o = WB.orders(), hit = false;
    o.list.forEach(function (x) {
      var match = m.uid ? x.uid === m.uid : (ROLE === 'caja' && !x.uid && x.id === m.id);
      if (match) { Object.assign(x, m.patch); hit = true; }
    });
    if (hit) { WB.saveOrders(o); notify(WB.K.orders); }
  }
  function apply(ev) {
    if (!ev || ev.event !== 'message' || !ev.id) return;
    var mine = seen[ev.id] === 1;           // lo mandó esta pestaña (ya está aplicado)
    if (seen[ev.id] === 2) return;
    seen[ev.id] = 2;
    lastMsg = ev.id;
    var m;
    try { m = JSON.parse(ev.message); } catch (e) { return; }
    if (!m || !m.t) return;
    if (m.t === 'order' && m.o) remoteMax = Math.max(remoteMax, m.o.id || 0);
    if (m.t === 'renum') remoteMax = Math.max(remoteMax, m.id || 0);
    if (m.t === 'reset') remoteMax = 0;
    if (mine || m.from === ME) { if (m.t === 'reset') setSt({ resetId: ev.id }); return; }
    switch (m.t) {
      case 'reset':
        if (st().resetId !== ev.id) { setSt({ resetId: ev.id }); orig.reset(); notify(null); }
        return;
      case 'order': if (ROLE === 'caja') addRemoteOrder(m.o); return;
      case 'renum': renum(m); return;
      case 'upd': updRemote(m); return;
      case 'open': {
        var s = WB.settings(), v = m.open !== false;
        if ((s.open !== false) !== v) { s.open = v; orig.saveSettings(s); notify(WB.K.settings); }
        return;
      }
      case 'menu':
        if (ROLE !== 'cliente' || !m.m) return;
        return unpack(m.m).then(function (menu) {
          if (menu && menu.products) { WB.write(WB.K.menu, menu); notify(WB.K.menu); }
        }).catch(function () { /* navegador sin descompresión: queda el menú local */ });
    }
  }
  function enqueue(ev) { queue = queue.then(function () { return apply(ev); }).catch(function () {}); }

  function parseLines(txt) {
    return txt.split('\n').filter(Boolean).map(function (l) {
      try { return JSON.parse(l); } catch (e) { return null; }
    }).filter(function (ev) { return ev && ev.event === 'message'; });
  }
  /* Al abrir la página: todo lo que pasó desde el último "Reiniciar demo". */
  function catchUp(since) {
    return fetch(CANAL + '/json?poll=1&since=' + (since || 'all')).then(function (r) { return r.text(); }).then(function (txt) {
      var evs = parseLines(txt);
      if (!since) {
        var cut = -1;
        evs.forEach(function (ev, i) { try { if (JSON.parse(ev.message).t === 'reset') cut = i; } catch (e) { /* no es nuestro */ } });
        if (cut >= 0) {
          var r = evs[cut];
          if (st().resetId !== r.id) { setSt({ resetId: r.id }); orig.reset(); notify(null); }
          evs.slice(0, cut + 1).forEach(function (ev) { seen[ev.id] = 2; lastMsg = ev.id; });
          evs = evs.slice(cut + 1);
        }
      }
      evs.forEach(enqueue);
      return queue;
    });
  }
  /* En vivo: una conexión abierta (EventSource se reconecta solo y pide desde el último). */
  var es = null;
  function connect() {
    if (!window.EventSource) return;
    if (es) es.close();
    es = new EventSource(CANAL + '/sse' + (lastMsg ? '?since=' + lastMsg : ''));
    es.onmessage = function (e) { try { enqueue(JSON.parse(e.data)); } catch (x) { /* keepalive */ } };
  }
  function refresh() { catchUp(lastMsg).catch(function () {}); }

  /* ---------- Lo que hace cada sitio ---------- */
  if (ROLE === 'cliente') {
    WB.addOrder = function (order) {
      var o = WB.orders();
      if (remoteMax > o.lastId && remoteMax < 99999999) { o.lastId = remoteMax; WB.saveOrders(o); }
      order.uid = order.uid || newUid();
      var id = orig.addOrder(order);
      publish({ t: 'order', o: order });
      return id;
    };
  } else {
    WB.updateOrder = function (id, patch) {
      orig.updateOrder(id, patch);
      var x = WB.findOrder(id);
      publish({ t: 'upd', uid: x && x.uid, id: id, patch: patch });
    };
    WB.saveSettings = function (s) {
      var r = orig.saveSettings(s);
      publish({ t: 'open', open: s.open !== false });
      return r;
    };
    WB.saveMenu = function (m) {
      var r = orig.saveMenu(m);
      if (r !== false) sendMenuSoon();
      return r;
    };
    WB.reset = function () {
      orig.reset();
      remoteMax = 0;
      setSt({ menuSent: menuForWire() });
      publish({ t: 'reset' }).then(function (j) { if (j && j.id) setSt({ resetId: j.id }); });
    };
  }

  catchUp().catch(function () {}).then(function () {
    connect();
    if (ROLE === 'caja') sendMenu(false);   // por si el menú cambió antes de abrir el cliente
  });
  // El celular corta la conexión con la pantalla apagada: al volver, se pone al día.
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });
  setInterval(refresh, 45000);

  window.WBSync = { canal: CANAL, role: ROLE };
})();
