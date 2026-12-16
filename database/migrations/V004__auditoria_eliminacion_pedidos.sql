-- Conserva evidencia de pedidos pendientes eliminados por administración.
CREATE TABLE IF NOT EXISTS pedidos_eliminados (
    id SERIAL PRIMARY KEY,
    pedido_id_original INTEGER NOT NULL,
    cliente_nombre VARCHAR(150),
    total NUMERIC(10,2),
    fecha_pedido TIMESTAMP,
    eliminado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    eliminado_por VARCHAR(50) NOT NULL,
    detalle_snapshot TEXT
);
CREATE INDEX IF NOT EXISTS idx_pedidos_eliminados_fecha
    ON pedidos_eliminados(eliminado_en DESC);

-- Las incidencias no se borran junto con un pedido eliminado.
ALTER TABLE incidencias_entrega
    DROP CONSTRAINT IF EXISTS incidencias_entrega_pedido_id_fkey;
ALTER TABLE incidencias_entrega
    ADD CONSTRAINT incidencias_entrega_pedido_id_fkey
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE SET NULL;
