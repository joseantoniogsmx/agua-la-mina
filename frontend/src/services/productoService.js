import { get, post, put, patch } from "./api";

export async function obtenerProductos() {
    const productos = await get("/productos");
    return (productos || []).sort(
        (a, b) => Number(a.ordenVisual ?? 0) - Number(b.ordenVisual ?? 0)
    );
}

export function crearProducto(datos) {
    return post("/productos", datos);
}

export function actualizarProducto(id, datos) {
    return put(`/productos/${id}`, datos);
}

export function cambiarEstadoProducto(id, activo) {
    return patch(`/productos/${id}/estado`, { activo });
}
