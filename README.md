# Wich Burgers · panel de la caja (demo)

Demo del panel que usa la persona de la caja en la compu del local de Wich Burgers (Ituzaingó). Es una maqueta que funciona para mostrar cómo se van a manejar los pedidos, el menú y los números. El sistema real se va a hacer en WordPress + WooCommerce.

**Todos los datos son de ejemplo:** pedidos, clientes, teléfonos y números de Análisis son ficticios. El alias de transferencia figura como `[ALIAS DEL LOCAL]`.

## Ingreso

- Usuario: `encargado`
- Contraseña: `wich2026`

Están escritos en la pantalla de ingreso. **Este ingreso no es seguridad real**: cualquiera que vea el código puede entrar, y los datos quedan en el navegador. En el sistema real el acceso va con el login de WordPress, contraseña fuerte, verificación en dos pasos, límite de intentos y un usuario por persona.

## Qué se puede probar

- **Pedidos**: columnas Nuevos → Confirmados → En preparación → En camino.
  - **Confirmar por WhatsApp** y **Avisar que salió** (o **que está listo** si es retiro) muestran el mensaje y abren `https://wa.me/549...` con el texto escrito. Solo falta apretar Enviar en WhatsApp.
  - **Aprobar transferencia**, **Pasar a preparación**, **Marcar entregado** y **Cancelar** cambian el estado.
  - **Comanda** imprime una comanda angosta (para ticketera de 80 mm).
  - Cuando entra un pedido nuevo suena un aviso y aparece el cartel amarillo. El sonido se puede apagar.
  - El interruptor **Local abierto / cerrado** cierra los pedidos en la web del cliente.
- **Análisis**: hoy, calendario del mes con detalle por día, facturación por día, resumen del mes, productos más vendidos y mapa de días y horarios. Solo suman los pedidos entregados. **Exportar a Excel** descarga un CSV del mes elegido (sin datos de clientes). Los días anteriores a la primera carga de la demo se completan con un historial de ejemplo, con su propia numeración.
- **Menú**: editar precios en la fila (se guardan al salir del campo o con Enter), poner y quitar ofertas con fecha, interruptor de sin stock, filtros por categoría, armar promos con vista previa y **Guardar y publicar**, borrar promos con el tachito, y agregar productos (también en una categoría nueva, como Bebidas).
- **Reiniciar demo** (abajo en la barra lateral) vuelve todo a los datos de ejemplo.

## Conexión con el sitio del cliente

Este panel y el sitio del cliente (`wich-burgers-cliente`) están conectados aunque estén en dispositivos distintos: un pedido hecho desde cualquier celular aparece acá solo, con sonido; y lo que cambies acá (estado del pedido, Menú, abierto/cerrado, Reiniciar demo) le llega al cliente sin recargar. Las fotos que subas a un producto nuevo solo se ven en este navegador.

Cómo funciona: en el mismo navegador los dos sitios comparten `localStorage` (mismo dominio de GitHub Pages). Entre dispositivos distintos se mandan mensajes por [ntfy.sh](https://ntfy.sh), un servicio público y gratuito (`js/sync.js`). Si dos celulares sacan el mismo número de pedido a la vez, la caja le da otro al segundo y su pantalla se actualiza.

**Solo para la demo:** el canal de ntfy.sh es público (cualquiera que lea el código puede leerlo) y guarda los mensajes 12 horas. Usá solo datos inventados. Si ntfy.sh no responde, cada dispositivo sigue andando por su cuenta. El sistema real reemplaza esto por la base de datos de WordPress.

El cliente atiende de martes a domingo de 20 a 23 h. Para mostrar la demo a cualquier hora, abrí el cliente con `?abierto=1` al final de la dirección.

## Detalles técnicos

- HTML, CSS y JavaScript sin frameworks ni compilación. GitHub Pages lo sirve tal cual.
- `js/data.js` (menú, promos y pedidos de ejemplo), `js/store.js` y `js/sync.js` son idénticos en los dos sitios.
- Fuentes (Fredoka, Montserrat y Anton, licencia OFL) e imágenes incluidas en el sitio. No usa CDNs.
- Para probarlo en la compu: `python -m http.server` dentro de la carpeta que contiene los dos sitios, y abrir `http://localhost:8000/wich-burgers-caja/`.
