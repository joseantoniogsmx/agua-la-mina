import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Login() {

    const { iniciarSesion, autenticado, cargando } = useAuth();

    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const manejarLogin = async (e) => {

        e.preventDefault();
        setError("");

        try {

            await iniciarSesion(username, password);

            navigate("/", { replace: true });

        } catch (error) {

            setError(error.message || "No fue posible iniciar sesión.");

        }

    };

    if (autenticado) {
        return <Navigate to="/" replace />;
    }

    return (

        <div style={estilos.contenedor}>

            <div style={estilos.panel}>

                <div style={estilos.logo}>
                    💧
                </div>

                <h1 style={estilos.titulo}>
                    Agua La Mina
                </h1>

                <p style={estilos.subtitulo}>
                    Sistema de gestión
                </p>

                <form onSubmit={manejarLogin}>

                    <div style={estilos.campo}>

                        <label style={estilos.etiqueta}>
                            Usuario
                        </label>

                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Ingresa tu usuario"
                            required
                            autoComplete="username"
                            style={estilos.input}
                        />

                    </div>

                    <div style={estilos.campo}>

                        <label style={estilos.etiqueta}>
                            Contraseña
                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Ingresa tu contraseña"
                            required
                            autoComplete="current-password"
                            style={estilos.input}
                        />

                    </div>

                    {error && (

                        <div style={estilos.error}>
                            {error}
                        </div>

                    )}

                    <button
                        type="submit"
                        disabled={cargando}
                        style={{
                            ...estilos.boton,
                            opacity: cargando ? 0.7 : 1
                        }}
                    >
                        {cargando ? "Ingresando..." : "Iniciar sesión"}
                    </button>

                </form>

                <p style={estilos.pie}>
                    Agua La Mina © 2026
                </p>

            </div>

        </div>

    );

}

const estilos = {

    contenedor: {
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(135deg, #e8f4f8, #c9e8f2)",
        padding: "20px",
        boxSizing: "border-box"
    },

    panel: {
        width: "100%",
        maxWidth: "400px",
        backgroundColor: "#ffffff",
        padding: "40px",
        borderRadius: "16px",
        boxShadow: "0 8px 30px rgba(0,0,0,0.10)",
        boxSizing: "border-box"
    },

    logo: {
        fontSize: "48px",
        textAlign: "center"
    },

    titulo: {
        textAlign: "center",
        color: "#126782",
        marginBottom: "5px"
    },

    subtitulo: {
        textAlign: "center",
        color: "#718096",
        marginBottom: "30px"
    },

    campo: {
        display: "flex",
        flexDirection: "column",
        marginBottom: "20px"
    },

    etiqueta: {
        fontWeight: "600",
        marginBottom: "8px",
        color: "#334155"
    },

    input: {
        padding: "12px",
        border: "1px solid #cbd5e1",
        borderRadius: "8px",
        fontSize: "15px",
        outline: "none"
    },

    boton: {
        width: "100%",
        padding: "13px",
        marginTop: "10px",
        border: "none",
        borderRadius: "8px",
        backgroundColor: "#087e9b",
        color: "#ffffff",
        fontSize: "16px",
        fontWeight: "bold",
        cursor: "pointer"
    },

    error: {
        backgroundColor: "#fee2e2",
        color: "#b91c1c",
        padding: "10px",
        borderRadius: "7px",
        fontSize: "14px",
        marginBottom: "15px"
    },

    pie: {
        textAlign: "center",
        color: "#94a3b8",
        fontSize: "12px",
        marginTop: "25px"
    }

};