import {
    get,
    post,
    put,
    del
} from "./api";


/*
 * ==========================================================
 * CONSULTAS
 * ==========================================================
 */

export async function obtenerPedidos() {

    return await get("/pedidos");

}


export async function obtenerPedido(id) {

    return await get(`/pedidos/${id}`);

}


/*
 * ==========================================================
 * CREACIÓN
 * ==========================================================
 */

export async function crearPedido(datos) {

    return await post("/pedidos", datos);

}


/*
 * ==========================================================
 * ACTUALIZACIÓN
 * ==========================================================
 */

export async function actualizarPedido(
    id,
    datos
) {

    return await put(
        `/pedidos/${id}`,
        datos
    );

}


/*
 * ==========================================================
 * ENTREGA
 * ==========================================================
 */

/**
 * Marca un pedido EN_RUTA como ENTREGADO.
 *
 * El backend se encarga de:
 *
 * EN_RUTA -> ENTREGADO
 *
 * y de comprobar si el envío puede pasar
 * a COMPLETADO.
 */
export async function marcarPedidoComoEntregado(
    id
) {

    return await put(
        `/pedidos/${id}/entregado`
    );

}


/*
 * ==========================================================
 * ELIMINACIÓN
 * ==========================================================
 */

export async function eliminarPedido(id) {

    return await del(
        `/pedidos/${id}`
    );

}

/** Cancela un pedido conservando su historial. */
export async function cancelarPedido(id, motivo) {
    return await post(`/pedidos/${id}/cancelar`, { motivo });
}

/** Registra un cobro individual del pedido. */
export async function registrarPagoPedido(id, pago) {
    return await post(`/pedidos/${id}/pagos`, pago);
}

/** Consulta pagos y saldo pendiente del pedido. */
export async function obtenerPagosPedido(id) {
    return await get(`/pedidos/${id}/pagos`);
}

/** Registra una incidencia vinculada al pedido. */
export async function registrarIncidenciaPedido(id, incidencia) {
    return await post(`/pedidos/${id}/incidencias`, incidencia);
}

/** Consulta incidencias vinculadas al pedido. */
export async function obtenerIncidenciasPedido(id) {
    return await get(`/pedidos/${id}/incidencias`);
}


/** Consulta si administración habilitó pagos parciales. */
export async function obtenerConfiguracionPagosParciales() {
    return await get("/operaciones/pagos-parciales");
}

/** Consulta los métodos de pago que el administrador mantiene habilitados. */
export async function obtenerMetodosPagoHabilitados() {
    const respuesta = await get("/operaciones/metodos-pago");
    return respuesta?.metodos || ["EFECTIVO"];
}
