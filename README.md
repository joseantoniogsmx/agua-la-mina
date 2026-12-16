# Agua La Mina

Sistema de gestión de pedidos, clientes, productos y reparto.

## Primera entrega

Esta versión incorpora cancelaciones con historial, registro de incidencias de entrega, movimientos de cobro separados de los pedidos, opción administrativa para habilitar pagos parciales y métricas separadas de pedidos registrados y cobros recibidos.

Antes de instalar, consulta [`docs/PRIMERA_ENTREGA.md`](docs/PRIMERA_ENTREGA.md). Las migraciones `V003__operacion_entregas_cancelaciones_pagos.sql` y `V004__auditoria_eliminacion_pedidos.sql` deben aplicarse en orden sobre una copia de respaldo de la base de datos.

## Stack

- Frontend: React + Vite.
- Backend: Spring Boot 4.1.0, Java 25.
- Base de datos: PostgreSQL.

No se incluyen secretos ni archivos `.env` reales. Configura las variables de entorno descritas en la documentación antes de ejecutar el sistema.
