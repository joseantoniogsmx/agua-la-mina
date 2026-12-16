import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../context/AuthContext";

import PedidoCard from "./PedidoCard";
import { cancelarPedido, eliminarPedido, obtenerPagosPedido, registrarPagoPedido, obtenerMetodosPagoHabilitados } from "../../../services/pedidoService";

import "./PedidoTable.css";


const PEDIDOS_POR_PAGINA = 10;


export default function PedidoTable({
    pedidos,
    onActualizar,
    onEditar,
    onVerRuta,
    filtroEstadoInicial = "TODOS"
}) {

    const { usuario } = useAuth();
    const esAdministrador = usuario?.roles?.includes("ADMINISTRADOR") || false;
    const [eliminandoPedido, setEliminandoPedido] = useState(false);

    const [pedidoExpandido, setPedidoExpandido] =
        useState(null);

    const [cancelando, setCancelando] = useState(false);

    const [paginaActual, setPaginaActual] =
        useState(1);

    const [fechaDesde, setFechaDesde] =
        useState("");

    const [estadoFiltro, setEstadoFiltro] =
        useState(filtroEstadoInicial);

    const [fechaHasta, setFechaHasta] =
        useState("");


    function obtenerFechaLocal(fecha) {

        if (!fecha) {
            return "";
        }

        const fechaConvertida =
            new Date(fecha);

        if (
            Number.isNaN(
                fechaConvertida.getTime()
            )
        ) {
            return "";
        }

        const year =
            fechaConvertida.getFullYear();

        const month =
            String(
                fechaConvertida.getMonth() + 1
            ).padStart(2, "0");

        const day =
            String(
                fechaConvertida.getDate()
            ).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }


    const pedidosFiltrados = useMemo(() => {

        return [...pedidos]

            .filter((pedido) => {

                if (estadoFiltro !== "TODOS" && pedido.estado !== estadoFiltro) return false;

                const fechaPedido =
                    obtenerFechaLocal(
                        pedido.fecha
                    );

                if (!fechaPedido) {
                    return false;
                }

                if (
                    fechaDesde &&
                    fechaPedido < fechaDesde
                ) {
                    return false;
                }

                if (
                    fechaHasta &&
                    fechaPedido > fechaHasta
                ) {
                    return false;
                }

                return true;
            })

            .sort((a, b) => {

                const fechaA =
                    new Date(a.fecha).getTime();

                const fechaB =
                    new Date(b.fecha).getTime();

                return fechaB - fechaA;
            });

    }, [
        pedidos,
        fechaDesde,
        fechaHasta,
        estadoFiltro
    ]);


    const totalPedidos =
        pedidosFiltrados.length;

    const totalPaginas =
        Math.max(
            1,
            Math.ceil(
                totalPedidos /
                PEDIDOS_POR_PAGINA
            )
        );


    useEffect(() => {

        if (
            paginaActual >
            totalPaginas
        ) {

            setPaginaActual(
                totalPaginas
            );
        }

    }, [
        paginaActual,
        totalPaginas
    ]);


    useEffect(() => {
        setPaginaActual(1);
    }, [fechaDesde, fechaHasta, estadoFiltro]);

    useEffect(() => {
        setEstadoFiltro(filtroEstadoInicial);
    }, [filtroEstadoInicial]);


    const indiceInicial =
        (paginaActual - 1) *
        PEDIDOS_POR_PAGINA;

    const indiceFinal =
        indiceInicial +
        PEDIDOS_POR_PAGINA;


    const pedidosPagina =
        pedidosFiltrados.slice(
            indiceInicial,
            indiceFinal
        );


    function alternarPedido(id) {

        setPedidoExpandido(
            pedidoExpandido === id
                ? null
                : id
        );
    }


    function solicitarEdicion(pedido) {

        if (
            !pedido ||
            pedido.estado !== "PENDIENTE"
        ) {
            return;
        }

        if (onEditar) {
            onEditar(pedido);
        }
    }


    function solicitarVerRuta(pedido) {

        if (
            !pedido ||
            pedido.estado !== "EN_RUTA"
        ) {
            return;
        }

        if (
            !pedido.envioId
        ) {
            alert(
                "Este pedido está en ruta, pero no tiene un envío asociado."
            );
            return;
        }

        if (onVerRuta) {
            onVerRuta(pedido);
        }
    }


    async function solicitarEliminacion(pedido) {
        if (!esAdministrador || eliminandoPedido || !pedido || pedido.estado !== "PENDIENTE") return;
        const confirmado = window.confirm(
            `¿Eliminar definitivamente el pedido #${pedido.id}? Se conservará un registro de auditoría con sus datos básicos y el usuario que realizó la acción.`
        );
        if (!confirmado) return;
        try {
            setEliminandoPedido(true);
            await eliminarPedido(pedido.id);
            setPedidoExpandido(null);
            if (onActualizar) await onActualizar();
        } catch (error) {
            alert(error?.message || "No fue posible eliminar el pedido.");
        } finally {
            setEliminandoPedido(false);
        }
    }

    async function solicitarCancelacion(pedido) {
        if (cancelando || !pedido || !["PENDIENTE", "EN_RUTA"].includes(pedido.estado)) return;
        const motivo = window.prompt(`Indica el motivo para cancelar el pedido #${pedido.id}:`);
        if (!motivo || !motivo.trim()) return;
        try {
            setCancelando(true);
            await cancelarPedido(pedido.id, motivo.trim());
            setPedidoExpandido(null);
            if (onActualizar) await onActualizar();
        } catch (error) {
            alert(error?.message || "No fue posible cancelar el pedido.");
        } finally {
            setCancelando(false);
        }
    }

    async function solicitarRegistroPago(pedido) {
        if (!pedido || pedido.estado !== "ENTREGADO") return;
        try {
            const resumen = await obtenerPagosPedido(pedido.id);
            const saldo = Number(resumen?.saldoPendiente ?? pedido.total ?? 0);
            if (saldo <= 0) {
                alert("Este pedido ya está liquidado.");
                return;
            }
            let importe = saldo;
            if (resumen?.pagosParcialesHabilitados) {
                const capturado = window.prompt(`Saldo pendiente: $${saldo.toFixed(2)}. Importe a cobrar:`, saldo.toFixed(2));
                if (capturado === null || capturado.trim() === "") return;
                importe = Number(capturado);
            } else if (!window.confirm(`Se registrará el cobro completo del saldo pendiente: $${saldo.toFixed(2)}. ¿Continuar?`)) {
                return;
            }
            if (!Number.isFinite(importe) || importe <= 0 || importe > saldo) {
                alert("El importe no es válido o supera el saldo pendiente.");
                return;
            }
            const metodos = await obtenerMetodosPagoHabilitados();
            const metodo = metodos.length === 1 ? metodos[0] : window.prompt(`Método de pago habilitado (${metodos.join(", ")}):`, "EFECTIVO");
            if (!metodo || !metodos.includes(metodo.trim().toUpperCase())) return;
            await registrarPagoPedido(pedido.id, { importe: String(importe), metodo: metodo.trim().toUpperCase() });
            alert("Cobro registrado correctamente.");
            if (onActualizar) await onActualizar();
        } catch (error) {
            alert(error?.message || "No fue posible registrar el cobro.");
        }
    }

    function limpiarFiltros() {

        setFechaDesde("");

        setFechaHasta("");
        setEstadoFiltro("TODOS");
        setPaginaActual(1);
    }


    function cambiarPagina(pagina) {

        if (
            pagina < 1 ||
            pagina > totalPaginas
        ) {
            return;
        }

        setPaginaActual(pagina);

        setPedidoExpandido(null);
    }


    if (!pedidos.length) {

        return (
            <div className="pedido-table-vacio">
                No hay pedidos registrados.
            </div>
        );
    }


    const primerPedido =
        totalPedidos === 0
            ? 0
            : indiceInicial + 1;


    const ultimoPedido =
        Math.min(
            indiceFinal,
            totalPedidos
        );


    return (
        <>

            <div className="pedido-filtros">

                <div className="filtro-fecha">
                    <label htmlFor="estado-pedido-filtro">Estado</label>
                    <select id="estado-pedido-filtro" value={estadoFiltro} onChange={(e) => setEstadoFiltro(e.target.value)}>
                        <option value="TODOS">Todos los estados</option>
                        <option value="PENDIENTE">Pendientes</option>
                        <option value="EN_RUTA">En ruta</option>
                        <option value="ENTREGADO">Entregados</option>
                        <option value="CANCELADO">Cancelados</option>
                    </select>
                </div>

                <div className="filtro-fecha">

                    <label htmlFor="fecha-desde">
                        Desde
                    </label>

                    <input
                        id="fecha-desde"
                        type="date"
                        value={fechaDesde}
                        max={
                            fechaHasta ||
                            undefined
                        }
                        onChange={(e) =>
                            setFechaDesde(
                                e.target.value
                            )
                        }
                    />

                </div>


                <div className="filtro-fecha">

                    <label htmlFor="fecha-hasta">
                        Hasta
                    </label>

                    <input
                        id="fecha-hasta"
                        type="date"
                        value={fechaHasta}
                        min={
                            fechaDesde ||
                            undefined
                        }
                        onChange={(e) =>
                            setFechaHasta(
                                e.target.value
                            )
                        }
                    />

                </div>


                <button
                    type="button"
                    className="btn-limpiar-filtros"
                    onClick={limpiarFiltros}
                    disabled={
                        !fechaDesde &&
                        !fechaHasta &&
                        estadoFiltro === "TODOS"
                    }
                >
                    Limpiar filtros
                </button>

            </div>


            <div className="pedido-resumen-lista">

                <span>

                    {
                        totalPedidos === 0
                            ? "No hay pedidos para el periodo seleccionado."
                            : `Mostrando ${primerPedido}-${ultimoPedido} de ${totalPedidos} pedidos`
                    }

                </span>


                <span className="orden-pedidos">
                    Más recientes primero
                </span>

            </div>


            {
                totalPedidos === 0

                    ? (

                        <div className="pedido-table-vacio">

                            No hay pedidos para las fechas seleccionadas.

                        </div>

                    )

                    : (

                        <div className="pedido-listado">

                            {
                                pedidosPagina.map(
                                    (pedido) => (

                                        <PedidoCard

                                            key={
                                                pedido.id
                                            }

                                            pedido={
                                                pedido
                                            }

                                            expandido={
                                                pedidoExpandido ===
                                                pedido.id
                                            }

                                            onExpandir={
                                                alternarPedido
                                            }

                                            onEditar={
                                                solicitarEdicion
                                            }

                                            onCancelar={
                                                solicitarCancelacion
                                            }

                                            cancelando={cancelando}
                                            onEliminar={esAdministrador ? solicitarEliminacion : undefined}
                                            eliminando={eliminandoPedido}

                                            onRegistrarPago={solicitarRegistroPago}

                                            onVerRuta={
                                                solicitarVerRuta
                                            }

                                        />

                                    )
                                )
                            }

                        </div>

                    )
            }


            {
                totalPedidos > 0 && (

                    <div className="paginacion-pedidos">

                        <button
                            type="button"
                            className="btn-paginacion"
                            disabled={
                                paginaActual === 1
                            }
                            onClick={() =>
                                cambiarPagina(
                                    paginaActual - 1
                                )
                            }
                        >
                            ← Anterior
                        </button>


                        <div className="paginas">

                            {
                                Array.from(
                                    {
                                        length:
                                            totalPaginas
                                    },
                                    (_, index) =>
                                        index + 1
                                ).map(
                                    (pagina) => (

                                        <button
                                            key={
                                                pagina
                                            }
                                            type="button"
                                            className={
                                                pagina ===
                                                paginaActual
                                                    ? "pagina activa"
                                                    : "pagina"
                                            }
                                            onClick={() =>
                                                cambiarPagina(
                                                    pagina
                                                )
                                            }
                                        >
                                            {pagina}
                                        </button>

                                    )
                                )
                            }

                        </div>


                        <button
                            type="button"
                            className="btn-paginacion"
                            disabled={
                                paginaActual ===
                                totalPaginas
                            }
                            onClick={() =>
                                cambiarPagina(
                                    paginaActual + 1
                                )
                            }
                        >
                            Siguiente →
                        </button>

                    </div>

                )
            }




        </>
    );
}