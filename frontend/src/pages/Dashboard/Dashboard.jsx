import { FaUsers, FaBottleWater, FaTruck, FaClock, FaCircleCheck, FaDollarSign, FaClipboardList, FaRoute, FaBullseye, FaBell } from "react-icons/fa6";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import StatCard from "../../components/common/StatCard/StatCard";
import { obtenerDashboard, configurarMetaDiariaGarrafones } from "../../services/dashboardService";
import "./Dashboard.css";

export default function Dashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [error, setError] = useState("");
    const [metaInput, setMetaInput] = useState(" ");
    const [guardandoMeta, setGuardandoMeta] = useState(false);
    const [mensaje, setMensaje] = useState("");
    const [alarmaActiva, setAlarmaActiva] = useState(false);
    const alarmaDisparada = useRef(false);
    const dashboardCargado = useRef(false);
    const navigate = useNavigate();
    const { usuario } = useAuth();
    const roles = usuario?.roles || [];
    const esRepartidor = roles.includes("REPARTIDOR") && !roles.includes("ADMINISTRADOR") && !roles.includes("CAJERO");
    const esAdmin = roles.includes("ADMINISTRADOR");

    useEffect(() => {
        let activo = true;
        async function cargarDashboard() {
            try {
                const datos = await obtenerDashboard();
                if (activo) {
                    setDashboard(datos);
                    dashboardCargado.current = true;
                    setMetaInput(datos.metaDiariaGarrafones ? String(datos.metaDiariaGarrafones) : "");
                    setError("");
                }
            } catch (e) {
                console.error("No fue posible cargar el dashboard:", e);
                if (activo && !dashboardCargado.current) setError(e.message || "No fue posible consultar el dashboard.");
            }
        }
        cargarDashboard();
        const intervalo = window.setInterval(cargarDashboard, 60000);
        return () => { activo = false; window.clearInterval(intervalo); };
    }, []);

    useEffect(() => {
        if (!dashboard || !alarmaActiva) return;
        const meta = Number(dashboard.metaDiariaGarrafones || 0);
        const vendidos = Number(dashboard.garrafonesHoy || 0);
        if (meta > 0 && vendidos >= meta && !alarmaDisparada.current) {
            alarmaDisparada.current = true;
            setMensaje(`¡Meta diaria alcanzada! Se registraron ${vendidos} garrafones entregados.`);
            try {
                const AudioContextDisponible = window.AudioContext || window.webkitAudioContext;
                if (AudioContextDisponible) {
                    const audio = new AudioContextDisponible();
                    const oscilador = audio.createOscillator();
                    const ganancia = audio.createGain();
                    oscilador.connect(ganancia);
                    ganancia.connect(audio.destination);
                    oscilador.frequency.value = 880;
                    ganancia.gain.value = 0.12;
                    oscilador.start();
                    oscilador.stop(audio.currentTime + 0.45);
                    oscilador.onended = () => audio.close();
                }
            } catch (e) {
                console.info("El navegador no permitió reproducir la alerta sonora.", e);
            }
        }
        if (meta > 0 && vendidos < meta) alarmaDisparada.current = false;
    }, [dashboard, alarmaActiva]);

    async function guardarMeta(event) {
        event.preventDefault();
        const meta = Number(metaInput);
        if (!Number.isInteger(meta) || meta < 1 || meta > 100000) {
            setMensaje("La meta debe ser un número entero entre 1 y 100000.");
            return;
        }
        setGuardandoMeta(true);
        setMensaje("");
        try {
            const respuesta = await configurarMetaDiariaGarrafones(meta);
            setDashboard(actual => ({ ...actual, metaDiariaGarrafones: respuesta.metaDiariaGarrafones }));
            alarmaDisparada.current = false;
            setMensaje("Meta diaria actualizada.");
        } catch (e) {
            setMensaje(e.message || "No fue posible guardar la meta.");
        } finally {
            setGuardandoMeta(false);
        }
    }

    if (error) return <div className="dashboard-error"><h2>No fue posible cargar el Dashboard</h2><p>{error}</p><button type="button" onClick={() => window.location.reload()}>Reintentar</button></div>;
    if (!dashboard) return <h2>Cargando...</h2>;
    if (esRepartidor) return (
        <>
            <div className="dashboard-header"><div><h1>💧 Agua La Mina</h1><p>Sistema Integral de Gestión</p></div></div>
            <div className="dashboard-grid"><StatCard title="Mis entregas" value="Abrir reparto" icon={<FaTruck />} color="#007A53" onClick={() => navigate("/reparto")} description="Consulta los envíos asignados a tu usuario." /></div>
        </>
    );

    const meta = Number(dashboard.metaDiariaGarrafones || 0);
    const hoy = Number(dashboard.garrafonesHoy || 0);
    const porcentaje = meta > 0 ? Math.min(100, Math.round((hoy / meta) * 100)) : 0;
    const metaAlcanzada = meta > 0 && hoy >= meta;

    return (
        <>
            <div className="dashboard-header"><div><h1>💧 Agua La Mina</h1><p>Resumen de ventas y operación</p></div></div>

            <section className={`sales-goal-card ${metaAlcanzada ? "sales-goal-complete" : ""}`}>
                <div className="sales-goal-heading">
                    <div><span className="sales-goal-icon"><FaBullseye /></span><div><h2>Meta diaria de garrafones</h2><p>Conteo basado en pedidos entregados, sin incluir cancelaciones.</p></div></div>
                    <strong>{hoy} <small>/ {meta > 0 ? meta : "sin meta"}</small></strong>
                </div>
                <div className="sales-goal-track"><div className="sales-goal-progress" style={{ width: `${porcentaje}%` }} /></div>
                <div className="sales-goal-footer"><span>{meta > 0 ? `${porcentaje}% de la meta` : "Configura una meta para activar el seguimiento"}</span><span>{metaAlcanzada ? "Meta alcanzada" : meta > 0 ? `Faltan ${Math.max(0, meta - hoy)} garrafones` : "Meta pendiente"}</span></div>
                {metaAlcanzada && <p className="sales-goal-success">¡Objetivo diario cumplido! Buen trabajo de operación.</p>}
                <div className="sales-goal-actions">
                    <button type="button" className={alarmaActiva ? "alarm-button active" : "alarm-button"} onClick={() => { setAlarmaActiva(v => !v); alarmaDisparada.current = false; }}><FaBell /> {alarmaActiva ? "Alarma activada" : "Activar alarma sonora"}</button>
                    {esAdmin && <form className="goal-config-form" onSubmit={guardarMeta}><label htmlFor="metaGarrafones">Meta diaria</label><input id="metaGarrafones" type="number" min="1" max="100000" step="1" value={metaInput} onChange={e => setMetaInput(e.target.value)} /><button type="submit" disabled={guardandoMeta}>{guardandoMeta ? "Guardando..." : "Guardar meta"}</button></form>}
                </div>
                {mensaje && <p className="goal-feedback" role="status">{mensaje}</p>}
            </section>

            <h2 className="dashboard-section-title">Ventas de garrafones</h2>
            <div className="dashboard-grid sales-period-grid">
                <StatCard title="Hoy" value={dashboard.garrafonesHoy ?? 0} icon={<FaBottleWater />} color="#0F766E" onClick={() => navigate("/pedidos", { state: { periodoFiltro: "HOY", estadoFiltro: "ENTREGADO" } })} description="Garrafones entregados hoy." />
                <StatCard title="Esta semana" value={dashboard.garrafonesSemana ?? 0} icon={<FaBottleWater />} color="#087E8B" onClick={() => navigate("/pedidos", { state: { periodoFiltro: "SEMANA", estadoFiltro: "ENTREGADO" } })} description="Desde el lunes hasta hoy." />
                <StatCard title="Este mes" value={dashboard.garrafonesMes ?? 0} icon={<FaBottleWater />} color="#2563EB" onClick={() => navigate("/pedidos", { state: { periodoFiltro: "MES", estadoFiltro: "ENTREGADO" } })} description="Acumulado del mes actual." />
                <StatCard title="Este año" value={dashboard.garrafonesAnio ?? 0} icon={<FaBottleWater />} color="#475569" onClick={() => navigate("/pedidos", { state: { periodoFiltro: "ANIO", estadoFiltro: "ENTREGADO" } })} description="Acumulado del año actual." />
            </div>

            <h2 className="dashboard-section-title">Operación</h2>
            <div className="dashboard-grid">
                <StatCard title="Clientes" value={dashboard.clientes ?? 0} icon={<FaUsers />} color="#0078D4" onClick={() => navigate("/clientes")} />
                <StatCard title="Productos activos" value={dashboard.productos ?? 0} icon={<FaBottleWater />} color="#005A9C" onClick={() => navigate("/productos")} />
                <StatCard title="Pedidos registrados" value={dashboard.pedidosRegistrados ?? 0} icon={<FaClipboardList />} color="#64748B" onClick={() => navigate("/pedidos")} />
                <StatCard title="Pendientes" value={dashboard.pedidosPendientes ?? 0} icon={<FaClock />} color="#F59E0B" onClick={() => navigate("/pedidos", { state: { estadoFiltro: "PENDIENTE" } })} />
                <StatCard title="En ruta" value={dashboard.pedidosEnRuta ?? 0} icon={<FaTruck />} color="#007A53" onClick={() => navigate("/reparto")} description="Consultar envíos en curso." />
                <StatCard title="Entregados" value={dashboard.pedidosEntregados ?? 0} icon={<FaCircleCheck />} color="#10B981" onClick={() => navigate("/pedidos", { state: { estadoFiltro: "ENTREGADO" } })} />
                <StatCard title="Cobros recibidos" value={`$${Number(dashboard.ventasTotales ?? 0).toFixed(2)}`} icon={<FaDollarSign />} color="#F58220" onClick={() => navigate("/cobros")} description="Pagos efectivamente recibidos." />
                <StatCard title="Generar ruta" value="Seleccionar pedidos" icon={<FaRoute />} color="#475569" onClick={() => navigate("/ruta")} description="Preparar y asignar una ruta de reparto." />
            </div>
        </>
    );
}
