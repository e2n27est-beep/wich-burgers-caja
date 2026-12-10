/* Panel · Menú: precios, ofertas, stock, promos y productos nuevos. Todo se ve en la web al instante. */
(function () {
  'use strict';
  var e = WB.esc, money = WB.money, I = PB.I;
  var CATS = ['Burgers', 'Pollo', 'Veggie', 'Entradas', 'Adicionales'];
  var today = WB.now().date;
  var endOfMonth = today.slice(0, 8) + String(WB.daysInMonth(+today.slice(0, 4), +today.slice(5, 7))).padStart(2, '0');

  var st = {
    filter: 'Todas', q: '', form: 'promo', toast: '', bad: false, offerEdit: '', offerErr: '',
    promo: { name: '2 Cheese + papas', items: [{ pid: 'cheese', size: 'doble', q: 2 }, { pid: 'papas', size: 'simple', q: 1 }], price: '36.000', from: today, to: endOfMonth, days: [2, 3, 4], picker: false, err: '' },
    prod: { name: '', cat: 'Bebidas', newCat: '', desc: '', two: false, l1: '', p1: '', l2: '', p2: '', img: '', err: '' }
  };

  function save(m) { var ok = WB.saveMenu(m); PB.syncSeen(); return ok; }
  function setToast(msg, bad) {
    st.toast = msg; st.bad = !!bad;
    var slot = document.getElementById('menu-toast');
    if (slot) slot.innerHTML = toastHTML();
  }
  function toastHTML() { return st.toast ? '<div class="toast' + (st.bad ? ' bad' : '') + '" role="status">' + (st.bad ? '' : I.ok) + e(st.toast) + '</div>' : ''; }
  function sizeOf(p, id) { return p.sizes.filter(function (s) { return s.id === id; })[0] || p.sizes[0]; }

  /* ---------- Filas de productos ---------- */
  function offerCell(p) {
    if (st.offerEdit === p.id) {
      var o = p.offer || {};
      return '<div class="offer-edit" role="group" aria-label="Oferta de ' + e(p.name) + '">' +
        (p.sizes.length > 1 ? '<label class="full">Tamaño<select class="in" id="of-size">' + p.sizes.map(function (s) { return '<option value="' + e(s.id) + '"' + (o.size === s.id ? ' selected' : '') + '>' + e(s.label) + ' (hoy ' + money(s.price) + ')</option>'; }).join('') + '</select></label>' : '<input type="hidden" id="of-size" value="' + e(p.sizes[0].id) + '">') +
        '<label class="full">Precio de oferta<input class="in" id="of-price" inputmode="numeric" placeholder="$ 0" value="' + (o.price ? WB.thousands(o.price) : '') + '"></label>' +
        '<label>Desde <small style="color:#8A8A8A">(opcional)</small><input class="in" id="of-from" type="date" style="color-scheme:dark" value="' + e(o.from || '') + '"></label>' +
        '<label>Hasta <small style="color:#8A8A8A">(opcional)</small><input class="in" id="of-to" type="date" style="color-scheme:dark" value="' + e(o.to || endOfMonth) + '"></label>' +
        (st.offerErr ? '<span class="fe full" role="alert">' + e(st.offerErr) + '</span>' : '') +
        '<button class="btn ghost" data-mact="offer-cancel">Cancelar</button><button class="btn orange" data-mact="offer-save" data-id="' + e(p.id) + '">Guardar</button></div>';
    }
    if (p.offer && p.offer.price) {
      var s = sizeOf(p, p.offer.size);
      var expired = p.offer.to && p.offer.to < today, waiting = p.offer.from && p.offer.from > today;
      var when = expired ? 'Venció el ' + WB.ddmm(p.offer.to) : waiting ? 'Desde el ' + WB.ddmm(p.offer.from) + (p.offer.to ? ' hasta el ' + WB.ddmm(p.offer.to) : '') : p.offer.to ? 'Hasta el ' + WB.ddmm(p.offer.to) : 'Sin fecha de fin';
      return '<div style="display:flex;flex-direction:column;gap:3px"><button class="offer-chip' + (expired || waiting ? ' wait' : '') + '" style="border:0;cursor:pointer" data-mact="offer-edit" data-id="' + e(p.id) + '" title="Cambiar la oferta" aria-label="Oferta ' + (p.sizes.length > 1 ? e(s.label) + ' ' : '') + money(p.offer.price) + ' de ' + e(p.name) + '. Cambiar">' + (p.sizes.length > 1 ? e(s.label) + ' ' : '') + money(p.offer.price) + '</button>' +
        '<span style="font-size:11.5px;color:#A8A8A8;display:flex;align-items:center;gap:4px;flex-wrap:wrap">' + when + ' · <button class="link-y" style="color:#A8A8A8;font-size:11.5px" data-mact="offer-del" data-id="' + e(p.id) + '" aria-label="Quitar oferta de ' + e(p.name) + '">quitar</button></span></div>';
    }
    return '<button class="add-offer" data-mact="offer-edit" data-id="' + e(p.id) + '" aria-label="Poner oferta en ' + e(p.name) + '">+ Poner oferta</button>';
  }
  function priceField(p, i, colLabel) {
    var s = p.sizes[i];
    var id = 'pr-' + p.id + '-' + i;
    return '<div class="pfield dim"><label for="' + e(id) + '">' + e(s.label) + '</label><div><span aria-hidden="true">$</span><input class="in price" id="' + e(id) + '" inputmode="numeric" data-price="' + e(p.id) + '" data-i="' + i + '" value="' + WB.thousands(s.price) + '" aria-label="' + colLabel + ' de ' + e(p.name) + ', ' + e(s.label) + '"></div></div>';
  }
  function row(p) {
    return '<tr class="' + (p.inStock ? '' : 'off') + '"><td><div class="dim" style="display:flex;align-items:center;gap:10px">' +
      (p.img ? '<img class="pimg" src="' + e(p.img) + '" alt="">' : '<span class="pimg" aria-hidden="true"></span>') +
      '<div style="display:flex;flex-direction:column;gap:2px;min-width:0"><span style="font-weight:700">' + e(p.name) + '</span><span style="font-size:12px;color:#8A8A8A">' + e(p.cat) + '</span></div></div></td>' +
      '<td>' + priceField(p, 0, 'Precio') + '</td>' +
      '<td>' + (p.sizes[1] ? priceField(p, 1, 'Precio del segundo tamaño') : '<span style="color:#555" aria-label="No tiene">—</span>') + '</td>' +
      '<td>' + offerCell(p) + '</td>' +
      '<td><div style="display:flex;align-items:center;gap:4px"><button class="sw" data-mact="stock" data-id="' + e(p.id) + '" aria-pressed="' + p.inStock + '" aria-label="' + e(p.name) + ' en venta"><i></i></button>' +
      '<span style="font-size:12.5px;font-weight:700;color:' + (p.inStock ? '#7EE08A' : '#FF8A7A') + '">' + (p.inStock ? 'Sí' : 'Sin stock') + '</span></div></td></tr>';
  }

  /* ---------- Promos ---------- */
  function promoCard(m, pr) {
    var normal = WB.promoNormal(m, pr);
    var when = WB.promoDaysLabel(pr.days) + (pr.from && pr.from > today ? ' · desde el ' + WB.ddmm(pr.from) : '') + (pr.to ? ' · hasta el ' + WB.ddmm(pr.to) : '');
    if (pr.to && pr.to < today) when = 'Venció el ' + WB.ddmm(pr.to);
    return '<div class="pcard' + (pr.active ? '' : ' off') + '"><div class="pthumb tx" aria-hidden="true"><span>PROMO<br>PROMO</span><img src="' + e(pr.img || 'img/promo-cheese-recortada.png') + '" alt=""></div>' +
      '<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:3px"><div style="display:flex;align-items:center;gap:4px"><span style="font-weight:700;font-size:15px;flex:1">' + e(pr.name) + '</span>' +
      '<button class="sw" data-mact="promo-toggle" data-id="' + e(pr.id) + '" aria-pressed="' + pr.active + '" aria-label="Promo ' + e(pr.name) + ' activa"><i></i></button>' +
      '<button class="trash" data-mact="promo-del" data-id="' + e(pr.id) + '" aria-label="Eliminar promo ' + e(pr.name) + '" title="Eliminar promo">' + I.trash + '</button></div>' +
      '<span style="font-size:12.5px;color:#BDBDBD">' + e(WB.promoItemsText(m, pr)) + '</span>' +
      '<span style="font-size:14px;font-weight:700;color:#F2C462">' + money(pr.price) + ' <s style="font-size:12px;font-weight:500;color:#8A8A8A">' + money(normal) + '</s></span>' +
      '<span style="font-size:12px;color:#A8A8A8">' + e(when) + (pr.active ? '' : ' · pausada') + '</span></div></div>';
  }

  /* ---------- Formularios de la derecha ---------- */
  function pill(on, label, attrs, cls) { return '<button class="pill' + (cls ? ' ' + cls : '') + '" aria-pressed="' + on + '" ' + attrs + '>' + label + '</button>'; }
  function promoForm(m) {
    var P = st.promo;
    var normal = WB.promoNormal(m, P);
    var price = WB.num(P.price);
    var save = normal - price;
    var h = '<div style="display:flex;flex-direction:column;gap:10px">' +
      '<div style="display:flex;flex-direction:column;gap:6px"><label for="pn" class="lb">Nombre de la promo</label><input id="pn" class="in" maxlength="40" value="' + e(P.name) + '" placeholder="Ej: 2 Cheese + papas"></div>' +
      '<div style="display:flex;flex-direction:column;gap:6px"><span class="lb" id="incl">Qué incluye</span><div class="pitems" role="list" aria-labelledby="incl">' +
      P.items.map(function (it, i) {
        var p = WB.product(m, it.pid); if (!p) return '';
        var s = sizeOf(p, it.size);
        return '<div class="pitem" role="listitem"><b>' + it.q + '×</b><span>' + e(p.name) + (p.sizes.length > 1 && !(p.cat === 'Entradas' && s === p.sizes[0]) ? ' ' + e(s.label.toLowerCase()) : '') + '</span><em>' + money(s.price * it.q) + '</em><button data-mact="pi-del" data-i="' + i + '" aria-label="Sacar ' + e(p.name) + ' de la promo">×</button></div>';
      }).join('');
    if (P.picker) {
      var opts = CATS.concat(m.products.map(function (p) { return p.cat; }).filter(function (c, i, a) { return CATS.indexOf(c) < 0 && a.indexOf(c) === i; }))
        .filter(function (c) { return c !== 'Adicionales'; }).map(function (c) {
          var ps = m.products.filter(function (p) { return p.cat === c; });
          return ps.length ? '<optgroup label="' + e(c) + '">' + ps.map(function (p) { return p.sizes.map(function (s) { return '<option value="' + e(p.id + '|' + s.id) + '">' + e(p.name + (p.sizes.length > 1 ? ' ' + s.label.toLowerCase() : '')) + ' · ' + money(s.price) + '</option>'; }).join(''); }).join('') + '</optgroup>' : '';
        }).join('');
      h += '<div class="picker"><label class="sr" for="pk-p">Producto</label><select id="pk-p" class="in">' + opts + '</select><label class="sr" for="pk-q">Cantidad</label><input id="pk-q" class="in" type="number" min="1" max="10" value="1">' +
        '<div class="full"><button class="btn ghost" data-mact="pk-cancel">Cancelar</button><button class="btn orange" data-mact="pk-add">Sumar</button></div></div>';
    } else {
      h += '<button class="dashed-btn" data-mact="pk-open">+ Sumar un producto del menú</button>';
    }
    h += '</div></div>' +
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px"><div style="display:flex;flex-direction:column;gap:6px"><span class="lb">Precio normal</span><span style="min-height:42px;display:flex;align-items:center;font-size:15px;color:#A8A8A8;text-decoration:line-through">' + money(normal) + '</span></div>' +
      '<div style="display:flex;flex-direction:column;gap:6px"><label for="pp" class="lb">Precio de la promo</label><input id="pp" class="in" inputmode="numeric" value="' + e(P.price) + '" style="border-color:#F2950D"></div></div>' +
      '<span id="psave" style="font-size:12.5px;color:#F2C462;margin-top:-6px">' + saveText(normal, price) + '</span>' +
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px"><div style="display:flex;flex-direction:column;gap:6px"><label for="pd" class="lb">Desde</label><input id="pd" class="in" type="date" value="' + e(P.from) + '" style="color-scheme:dark"></div>' +
      '<div style="display:flex;flex-direction:column;gap:6px"><label for="ph" class="lb">Hasta</label><input id="ph" class="in" type="date" value="' + e(P.to) + '" style="color-scheme:dark"></div></div>' +
      '<div style="display:flex;flex-direction:column;gap:6px"><span class="lb" id="dias-l">Qué días</span><div role="group" aria-labelledby="dias-l" style="display:flex;gap:6px;flex-wrap:wrap">' +
      WB.ORDEN.map(function (d) { return pill(P.days.indexOf(d) >= 0, WB.DIAS_CORTO[d], 'data-mact="day" data-d="' + d + '"', 'orange'); }).join('') + '</div></div>' +
      '<div style="display:flex;flex-direction:column;gap:8px"><span class="lb">Así se ve en la web</span><div class="preview" aria-hidden="true">' +
      '<div class="prev-chips"><span style="background:#F2950D;color:#111;font-weight:700">Promos</span><span style="background:#FFF;color:#111">Smash</span><span>Pollo</span><span style="color:#9BE3A0">Veggie</span></div>' +
      '<div style="display:flex;align-items:center;gap:12px;color:#FFF"><div class="prev-art tx"><div>PROMO<br>PROMO<br>PROMO</div><img src="img/promo-cheese-recortada.png" alt=""></div>' +
      '<div style="flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:8px"><span id="pv-name" style="font-family:Fredoka,sans-serif;font-weight:700;font-size:15px;line-height:1.1;text-transform:uppercase">' + e(P.name || 'Nombre de la promo') + '</span>' +
      '<span class="prev-price" id="pv-price">$' + e(P.price || '0') + '</span></div></div></div></div>' +
      (P.err ? '<p class="fe" role="alert" style="margin:0">' + e(P.err) + '</p>' : '') +
      '<button class="btn orange" style="min-height:48px;font-size:15px" data-mact="promo-save">Guardar y publicar</button></div>';
    return h;
  }
  function saveText(normal, price) {
    if (!normal) return 'Sumá al menos un producto.';
    if (!price) return 'Poné el precio de la promo.';
    var s = normal - price;
    return s > 0 ? 'Ahorran ' + money(s) + ' (' + Math.round(s / normal * 100) + '%)' : 'El precio de la promo tiene que ser menor al normal';
  }
  function productForm(m) {
    var N = st.prod;
    var cats = CATS.concat(['Bebidas']).concat(m.products.map(function (p) { return p.cat; }).filter(function (c, i, a) { return CATS.indexOf(c) < 0 && c !== 'Bebidas' && a.indexOf(c) === i; }));
    return '<div style="display:flex;flex-direction:column;gap:14px">' +
      '<label class="drop" id="drop" for="nf">' + (N.img ? '<img src="' + e(N.img) + '" alt="Foto elegida"><span class="chg">Cambiar foto</span>' : I.photo + '<span>Arrastrá la foto o <b style="color:#FEC801">elegila</b></span>') +
      '<input id="nf" type="file" accept="image/*" class="sr"></label>' +
      '<div style="display:flex;flex-direction:column;gap:6px"><label for="nn" class="lb">Nombre</label><input id="nn" class="in" maxlength="40" value="' + e(N.name) + '" placeholder="Ej: Coca-Cola 500 ml"></div>' +
      '<div style="display:flex;flex-direction:column;gap:6px"><span class="lb" id="cat-l">Categoría</span><div role="group" aria-labelledby="cat-l" style="display:flex;gap:6px;flex-wrap:wrap">' +
      cats.concat(['+ Nueva']).map(function (c) { return pill(N.cat === c, e(c), 'data-mact="cat" data-c="' + e(c) + '"'); }).join('') + '</div>' +
      (N.cat === '+ Nueva' ? '<label for="nc" class="sr">Nombre de la categoría nueva</label><input id="nc" class="in" maxlength="24" placeholder="Ej: Postres" value="' + e(N.newCat) + '">' : '') + '</div>' +
      '<div style="display:flex;flex-direction:column;gap:6px"><label for="nd" class="lb">Descripción <small>(opcional)</small></label><textarea id="nd" rows="2" class="in" maxlength="140" placeholder="Qué lleva, en pocas palabras">' + e(N.desc) + '</textarea></div>' +
      '<div style="display:flex;flex-direction:column;gap:6px"><span class="lb" id="pr-l">Precios</span><div class="tabs2" role="group" aria-labelledby="pr-l"><button data-mact="one" aria-pressed="' + !N.two + '">Un precio</button><button data-mact="two" aria-pressed="' + N.two + '">Dos tamaños</button></div>' +
      (N.two ? '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"><input id="nl1" class="in" aria-label="Nombre del tamaño 1" placeholder="Ej: Doble" value="' + e(N.l1) + '"><input id="np1" class="in" inputmode="numeric" aria-label="Precio tamaño 1" placeholder="$ 0" value="' + e(N.p1) + '">' +
        '<input id="nl2" class="in" aria-label="Nombre del tamaño 2" placeholder="Ej: Triple" value="' + e(N.l2) + '"><input id="np2" class="in" inputmode="numeric" aria-label="Precio tamaño 2" placeholder="$ 0" value="' + e(N.p2) + '"></div>'
        : '<input id="np1" class="in" inputmode="numeric" aria-label="Precio" placeholder="$ 0" value="' + e(N.p1) + '">') + '</div>' +
      (N.err ? '<p class="fe" role="alert" style="margin:0">' + e(N.err) + '</p>' : '') +
      '<button class="btn" style="min-height:48px;font-size:15px" data-mact="prod-save">Guardar y mostrar en la web</button>' +
      '<span style="font-size:12px;color:#8A8A8A;line-height:1.45">Si elegís una categoría nueva, como Bebidas, aparece sola como pestaña en la web.</span></div>';
  }

  /* ---------- Vista ---------- */
  function render(main) {
    var m = WB.menu();
    var list = m.products;
    var catList = ['Todas', 'Promos'].concat(CATS);
    list.forEach(function (p) { if (catList.indexOf(p.cat) < 0) catList.push(p.cat); });
    if (catList.indexOf(st.filter) < 0) st.filter = 'Todas';
    if (st.offerEdit && !WB.product(m, st.offerEdit)) st.offerEdit = '';
    var q = st.q.trim().toLowerCase();
    var vis = list.filter(function (p) { return (st.filter === 'Todas' || p.cat === st.filter) && (!q || p.name.toLowerCase().indexOf(q) >= 0); });
    var showPromos = (st.filter === 'Todas' || st.filter === 'Promos') && !q;
    var h = '<div class="menu-wrap"><div class="menu-left">' +
      '<div class="head" style="gap:12px"><div class="head-txt" style="min-width:220px"><h1>Menú</h1><span>Lo que cambies acá se ve en la web al instante.</span></div>' +
      '<button class="btn orange" data-mact="go-promo">+ Nueva promo</button><button class="btn" data-mact="go-prod">+ Agregar producto</button></div>' +
      '<div id="menu-toast">' + toastHTML() + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center" role="group" aria-label="Filtrar por categoría">' +
      catList.map(function (c) {
        var n = c === 'Todas' ? list.length : c === 'Promos' ? m.promos.length : list.filter(function (p) { return p.cat === c; }).length;
        return pill(st.filter === c, e(c) + ' <span>' + n + '</span>', 'data-mact="filter" data-c="' + e(c) + '"', c === 'Promos' ? 'promo' : '');
      }).join('') +
      '<span style="flex:1"></span><label for="msearch" class="sr">Buscar producto</label><input id="msearch" class="in" type="search" placeholder="Buscar producto" style="max-width:220px" value="' + e(st.q) + '"></div>';
    if (showPromos) {
      h += '<section style="display:flex;flex-direction:column;gap:10px" aria-labelledby="promos-h"><h2 id="promos-h" style="margin:0;font-size:15px;font-weight:700">Promos <span style="font-weight:500;color:#A8A8A8;font-size:13px">· aparecen primero en el menú, con el botón Promos</span></h2>' +
        (m.promos.length ? '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px">' + m.promos.map(function (pr) { return promoCard(m, pr); }).join('') + '</div>'
          : '<p class="small-muted" style="margin:0">No hay promos. Armá una con el formulario de la derecha.</p>') + '</section>';
    }
    if (st.filter !== 'Promos') {
      h += '<div style="background:#161616;border-radius:18px;padding:6px 12px 10px;overflow-x:auto"><table class="mt"><caption class="sr">Productos del menú</caption><thead><tr><th scope="col" style="width:30%">Producto</th><th scope="col" style="width:16%">Precio</th><th scope="col" style="width:16%">Segundo tamaño</th><th scope="col" style="width:20%">Precio de oferta</th><th scope="col" style="width:18%">En venta</th></tr></thead><tbody>' +
        (vis.map(row).join('') || '<tr><td colspan="5" class="small-muted" style="padding:18px">No hay productos con ese nombre.</td></tr>') + '</tbody></table></div>';
    }
    h += '</div><aside class="menu-right" aria-label="Crear"><div class="tabs2" role="tablist"><button role="tab" id="tab-promo" aria-controls="panel-form" data-mact="go-promo" aria-selected="' + (st.form === 'promo') + '">Nueva promo</button><button role="tab" id="tab-prod" aria-controls="panel-form" data-mact="go-prod" aria-selected="' + (st.form === 'prod') + '">Nuevo producto</button></div>' +
      '<div id="panel-form" role="tabpanel" aria-labelledby="' + (st.form === 'promo' ? 'tab-promo' : 'tab-prod') + '">' + (st.form === 'promo' ? promoForm(m) : productForm(m)) + '</div></aside></div>';
    main.innerHTML = h;
    bindDrop();
  }

  function rerender(focusSel) {
    PB.renderView();
    if (focusSel) { var el = document.querySelector(focusSel); if (el) el.focus(); }
  }
  function readPromo() {
    var P = st.promo, g = function (id) { var el = document.getElementById(id); return el ? el.value : null; };
    if (g('pn') !== null) P.name = g('pn');
    if (g('pp') !== null) P.price = g('pp');
    if (g('pd') !== null) P.from = g('pd');
    if (g('ph') !== null) P.to = g('ph');
  }
  function readProd() {
    var N = st.prod, g = function (id) { var el = document.getElementById(id); return el ? el.value : null; };
    ['nn:name', 'nc:newCat', 'nd:desc', 'nl1:l1', 'np1:p1', 'nl2:l2', 'np2:p2'].forEach(function (x) { var a = x.split(':'); var v = g(a[0]); if (v !== null) N[a[1]] = v; });
  }

  /* ---------- Foto del producto nuevo (se achica antes de guardarla) ---------- */
  function loadPhoto(file) {
    if (!file || !/^image\//.test(file.type)) { st.prod.err = 'Elegí un archivo de imagen (JPG o PNG).'; readProd(); rerender(); return; }
    var img = new Image();
    var url = URL.createObjectURL(file);
    img.onload = function () {
      var max = 480, w = img.width, hgt = img.height, r = Math.min(1, max / Math.max(w, hgt));
      var c = document.createElement('canvas'); c.width = Math.round(w * r); c.height = Math.round(hgt * r);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      readProd();
      st.prod.img = c.toDataURL('image/jpeg', 0.8); st.prod.err = '';
      URL.revokeObjectURL(url);
      rerender('#nn');
    };
    img.onerror = function () { st.prod.err = 'No se pudo leer esa imagen.'; rerender(); };
    img.src = url;
  }
  function bindDrop() {
    var d = document.getElementById('drop');
    if (!d) return;
    ['dragenter', 'dragover'].forEach(function (t) { d.addEventListener(t, function (ev) { ev.preventDefault(); d.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (t) { d.addEventListener(t, function (ev) { ev.preventDefault(); d.classList.remove('over'); }); });
    d.addEventListener('drop', function (ev) { loadPhoto(ev.dataTransfer.files[0]); });
    document.getElementById('nf').addEventListener('change', function (ev) { loadPhoto(ev.target.files[0]); });
  }

  function slugify(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'producto'; }

  /* ---------- Eventos ---------- */
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-mact]');
    if (!b || !document.querySelector('.menu-wrap')) return;
    var act = b.getAttribute('data-mact'), id = b.getAttribute('data-id');
    var m = WB.menu(), p = id ? WB.product(m, id) : null;
    readPromo(); readProd();
    switch (act) {
      case 'filter': st.filter = b.getAttribute('data-c'); st.offerEdit = ''; rerender('[data-mact="filter"][data-c="' + st.filter + '"]'); break;
      case 'go-promo': st.form = 'promo'; rerender('#pn'); break;
      case 'go-prod': st.form = 'prod'; rerender('#nn'); break;
      case 'stock':
        p.inStock = !p.inStock; save(m);
        setToast(p.inStock ? p.name + ' volvió a la web.' : p.name + ' quedó sin stock: ya no se muestra en la web.');
        rerender('[data-mact="stock"][data-id="' + id + '"]'); break;
      case 'offer-edit': st.offerEdit = id; st.offerErr = ''; rerender('#of-price'); break;
      case 'offer-cancel': st.offerEdit = ''; rerender(); break;
      case 'offer-save': {
        var size = document.getElementById('of-size').value, price = WB.num(document.getElementById('of-price').value);
        var from = document.getElementById('of-from').value, to = document.getElementById('of-to').value;
        var reg = sizeOf(p, size).price;
        if (!price) st.offerErr = 'Poné el precio de oferta.';
        else if (price >= reg) st.offerErr = 'Tiene que ser menor al precio normal (' + money(reg) + ').';
        else if (from && to && from > to) st.offerErr = 'La fecha "desde" tiene que ser antes que "hasta".';
        else if (to && to < today) st.offerErr = 'La fecha "hasta" ya pasó.';
        else st.offerErr = '';
        if (st.offerErr) { rerender('#of-price'); break; }
        p.offer = { size: size, price: price, from: from, to: to }; save(m);
        st.offerEdit = '';
        setToast('Oferta guardada: ' + p.name + (p.sizes.length > 1 ? ' ' + sizeOf(p, size).label.toLowerCase() : '') + ' a ' + money(price) + (from && from > today ? ', desde el ' + WB.ddmm(from) : ', ya se ve en la web') + '.');
        rerender('[data-mact="offer-edit"][data-id="' + id + '"]'); break;
      }
      case 'offer-del': p.offer = null; save(m); setToast('Quitaste la oferta de ' + p.name + '.'); rerender('[data-mact="offer-edit"][data-id="' + id + '"]'); break;
      case 'promo-toggle': {
        var pr = m.promos.filter(function (x) { return x.id === id; })[0];
        pr.active = !pr.active; save(m);
        setToast(pr.active ? 'Promo ' + pr.name + ' activa.' : 'Promo ' + pr.name + ' pausada: no se muestra en la web.');
        rerender('[data-mact="promo-toggle"][data-id="' + id + '"]'); break;
      }
      case 'promo-del': {
        var pd = m.promos.filter(function (x) { return x.id === id; })[0];
        PB.modal('<h2 id="dlg-t">¿Eliminar la promo?</h2><p class="sub" style="margin:0;line-height:1.5">“' + e(pd.name) + '” deja de verse en la web. Si solo querés pausarla, usá el interruptor.</p>' +
          '<div class="dialog-btns"><button class="btn ghost" data-close data-autofocus>Volver</button><button class="btn cancel" data-mact="promo-del-ok" data-id="' + e(id) + '" style="background:#2A0E0B">Sí, eliminar</button></div>');
        break;
      }
      case 'promo-del-ok':
        m.promos = m.promos.filter(function (x) { return x.id !== id; }); save(m);
        PB.closeModal(); setToast('Promo eliminada: ya no aparece en la web.'); rerender('#pn'); break;
      case 'pk-open': st.promo.picker = true; rerender('#pk-p'); break;
      case 'pk-cancel': st.promo.picker = false; rerender('[data-mact="pk-open"]'); break;
      case 'pk-add': {
        var v = document.getElementById('pk-p').value.split('|'), qn = Math.max(1, Math.min(10, parseInt(document.getElementById('pk-q').value, 10) || 1));
        var ex = st.promo.items.filter(function (x) { return x.pid === v[0] && x.size === v[1]; })[0];
        if (ex) ex.q += qn; else st.promo.items.push({ pid: v[0], size: v[1], q: qn });
        st.promo.picker = false; st.promo.err = ''; rerender('[data-mact="pk-open"]'); break;
      }
      case 'pi-del': st.promo.items.splice(+b.getAttribute('data-i'), 1); rerender('[data-mact="pk-open"]'); break;
      case 'day': {
        var d = +b.getAttribute('data-d'), ds = st.promo.days, ix = ds.indexOf(d);
        if (ix >= 0) ds.splice(ix, 1); else ds.push(d);
        rerender('[data-mact="day"][data-d="' + d + '"]'); break;
      }
      case 'promo-save': {
        var P = st.promo, price2 = WB.num(P.price), normal = WB.promoNormal(m, P);
        if (!P.name.trim()) P.err = 'Ponele un nombre a la promo.';
        else if (!P.items.length) P.err = 'Sumá al menos un producto.';
        else if (!price2 || price2 >= normal) P.err = 'El precio de la promo tiene que ser menor al normal (' + money(normal) + ').';
        else if (!P.days.length) P.err = 'Elegí al menos un día.';
        else if (!P.to) P.err = 'Poné hasta qué fecha vale.';
        else if (P.from && P.from > P.to) P.err = 'La fecha "desde" tiene que ser antes que "hasta".';
        else if (P.to < today) P.err = 'La fecha "hasta" ya pasó.';
        else P.err = '';
        if (P.err) { rerender('[data-mact="promo-save"]'); break; }
        m.promos.push({ id: 'promo-' + Date.now().toString(36), name: P.name.trim(), active: true, items: P.items.map(function (x) { return { pid: x.pid, size: x.size, q: x.q }; }), price: price2, from: P.from, to: P.to, days: P.days.slice(), desc: '', img: 'img/promo-cheese-recortada.png' });
        save(m);
        st.promo = { name: '', items: [], price: '', from: today, to: endOfMonth, days: [2, 3, 4, 5, 6, 0], picker: false, err: '' };
        st.filter = st.filter === 'Promos' ? 'Promos' : 'Todas';
        setToast(P.from > today ? 'Promo guardada: aparece en la web desde el ' + WB.ddmm(P.from) + '.' : 'Promo publicada: ya aparece en la web, en Promos.');
        rerender('#menu-toast'); window.scrollTo({ top: 0, behavior: 'smooth' }); break;
      }
      case 'cat': st.prod.cat = b.getAttribute('data-c'); rerender(st.prod.cat === '+ Nueva' ? '#nc' : '[data-mact="cat"][data-c="' + st.prod.cat + '"]'); break;
      case 'one': st.prod.two = false; rerender('[data-mact="one"]'); break;
      case 'two': st.prod.two = true; rerender('#nl1'); break;
      case 'prod-save': {
        var N = st.prod;
        var cat = N.cat === '+ Nueva' ? N.newCat.trim() : N.cat;
        cat = cat ? cat.charAt(0).toUpperCase() + cat.slice(1) : '';
        var p1 = WB.num(N.p1), p2 = WB.num(N.p2);
        if (!N.name.trim()) N.err = 'Poné el nombre del producto.';
        else if (!cat) N.err = 'Escribí el nombre de la categoría nueva.';
        else if (cat === 'Todas' || cat === 'Promos') N.err = 'Ese nombre de categoría está reservado.';
        else if (!p1) N.err = 'Poné el precio.';
        else if (N.two && (!N.l1.trim() || !N.l2.trim() || !p2)) N.err = 'Completá el nombre y el precio de los dos tamaños.';
        else N.err = '';
        if (N.err) { rerender('[data-mact="prod-save"]'); break; }
        var name = N.name.trim();
        var sizes = N.two ? [{ id: slugify(N.l1), label: N.l1.trim(), price: p1 }, { id: slugify(N.l2) + (slugify(N.l2) === slugify(N.l1) ? '2' : ''), label: N.l2.trim(), price: p2 }]
          : [{ id: 'u', label: 'Precio', price: p1 }];
        m.products.push({ id: slugify(name) + '-' + Date.now().toString(36), name: name, cat: cat, img: N.img, photo: '', short: N.desc.trim(), desc: N.desc.trim(),
          sizes: sizes, extras: cat === 'Burgers' || cat === 'Pollo' ? null : cat === 'Veggie' ? ['dip', 'aros'] : [], inStock: true, offer: null, tag: '' });
        if (!save(m)) { m.products.pop(); break; }
        st.prod = { name: '', cat: 'Bebidas', newCat: '', desc: '', two: false, l1: '', p1: '', l2: '', p2: '', img: '', err: '' };
        st.filter = cat; st.q = '';
        setToast(name + ' ya está en la web, en ' + cat + '.');
        rerender('#menu-toast'); window.scrollTo({ top: 0, behavior: 'smooth' }); break;
      }
    }
  });

  // Precios editados en la fila: se guardan al salir del campo o con Enter
  document.addEventListener('change', function (ev) {
    var inp = ev.target;
    if (inp.matches && inp.matches('[data-price]')) {
      var m = WB.menu(), p = WB.product(m, inp.getAttribute('data-price')), i = +inp.getAttribute('data-i');
      var v = WB.num(inp.value);
      if (!v) { inp.value = WB.thousands(p.sizes[i].price); setToast('El precio no puede quedar vacío.', true); return; }
      if (v === p.sizes[i].price) { inp.value = WB.thousands(v); return; }
      p.sizes[i].price = v;
      if (p.offer && p.offer.size === p.sizes[i].id && p.offer.price >= v) p.offer = null;
      save(m);
      inp.value = WB.thousands(v);
      inp.classList.add('saved'); setTimeout(function () { inp.classList.remove('saved'); }, 1500);
      setToast(p.name + (p.sizes.length > 1 ? ' ' + p.sizes[i].label.toLowerCase() : '') + ' ahora sale ' + money(v) + '. Ya se ve en la web.');
    }
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && ev.target.matches && ev.target.matches('[data-price]')) { ev.preventDefault(); ev.target.blur(); }
  });
  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.id === 'msearch') { st.q = t.value; var pos = t.selectionStart; rerender('#msearch'); var s = document.getElementById('msearch'); if (s) s.setSelectionRange(pos, pos); }
    if (t.id === 'pn') { st.promo.name = t.value; var n = document.getElementById('pv-name'); if (n) n.textContent = t.value || 'Nombre de la promo'; }
    if (t.id === 'pp') {
      st.promo.price = t.value;
      var pv = document.getElementById('pv-price'); if (pv) pv.textContent = '$' + (t.value || '0');
      var ps = document.getElementById('psave'); if (ps) ps.textContent = saveText(WB.promoNormal(WB.menu(), st.promo), WB.num(t.value));
    }
  });

  PB.views.menu = {
    title: 'Menú', render: render,
    reset: function () { st.filter = 'Todas'; st.q = ''; st.toast = ''; st.offerEdit = ''; },
    onData: function (d) {
      var a = document.activeElement;
      if (d.menu && !(a && a.matches && a.matches('input, textarea, select'))) PB.renderView();
    }
  };
})();
