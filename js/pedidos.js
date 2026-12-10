/* Panel · Pedidos: columnas Nuevos → Confirmados → En preparación → En camino. */
(function () {
  'use strict';
  var e = WB.esc, money = WB.money, I = PB.I;
  var COLS = [['new', 'Nuevos', '#FEC801'], ['conf', 'Confirmados', '#338CED'], ['prep', 'En preparación', '#F2950D'], ['road', 'En camino', '#25D366']];

  function first(n) { return String(n || '').trim().split(' ')[0]; }
  function addrOf(o) { return o.mode === 'pickup' ? 'Retira en el local' : o.addr + (o.addrNote ? ' · ' + o.addrNote : ''); }
  // El número es correlativo: el más alto es el más nuevo (salvo justo después de volver a #1).
  function byTime(a, b) { return (b.date + b.time).slice(0, 10).localeCompare((a.date + a.time).slice(0, 10)) || b.id - a.id; }

  function message(o, kind) {
    var L = WB.menu().local, t = money(o.total), n = first(o.name);
    if (kind === 'confirm') {
      return 'Hola ' + n + ', somos Wich Burgers. Recibimos tu pedido #' + o.id + ' por ' + t + '.\n' +
        (o.pay === 'transfer' ? 'Para confirmarlo, transferí ' + t + ' al alias ' + L.alias + ' y avisanos.'
          : (o.mode === 'pickup' ? 'Lo pagás en efectivo cuando lo retirás.' : 'Lo pagás en efectivo cuando te llega.')) + '\n¡Gracias!';
    }
    return o.mode === 'delivery'
      ? 'Hola ' + n + ', tu pedido #' + o.id + ' ya está en camino.' + (o.pay === 'cash' ? '\nRecordá tener ' + t + ' en efectivo.' : '') + '\n¡Que lo disfrutes!'
      : 'Hola ' + n + ', tu pedido #' + o.id + ' ya está listo para retirar en ' + L.direccion.split(',')[0] + '.' + (o.pay === 'cash' ? '\nSon ' + t + ' en efectivo.' : '');
  }

  function card(o) {
    var isNew = o.st === 'new';
    var pay = o.pay === 'cash' ? '<span class="chip cash">Efectivo · paga al ' + (o.mode === 'pickup' ? 'retirar' : 'recibir') + '</span>'
      : o.ok ? '<span class="chip okk">Transferencia aprobada</span>' : '<span class="chip pend">Transferencia pendiente</span>';
    var b = '';
    if (isNew) b += '<button class="btn wa" data-oact="confirm" data-id="' + o.id + '">' + I.wa + 'Confirmar por WhatsApp</button>';
    if (o.st === 'conf' && o.pay === 'transfer' && !o.ok) b += '<button class="btn blue" data-oact="approve" data-id="' + o.id + '">' + I.check + 'Aprobar transferencia</button>';
    if (o.st === 'conf') b += '<button class="btn" data-oact="kitchen" data-id="' + o.id + '">Pasar a preparación</button>';
    if (o.st === 'prep') b += '<button class="btn wa" data-oact="out" data-id="' + o.id + '">' + I.wa + (o.mode === 'delivery' ? 'Avisar que salió' : 'Avisar que está listo') + '</button>';
    if (o.st === 'road') b += '<button class="btn white" data-oact="done" data-id="' + o.id + '">Marcar entregado</button>';
    b += '<div class="row"><button class="btn dark" data-oact="print" data-id="' + o.id + '" aria-label="Imprimir comanda del pedido ' + o.id + '">' + I.print + 'Comanda</button>' +
      (isNew || o.st === 'conf' ? '<button class="btn cancel" data-oact="cancel" data-id="' + o.id + '" aria-label="Cancelar pedido ' + o.id + '">Cancelar</button>' : '') + '</div>';
    return '<article class="ord' + (isNew ? ' new' : '') + (PB.freshIds.indexOf(o.id) >= 0 ? ' fresh' : '') + '" aria-label="Pedido ' + o.id + '">' +
      '<div class="ord-top"><b>#' + o.id + '</b><time>' + e(o.time) + '</time><em></em><span class="mode' + (o.mode === 'pickup' ? ' pick' : '') + '">' + (o.mode === 'delivery' ? 'Delivery' : 'Retiro') + '</span></div>' +
      '<div class="who"><b>' + e(o.name) + '</b><span>' + e(addrOf(o)) + '</span><small>' + e(WB.phoneShow(o.phone)) + '</small></div>' +
      (o.note ? '<div class="onote">Nota: ' + e(o.note) + '</div>' : '') +
      '<ul class="lines">' + o.items.map(function (it) {
        return '<li><b>' + it.q + '×</b><span>' + e(it.n) + (it.note ? '<small>' + e(it.note) + '</small>' : '') + '</span><em>' + money(it.p) + '</em></li>';
      }).join('') + '</ul>' +
      '<div class="ord-tot"><b>' + money(o.total) + '</b>' + pay + '</div>' +
      '<div class="acts">' + b + '</div></article>';
  }

  function render(main) {
    var t = WB.now();
    var list = WB.orders().list;
    var live = list.filter(function (o) { return ['new', 'conf', 'prep', 'road'].indexOf(o.st) >= 0; }).sort(byTime);
    var doneToday = list.filter(function (o) { return o.st === 'done' && o.doneDate === t.date; });
    var cancelToday = list.filter(function (o) { return o.st === 'cancel' && (o.cancelDate || o.date) === t.date; });
    var news = live.filter(function (o) { return o.st === 'new'; });
    var set = WB.settings(), L = WB.menu().local;
    var open = set.open !== false;
    var h = '<div class="head"><div class="head-txt"><h1>Pedidos de hoy</h1><span>' + PB.longDate(t) + ' · ' + doneToday.length + ' entregados · se actualiza solo</span></div>' +
      '<button class="pill-info" data-oact="sound" aria-pressed="' + PB.sound + '">' + (PB.sound ? I.sound + 'Sonido activado' : I.mute + 'Sonido apagado') + '</button>' +
      '<button class="open-sw" data-oact="open" aria-pressed="' + open + '" aria-label="Recibir pedidos por la web"><i aria-hidden="true"></i>' + (open ? 'Local abierto' : 'Local cerrado') + '</button>' +
      (open && !WB.inSchedule(L) ? '<span class="open-note">Fuera de horario (martes a domingo, ' + L.abre + ' a ' + L.cierra + ' h): la web muestra “cerrado”. Para la demo, abrí el sitio del cliente con ?abierto=1.</span>' : '') +
      (!open ? '<span class="open-note">La web muestra “cerrado” y no deja pedir.</span>' : '') + '</div>';
    if (news.length) {
      var latest = news.slice().sort(byTime)[0];
      h += '<div class="alert' + (PB.flash ? ' ping' : '') + '" role="status">' + I.bell + '<span>Tenés ' + news.length + ' pedido' + (news.length > 1 ? 's nuevos' : ' nuevo') + ' para confirmar</span><small>El más reciente entró a las ' + e(latest.time) + '</small></div>';
    }
    h += '<div class="board">' + COLS.map(function (c) {
      var os = live.filter(function (o) { return o.st === c[0]; });
      return '<section class="col" aria-labelledby="col-' + c[0] + '"><div class="col-h"><i style="background:' + c[2] + '"></i><h2 id="col-' + c[0] + '">' + c[1] + '</h2><span>' + os.length + '</span></div>' +
        (os.length ? os.map(card).join('') : '<p class="nada">Nada por acá</p>') + '</section>';
    }).join('') + '</div>';
    h += '<div class="foot-btns"><button class="btn darker" data-oact="list-done">Entregados hoy · ' + doneToday.length + '</button><button class="btn darker" data-oact="list-cancel">Cancelados · ' + cancelToday.length + '</button></div>';
    main.innerHTML = h;
    PB.flash = false;
    PB.freshIds = [];
  }

  function rerender() { PB.syncSeen(); PB.renderView(); }

  function waModal(o, kind) {
    var phone = WB.waNumber(o.phone);
    var text = message(o, kind);
    var title = kind === 'confirm' ? 'Confirmar pedido #' + o.id : (o.mode === 'delivery' ? 'Avisar que salió #' : 'Avisar que está listo #') + o.id;
    PB.modal('<h2 id="dlg-t">' + title + '</h2><span class="sub">Para ' + e(o.name) + ' · wa.me/' + e(phone || 'número inválido') + '</span>' +
      '<div class="wa-bg"><div class="wa-bubble">' + e(text) + '</div></div>' +
      '<span class="help">Se abre WhatsApp en esta compu con el mensaje escrito. Solo falta apretar Enviar.' + (phone ? '' : ' <b style="color:#FF8A7A">El teléfono no tiene 10 números: revisalo antes.</b>') + '</span>' +
      '<div class="dialog-btns"><button class="btn ghost" data-close>Volver</button><button class="btn wa" data-oact="send" data-id="' + o.id + '" data-kind="' + kind + '" data-autofocus' + (phone ? '' : ' disabled') + '>Abrir WhatsApp</button></div>');
  }

  function printComanda(o) {
    var L = WB.menu().local;
    var pa = document.getElementById('print-area');
    pa.innerHTML = '<div class="cm"><h1>WICH BURGERS</h1><div class="c">Comanda · ' + PB.longDate(WB.now()) + '</div>' +
      '<div class="num">#' + o.id + '</div><div class="c big">' + (o.mode === 'delivery' ? 'Delivery' : 'Retira en el local') + ' · ' + e(o.time) + ' h</div><hr>' +
      '<div><b>' + e(o.name) + '</b></div><div>' + e(WB.phoneShow(o.phone)) + '</div>' + (o.mode === 'delivery' ? '<div>' + e(addrOf(o)) + '</div>' : '') + '<hr>' +
      '<table>' + o.items.map(function (it) {
        return '<tr><td class="q">' + it.q + 'x</td><td>' + e(it.n) + (it.note ? '<br><b>» ' + e(it.note) + '</b>' : '') + '</td><td class="p">' + money(it.p) + '</td></tr>';
      }).join('') + '</table>' +
      (o.note ? '<div class="note">NOTA: ' + e(o.note) + '</div>' : '') + '<hr>' +
      '<div class="tot"><span>TOTAL</span><span>' + money(o.total) + '</span></div>' +
      '<div>' + (o.pay === 'cash' ? 'EFECTIVO · cobrar al ' + (o.mode === 'pickup' ? 'retirar' : 'entregar') : 'TRANSFERENCIA · ' + (o.ok ? 'aprobada' : 'PENDIENTE')) + '</div>' +
      '<hr><div class="c">' + e(L.direccion) + '</div></div>';
    setTimeout(function () { window.print(); }, 50);
  }

  function listModal(kind) {
    var t = WB.now();
    var list = WB.orders().list.filter(function (o) { return kind === 'done' ? o.st === 'done' && o.doneDate === t.date : o.st === 'cancel' && (o.cancelDate || o.date) === t.date; }).sort(byTime);
    var total = list.reduce(function (s, o) { return s + o.total; }, 0);
    PB.modal('<h2 id="dlg-t">' + (kind === 'done' ? 'Entregados hoy' : 'Cancelados hoy') + '</h2><span class="sub">' + list.length + ' pedidos · ' + money(total) + (kind === 'cancel' ? ' (no suman)' : '') + '</span>' +
      (list.length ? '<table class="t"><thead><tr><th scope="col">Pedido</th><th scope="col">Hora</th><th scope="col">Cliente</th><th scope="col">Pago</th><th scope="col" style="text-align:right">Total</th></tr></thead><tbody>' +
        list.map(function (o) {
          return '<tr><td style="font-weight:700">#' + o.id + '</td><td>' + e(o.time) + '</td><td>' + e(o.name) + '</td><td>' + (o.pay === 'cash' ? 'Efectivo' : 'Transferencia') + '</td><td style="text-align:right;font-weight:600">' + money(o.total) + '</td></tr>';
        }).join('') + '</tbody></table>' : '<p class="nada">Todavía no hay.</p>') +
      '<div class="dialog-btns"><button class="btn ghost" data-close data-autofocus style="flex:1">Cerrar</button></div>', { wide: true });
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-oact]');
    if (!b || b.disabled) return;
    var act = b.getAttribute('data-oact'), id = +b.getAttribute('data-id');
    var o = id ? WB.findOrder(id) : null;
    var t = WB.now();
    switch (act) {
      case 'sound':
        PB.sound = !PB.sound; sessionStorage.setItem('wich.caja.sonido', PB.sound ? '1' : '0');
        if (PB.sound) PB.ding();
        PB.renderView(); document.querySelector('[data-oact="sound"]').focus(); break;
      case 'open': {
        var s = WB.settings(); s.open = s.open === false; WB.saveSettings(s);
        PB.renderView(); document.querySelector('[data-oact="open"]').focus();
        PB.say(s.open ? 'Local abierto: la web toma pedidos en horario.' : 'Local cerrado: la web no deja pedir.');
        break;
      }
      case 'confirm': if (o) waModal(o, 'confirm'); break;
      case 'out': if (o) waModal(o, 'out'); break;
      case 'send': {
        var kind = b.getAttribute('data-kind');
        var url = 'https://wa.me/' + WB.waNumber(o.phone) + '?text=' + encodeURIComponent(message(o, kind));
        window.open(url, '_blank', 'noopener');
        WB.updateOrder(id, { st: kind === 'confirm' ? 'conf' : 'road' });
        PB.closeModal(); rerender();
        PB.say('Pedido ' + id + (kind === 'confirm' ? ' confirmado.' : ' en camino.'));
        break;
      }
      case 'approve': WB.updateOrder(id, { ok: true }); rerender(); PB.say('Transferencia del pedido ' + id + ' aprobada.'); break;
      case 'kitchen': WB.updateOrder(id, { st: 'prep' }); rerender(); PB.say('Pedido ' + id + ' en preparación.'); break;
      case 'done': WB.updateOrder(id, { st: 'done', doneDate: t.date, doneTime: t.time }); rerender(); PB.say('Pedido ' + id + ' entregado.'); break;
      case 'cancel':
        PB.modal('<h2 id="dlg-t">¿Cancelar el pedido #' + id + '?</h2><p class="sub" style="margin:0;line-height:1.5">' + e(o.name) + ' · ' + money(o.total) + '. El pedido pasa a Cancelados y no suma en Análisis. Avisale al cliente por WhatsApp.</p>' +
          '<div class="dialog-btns"><button class="btn ghost" data-close data-autofocus>Volver</button><button class="btn cancel" data-oact="cancel-ok" data-id="' + id + '" style="background:#2A0E0B">Sí, cancelar</button></div>');
        break;
      case 'cancel-ok': WB.updateOrder(id, { st: 'cancel', cancelDate: t.date }); PB.closeModal(); rerender(); PB.say('Pedido ' + id + ' cancelado.'); break;
      case 'print': if (o) printComanda(o); break;
      case 'list-done': listModal('done'); break;
      case 'list-cancel': listModal('cancel'); break;
    }
  });

  PB.views.pedidos = { title: 'Pedidos', render: render, onData: function () { PB.renderView(); } };
})();
