
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export function AuthProvider({ children }) {

    const [usuario, setUsuario] = useState(() => {
        const usuarioGuardado = localStorage.getItem("usuario");

        return usuarioGuardado
            ? JSON.parse(usuarioGuardado)
            : null;
    });

    const [token, setToken] = useState(() => {
        return localStorage.getItem("token");
    });

    const [cargando, setCargando] = useState(false);

    const iniciarSesion = async (username, password) => {

        setCargando(true);

        try {

            const respuesta = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username,
                    password
                })
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(
                    datos.message || datos.mensaje || "Usuario o contraseña incorrectos."
                );
            }

            const nuevoUsuario = {
                usuarioId: datos.usuarioId,
                nombre: datos.nombre,
                username: datos.username,
                roles: datos.roles
            };

            setToken(datos.token);
            setUsuario(nuevoUsuario);

            localStorage.setItem("token", datos.token);
            localStorage.setItem(
                "usuario",
                JSON.stringify(nuevoUsuario)
            );

            return true;

        } catch (error) {

            throw error;

        } finally {

            setCargando(false);

        }
    };

    const cerrarSesion = () => {

        setUsuario(null);
        setToken(null);

        localStorage.removeItem("token");
        localStorage.removeItem("usuario");

    };

    const tieneRol = (rol) => {

        return usuario?.roles?.includes(rol) || false;

    };

    const tieneAcceso = (rolesPermitidos = []) => {

        if (!usuario) {
            return false;
        }

        if (usuario.roles?.includes("ADMINISTRADOR")) {
            return true;
        }

        return rolesPermitidos.some(rol =>
            usuario.roles?.includes(rol)
        );

    };

    const valor = {
        usuario,
        token,
        cargando,
        autenticado: Boolean(token && usuario),
        iniciarSesion,
        cerrarSesion,
        tieneRol,
        tieneAcceso
    };

    return (
        <AuthContext.Provider value={valor}>
            {children}
        </AuthContext.Provider>
    );

}

export function useAuth() {

    const contexto = useContext(AuthContext);

    if (!contexto) {
        throw new Error(
            "useAuth debe utilizarse dentro de AuthProvider."
        );
    }

    return contexto;

}
