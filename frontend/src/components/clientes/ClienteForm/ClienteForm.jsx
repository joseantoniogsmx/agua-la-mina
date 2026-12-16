import { useEffect, useState } from "react";

import DatosCliente from "./DatosCliente";
import DireccionCliente from "./DireccionCliente";
import UbicacionCliente from "./UbicacionCliente";
import ObservacionesCliente from "./ObservacionesCliente";

import "./ClienteForm.css";

export default function ClienteForm({
    abierto,
    onCerrar,
    onGuardar,
    clienteEditar = null
}) {

    const clienteVacio = {
        id: null,

        nombre: "",
        alias: "",
        telefono: "",
        tipoCliente: "",

        direccion: "",

        calle: "",
        numeroExterior: "",
        numeroInterior: "",

        colonia: "",
        localidad: "",
        municipio: "",
        estado: "",
        codigoPostal: "",

        referencias: "",

        latitud: null,
        longitud: null,

        observaciones: "",

        activo: true
    };

    const [cliente, setCliente] = useState(clienteVacio);
    const [errores, setErrores] = useState([]);

    useEffect(() => {

        if (!abierto) return;
        setErrores([]);

        if (clienteEditar) {

            setCliente({
                id: clienteEditar.id,

                nombre: clienteEditar.nombre || "",
                alias: clienteEditar.alias || "",
                telefono: clienteEditar.telefono || "",
                tipoCliente: clienteEditar.tipoCliente || "",

                direccion: clienteEditar.direccion || "",

                calle: clienteEditar.calle || "",
                numeroExterior: clienteEditar.numeroExterior || "",
                numeroInterior: clienteEditar.numeroInterior || "",

                colonia: clienteEditar.colonia || "",
                localidad: clienteEditar.localidad || "",
                municipio: clienteEditar.municipio || "",
                estado: clienteEditar.estado || "",
                codigoPostal: clienteEditar.codigoPostal || "",

                referencias: clienteEditar.referencias || "",

                latitud: clienteEditar.latitud,
                longitud: clienteEditar.longitud,

                observaciones: clienteEditar.observaciones || "",

                activo: clienteEditar.activo ?? true
            });

        } else {

            setCliente(clienteVacio);

        }

    }, [clienteEditar, abierto]);

    function actualizar(campo, valor) {
        setErrores(actual => actual.filter(error =>
            !(error === "Nombre" && campo === "nombre") &&
            !(error === "Teléfono" && campo === "telefono") &&
            !(error === "Calle" && campo === "calle")
        ));

        setCliente(actual => ({
            ...actual,
            [campo]: valor
        }));

    }

    function actualizarUbicacion(datos) {

        setCliente(actual => ({
            ...actual,

            direccion: datos.texto || "",

            latitud: datos.lat,
            longitud: datos.lng
        }));

    }

    async function guardar() {
        const faltantes = [];
        if (!cliente.nombre.trim()) faltantes.push("Nombre");
        if (!cliente.telefono.trim()) faltantes.push("Teléfono");
        if (!cliente.calle.trim()) faltantes.push("Calle");

        setErrores(faltantes);
        if (faltantes.length) return;

        await onGuardar({
            ...cliente,
            nombre: cliente.nombre.trim(),
            telefono: cliente.telefono.trim(),
            calle: cliente.calle.trim()
        });
    }

    if (!abierto) {
        return null;
    }

    return (

        <div className="cliente-modal-overlay">

            <div className="cliente-modal">

                <div className="cliente-modal-header">

                    <h2>
                        {cliente.id
                            ? "Editar Cliente"
                            : "Nuevo Cliente"}
                    </h2>

                    <button
                        className="cerrar"
                        onClick={onCerrar}
                    >
                        ✕
                    </button>

                </div>

                <div className="cliente-form">

                    {errores.length > 0 && (
                        <div className="cliente-validacion" role="alert">
                            <strong>No se puede guardar el cliente.</strong>
                            <span>Completa los siguientes campos obligatorios:</span>
                            <ul>{errores.map(campo => <li key={campo}>{campo}</li>)}</ul>
                        </div>
                    )}

                    <DatosCliente
                        cliente={cliente}
                        actualizar={actualizar}
                    />

                    <DireccionCliente
                        cliente={cliente}
                        actualizar={actualizar}
                    />

                    <UbicacionCliente
                        cliente={cliente}
                        actualizarUbicacion={actualizarUbicacion}
                    />

                    <ObservacionesCliente
                        cliente={cliente}
                        actualizar={actualizar}
                    />

                </div>

                <div className="cliente-modal-footer">

                    <button
                        className="btn-secondary"
                        onClick={onCerrar}
                    >
                        Cancelar
                    </button>

                    <button
                        className="btn-primary"
                        type="button"
                        onClick={guardar}
                    >
                        {cliente.id
                            ? "Actualizar cliente"
                            : "Guardar cliente"}
                    </button>

                </div>

            </div>

        </div>

    );

}