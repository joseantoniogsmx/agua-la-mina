import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "../context/AuthContext";

import Layout from "../components/layout/Layout";
import ProtectedRoute from "../components/auth/ProtectedRoute";

import Dashboard from "../pages/Dashboard/Dashboard";
import Clientes from "../pages/Clientes/Clientes";
import Productos from "../pages/Productos/Productos";
import Pedidos from "../pages/Pedidos/Pedidos";
import Ruta from "../pages/Ruta/Ruta";
import Reparto from "../pages/Reparto/Reparto";
import Configuracion from "../pages/Configuracion/Configuracion";
import Operaciones from "../pages/Operaciones/Operaciones";
import Cobros from "../pages/Cobros/Cobros";
import Login from "../pages/Login/Login";

export default function AppRouter() {

    return (

        <BrowserRouter>

            <AuthProvider>

                <Routes>

                    {/* Acceso público */}

                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    {/* Rutas que requieren autenticación */}

                    <Route element={<ProtectedRoute />}>

                        <Route element={<Layout />}>

                            {/* Dashboard: todos los usuarios */}

                            <Route
                                path="/"
                                element={<Dashboard />}
                            />

                            {/* Módulos de CAJERO */}

                            <Route element={
                                <ProtectedRoute roles={["CAJERO"]} />
                            }>

                                <Route
                                    path="/clientes"
                                    element={<Clientes />}
                                />

                                <Route
                                    path="/productos"
                                    element={<Productos />}
                                />

                                <Route
                                    path="/pedidos"
                                    element={<Pedidos />}
                                />

                                <Route path="/cobros" element={<Cobros />} />

                            </Route>

                            {/* Generación de rutas: administración y caja */}
                            <Route element={<ProtectedRoute roles={["ADMINISTRADOR", "CAJERO"]} />}>
                                <Route path="/ruta" element={<Ruta />} />
                            </Route>

                            {/* Seguimiento de envíos: administración, caja y repartidor */}
                            <Route element={<ProtectedRoute roles={["ADMINISTRADOR", "CAJERO", "REPARTIDOR"]} />}>
                                <Route path="/reparto" element={<Reparto />} />
                            </Route>

                            {/* Configuración: solo administrador */}

                            <Route element={
                                <ProtectedRoute roles={["ADMINISTRADOR"]} />
                            }>

                                <Route
                                    path="/configuracion"
                                    element={<Configuracion />}
                                />

                                <Route
                                    path="/operaciones"
                                    element={<Operaciones />}
                                />

                            </Route>

                        </Route>

                    </Route>

                </Routes>

            </AuthProvider>

        </BrowserRouter>

    );

}
