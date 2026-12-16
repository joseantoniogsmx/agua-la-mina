-- Primera entrega: trazabilidad de cancelaciones, incidencias y cobros.
ALTER TABLE pedidos
    ADD COLUMN IF NOT EXISTS motivo_cancelacion TEXT,
    ADD COLUMN IF NOT EXISTS fecha_cancelacion TIMESTAMP,
    ADD COLUMN IF NOT EXISTS cancelado_por VARCHAR(50);

CREATE TABLE IF NOT EXISTS pagos_pedido (
    id SERIAL PRIMARY KEY,
    pedido_id INTEGER NOT NULL REFERENCES pedidos(id),
    importe NUMERIC(10,2) NOT NULL CHECK (importe > 0),
    metodo VARCHAR(30) NOT NULL,
    fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    registrado_por INTEGER REFERENCES usuarios(id)
);
CREATE INDEX IF NOT EXISTS idx_pagos_pedido_pedido_fecha
    ON pagos_pedido(pedido_id, fecha);

CREATE TABLE IF NOT EXISTS incidencias_entrega (
    id SERIAL PRIMARY KEY,
    pedido_id INTEGER REFERENCES pedidos(id),
    envio_id INTEGER REFERENCES envios(id),
    registrado_por INTEGER NOT NULL REFERENCES usuarios(id),
    tipo VARCHAR(40) NOT NULL,
    descripcion TEXT NOT NULL,
    fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(20) NOT NULL DEFAULT 'ABIERTA',
    CONSTRAINT chk_incidencia_referencia CHECK (
        (pedido_id IS NOT NULL AND envio_id IS NULL) OR
        (pedido_id IS NULL AND envio_id IS NOT NULL)
    )
);
CREATE INDEX IF NOT EXISTS idx_incidencias_pedido_fecha
    ON incidencias_entrega(pedido_id, fecha DESC);
CREATE INDEX IF NOT EXISTS idx_incidencias_envio_fecha
    ON incidencias_entrega(envio_id, fecha DESC);

CREATE TABLE IF NOT EXISTS configuracion (
    clave VARCHAR(255) PRIMARY KEY,
    valor VARCHAR(255)
);

INSERT INTO configuracion (clave, valor)
VALUES ('PAGOS_PARCIALES_HABILITADOS', 'false')
ON CONFLICT (clave) DO NOTHING;
