import "./../../styles/layout/Navbar.css";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import { FaSignOutAlt } from "react-icons/fa";

export default function Navbar() {

    const { usuario, cerrarSesion } = useAuth();

    const navigate = useNavigate();

    const fecha = new Date().toLocaleDateString("es-MX", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    // Obtener la inicial del nombre del usuario.
    const inicial = usuario?.nombre
        ? usuario.nombre.charAt(0).toUpperCase()
        : "U";

    // Traducir los roles para mostrarlos en pantalla.
    const nombresRoles = {
        ADMINISTRADOR: "Administrador",
        CAJERO: "Cajero",
        REPARTIDOR: "Repartidor"
    };

    const rolesUsuario = usuario?.roles
        ?.map(rol => nombresRoles[rol] || rol)
        .join(" + ");

    // Cerrar sesión y regresar al Login.
    const manejarCerrarSesion = () => {

        cerrarSesion();

        navigate("/login", { replace: true });

    };

    return (

        <header className="navbar">

            <div className="navbar-left">

                <div className="navbar-title">
                    Bienvenido, {usuario?.nombre || "Usuario"}
                </div>

                <div className="navbar-date">
                    {fecha}
                </div>

            </div>

            <div className="navbar-right">

                <div className="user-box">

                    <div className="user-avatar">
                        {inicial}
                    </div>

                    <div>

                        <div className="user-name">
                            {usuario?.nombre || "Usuario"}
                        </div>

                        <div className="user-role">
                            {rolesUsuario}
                        </div>

                    </div>

                </div>

                <button
                    type="button"
                    className="navbar-logout"
                    onClick={manejarCerrarSesion}
                    title="Cerrar sesión"
                >

                    <FaSignOutAlt />

                    <span>Cerrar sesión</span>

                </button>

            </div>

        </header>

    );

}
