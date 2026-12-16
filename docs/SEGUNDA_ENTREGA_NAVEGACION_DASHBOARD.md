# Segunda entrega: navegación, dashboard y cobros

## Cambios incluidos

- Las tarjetas del dashboard son controles interactivos, accesibles con teclado y con indicación visual de que abren un detalle.
- Clientes abre el directorio de clientes.
- Productos abre el catálogo.
- Pedidos registrados abre el listado completo.
- Pendientes y Entregados abren el listado de pedidos con el estado correspondiente seleccionado.
- En Ruta abre el módulo de seguimiento de envíos.
- Generar ruta abre la selección de pedidos para preparar y asignar una ruta.
- Cobros recibidos abre un historial independiente de pagos efectivamente registrados.
- El historial de cobros muestra fecha, pedido, cliente, importe, método y usuario que registró el movimiento.
- El endpoint de historial general de cobros está limitado a ADMINISTRADOR y CAJERO; el backend vuelve a validar el permiso.
- La pantalla Ruta para generar y asignar rutas queda disponible para ADMINISTRADOR y CAJERO.
- La pantalla Reparto queda disponible para ADMINISTRADOR, CAJERO y REPARTIDOR, manteniendo las restricciones de datos y acciones del backend.
- El dashboard del usuario con rol exclusivamente REPARTIDOR no muestra indicadores globales. El endpoint tampoco devuelve esos agregados a ese rol.

## Configuración

No se agregaron variables de entorno nuevas. Se conserva el archivo de entorno de desarrollo que ya estaba en el ZIP recibido. No se debe subir `frontend/.env` a GitHub; debe permanecer ignorado por Git.

## Validaciones realizadas

- ZIP de entrada validado sin errores de integridad.
- Se transpilaron los módulos JavaScript/JSX alcanzables desde `frontend/src/main.jsx`: 44 módulos, sin errores de sintaxis ni imports relativos sin resolver.
- No fue posible completar `npm ci` en este entorno, por lo que no se pudo ejecutar `npm run build`.
- No fue posible compilar el backend aquí: el proyecto requiere Java 25 y el entorno disponible tiene Java 21; además, Maven Wrapper no pudo descargar Maven desde Maven Central.
- La compilación, migraciones y pruebas funcionales deben confirmarse en el equipo local con Java 25, Node.js y PostgreSQL.

## Pruebas manuales recomendadas

1. Iniciar sesión como ADMINISTRADOR: comprobar dashboard, clientes, productos, pedidos, cobros, Ruta, Reparto y configuración.
2. Iniciar sesión como CAJERO: comprobar dashboard, clientes, productos, pedidos, cobros, Ruta y Reparto; confirmar que no aparece configuración administrativa.
3. Iniciar sesión como REPARTIDOR: comprobar que solo aparece Dashboard y Reparto, que el dashboard no revela cifras globales y que únicamente se consultan los envíos asignados.
4. Desde el dashboard, hacer clic en cada tarjeta y confirmar que abre el módulo y filtro esperado.
5. En Cobros recibidos, verificar que solo aparezcan pagos guardados y que el total coincida con la suma de sus importes.
