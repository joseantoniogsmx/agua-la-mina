-- Base de existencias y umbrales para los indicadores del inventario.
ALTER TABLE productos
    ADD COLUMN IF NOT EXISTS stock_actual INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS stock_minimo INTEGER NOT NULL DEFAULT 0;

ALTER TABLE productos
    ADD CONSTRAINT chk_productos_stock_no_negativo
    CHECK (stock_actual >= 0 AND stock_minimo >= 0);
