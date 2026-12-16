import { get, post, put } from "./api";


/**
 * Obtiene todos los envíos.
 */
export function obtenerEnvios() {

    return get("/envios");

}


/**
 * Obtiene los envíos que actualmente
 * están en ruta.
 */
export function obtenerEnviosEnRuta() {

    return get("/envios/estado/EN_RUTA");

}


/**
 * Obtiene el detalle completo de un envío.
 */
export function obtenerEnvio(id) {

    return get(`/envios/${id}`);

}


/** Obtiene los usuarios activos que tienen el rol REPARTIDOR. */
export function obtenerRepartidores() {
    return get("/envios/repartidores");
}

/** Asigna un repartidor a un envío. */
export function asignarRepartidor(envioId, repartidorId) {
    return put(`/envios/${envioId}/repartidor`, { repartidorId });
}


/** Registra una incidencia del envío. */
export function registrarIncidenciaEnvio(envioId, incidencia) {
    return post(`/envios/${envioId}/incidencias`, incidencia);
}
