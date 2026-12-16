# Primera entrega: operación de pedidos y entregas

## Alcance incorporado

- Cancelación de pedidos con motivo obligatorio, fecha y usuario responsable.
- Eliminación física restringida a pedidos `PENDIENTE` y exclusivamente al rol `ADMINISTRADOR`. Cada eliminación genera un registro de auditoría con folio original, cliente, total, fecha del pedido, detalle, fecha de eliminación y usuario responsable. Las incidencias relacionadas se conservan desvinculadas del pedido eliminado.
- Registro persistente de incidencias asociadas a un pedido o a un envío.
- Historial de incidencias para administración.
- Registro de cobros separado del importe del pedido, con saldo pendiente calculado a partir de los movimientos de pago.
- Dashboard separado: pedidos registrados por un lado y cobros realmente recibidos por otro. Los pedidos cancelados no se cuentan como ventas y el importe nominal de un pedido no se considera cobrado.
- Abonos y pagos parciales deshabilitados por defecto. Administración puede habilitarlos desde **Control operativo**.
- El repartidor puede registrar incidencias y, al marcar una entrega, indicar si recibió el pago. Si los pagos parciales están deshabilitados, solo se ofrece registrar el importe completo.
- Restricción de operaciones según rol y envío asignado.
- URL del backend configurable mediante `VITE_API_URL`.
- Credenciales de base de datos y contraseña inicial de administrador fuera del código fuente.

## Variables de entorno del backend

Configura estas variables en el entorno donde se ejecute Spring Boot:

- `DB_URL`: URL JDBC de PostgreSQL.
- `DB_USERNAME`: usuario de PostgreSQL.
- `DB_PASSWORD`: contraseña de PostgreSQL.
- `APP_ADMIN_INITIAL_PASSWORD`: contraseña inicial segura para crear el usuario `admin` si aún no existe. Debe tener al menos 12 caracteres. Si se omite, no se crea una cuenta administrativa predecible.
- `APP_CORS_ALLOWED_ORIGINS`: orígenes permitidos separados por coma, por ejemplo `http://localhost:5173`.
- `JPA_DDL_AUTO`: `update` para desarrollo; `validate` en producción después de aplicar las migraciones.
- `SHOW_SQL`: `false` en producción.

## Variables del frontend

Copia `frontend/.env.example` a `frontend/.env` y configura `VITE_API_URL`, `VITE_GOOGLE_MAPS_API_KEY` y `VITE_GOOGLE_MAP_ID`. La clave de Google Maps debe ser propia y estar restringida por dominio y por las APIs necesarias. No publiques el archivo `.env`.

## Migración de base de datos

Antes de levantar esta versión, aplica manualmente y en orden `V003__operacion_entregas_cancelaciones_pagos.sql` y `V004__auditoria_eliminacion_pedidos.sql` desde `database/migrations/` sobre la base de datos existente. V003 agrega metadatos de cancelación y crea las tablas de pagos e incidencias. V004 crea la bitácora de pedidos eliminados y conserva las incidencias cuando se elimina un pedido. Haz un respaldo antes de ejecutar ambas migraciones.

## Consideraciones

- Los pagos solo se registran sobre pedidos en estado `ENTREGADO`.
- Un pedido asociado a un envío o con cobros asociados no puede eliminarse, aunque figure como pendiente.
- No se acepta un pago superior al saldo pendiente.
- Los pagos parciales requieren habilitación explícita desde el panel de administración.
- Esta entrega requiere pruebas integrales contra una base PostgreSQL de prueba antes de instalarse en producción.
