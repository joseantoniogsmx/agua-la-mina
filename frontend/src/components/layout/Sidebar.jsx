import "./../../styles/layout/Sidebar.css";

import logo from "../../assets/logo/logo.jpeg";

import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import {
    FaHome,
    FaUsers,
    FaShoppingCart,
    FaTruck,
    FaCog,
    FaTint,
    FaMapMarkerAlt,
    FaClipboardList,
    FaDollarSign
} from "react-icons/fa";

export default function Sidebar() {

    const { tieneAcceso } = useAuth();

    const menu = [

        {
            nombre: "Dashboard",
            ruta: "/",
            icono: <FaHome />,
            roles: []
        },

        {
            nombre: "Clientes",
            ruta: "/clientes",
            icono: <FaUsers />,
            roles: ["CAJERO"]
        },

        {
            nombre: "Productos",
            ruta: "/productos",
            icono: <FaTint />,
            roles: ["CAJERO"]
        },

        {
            nombre: "Pedidos",
            ruta: "/pedidos",
            icono: <FaShoppingCart />,
            roles: ["CAJERO"]
        },

        {
            nombre: "Cobros",
            ruta: "/cobros",
            icono: <FaDollarSign />,
            roles: ["ADMINISTRADOR", "CAJERO"]
        },

        {
            nombre: "Ruta",
            ruta: "/ruta",
            icono: <FaTruck />,
            roles: ["ADMINISTRADOR", "CAJERO"]
        },

        {
            nombre: "Reparto",
            ruta: "/reparto",
            icono: <FaMapMarkerAlt />,
            roles: ["ADMINISTRADOR", "CAJERO", "REPARTIDOR"]
        },

        {
            nombre: "Usuarios",
            ruta: "/configuracion",
            icono: <FaCog />,
            roles: ["ADMINISTRADOR"]
        },

        {
            nombre: "Control operativo",
            ruta: "/operaciones",
            icono: <FaClipboardList />,
            roles: ["ADMINISTRADOR"]
        }

    ];

    const menuVisible = menu.filter(opcion =>
        opcion.roles.length === 0 ||
        tieneAcceso(opcion.roles)
    );

    return (

        <aside className="sidebar">

            <div className="sidebar-header">

                <img
                    src={logo}
                    alt="Agua La Mina"
                    className="sidebar-logo"
                />

                <div className="sidebar-title">
                    Agua La Mina
                </div>

                <div className="sidebar-subtitle">
                    Sistema Administrativo
                </div>

            </div>

            <nav className="sidebar-menu">

                {menuVisible.map(opcion => (

                    <NavLink
                        key={opcion.ruta}
                        to={opcion.ruta}
                        end={opcion.ruta === "/"}
                        className={({ isActive }) =>
                            isActive
                                ? "sidebar-link active"
                                : "sidebar-link"
                        }
                    >

                        {opcion.icono}

                        <span>{opcion.nombre}</span>

                    </NavLink>

                ))}

            </nav>

            <div className="sidebar-footer">

                Agua La Mina

                <br />

                Versión 1.0

            </div>

        </aside>

    );

}
