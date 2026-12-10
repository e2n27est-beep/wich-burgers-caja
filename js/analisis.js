/* Panel · Análisis. Solo suman los pedidos entregados.
 * Los días anteriores a la carga de la demo se completan con un historial de ejemplo
 * (siempre el mismo para cada fecha). Desde ese día en adelante cuentan los pedidos reales de la demo. */
(function () {
  'use strict';
  var e = WB.esc, money = WB.money, I = PB.I;
  var st = { ym: '', sel: '', hover: '', all: false };

  /* ---------- Historial de ejemplo ---------- */
  var cache = {};
  function rng(seedStr) {
    var h = 2166136261;
    for (var i = 0; i < seedStr.length; i++) { h ^= seedStr.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; };
  }
  var SEEDP = {};
  window.WICH_SEED.products.forEach(function (p) { SEEDP[p.id] = p; });
  var BURGERS = [['cheese', 14], ['baconesa', 12], ['smokegg', 9], ['clasica', 8], ['cuarto', 7], ['oklahoma', 7], ['crispy', 6], ['smokespicy', 6], ['criolla', 5], ['champi', 5], ['tastyring', 5], ['wildblue', 4], ['crispychicken', 6], ['veggie', 3], ['veggiebbq', 3]];
  var BTOTAL = BURGERS.reduce(function (s, b) { return s + b[1]; }, 0);
  function pick(r) { var x = r() * BTOTAL; for (var i = 0; i < BURGERS.length; i++) { x -= BURGERS[i][1]; if (x <= 0) return BURGERS[i][0]; } return 'cheese'; }
  function line(pid, sizeIdx, q) {
    var p = SEEDP[pid], s = p.sizes[Math.min(sizeIdx, p.sizes.length - 1)];
    return { q: q, pid: pid, n: p.name + (p.sizes.length > 1 ? ' ' + s.label.toLowerCase() : ''), u: s.price, p: s.price * q };
  }
  function synthDay(date) {
    if (cache[date]) return cache[date];
    var dow = WB.dowOf(date), out = [];
    if (dow !== 1) {
      var r = rng('wich' + date);
      var base = { 2: 20, 3: 22, 4: 25, 5: 40, 6: 46, 0: 36 }[dow];
      // El local crece un poco cada mes (para que la comparación con el mes anterior tenga sentido)
      var grow = 1 + 0.1 * ((+date.slice(0, 4) - 2026) * 12 + (+date.slice(5, 7)) - 10);
      var n = Math.round(base * grow * (0.85 + r() * 0.3));
      var mins = [];
      for (var i = 0; i < n; i++) {
        var x = r(), slot = x < 0.28 ? 0 : x < 0.74 ? 1 : 2;
        mins.push(slot * 60 + Math.floor(r() * 60));
      }
      mins.sort(function (a, b) { return a - b; });
      mins.forEach(function (m, i) {
        var items = [], nb = r() < 0.5 ? 1 : r() < 0.7 ? 2 : 3;
        var got = {};
        for (var k = 0; k < nb; k++) { var pid = pick(r), sz = r() < 0.6 ? 0 : 1; var key = pid + sz; if (got[key]) got[key].q++; else { got[key] = line(pid, sz, 1); items.push(got[key]); } }
        items.forEach(function (it) { it.p = it.u * it.q; });
        if (r() < 0.45) items.push(line('papas', r() < 0.6 ? 0 : 1, 1));
        if (r() < 0.10) items.push(line('nuggets', r() < 0.7 ? 0 : 1, 1));
        if (r() < 0.08) items.push(line('aros20', 0, 1));
        if (r() < 0.15) items.push(line('dip', 0, 1 + Math.floor(r() * 2)));
        var hh = 20 + Math.floor(m / 60), mm = m % 60;
        out.push({
          id: 0, date: date, time: hh + ':' + String(mm).padStart(2, '0'), st: r() < 0.02 ? 'cancel' : 'done',
          mode: r() < 0.7 ? 'delivery' : 'pickup', pay: r() < 0.45 ? 'cash' : 'transfer', ok: true,
          items: items, total: items.reduce(function (s, it) { return s + it.p; }, 0), sample: true
        });
      });
    }
    cache[date] = out;
    return out;
  }
  function monthStart(ym) { return ym + '-01'; }
  function shiftMonth(ym, n) { var y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1 + n; y += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return y + '-' + String(m + 1).padStart(2, '0'); }
  function allOrders() {
    var t = WB.now();
    var meta = WB.read(WB.K.meta, { seedDate: t.date });
    var start = monthStart(shiftMonth(t.date.slice(0, 7), -2));
    var list = [], d = start, id = 1;
    while (d < meta.seedDate && d <= t.date) {
      synthDay(d).forEach(function (o) { o.id = id++; list.push(o); });
      d = WB.addDays(d, 1);
    }
    return list.concat(WB.orders().list);
  }

  /* ---------- Cálculos ---------- */
  function sum(list) { return list.reduce(function (s, o) { return s + o.total; }, 0); }
  function done(list) { return list.filter(function (o) { return o.st === 'done'; }); }
  function k(n) { return '$' + WB.thousands(Math.round(n / 1000)) + 'k'; }
  function mShort(v, top) {
    if (v === 0) return '$0';
    if (v >= 1e6 || top >= 1e6) return '$' + String(Math.round(v / 1e5) / 10).replace('.', ',') + ' M';
    return '$' + Math.round(v / 1000) + 'k';
  }
  function niceMax(v) {
    var steps = [100000, 200000, 400000, 500000, 1000000, 2000000, 4000000, 5000000, 10000000];
    for (var i = 0; i < steps.length; i++) if (v <= steps[i]) return steps[i];
    return Math.ceil(v / 1e7) * 1e7;
  }
  function dayLabel(date) { var dw = WB.dowOf(date); return WB.DIAS_CORTO[dw] + ' ' + (+date.slice(8)); }

  /* ---------- Vista ---------- */
  function render(main) {
    var t = WB.now();
    var orders = allOrders();
    if (!st.ym) st.ym = t.date.slice(0, 7);
    var ym = st.ym, y = +ym.slice(0, 4), m = +ym.slice(5, 7);
    var isCur = ym === t.date.slice(0, 7);
    var dim = WB.daysInMonth(y, m);
    var lastDay = isCur ? t.d : dim;
    var inMonth = orders.filter(function (o) { return o.date.slice(0, 7) === ym; });
    var del = done(inMonth);
    var byDay = {};
    del.forEach(function (o) { (byDay[o.date] = byDay[o.date] || []).push(o); });
    if (!st.sel || st.sel.slice(0, 7) !== ym) {
      var ds = Object.keys(byDay).sort();
      st.sel = isCur && byDay[t.date] ? t.date : (ds[ds.length - 1] || '');
      st.hover = st.sel; st.all = false;
    }

    // Hoy
    var today = orders.filter(function (o) { return o.date === t.date; });
    var tDone = done(today), tCancel = today.filter(function (o) { return o.st === 'cancel'; });
    var live = WB.orders().list.filter(function (o) { return ['new', 'conf', 'prep', 'road'].indexOf(o.st) >= 0; });
    var cash = tDone.filter(function (o) { return o.pay === 'cash'; }), tr = tDone.filter(function (o) { return o.pay === 'transfer'; });
    var pend = live.filter(function (o) { return o.pay === 'transfer' && !o.ok && o.st !== 'new'; });
    var tTot = sum(tDone);

    var months = [0, -1, -2].map(function (n) { return shiftMonth(t.date.slice(0, 7), n); });
    var h = '<div class="head"><div class="head-txt"><h1>Análisis</h1><span>Solo suman los pedidos entregados. Es lo que entra (facturación), no la ganancia.</span></div>' +
      '<span class="tag-demo">Datos de ejemplo</span>' +
      '<div class="sel-wrap"><label for="mes" class="sr">Mes</label><select id="mes">' + months.map(function (x) {
        var mm = WB.MESES[+x.slice(5, 7) - 1];
        return '<option value="' + x + '"' + (x === ym ? ' selected' : '') + '>' + mm.charAt(0).toUpperCase() + mm.slice(1) + ' ' + x.slice(0, 4) + '</option>';
      }).join('') + '</select>' + I.chev + '</div>' +
      '<button class="btn" data-aact="export">' + I.down + 'Exportar a Excel</button></div>';

    h += '<section style="display:flex;flex-direction:column;gap:10px" aria-labelledby="hoy-h"><h2 class="h2" id="hoy-h">Hoy, ' + WB.DIAS[t.dow] + ' ' + t.d + ' <small>· ' + (live.length ? 'en curso, ' + live.length + ' pedido' + (live.length > 1 ? 's' : '') + ' todavía sin entregar' : 'no hay pedidos en curso') + '</small></h2><div class="grid4">' +
      '<div class="card"><span class="k">Pedidos entregados</span><span class="bignum">' + tDone.length + '</span><span class="small-muted">' + tCancel.length + ' cancelado' + (tCancel.length === 1 ? '' : 's') + ' (no suma' + (tCancel.length === 1 ? '' : 'n') + ')</span></div>' +
      '<div class="card"><span class="k">Facturado</span><span class="bignum">' + money(tTot) + '</span><span class="small-muted">Envío sin cargo, no suma</span></div>' +
      '<div class="card"><span class="k">Ticket promedio</span><span class="bignum">' + money(tDone.length ? tTot / tDone.length : 0) + '</span><span class="small-muted">Facturado ÷ pedidos</span></div>' +
      '<div class="card" style="gap:10px"><span class="k">Por medio de pago</span>' +
      '<div style="display:flex;height:12px;gap:2px" aria-hidden="true">' + (tTot ? '<span style="flex:' + sum(cash) + ';background:#D28E05;border-radius:4px 0 0 4px"></span><span style="flex:' + sum(tr) + ';background:#338CED;border-radius:0 4px 4px 0"></span>' : '<span style="flex:1;background:#2A2A2A;border-radius:4px"></span>') + '</div>' +
      '<div style="display:flex;flex-direction:column;gap:6px;font-size:13.5px">' +
      '<div style="display:flex;align-items:center;gap:8px"><span class="sw-dot" style="width:10px;height:10px;border-radius:3px;background:#D28E05"></span><span style="flex:1">Efectivo · ' + cash.length + '</span><b>' + money(sum(cash)) + '</b></div>' +
      '<div style="display:flex;align-items:center;gap:8px"><span class="sw-dot" style="width:10px;height:10px;border-radius:3px;background:#338CED"></span><span style="flex:1">Transferencia · ' + tr.length + '</span><b>' + money(sum(tr)) + '</b></div></div>' +
      '<span style="font-size:12.5px;color:#8CC4FF;background:#0E2236;padding:6px 10px;border-radius:10px">' + (pend.length ? pend.length + ' transferencia' + (pend.length > 1 ? 's' : '') + ' por aprobar · ' + money(sum(pend)) : 'No hay transferencias por aprobar') + '</span></div></div></section>';

    // Calendario + detalle
    var offset = (WB.dowOf(ym + '-01') + 6) % 7;
    var cells = '';
    ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].forEach(function (w) { cells += '<span class="wd" aria-hidden="true">' + w + '</span>'; });
    for (var i = 0; i < offset; i++) cells += '<span class="day blank" aria-hidden="true"></span>';
    for (var d = 1; d <= dim; d++) {
      var date = ym + '-' + String(d).padStart(2, '0');
      var list = byDay[date] || [];
      var has = list.length > 0;
      var closed = WB.dowOf(date) === 1;
      var future = date > t.date;
      var cls = 'day' + (has ? ' has' : '') + (date === t.date ? ' today' : '');
      var lab = WB.DIAS[WB.dowOf(date)] + ' ' + d + (has ? ': ' + list.length + ' pedidos, ' + money(sum(list)) : closed ? ': cerrado' : future ? '' : ': sin pedidos');
      cells += '<button class="' + cls + '" data-day="' + date + '"' + (has ? '' : ' disabled') + ' aria-pressed="' + (st.sel === date) + '" aria-label="' + lab + '"><b>' + d + '</b>' +
        (has ? '<span>' + list.length + ' ped.</span><strong>' + k(sum(list)) + '</strong>' : closed && !future ? '<span>Cerrado</span>' : closed ? '<span>Cerrado</span>' : '') + '</button>';
    }
    var selList = (byDay[st.sel] || []).slice().sort(function (a, b) { return a.time.localeCompare(b.time); });
    var rows = st.all ? selList : selList.slice(0, 8);
    h += '<section class="wrap"><div class="card" style="flex:3 1 520px"><div style="display:flex;align-items:baseline;gap:10px"><h2 class="h2" style="flex:1">Calendario del mes</h2><span class="small-muted">Tocá un día para ver sus pedidos</span></div><div class="cal">' + cells + '</div></div>' +
      '<div class="card" style="flex:2 1 360px"><div style="display:flex;align-items:baseline;gap:8px"><h2 class="h2" style="flex:1" id="det-h">' + (st.sel ? dayLabel(st.sel) + ' de ' + WB.MESES[m - 1] : 'Sin pedidos este mes') + '</h2><span style="font-size:13px;color:#A8A8A8">' + selList.length + ' pedidos · ' + money(sum(selList)) + '</span></div>' +
      (selList.length ? '<div class="day-list"><table class="t" aria-labelledby="det-h"><thead><tr><th scope="col" style="width:16%">Pedido</th><th scope="col" style="width:16%">Hora</th><th scope="col" style="width:22%">Productos</th><th scope="col" style="width:22%">Pago</th><th scope="col" style="width:24%;text-align:right">Total</th></tr></thead><tbody>' +
        rows.map(function (o) {
          var u = o.items.reduce(function (s, it) { return s + it.q; }, 0);
          return '<tr><td style="font-weight:700">#' + o.id + '</td><td style="color:#CFCFCF">' + e(o.time) + '</td><td style="color:#CFCFCF">' + u + (u === 1 ? ' producto' : ' productos') + '</td><td><span style="display:flex;align-items:center;gap:6px"><span class="sw-dot" style="background:' + (o.pay === 'cash' ? '#D28E05' : '#338CED') + '"></span>' + (o.pay === 'cash' ? 'Efectivo' : 'Transferencia') + '</span></td><td style="text-align:right;font-weight:600">' + money(o.total) + '</td></tr>';
        }).join('') + '</tbody></table></div>' +
        (selList.length > 8 ? '<button class="link-y" data-aact="all">' + (st.all ? 'Ver menos' : 'Ver los ' + selList.length + ' pedidos del día') + '</button>' : '') : '<p class="small-muted">Elegí un día con pedidos.</p>') +
      '</div></section>';

    // Gráfico
    var vals = [], max = 0;
    for (d = 1; d <= dim; d++) { var dt = ym + '-' + String(d).padStart(2, '0'); var v = sum(byDay[dt] || []); vals.push([dt, v, (byDay[dt] || []).length]); if (v > max) max = v; }
    var top = niceMax(max || 1);
    var hv = vals.filter(function (x) { return x[0] === st.hover; })[0];
    h += '<section class="card" aria-labelledby="chart-h"><div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap"><h2 class="h2" style="flex:1" id="chart-h">Facturación por día · ' + WB.MESES[m - 1] + '</h2><span id="hover-txt" style="font-size:13px;color:#CFCFCF;min-height:18px" aria-live="polite">' + hoverText(hv, t) + '</span></div>' +
      '<div class="chart"><div class="axis" aria-hidden="true">' + [1, 0.75, 0.5, 0.25, 0].map(function (f) { return '<span>' + mShort(top * f, top) + '</span>'; }).join('') + '</div>' +
      '<div style="flex:1;display:flex;flex-direction:column;gap:6px;min-width:0"><div class="plot">' +
      [0, 25, 50, 75].map(function (p) { return '<span class="gl" style="top:' + p + '%"></span>'; }).join('') +
      vals.map(function (x) {
        if (!x[1]) return '<span class="bar" aria-hidden="true"></span>';
        return '<button class="bar' + (x[0] === st.hover ? ' on' : '') + (x[0] === t.date ? ' today' : '') + '" data-bar="' + x[0] + '" aria-label="' + dayLabel(x[0]) + ': ' + x[2] + ' pedidos, ' + money(x[1]) + '"><i style="height:' + Math.max(2, x[1] / top * 100).toFixed(1) + '%"></i></button>';
      }).join('') + '</div><div class="xl" aria-hidden="true">' + vals.map(function (x, i) { var dd = i + 1; return '<span>' + (dd === 1 || dd % 5 === 0 ? dd : '') + '</span>'; }).join('') + '</div></div></div></section>';

    // Resumen del mes
    var prevYm = shiftMonth(ym, -1);
    var prevDim = WB.daysInMonth(+prevYm.slice(0, 4), +prevYm.slice(5, 7));
    var prevEnd = prevYm + '-' + String(Math.min(lastDay, prevDim)).padStart(2, '0');
    var period = del.filter(function (o) { return +o.date.slice(8) <= lastDay; });
    var prevDel = done(orders.filter(function (o) { return o.date.slice(0, 7) === prevYm && o.date <= prevEnd; }));
    var tot = sum(period), prevTot = sum(prevDel);
    var canc = inMonth.filter(function (o) { return o.st === 'cancel' && +o.date.slice(8) <= lastDay; });
    var pct = prevTot ? Math.round((tot - prevTot) / prevTot * 100) : null;
    var prevName = WB.MESES[+prevYm.slice(5, 7) - 1];
    var up = pct === null || pct >= 0;
    var units = {};
    period.forEach(function (o) { o.items.forEach(function (it) { var key = it.pid || it.n; units[key] = (units[key] || 0) + it.q; }); });
    var menu = WB.menu();
    var topP = Object.keys(units).map(function (key) {
      var p = WB.product(menu, key) || SEEDP[key];
      var pr = menu.promos.filter(function (x) { return x.id === key; })[0];
      return [p ? p.name : pr ? 'Promo ' + pr.name : key, units[key]];
    }).filter(function (x) { return x[0] !== 'Salsas o dips'; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5);
    var heat = [2, 3, 4, 5, 6, 0].map(function (dw) { return [dw, [0, 0, 0]]; });
    period.forEach(function (o) { var hr = +o.time.split(':')[0] - 20; var row = heat.filter(function (r) { return r[0] === WB.dowOf(o.date); })[0]; if (row && hr >= 0 && hr <= 2) row[1][hr]++; });
    var hmax = 0, peak = null;
    heat.forEach(function (r) { r[1].forEach(function (v, i) { if (v > hmax) { hmax = v; peak = [r[0], i]; } }); });
    var ramp = ['#2A2410', '#5A4708', '#9A7A05', '#D4A703', '#FEC801'];
    h += '<section style="display:flex;flex-direction:column;gap:10px"><h2 class="h2">Resumen del mes <small>· del 1 al ' + lastDay + ' de ' + WB.MESES[m - 1] + '</small></h2><div class="wrap">' +
      '<div class="card" style="flex:1 1 240px"><span class="k">Total del mes</span><span class="bignum">' + money(tot) + '</span>' +
      (pct === null ? '' : '<span style="display:inline-flex;align-self:flex-start;align-items:center;gap:6px;font-size:13px;font-weight:700;padding:6px 10px;border-radius:999px;' + (up ? 'color:#7EE08A;background:#0F2A12' : 'color:#FFB4A8;background:#2A0E0B') + '"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (up ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6') + '"/></svg>' + Math.abs(pct) + '% ' + (up ? 'más' : 'menos') + ' que del 1 al ' + Math.min(lastDay, prevDim) + ' de ' + prevName + '</span>') +
      '<div style="display:flex;flex-direction:column;gap:8px;font-size:13.5px;color:#CFCFCF;border-top:1px solid #2A2A2A;padding-top:12px">' +
      '<div style="display:flex;justify-content:space-between"><span>Pedidos entregados</span><b style="color:#FFF">' + period.length + '</b></div>' +
      '<div style="display:flex;justify-content:space-between"><span>Ticket promedio</span><b style="color:#FFF">' + money(period.length ? tot / period.length : 0) + '</b></div>' +
      '<div style="display:flex;justify-content:space-between"><span>' + prevName.charAt(0).toUpperCase() + prevName.slice(1) + ', mismo período</span><b style="color:#FFF">' + money(prevTot) + '</b></div>' +
      '<div style="display:flex;justify-content:space-between"><span>Cancelados (no suman)</span><b style="color:#FFF">' + canc.length + ' · ' + money(sum(canc)) + '</b></div></div></div>' +
      '<div class="card" style="flex:1 1 300px"><span class="k">Productos más vendidos · unidades</span><ol style="display:flex;flex-direction:column;gap:12px;margin:0;padding:0;list-style:none">' +
      topP.map(function (p) {
        return '<li style="display:flex;flex-direction:column;gap:5px"><div style="display:flex;font-size:13.5px"><span style="flex:1">' + e(p[0]) + '</span><b>' + p[1] + '</b></div><div style="height:8px;background:#222;border-radius:4px" aria-hidden="true"><div style="height:8px;border-radius:4px;background:#FEC801;width:' + (p[1] / topP[0][1] * 100).toFixed(1) + '%"></div></div></li>';
      }).join('') + (topP.length ? '' : '<li class="small-muted">Todavía no hay ventas este mes.</li>') + '</ol></div>' +
      '<div class="card" style="flex:1 1 300px"><span class="k" id="heat-h">Días y horarios con más pedidos</span><div class="heat" role="table" aria-labelledby="heat-h"><span role="row" style="display:contents"><span role="columnheader"></span><span role="columnheader" style="text-align:center;color:#8A8A8A">20–21 h</span><span role="columnheader" style="text-align:center;color:#8A8A8A">21–22 h</span><span role="columnheader" style="text-align:center;color:#8A8A8A">22–23 h</span></span>' +
      heat.map(function (r) {
        return '<span role="row" style="display:contents"><span role="rowheader" style="color:#A8A8A8;display:flex;align-items:center">' + WB.DIAS_CORTO[r[0]] + '</span>' + r[1].map(function (v) {
          var lvl = hmax ? Math.min(4, Math.floor(v / hmax * 4.999)) : 0;
          return '<span role="cell" class="c" style="background:' + ramp[lvl] + ';color:' + (lvl >= 2 ? '#111' : '#FFF') + '">' + v + '</span>';
        }).join('') + '</span>';
      }).join('') + '</div>' +
      '<span style="font-size:12.5px;color:#CFCFCF">' + (peak ? 'El pico es el <b style="color:#FFF">' + WB.DIAS[peak[0]] + ' de ' + (20 + peak[1]) + ' a ' + (21 + peak[1]) + ' h</b>. ' : '') + 'Los lunes está cerrado.</span></div>' +
      '</div></section>';
    main.innerHTML = h;
  }
  function hoverText(hv, t) { return hv && hv[1] ? dayLabel(hv[0]) + ' · ' + hv[2] + ' pedidos · ' + money(hv[1]) + (hv[0] === t.date ? ' (en curso)' : '') : 'Pasá el mouse por una barra'; }

  function setHover(date) {
    if (st.hover === date) return;
    st.hover = date;
    document.querySelectorAll('.bar').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-bar') === date); });
    var b = document.querySelector('[data-bar="' + date + '"]');
    var txt = document.getElementById('hover-txt');
    if (b && txt) txt.textContent = b.getAttribute('aria-label').replace(':', ' ·').replace(', ', ' · ') + (date === WB.now().date ? ' (en curso)' : '');
  }

  function exportCSV() {
    var ym = st.ym;
    var rows = done(allOrders().filter(function (o) { return o.date.slice(0, 7) === ym; })).sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
    var q = function (s) { s = String(s); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    var lines = [['Pedido', 'Fecha', 'Hora', 'Entrega', 'Pago', 'Productos', 'Unidades', 'Total'].join(';')];
    rows.forEach(function (o) {
      var a = o.date.split('-');
      lines.push([o.id, a[2] + '/' + a[1] + '/' + a[0], o.time, o.mode === 'delivery' ? 'Delivery' : 'Retiro', o.pay === 'cash' ? 'Efectivo' : 'Transferencia',
        o.items.map(function (it) { return it.q + 'x ' + it.n; }).join(' | '), o.items.reduce(function (s, it) { return s + it.q; }, 0), o.total].map(q).join(';'));
    });
    lines.push(['', '', '', '', '', 'TOTAL (' + rows.length + ' pedidos entregados)', '', sum(rows)].map(q).join(';'));
    lines.push('');
    lines.push(q('Datos de ejemplo de la demo de Wich Burgers. Solo pedidos entregados; los cancelados no suman.'));
    var blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'wich-burgers-ventas-' + ym + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    PB.say('Se descargó el archivo con ' + rows.length + ' pedidos.');
  }

  document.addEventListener('click', function (ev) {
    if (!document.getElementById('mes')) return;
    var day = ev.target.closest('[data-day]');
    if (day && !day.disabled) { st.sel = day.getAttribute('data-day'); st.hover = st.sel; st.all = false; PB.renderView(); var nb = document.querySelector('[data-day="' + st.sel + '"]'); if (nb) nb.focus(); return; }
    var bar = ev.target.closest('[data-bar]');
    if (bar) { st.sel = bar.getAttribute('data-bar'); st.hover = st.sel; st.all = false; PB.renderView(); return; }
    var b = ev.target.closest('[data-aact]');
    if (!b) return;
    if (b.getAttribute('data-aact') === 'export') exportCSV();
    if (b.getAttribute('data-aact') === 'all') { st.all = !st.all; PB.renderView(); }
  });
  document.addEventListener('mouseover', function (ev) { var bar = ev.target.closest && ev.target.closest('[data-bar]'); if (bar) setHover(bar.getAttribute('data-bar')); });
  document.addEventListener('focusin', function (ev) { var bar = ev.target.closest && ev.target.closest('[data-bar]'); if (bar) setHover(bar.getAttribute('data-bar')); });
  document.addEventListener('change', function (ev) { if (ev.target.id === 'mes') { st.ym = ev.target.value; st.sel = ''; PB.renderView(); document.getElementById('mes').focus(); } });

  PB.views.analisis = { title: 'Análisis', render: render, reset: function () { st.ym = ''; st.sel = ''; }, onData: function () { PB.renderView(); } };
})();
