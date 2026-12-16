import { useCallback, useEffect, useState } from "react";
import { get, put } from "../../services/api";
import "./Operaciones.css";

export default function Operaciones() {
    const [incidencias, setIncidencias] = useState([]);
    const [pedidosEliminados, setPedidosEliminados] = useState([]);
    const [pagosParciales, setPagosParciales] = useState(false);
    const [metodosPago, setMetodosPago] = useState(["EFECTIVO"]);
    const [alertas, setAlertas] = useState({ alarmaMetaDiariaHabilitada: false, alarmaPedidoSinRutaHabilitada: false, minutosPedidoSinRuta: 10 });
    const [metaDiaria, setMetaDiaria] = useState("");
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    const cargar = useCallback(async () => {
        setCargando(true);
        setError("");
        try {
            const [lista, configuracion, eliminados, metodos, alertasConfig, dashboard] = await Promise.all([
                get("/incidencias"),
                get("/operaciones/pagos-parciales"),
                get("/pedidos/eliminados"),
                get("/operaciones/metodos-pago"),
                get("/operaciones/alertas"),
                get("/dashboard")
            ]);
            setIncidencias(Array.isArray(lista) ? lista : []);
            setPedidosEliminados(Array.isArray(eliminados) ? eliminados : []);
            setPagosParciales(Boolean(configuracion?.habilitados));
            setMetodosPago(Array.isArray(metodos?.metodos) && metodos.metodos.includes("EFECTIVO") ? metodos.metodos : ["EFECTIVO"]);
            setAlertas({ alarmaMetaDiariaHabilitada: Boolean(alertasConfig?.alarmaMetaDiariaHabilitada), alarmaPedidoSinRutaHabilitada: Boolean(alertasConfig?.alarmaPedidoSinRutaHabilitada), minutosPedidoSinRuta: Number(alertasConfig?.minutosPedidoSinRuta || 10) });
            setMetaDiaria(dashboard?.metaDiariaGarrafones ? String(dashboard.metaDiariaGarrafones) : "");
        } catch (err) {
            setError(err?.message || "No fue posible cargar la información operativa.");
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => { cargar(); }, [cargar]);

    async function cambiarPagosParciales(event) {
        const habilitados = event.target.checked;
        setGuardando(true);
        setMensaje("");
        setError("");
        try {
            const resultado = await put("/operaciones/pagos-parciales", { habilitados });
            setPagosParciales(Boolean(resultado?.habilitados));
            setMensaje(habilitados
                ? "Los abonos y pagos parciales quedaron habilitados."
                : "Los abonos y pagos parciales quedaron deshabilitados.");
        } catch (err) {
            setError(err?.message || "No fue posible cambiar la configuración.");
        } finally {
            setGuardando(false);
        }
    }

    async function cambiarMetodoPago(metodo, habilitado) {
        const nuevos = habilitado
            ? [...new Set([...metodosPago, metodo])]
            : metodosPago.filter(m => m !== metodo && m !== "EFECTIVO");
        setGuardando(true); setMensaje(""); setError("");
        try {
            const resultado = await put("/operaciones/metodos-pago", { metodos: nuevos });
            setMetodosPago(resultado?.metodos || ["EFECTIVO"]);
            setMensaje("Métodos de pago actualizados. El efectivo permanece habilitado.");
        } catch (err) {
            setError(err?.message || "No fue posible actualizar los métodos de pago.");
        } finally { setGuardando(false); }
    }

    async function guardarMetaDiaria(event) {
        event.preventDefault();
        const meta = Number(metaDiaria);
        if (!Number.isInteger(meta) || meta < 1 || meta > 100000) {
            setError("La meta debe ser un número entero entre 1 y 100000.");
            return;
        }
        setGuardando(true); setError(""); setMensaje("");
        try {
            await put("/dashboard/meta", { metaDiariaGarrafones: meta });
            setMensaje("Meta diaria actualizada.");
        } catch (err) {
            setError(err?.message || "No fue posible guardar la meta diaria.");
        } finally { setGuardando(false); }
    }

    async function cambiarAlerta(campo, valor) {
        const siguiente = { ...alertas, [campo]: valor };
        setGuardando(true); setError(""); setMensaje("");
        try {
            const resultado = await put("/operaciones/alertas", siguiente);
            setAlertas(resultado);
            setMensaje("Configuración de alarmas actualizada.");
        } catch (err) {
            setError(err?.message || "No fue posible actualizar las alarmas.");
        } finally { setGuardando(false); }
    }

    return (
        <main className="operaciones-page">
            <header className="operaciones-header">
                <div>
                    <h1>Control operativo</h1>
                    <p>Consulta incidencias y administra opciones especiales de cobro.</p>
                </div>
            </header>

            {error && <div className="operaciones-alert error">{error}</div>}
            {mensaje && <div className="operaciones-alert success">{mensaje}</div>}

            <section className="operaciones-panel">
                <div>
                    <h2>Métodos de pago aceptados</h2>
                    <p>El efectivo está habilitado de forma predeterminada y no se puede desactivar. Solo el administrador puede habilitar o deshabilitar los demás métodos. Los métodos distintos del efectivo se registran en cobros y estadísticas, pero no modifican el saldo físico de caja.</p>
                </div>
                <div className="operaciones-payment-methods">
                    <label><input type="checkbox" checked disabled /> Efectivo (predeterminado y obligatorio)</label>
                    {[ ["TRANSFERENCIA", "Transferencia"], ["TARJETA", "Tarjeta"], ["OTRO", "Otro medio de pago"] ].map(([valor, etiqueta]) => (
                        <label key={valor}><input type="checkbox" checked={metodosPago.includes(valor)} disabled={guardando || cargando} onChange={e => cambiarMetodoPago(valor, e.target.checked)} /> {etiqueta}</label>
                    ))}
                </div>
            </section>

            <section className="operaciones-panel">
                <div>
                    <h2>Meta diaria de garrafones</h2>
                    <p>Define el objetivo diario de garrafones entregados. La meta se muestra en el Dashboard y sirve como referencia para la alarma operativa.</p>
                </div>
                <form className="operaciones-meta-form" onSubmit={guardarMetaDiaria}>
                    <label htmlFor="metaDiariaOperaciones">Meta diaria</label>
                    <input id="metaDiariaOperaciones" type="number" min="1" max="100000" step="1" value={metaDiaria} onChange={e => setMetaDiaria(e.target.value)} required />
                    <button type="submit" disabled={guardando || cargando}>{guardando ? "Guardando…" : "Guardar meta"}</button>
                </form>
            </section>

            <section className="operaciones-panel">
                <div>
                    <h2>Alarmas operativas</h2>
                    <p>Solo el administrador puede habilitar o deshabilitar estas alertas. Cuando estén habilitadas, los avisos estarán destinados al personal operativo.</p>
                </div>
                <div className="operaciones-payment-methods">
                    <label><input type="checkbox" checked={alertas.alarmaMetaDiariaHabilitada} disabled={guardando || cargando} onChange={e => cambiarAlerta("alarmaMetaDiariaHabilitada", e.target.checked)} /> Alarma sonora al alcanzar la meta diaria de garrafones</label>
                    <label><input type="checkbox" checked={alertas.alarmaPedidoSinRutaHabilitada} disabled={guardando || cargando} onChange={e => cambiarAlerta("alarmaPedidoSinRutaHabilitada", e.target.checked)} /> Avisar cuando un pedido permanezca sin asignar a una ruta</label>
                    <label className="operaciones-alert-time">Minutos antes de avisar
                        <input type="number" min="1" max="240" value={alertas.minutosPedidoSinRuta} disabled={guardando || cargando || !alertas.alarmaPedidoSinRutaHabilitada} onChange={e => setAlertas(actual => ({ ...actual, minutosPedidoSinRuta: e.target.value }))} onBlur={() => cambiarAlerta("minutosPedidoSinRuta", Number(alertas.minutosPedidoSinRuta))} />
                    </label>
                </div>
            </section>

            <section className="operaciones-panel">
                <div>
                    <h2>Abonos y pagos parciales</h2>
                    <p>Por defecto, el sistema registra el cobro completo. Activa esta opción únicamente cuando el negocio necesite aceptar abonos.</p>
                </div>
                <label className="operaciones-switch">
                    <input type="checkbox" checked={pagosParciales} onChange={cambiarPagosParciales} disabled={guardando || cargando} />
                    <span>{guardando ? "Guardando…" : pagosParciales ? "Habilitados" : "Deshabilitados"}</span>
                </label>
            </section>

            <section className="operaciones-panel">
                <div className="operaciones-panel-heading">
                    <div>
                        <h2>Bitácora de pedidos eliminados</h2>
                        <p>Registro de los pedidos pendientes eliminados por administración, con responsable y fecha.</p>
                    </div>
                </div>
                {cargando ? <p>Cargando bitácora…</p> : pedidosEliminados.length === 0 ? <p>No hay pedidos eliminados.</p> : (
                    <div className="operaciones-table-wrap">
                        <table className="operaciones-table">
                            <thead><tr><th>Fecha de eliminación</th><th>Folio original</th><th>Cliente</th><th>Total</th><th>Fecha del pedido</th><th>Detalle</th><th>Eliminó</th></tr></thead>
                            <tbody>{pedidosEliminados.map(p => (
                                <tr key={p.id}>
                                    <td>{p.eliminadoEn ? new Date(p.eliminadoEn).toLocaleString() : "-"}</td>
                                    <td>#{p.pedidoIdOriginal}</td>
                                    <td>{p.clienteNombre || "-"}</td>
                                    <td>${Number(p.total || 0).toFixed(2)}</td>
                                    <td>{p.fechaPedido ? new Date(p.fechaPedido).toLocaleString() : "-"}</td>
                                    <td>{p.detalleSnapshot || "-"}</td>
                                    <td>{p.eliminadoPor}</td>
                                </tr>
                            ))}</tbody>
                        </table>
                    </div>
                )}
            </section>

            <section className="operaciones-panel">
                <div className="operaciones-panel-heading">
                    <div>
                        <h2>Historial de incidencias</h2>
                        <p>Registros asociados a pedidos o envíos, con fecha y responsable.</p>
                    </div>
                    <button type="button" onClick={cargar} disabled={cargando}>Actualizar</button>
                </div>
                {cargando ? <p>Cargando historial…</p> : incidencias.length === 0 ? <p>No hay incidencias registradas.</p> : (
                    <div className="operaciones-table-wrap">
                        <table className="operaciones-table">
                            <thead><tr><th>Fecha</th><th>Referencia</th><th>Tipo</th><th>Descripción</th><th>Registró</th><th>Estado</th></tr></thead>
                            <tbody>{incidencias.map(i => (
                                <tr key={i.id}>
                                    <td>{i.fecha ? new Date(i.fecha).toLocaleString() : "-"}</td>
                                    <td>{i.pedidoId ? `Pedido #${i.pedidoId}` : `Envío #${i.envioId}`}</td>
                                    <td>{i.tipo}</td>
                                    <td>{i.descripcion}</td>
                                    <td>{i.registradoPor || "-"}</td>
                                    <td>{i.estado}</td>
                                </tr>
                            ))}</tbody>
                        </table>
                    </div>
                )}
            </section>
        </main>
    );
}
