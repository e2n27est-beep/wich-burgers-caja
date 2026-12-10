/*
 * Wich Burgers · capa de datos compartida (idéntica en cliente y caja).
 * Los dos sitios viven en el mismo dominio de GitHub Pages, así que comparten
 * localStorage: lo que guarda uno lo lee el otro, y el evento "storage" avisa
 * de los cambios sin recargar.
 * Entre dispositivos distintos (celular del cliente, compu de la caja) los
 * datos viajan por js/sync.js, que avisa con el evento "wb-remote".
 */
(function () {
  'use strict';
  var P = 'wich.v1.';
  var K = { menu: P + 'menu', orders: P + 'orders', settings: P + 'settings', meta: P + 'meta', cart: P + 'cart', mine: P + 'mine' };
  var TZ = 'America/Argentina/Buenos_Aires';
  var MAX_ID = 99999999;

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { alert('No se pudo guardar el cambio (el navegador no tiene lugar). Probá con una foto más chica.'); return false; }
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------- Fechas en hora de Argentina ---------- */
  function now() {
    var parts = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var date = parts.year + '-' + parts.month + '-' + parts.day;
    return { date: date, time: parts.hour + ':' + parts.minute, h: +parts.hour, min: +parts.minute, dow: dowOf(date), y: +parts.year, m: +parts.month, d: +parts.day };
  }
  function toUTC(date) { var a = date.split('-'); return Date.UTC(+a[0], +a[1] - 1, +a[2]); }
  function dowOf(date) { return new Date(toUTC(date)).getUTCDay(); }
  function addDays(date, n) { return new Date(toUTC(date) + n * 86400000).toISOString().slice(0, 10); }
  function daysInMonth(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var DIAS_CORTO = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function ddmm(date) { if (!date) return ''; var a = date.split('-'); return a[2] + '/' + a[1]; }

  /* ---------- Formatos ---------- */
  function money(n) {
    n = Math.round(n || 0);
    var s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (n < 0 ? '-$' : '$') + s;
  }
  function num(s) { return parseInt(String(s == null ? '' : s).replace(/\D/g, ''), 10) || 0; }
  function thousands(n) { return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- Teléfonos ----------
   * WhatsApp necesita 549 + código de área sin 0 + número sin 15.
   * Acepta "11 2345-6789", "011 15 2345-6789", "+54 9 11 2345 6789", etc.
   */
  function phoneDigits(raw) {
    var d = String(raw || '').replace(/\D/g, '');
    if (d.indexOf('54') === 0 && d.length >= 12) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === '9') d = d.slice(1);
    if (d.charAt(0) === '0') d = d.slice(1);
    if (d.length === 12) {
      // Saca el 15 que va después del código de área (de 2, 3 o 4 dígitos).
      for (var a = 2; a <= 4; a++) {
        if (d.substr(a, 2) === '15') { d = d.slice(0, a) + d.slice(a + 2); break; }
      }
    }
    return d;
  }
  function waNumber(raw) { var d = phoneDigits(raw); return d.length === 10 ? '549' + d : ''; }
  function phoneShow(raw) {
    var d = phoneDigits(raw);
    if (d.length !== 10) return String(raw || '');
    if (d.indexOf('11') === 0) return '11 ' + d.slice(2, 6) + '-' + d.slice(6);
    return d.slice(0, 3) + ' ' + d.slice(3, 6) + '-' + d.slice(6);
  }

  /* ---------- Carga inicial ---------- */
  function seed() {
    var S = clone(window.WICH_SEED);
    var t = now();
    S.products.forEach(function (p) { if (p.inStock === undefined) p.inStock = true; if (!p.offer) p.offer = null; if (!p.tag) p.tag = ''; });
    write(K.menu, { local: S.local, products: S.products, promos: S.promos, extraOrder: S.extraOrder });
    var list = S.orders.map(function (o) {
      return {
        id: o.id, date: t.date, time: o.time, st: o.st, mode: o.mode, pay: o.pay, ok: o.ok,
        name: o.name, addr: o.addr, addrNote: o.addrNote, phone: o.phone, note: o.note,
        items: o.items.map(function (i) { return { q: i[0], pid: i[1], n: i[2], p: i[3] }; }),
        total: o.items.reduce(function (s, i) { return s + i[3]; }, 0),
        doneDate: o.st === 'done' ? t.date : '', doneTime: o.doneTime || '',
        source: 'ejemplo'
      };
    });
    var last = list.reduce(function (m, o) { return Math.max(m, o.id); }, 0);
    write(K.orders, { lastId: last, list: list });
    write(K.settings, { open: true });
    write(K.meta, { version: S.version, seedDate: t.date });
    localStorage.removeItem(K.cart);
    localStorage.removeItem(K.mine);
  }
  function init() {
    var meta = read(K.meta, null);
    if (!meta || meta.version !== window.WICH_SEED.version || !read(K.menu, null) || !read(K.orders, null)) seed();
  }
  function reset() {
    Object.keys(K).forEach(function (k) { localStorage.removeItem(K[k]); });
    seed();
  }

  /* ---------- Menú y precios ---------- */
  function menu() { return read(K.menu, { products: [], promos: [], extraOrder: [], local: window.WICH_SEED.local }); }
  function saveMenu(m) { return write(K.menu, m); }
  function product(m, id) { for (var i = 0; i < m.products.length; i++) if (m.products[i].id === id) return m.products[i]; return null; }
  function offerActive(offer, date) {
    if (!offer || !offer.price) return false;
    date = date || now().date;
    if (offer.from && date < offer.from) return false;
    if (offer.to && date > offer.to) return false;
    return true;
  }
  // Precio vigente de un tamaño: { price, old } (old solo si hay oferta)
  function sizePrice(p, sizeId) {
    var s = null;
    for (var i = 0; i < p.sizes.length; i++) if (p.sizes[i].id === sizeId) s = p.sizes[i];
    if (!s) s = p.sizes[0];
    if (p.offer && p.offer.size === s.id && offerActive(p.offer) && p.offer.price < s.price) return { price: p.offer.price, old: s.price, size: s };
    return { price: s.price, old: 0, size: s };
  }
  function extrasFor(m, p) {
    var ids = p.extras === null || p.extras === undefined ? m.extraOrder : p.extras;
    return ids.map(function (id) { return product(m, id); }).filter(function (e) { return e && e.inStock && !e.noExtra; });
  }
  function promoNormal(m, promo) {
    return promo.items.reduce(function (s, it) {
      var p = product(m, it.pid); if (!p) return s;
      var sz = p.sizes.filter(function (x) { return x.id === it.size; })[0] || p.sizes[0];
      return s + sz.price * it.q;
    }, 0);
  }
  function promoItemsText(m, promo) {
    return promo.items.map(function (it) {
      var p = product(m, it.pid); if (!p) return '';
      var sz = p.sizes.filter(function (x) { return x.id === it.size; })[0] || p.sizes[0];
      var label = p.sizes.length > 1 && !(p.cat === 'Entradas' && sz === p.sizes[0]) ? ' ' + sz.label.toLowerCase() : '';
      return (it.q > 1 ? it.q + ' ' : '') + p.name + label;
    }).filter(Boolean).join(' + ');
  }
  function promoInDates(promo, date) {
    date = date || now().date;
    if (promo.from && date < promo.from) return false;
    if (promo.to && date > promo.to) return false;
    return true;
  }
  function promoAvailable(m, promo) {
    return promo.active && promoInDates(promo) && promo.items.every(function (it) { var p = product(m, it.pid); return p && p.inStock; });
  }
  function promoToday(promo) { return !promo.days || !promo.days.length || promo.days.indexOf(now().dow) >= 0; }
  var ORDEN = [2, 3, 4, 5, 6, 0];
  function promoDaysLabel(days) {
    if (!days || !days.length || days.length === 6) return 'Todos los días';
    var idx = days.map(function (d) { return ORDEN.indexOf(d); }).filter(function (i) { return i >= 0; }).sort();
    var names = idx.map(function (i) { return DIAS[ORDEN[i]]; });
    var seguidos = idx.length > 2 && idx[idx.length - 1] - idx[0] === idx.length - 1;
    var txt;
    if (idx.length === 1) txt = names[0];
    else if (seguidos) txt = names[0] + ' a ' + names[names.length - 1];
    else txt = names.slice(0, -1).join(', ') + ' y ' + names[names.length - 1];
    return txt.charAt(0).toUpperCase() + txt.slice(1);
  }

  /* ---------- Pedidos ---------- */
  function orders() { return read(K.orders, { lastId: 0, list: [] }); }
  function saveOrders(o) { return write(K.orders, o); }
  function addOrder(order) {
    var o = orders();
    var id = o.lastId >= MAX_ID ? 1 : o.lastId + 1;   // correlativo: llega a #99.999.999 y vuelve a #1
    order.id = id;
    o.lastId = id;
    o.list.unshift(order);
    saveOrders(o);
    return id;
  }
  function updateOrder(id, patch) {
    var o = orders();
    o.list.forEach(function (x) { if (x.id === id) Object.assign(x, patch); });
    saveOrders(o);
  }
  function findOrder(id) { return orders().list.filter(function (x) { return x.id === id; })[0] || null; }

  /* ---------- Horario ---------- */
  function settings() { return read(K.settings, { open: true }); }
  function saveSettings(s) { return write(K.settings, s); }
  function inSchedule(local, t) {
    t = t || now();
    return local.dias.indexOf(t.dow) >= 0 && t.h >= local.abre && t.h < local.cierra;
  }
  function nextOpening(local, t) {
    t = t || now();
    if (local.dias.indexOf(t.dow) >= 0 && t.h < local.abre) return 'hoy';
    for (var i = 1; i <= 7; i++) {
      var dw = (t.dow + i) % 7;
      if (local.dias.indexOf(dw) >= 0) return i === 1 ? 'mañana' : 'el ' + DIAS[dw];
    }
    return 'pronto';
  }

  /* ---------- Cambios desde otra pestaña o el otro sitio ---------- */
  function onChange(fn) {
    window.addEventListener('storage', function (e) {
      if (e.key === null || (e.key && e.key.indexOf(P) === 0)) fn(e.key);
    });
    window.addEventListener('wb-remote', function (e) { fn(e.detail === undefined ? null : e.detail); });
  }

  window.WB = {
    K: K, read: read, write: write, clone: clone,
    now: now, dowOf: dowOf, addDays: addDays, daysInMonth: daysInMonth, ddmm: ddmm,
    DIAS: DIAS, DIAS_CORTO: DIAS_CORTO, MESES: MESES, ORDEN: ORDEN,
    money: money, num: num, thousands: thousands, esc: esc,
    phoneDigits: phoneDigits, waNumber: waNumber, phoneShow: phoneShow,
    init: init, reset: reset,
    menu: menu, saveMenu: saveMenu, product: product, offerActive: offerActive, sizePrice: sizePrice, extrasFor: extrasFor,
    promoNormal: promoNormal, promoItemsText: promoItemsText, promoAvailable: promoAvailable, promoInDates: promoInDates, promoToday: promoToday, promoDaysLabel: promoDaysLabel,
    orders: orders, saveOrders: saveOrders, addOrder: addOrder, updateOrder: updateOrder, findOrder: findOrder,
    settings: settings, saveSettings: saveSettings, inSchedule: inSchedule, nextOpening: nextOpening,
    onChange: onChange
  };
})();
