import { useEffect, useState } from "react";
import { get } from "../../services/api";
import "./Cobros.css";

export default function Cobros() {
    const [pagos, setPagos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let activo = true;
        async function cargar() {
            try {
                const datos = await get("/operaciones/pagos");
                if (activo) setPagos(Array.isArray(datos) ? datos : []);
            } catch (err) {
                if (activo) setError(err?.message || "No fue posible consultar los cobros.");
            } finally {
                if (activo) setCargando(false);
            }
        }
        cargar();
        return () => { activo = false; };
    }, []);

    const total = pagos.reduce((suma, pago) => suma + Number(pago.importe || 0), 0);

    return (
        <main className="cobros-page">
            <header className="cobros-header"><div><h1>Cobros recibidos</h1><p>Historial de pagos efectivamente registrados.</p></div></header>
            <section className="cobros-resumen"><span>Total registrado en este historial</span><strong>${total.toFixed(2)}</strong><small>{pagos.length} movimientos</small></section>
            {error && <div className="cobros-error" role="alert">{error}</div>}
            {cargando ? <p>Cargando cobros...</p> : pagos.length === 0 ? <p className="cobros-vacio">Todavía no hay cobros registrados.</p> : (
                <div className="cobros-tabla-contenedor"><table className="cobros-tabla">
                    <thead><tr><th>Fecha</th><th>Pedido</th><th>Cliente</th><th>Importe recibido</th><th>Método</th><th>Registró</th></tr></thead>
                    <tbody>{pagos.map(pago => <tr key={pago.id}>
                        <td>{pago.fecha ? new Date(pago.fecha).toLocaleString() : "-"}</td>
                        <td>#{pago.pedidoId}</td><td>{pago.clienteNombre || "-"}</td>
                        <td>${Number(pago.importe || 0).toFixed(2)}</td><td>{pago.metodo || "-"}</td><td>{pago.registradoPor || "-"}</td>
                    </tr>)}</tbody>
                </table></div>
            )}
        </main>
    );
}
