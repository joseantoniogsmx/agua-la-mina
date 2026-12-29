import { useEffect, useMemo, useState } from "react";
import { get } from "../../services/api";
import "./Cobros.css";

function fechaLocal(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function obtenerRango(tipo, referencia) {
    const base = new Date(`${referencia}T12:00:00`);
    if (tipo === "day") return { desde: referencia, hasta: referencia };
    if (tipo === "week") {
        const inicio = new Date(base);
        const dia = (inicio.getDay() + 6) % 7;
        inicio.setDate(inicio.getDate() - dia);
        const fin = new Date(inicio);
        fin.setDate(fin.getDate() + 6);
        return { desde: fechaLocal(inicio), hasta: fechaLocal(fin) };
    }
    if (tipo === "month") {
        const inicio = new Date(base.getFullYear(), base.getMonth(), 1, 12);
        const fin = new Date(base.getFullYear(), base.getMonth() + 1, 0, 12);
        return { desde: fechaLocal(inicio), hasta: fechaLocal(fin) };
    }
    return null;
}

export default function Cobros() {
    const hoy = fechaLocal(new Date());
    const [pagos, setPagos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [periodo, setPeriodo] = useState("day");
    const [referencia, setReferencia] = useState(hoy);
    const [desde, setDesde] = useState(hoy);
    const [hasta, setHasta] = useState(hoy);

    const rango = useMemo(() => {
        if (periodo === "all") return null;
        if (periodo === "range") return { desde, hasta };
        return obtenerRango(periodo, referencia);
    }, [periodo, referencia, desde, hasta]);

    useEffect(() => {
        let activo = true;
        async function cargar() {
            setCargando(true);
            setError("");
            try {
                const query = rango
                    ? `?desde=${encodeURIComponent(rango.desde)}&hasta=${encodeURIComponent(rango.hasta)}`
                    : "";
                const datos = await get(`/operaciones/pagos${query}`);
                if (activo) setPagos(Array.isArray(datos) ? datos : []);
            } catch (err) {
                if (activo) setError(err?.message || "No fue posible consultar los cobros.");
            } finally {
                if (activo) setCargando(false);
            }
        }
        if (rango && (!rango.desde || !rango.hasta || rango.hasta < rango.desde)) {
            setError("La fecha final no puede ser anterior a la fecha inicial.");
            setPagos([]);
            setCargando(false);
            return () => { activo = false; };
        }
        cargar();
        return () => { activo = false; };
    }, [rango]);

    const total = pagos.reduce((suma, pago) => suma + Number(pago.importe || 0), 0);
    const etiquetaPeriodo = periodo === "all"
        ? "Todos los movimientos"
        : periodo === "range"
            ? `Del ${desde} al ${hasta}`
            : periodo === "day"
                ? `Día ${referencia}`
                : periodo === "week"
                    ? `Semana del ${rango?.desde} al ${rango?.hasta}`
                    : `Mes de ${referencia.slice(0, 7)}`;

    return (
        <main className="cobros-page">
            <header className="cobros-header">
                <div><h1>Cobros recibidos</h1><p>Consulta los pagos efectivamente registrados por periodo.</p></div>
            </header>

            <section className="cobros-filtros" aria-label="Filtros de cobros">
                <label className={`cobros-periodo-opcion ${periodo === "day" ? "activo" : ""}`}>
                    <input type="radio" name="periodo-cobros" checked={periodo === "day"} onChange={() => setPeriodo("day")} />
                    Día
                </label>
                <label className={`cobros-periodo-opcion ${periodo === "week" ? "activo" : ""}`}>
                    <input type="radio" name="periodo-cobros" checked={periodo === "week"} onChange={() => setPeriodo("week")} />
                    Semana
                </label>
                <label className={`cobros-periodo-opcion ${periodo === "month" ? "activo" : ""}`}>
                    <input type="radio" name="periodo-cobros" checked={periodo === "month"} onChange={() => setPeriodo("month")} />
                    Mes
                </label>
                <label className={`cobros-periodo-opcion ${periodo === "range" ? "activo" : ""}`}>
                    <input type="radio" name="periodo-cobros" checked={periodo === "range"} onChange={() => setPeriodo("range")} />
                    Rango personalizado
                </label>
                <label className={`cobros-periodo-opcion ${periodo === "all" ? "activo" : ""}`}>
                    <input type="radio" name="periodo-cobros" checked={periodo === "all"} onChange={() => setPeriodo("all")} />
                    Todos
                </label>

                {(periodo === "day" || periodo === "week" || periodo === "month") && (
                    <label className="cobros-fecha-control">
                        Fecha de referencia
                        <input type="date" value={referencia} onChange={e => setReferencia(e.target.value)} />
                    </label>
                )}
                {periodo === "range" && (
                    <div className="cobros-rango">
                        <label>Desde<input type="date" value={desde} onChange={e => setDesde(e.target.value)} /></label>
                        <label>Hasta<input type="date" value={hasta} onChange={e => setHasta(e.target.value)} /></label>
                    </div>
                )}
            </section>

            <section className="cobros-resumen">
                <span>Total recibido · {etiquetaPeriodo}</span>
                <strong>${total.toFixed(2)}</strong>
                <small>{pagos.length} movimientos</small>
            </section>

            {error && <div className="cobros-error" role="alert">{error}</div>}
            {cargando ? <p>Cargando cobros...</p> : pagos.length === 0 ? (
                <p className="cobros-vacio">No hay cobros registrados en el periodo seleccionado.</p>
            ) : (
                <div className="cobros-tabla-contenedor">
                    <table className="cobros-tabla">
                        <thead><tr><th>Fecha</th><th>Pedido</th><th>Cliente</th><th>Importe recibido</th><th>Método</th><th>Registró</th></tr></thead>
                        <tbody>{pagos.map(pago => <tr key={pago.id}>
                            <td>{pago.fecha ? new Date(pago.fecha).toLocaleString("es-MX") : "-"}</td>
                            <td>#{pago.pedidoId}</td>
                            <td>{pago.clienteNombre || "-"}</td>
                            <td>${Number(pago.importe || 0).toFixed(2)}</td>
                            <td>{pago.metodo || "-"}</td>
                            <td>{pago.registradoPor || "-"}</td>
                        </tr>)}</tbody>
                    </table>
                </div>
            )}
        </main>
    );
}
