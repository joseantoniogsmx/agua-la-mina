import { FaUsers, FaBottleWater, FaTruck, FaClock, FaCircleCheck, FaDollarSign, FaClipboardList, FaRoute } from "react-icons/fa6";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import StatCard from "../../components/common/StatCard/StatCard";
import { obtenerDashboard } from "../../services/dashboardService";
import "./Dashboard.css";

export default function Dashboard() {
    const [dashboard, setDashboard] = useState(null);
    const navigate = useNavigate();
    const { usuario } = useAuth();
    const roles = usuario?.roles || [];
    const esRepartidor = roles.includes("REPARTIDOR") && !roles.includes("ADMINISTRADOR") && !roles.includes("CAJERO");

    useEffect(() => {
        let activo = true;
        async function cargarDashboard() {
            try { const datos = await obtenerDashboard(); if (activo) setDashboard(datos); }
            catch (error) { console.error("No fue posible cargar el dashboard:", error); if (activo) setDashboard({}); }
        }
        cargarDashboard();
        return () => { activo = false; };
    }, []);

    if (!dashboard) return <h2>Cargando...</h2>;
    if (esRepartidor) return (
        <>
            <div className="dashboard-header"><div><h1>💧 Agua La Mina</h1><p>Sistema Integral de Gestión</p></div></div>
            <div className="dashboard-grid"><StatCard title="Mis entregas" value="Abrir reparto" icon={<FaTruck />} color="#007A53" onClick={() => navigate("/reparto")} description="Consulta los envíos asignados a tu usuario." /></div>
        </>
    );

    return (
        <>
            <div className="dashboard-header"><div><h1>💧 Agua La Mina</h1><p>Sistema Integral de Gestión</p></div></div>
            <div className="dashboard-grid">
                <StatCard title="Clientes" value={dashboard.clientes ?? 0} icon={<FaUsers />} color="#0078D4" onClick={() => navigate("/clientes")} />
                <StatCard title="Productos" value={dashboard.productos ?? 0} icon={<FaBottleWater />} color="#005A9C" onClick={() => navigate("/productos")} />
                <StatCard title="Pedidos registrados" value={dashboard.pedidosRegistrados ?? 0} icon={<FaClipboardList />} color="#64748B" onClick={() => navigate("/pedidos")} />
                <StatCard title="Pendientes" value={dashboard.pedidosPendientes ?? 0} icon={<FaClock />} color="#F59E0B" onClick={() => navigate("/pedidos", { state: { estadoFiltro: "PENDIENTE" } })} />
                <StatCard title="En Ruta" value={dashboard.pedidosEnRuta ?? 0} icon={<FaTruck />} color="#007A53" onClick={() => navigate("/reparto")} description="Consultar envíos en curso." />
                <StatCard title="Entregados" value={dashboard.pedidosEntregados ?? 0} icon={<FaCircleCheck />} color="#10B981" onClick={() => navigate("/pedidos", { state: { estadoFiltro: "ENTREGADO" } })} />
                <StatCard title="Cobros recibidos" value={`$${Number(dashboard.ventasTotales ?? 0).toFixed(2)}`} icon={<FaDollarSign />} color="#F58220" onClick={() => navigate("/cobros")} description="Consultar el historial de pagos efectivamente recibidos." />
                <StatCard title="Generar ruta" value="Seleccionar pedidos" icon={<FaRoute />} color="#475569" onClick={() => navigate("/ruta")} description="Preparar y asignar una ruta de reparto." />
            </div>
        </>
    );
}
