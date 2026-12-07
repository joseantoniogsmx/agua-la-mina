
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function ProtectedRoute({ roles = [] }) {

    const { autenticado, tieneAcceso } = useAuth();

    // Si no ha iniciado sesión, enviar al login.
    if (!autenticado) {
        return <Navigate to="/login" replace />;
    }

    // Si no tiene permisos, regresar al inicio.
    if (roles.length > 0 && !tieneAcceso(roles)) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;

}
