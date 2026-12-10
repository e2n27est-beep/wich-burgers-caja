/*
 * Wich Burgers · datos iniciales de la demo.
 * Este archivo es IDÉNTICO en los dos sitios (cliente y caja).
 * La primera vez que se abre cualquiera de los dos, se copia a localStorage.
 * El botón "Reiniciar demo" del panel vuelve a estos datos.
 * Todos los clientes, teléfonos y pedidos son ficticios.
 */
window.WICH_SEED = {
  version: 1,

  local: {
    nombre: 'Wich Burgers',
    direccion: 'Av. Int. Carlos Ratti 802, Ituzaingó',
    whatsapp: '541127304590',
    instagram: 'wichburgers',
    alias: '[ALIAS DEL LOCAL]',
    zona: 'Ituzaingó, Castelar y Padua',
    // Martes (2) a domingo (0), de 20 a 23 h, hora de Argentina.
    dias: [2, 3, 4, 5, 6, 0],
    abre: 20,
    cierra: 23
  },

  // cat: Burgers / Pollo / Veggie / Entradas / Adicionales (o una nueva, como Bebidas)
  // img: recorte sobre fondo crema (tarjeta del menú y panel)
  // photo: foto con nombre para la ficha (si no hay, se usa el recorte)
  // extras: null = todos los adicionales; [] = ninguno; o la lista de ids
  // closeRight: la foto tiene el nombre arriba a la izquierda, el botón de cerrar va a la derecha
  products: [
    { id: 'cheese', name: 'Cheese Burger', cat: 'Burgers', img: 'img/recorte-cheese.jpg', photo: 'img/foto-cheese.jpg', closeRight: true,
      short: 'Carne, doble cheddar y pan de papa',
      desc: 'Carne 100 g, doble cheddar y pan de papa.',
      sizes: [{ id: 'doble', label: 'Doble', price: 14500 }, { id: 'triple', label: 'Triple', price: 16000 }] },
    { id: 'cuarto', name: 'Cuarto de Libra', cat: 'Burgers', img: 'img/recorte-cuarto-de-libra.jpg', photo: 'img/foto-cuarto-de-libra.jpg',
      short: 'Doble cheddar y salsa libra',
      desc: 'Carne 100 g, doble cheddar, salsa libra y pan de papa.',
      sizes: [{ id: 'doble', label: 'Doble', price: 15000 }, { id: 'triple', label: 'Triple', price: 16500 }] },
    { id: 'clasica', name: 'Clásica', cat: 'Burgers', img: 'img/recorte-clasica.jpg', photo: 'img/foto-clasica.jpg',
      short: 'Lechuga, tomate y mayonesa',
      desc: 'Carne 100 g, doble cheddar, lechuga, tomate, mayonesa y pan de papa.',
      sizes: [{ id: 'doble', label: 'Doble', price: 15000 }, { id: 'triple', label: 'Triple', price: 16500 }] },
    { id: 'oklahoma', name: 'Oklahoma', cat: 'Burgers', img: 'img/recorte-oklahoma.jpg', photo: 'img/foto-oklahoma.jpg',
      short: 'Honey mustard dulce y cebolla a la plancha',
      desc: 'Carne 100 g, doble cheddar, honey mustard dulce, cebolla a la plancha y pan de papa.',
      sizes: [{ id: 'doble', label: 'Doble', price: 15000 }, { id: 'triple', label: 'Triple', price: 16500 }],
      offer: { size: 'doble', price: 13500, from: '', to: '2026-12-15' } },
    { id: 'baconesa', name: 'Baconesa', cat: 'Burgers', img: 'img/recorte-baconesa.jpg', photo: 'img/foto-baconesa.jpg',
      short: 'Panceta ahumada, cebolla caramelizada y barbacoa',
      desc: 'Carne 100 g, doble cheddar, panceta ahumada, cebolla caramelizada, barbacoa y pan de papa.',
      sizes: [{ id: 'doble', label: 'Doble', price: 15500 }, { id: 'triple', label: 'Triple', price: 17000 }] },
    { id: 'smokegg', name: 'Smokegg', cat: 'Burgers', img: 'img/recorte-smokegg.jpg', photo: 'img/foto-smokegg.jpg',
      short: 'Panceta, huevo a la plancha y mayonesa ahumada',
      desc: 'Carne 100 g, doble cheddar, panceta, huevo a la plancha, mayonesa ahumada y pan de papa.',
      sizes: [{ id: 'doble', label: 'Doble', price: 15500 }, { id: 'triple', label: 'Triple', price: 17000 }] },
    { id: 'smokespicy', name: 'Smoke Spicy', cat: 'Burgers', img: 'img/recorte-smoke-spicy.jpg', photo: 'img/foto-smoke-spicy.jpg', tag: 'Picante',
      short: 'Panceta, morrones asados, mayo smoke y sriracha',
      desc: 'Carne 100 g, doble cheddar, panceta, morrones asados, mayo smoke, picante sriracha y pan de papa.',
      sizes: [{ id: 'doble', label: 'Doble', price: 15500 }, { id: 'triple', label: 'Triple', price: 17000 }] },
    { id: 'crispy', name: 'Crispy', cat: 'Burgers', img: 'img/recorte-crispy.jpg', photo: 'img/foto-crispy.jpg', closeRight: true,
      short: 'Cebolla crispy y salsa alioli',
      desc: 'Carne 100 g, doble cheddar, cebolla crispy, salsa alioli y pan de papa.',
      sizes: [{ id: 'doble', label: 'Doble', price: 15000 }, { id: 'triple', label: 'Triple', price: 16500 }] },
    { id: 'criolla', name: 'Criolla', cat: 'Burgers', img: 'img/recorte-criolla.jpg', photo: 'img/foto-criolla.jpg',
      short: 'Provolone, mayo chimichurri, tomate y cebolla',
      desc: 'Carne 100 g, doble cheddar, provolone, mayo chimichurri, tomate, cebolla y pan de papa.',
      sizes: [{ id: 'doble', label: 'Doble', price: 15000 }, { id: 'triple', label: 'Triple', price: 17000 }] },
    { id: 'tastyring', name: 'Tasty Ring', cat: 'Burgers', img: 'img/recorte-tasty-ring.jpg', photo: '',
      short: 'Panceta ahumada, aros de cebolla y salsa tasty',
      desc: 'Carne 100 g, doble cheddar, panceta ahumada, aros de cebolla, salsa tasty y pan de papa.',
      sizes: [{ id: 'doble', label: 'Doble', price: 15500 }, { id: 'triple', label: 'Triple', price: 17000 }] },
    { id: 'wildblue', name: 'Wild Blue', cat: 'Burgers', img: 'img/recorte-wild-blue.jpg', photo: '',
      short: 'Roquefort, rúcula, honey mustard y cebolla crispy',
      desc: 'Carne 100 g, roquefort, rúcula, honey mustard, cebolla crispy y pan de papa.',
      sizes: [{ id: 'doble', label: 'Doble', price: 15500 }, { id: 'triple', label: 'Triple', price: 17000 }] },
    { id: 'champi', name: 'Champi', cat: 'Burgers', img: 'img/recorte-champi.jpg', photo: 'img/foto-champi.jpg',
      short: 'Cebolla smash, champiñones salteados y honey mustard',
      desc: 'Carne 100 g, doble cheddar, cebolla smash a la plancha, champiñones salteados, honey mustard y pan de papa.',
      sizes: [{ id: 'doble', label: 'Doble', price: 15500 }, { id: 'triple', label: 'Triple', price: 17000 }] },

    { id: 'crispychicken', name: 'Crispy Chicken', cat: 'Pollo', img: 'img/recorte-crispy-chicken.jpg', photo: 'img/foto-crispy-chicken.jpg',
      short: 'Medallón de pollo, doble cheddar, lechuga, panceta ahumada, cebolla crispy, mayonesa',
      desc: 'Medallón de pollo, doble cheddar, lechuga, panceta ahumada, cebolla crispy, mayonesa y pan de papa.',
      sizes: [{ id: 'simple', label: 'Simple', price: 13000 }, { id: 'doble', label: 'Doble', price: 15000 }] },

    { id: 'veggie', name: 'Veggie', cat: 'Veggie', img: 'img/recorte-veggie.jpg', photo: 'img/foto-veggie.jpg', extras: ['dip', 'aros'],
      short: 'Mayonesa, tomate y rúcula',
      desc: 'Medallón NotBurger, mayonesa, tomate, rúcula y pan de papa.',
      sizes: [{ id: 'simple', label: 'Simple', price: 14000 }, { id: 'doble', label: 'Doble', price: 16000 }] },
    { id: 'veggiebbq', name: 'Veggie BBQ', cat: 'Veggie', img: 'img/recorte-veggie-bbq.jpg', photo: '', extras: ['dip', 'aros'],
      short: 'Cebolla caramelizada y barbacoa',
      desc: 'Medallón NotBurger, cebolla caramelizada, barbacoa y pan de papa.',
      sizes: [{ id: 'simple', label: 'Simple', price: 14000 }, { id: 'doble', label: 'Doble', price: 16000 }] },
    { id: 'veggiecuarto', name: 'Veggie Cuarto de Libra', cat: 'Veggie', img: 'img/recorte-veggie-cuarto.jpg', photo: '', extras: ['dip', 'aros'], inStock: false,
      short: 'Salsa libra',
      desc: 'Medallón NotBurger, salsa libra y pan de papa.',
      sizes: [{ id: 'simple', label: 'Simple', price: 14000 }, { id: 'doble', label: 'Doble', price: 16000 }] },

    { id: 'papas', name: 'Papas fritas', cat: 'Entradas', img: 'img/recorte-papas.jpg', photo: '', extras: [],
      short: 'Porción de papas fritas',
      desc: 'Porción de papas fritas. Pedilas simples o con cheddar.',
      sizes: [{ id: 'simple', label: 'Simple', price: 10000 }, { id: 'cheddar', label: 'Con cheddar', price: 15000 }] },
    { id: 'nuggets', name: 'Chicken Nuggets', cat: 'Entradas', img: 'img/recorte-nuggets.jpg', photo: '', extras: [],
      short: 'Nuggets de pollo',
      desc: 'Porción de nuggets de pollo.',
      sizes: [{ id: 'x10', label: 'x10', price: 13000 }, { id: 'x20', label: 'x20', price: 17000 }] },
    { id: 'aros20', name: 'Aros de cebolla', cat: 'Entradas', img: 'img/recorte-aros.jpg', photo: '', extras: [],
      short: 'Porción de 20 unidades',
      desc: 'Porción de 20 unidades de aros de cebolla.',
      sizes: [{ id: 'u', label: '20 unidades', price: 14000 }] },

    { id: 'dip', name: 'Salsas o dips', extraName: 'Salsa o dip', cat: 'Adicionales', img: '', photo: '', extras: [], sizes: [{ id: 'u', label: 'Precio', price: 1000 }] },
    { id: 'panceta', name: 'Panceta extra', cat: 'Adicionales', img: '', photo: '', extras: [], sizes: [{ id: 'u', label: 'Precio', price: 2000 }] },
    { id: 'huevo', name: 'Huevo extra', cat: 'Adicionales', img: '', photo: '', extras: [], sizes: [{ id: 'u', label: 'Precio', price: 2000 }] },
    { id: 'carne', name: 'Carne con cheddar', cat: 'Adicionales', img: '', photo: '', extras: [], sizes: [{ id: 'u', label: 'Precio', price: 3000 }] },
    { id: 'aros', name: '6 aros de cebolla', cat: 'Adicionales', img: '', photo: '', extras: [], sizes: [{ id: 'u', label: 'Precio', price: 5000 }] },
    { id: 'cambio', name: 'Cambio de papas por aros', cat: 'Adicionales', img: '', photo: '', extras: [], noExtra: true, sizes: [{ id: 'u', label: 'Precio', price: 5000 }] }
  ],

  // Orden en que se ofrecen los adicionales dentro de la ficha de una burger
  extraOrder: ['panceta', 'huevo', 'carne', 'dip', 'aros'],

  promos: [
    { id: 'promo-2cheese', name: '2 Cheese + papas', active: true,
      items: [{ pid: 'cheese', size: 'doble', q: 2 }, { pid: 'papas', size: 'simple', q: 1 }],
      price: 36000, from: '2026-12-01', to: '2026-12-31', days: [2, 3, 4],
      desc: '2 Cheese Burger dobles y una porción de papas fritas',
      img: 'img/promo-cheese-recortada.png' }
  ],

  // Pedidos de ejemplo del diseño. "time" es la hora de hoy en que entró.
  // items: [cantidad, id de producto, cómo figura en la comanda, total de la línea]
  orders: [
    { id: 128, time: '21:18', st: 'new', mode: 'delivery', pay: 'transfer', ok: false, name: 'Lucía Fernández', addr: 'Av. Rivadavia 21500', addrNote: 'timbre 2B', phone: '1155550128', note: 'Una Baconesa sin cebolla', items: [[2, 'baconesa', 'Baconesa triple', 34000], [1, 'papas', 'Papas con cheddar', 15000]] },
    { id: 127, time: '21:15', st: 'new', mode: 'pickup', pay: 'cash', ok: false, name: 'Martín Gómez', addr: '', addrNote: '', phone: '1155550127', note: '', items: [[1, 'smokegg', 'Smokegg doble', 15500], [1, 'nuggets', 'Nuggets x10', 13000]] },
    { id: 126, time: '21:09', st: 'conf', mode: 'delivery', pay: 'transfer', ok: false, name: 'Sofía Ruiz', addr: 'Zufriategui 650', addrNote: 'casa', phone: '1155550126', note: '', items: [[1, 'wildblue', 'Wild Blue doble', 15500], [1, 'clasica', 'Clásica triple', 16500]] },
    { id: 125, time: '21:02', st: 'conf', mode: 'delivery', pay: 'cash', ok: false, name: 'Diego Paz', addr: 'Mansilla 1200', addrNote: 'Castelar', phone: '1155550125', note: 'Paga con $60.000', items: [[3, 'cheese', 'Cheese Burger doble', 43500], [1, 'aros20', 'Aros de cebolla', 14000]] },
    { id: 124, time: '20:55', st: 'prep', mode: 'delivery', pay: 'transfer', ok: true, name: 'Carla Méndez', addr: 'Olazábal 300', addrNote: 'Padua', phone: '1155550124', note: '', items: [[1, 'veggiebbq', 'Veggie BBQ simple', 14000], [1, 'crispychicken', 'Crispy Chicken doble', 15000]] },
    { id: 123, time: '20:48', st: 'prep', mode: 'pickup', pay: 'cash', ok: false, name: 'Juan Ortiz', addr: '', addrNote: '', phone: '1155550123', note: '', items: [[2, 'oklahoma', 'Oklahoma doble + panceta', 34000]] },
    { id: 122, time: '20:40', st: 'road', mode: 'delivery', pay: 'cash', ok: false, name: 'Ana Torres', addr: 'Ratti 1450', addrNote: 'dpto 4', phone: '1155550122', note: '', items: [[1, 'tastyring', 'Tasty Ring triple', 17000], [1, 'cuarto', 'Cuarto de Libra doble', 15000]] },
    { id: 121, time: '20:31', st: 'road', mode: 'delivery', pay: 'transfer', ok: true, name: 'Pablo Sosa', addr: 'Las Heras 870', addrNote: '', phone: '1155550121', note: '', items: [[1, 'criolla', 'Criolla doble', 15000], [1, 'papas', 'Papas fritas', 10000]] },
    { id: 120, time: '20:27', st: 'done', doneTime: '21:05', mode: 'delivery', pay: 'transfer', ok: true, name: 'Valeria Ríos', addr: 'Brandsen 410', addrNote: '', phone: '1155550120', note: '', items: [[1, 'smokespicy', 'Smoke Spicy triple', 17000], [1, 'champi', 'Champi triple', 17000], [3, 'dip', 'Salsas o dips', 3000]] },
    { id: 119, time: '20:22', st: 'cancel', mode: 'delivery', pay: 'cash', ok: false, name: 'Hernán Vega', addr: 'Pringles 95', addrNote: '', phone: '1155550119', note: '', items: [[1, 'tastyring', 'Tasty Ring doble', 15500], [1, 'aros20', 'Aros de cebolla', 14000]] },
    { id: 118, time: '20:19', st: 'done', doneTime: '20:58', mode: 'pickup', pay: 'cash', ok: false, name: 'Romina Díaz', addr: '', addrNote: '', phone: '1155550118', note: '', items: [[1, 'cheese', 'Cheese Burger doble', 14500], [1, 'papas', 'Papas fritas', 10000]] },
    { id: 117, time: '20:14', st: 'done', doneTime: '20:51', mode: 'delivery', pay: 'transfer', ok: true, name: 'Nicolás Acosta', addr: 'Soler 2200', addrNote: 'PB', phone: '1155550117', note: '', items: [[1, 'wildblue', 'Wild Blue doble', 15500], [1, 'papas', 'Papas con cheddar', 15000]] },
    { id: 116, time: '20:10', st: 'done', doneTime: '20:46', mode: 'delivery', pay: 'cash', ok: false, name: 'Florencia Luna', addr: 'Fray Cayetano 1300', addrNote: '', phone: '1155550116', note: '', items: [[1, 'baconesa', 'Baconesa doble', 15500], [1, 'oklahoma', 'Oklahoma doble', 13500]] },
    { id: 115, time: '20:06', st: 'done', doneTime: '20:40', mode: 'delivery', pay: 'transfer', ok: true, name: 'Gastón Molina', addr: 'Ombú 780', addrNote: '', phone: '1155550115', note: '', items: [[1, 'baconesa', 'Baconesa triple', 17000], [1, 'smokegg', 'Smokegg triple', 17000]] },
    { id: 114, time: '20:03', st: 'done', doneTime: '20:35', mode: 'pickup', pay: 'cash', ok: false, name: 'Camila Herrera', addr: '', addrNote: '', phone: '1155550114', note: '', items: [[2, 'cheese', 'Cheese Burger doble', 29000], [1, 'papas', 'Papas con cheddar', 15000]] }
  ]
};
