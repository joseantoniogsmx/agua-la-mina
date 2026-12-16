# Avance: clientes e indicadores base de inventario

## Clientes
- La confirmación usa `onAceptar`, que es la propiedad real de `ConfirmDialog`.
- La acción de eliminar se muestra únicamente a ADMINISTRADOR.
- El backend restringe `DELETE /clientes/**` a ADMINISTRADOR.
- Si el cliente tiene pedidos, se conserva el registro y se marca `activo=false`; deja de aparecer en el catálogo y no puede recibir pedidos nuevos.
- Si no tiene pedidos asociados, se elimina físicamente.
- La validación del formulario identifica nombre, teléfono y calle antes de enviar. El backend mantiene las mismas validaciones.

## Inventario: indicadores base
- Se agregan `stock_actual` y `stock_minimo` a productos.
- La edición/alta de productos permite configurar ambos valores.
- El Dashboard muestra unidades totales registradas y cantidad de productos activos cuyo stock es igual o inferior al mínimo.
- La migración `V005__estadisticas_base_inventario.sql` documenta los cambios de esquema. En desarrollo, Hibernate también actualiza el esquema porque `ddl-auto` está configurado como `update`.

## Alcance y siguiente etapa
Estos campos permiten obtener indicadores reales de existencias iniciales, pero todavía no sustituyen un kardex. La siguiente etapa debe registrar entradas, salidas, ajustes, devoluciones y préstamos de envases como movimientos auditables, y calcular existencias a partir de ellos.
