import { useEffect, useMemo, useState } from "react";
import ProductCard from "../../components/common/ProductCard/ProductCard";
import { useAuth } from "../../context/AuthContext";
import {
    obtenerProductos,
    crearProducto,
    actualizarProducto,
    cambiarEstadoProducto
} from "../../services/productoService";
import "./Productos.css";

const FORMULARIO_VACIO = {
    nombre: "",
    marca: "CIEL",
    capacidadLitros: "",
    precio: "",
    requiereEnvase: false,
    colorPrincipal: "#0078D4",
    imagen: "",
    ordenVisual: ""
};

export default function Productos() {
    const { usuario } = useAuth();
    const esAdmin = usuario?.roles?.includes("ADMINISTRADOR");
    const [productos, setProductos] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [marcaSeleccionada, setMarcaSeleccionada] = useState("TODOS");
    const [mostrarInactivos, setMostrarInactivos] = useState(false);
    const [modalAbierto, setModalAbierto] = useState(false);
    const [productoEditando, setProductoEditando] = useState(null);
    const [formulario, setFormulario] = useState(FORMULARIO_VACIO);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");

    async function cargarProductos() {
        try {
            setCargando(true);
            const datos = await obtenerProductos();
            setProductos(datos);
            setError("");
        } catch (e) {
            setError(e.message || "No fue posible cargar los productos.");
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => { cargarProductos(); }, []);

    const productosFiltrados = useMemo(() => productos.filter((producto) => {
        const coincideMarca = marcaSeleccionada === "TODOS" || producto.marca === marcaSeleccionada;
        const texto = `${producto.nombre || ""} ${producto.marca || ""}`.toLowerCase();
        const coincideBusqueda = texto.includes(busqueda.toLowerCase());
        const coincideEstado = mostrarInactivos
            ? producto.activo === false
            : producto.activo !== false;
        return coincideMarca && coincideBusqueda && coincideEstado;
    }), [productos, busqueda, marcaSeleccionada, mostrarInactivos]);

    function abrirNuevo() {
        setProductoEditando(null);
        setFormulario(FORMULARIO_VACIO);
        setError("");
        setModalAbierto(true);
    }

    function abrirEdicion(producto) {
        setProductoEditando(producto);
        setFormulario({
            nombre: producto.nombre || "",
            marca: producto.marca || "CIEL",
            capacidadLitros: producto.capacidadLitros ?? "",
            precio: producto.precio ?? "",
            requiereEnvase: Boolean(producto.requiereEnvase),
            colorPrincipal: producto.colorPrincipal || "#005A9C",
            imagen: producto.imagen || "",
            ordenVisual: producto.ordenVisual ?? ""
        });
        setError("");
        setModalAbierto(true);
    }

    function cambiarCampo(e) {
        const { name, value, type, checked } = e.target;
        setFormulario(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    }

    async function guardar(e) {
        e.preventDefault();
        setError("");
        if (!formulario.nombre.trim() || !formulario.marca.trim()) {
            setError("El nombre y la marca son obligatorios.");
            return;
        }
        if (formulario.precio === "" || !Number.isFinite(Number(formulario.precio)) || Number(formulario.precio) < 0) {
            setError("Captura un precio válido, igual o mayor que cero.");
            return;
        }
        const datos = {
            ...formulario,
            nombre: formulario.nombre.trim(),
            marca: formulario.marca.trim().toUpperCase(),
            precio: Number(formulario.precio),
            capacidadLitros: formulario.capacidadLitros === "" ? null : Number(formulario.capacidadLitros),
            ordenVisual: formulario.ordenVisual === "" ? null : Number(formulario.ordenVisual)
        };
        try {
            setGuardando(true);
            if (productoEditando) {
                await actualizarProducto(productoEditando.id, datos);
            } else {
                await crearProducto(datos);
            }
            setModalAbierto(false);
            await cargarProductos();
        } catch (e) {
            setError(e.message || "No fue posible guardar el producto.");
        } finally {
            setGuardando(false);
        }
    }

    async function alternarEstado(producto) {
        const nuevoEstado = producto.activo === false;
        const accion = nuevoEstado ? "activar" : "desactivar";
        if (!window.confirm(`¿Deseas ${accion} «${producto.nombre}»?`)) return;
        try {
            await cambiarEstadoProducto(producto.id, nuevoEstado);
            await cargarProductos();
        } catch (e) {
            setError(e.message || `No fue posible ${accion} el producto.`);
        }
    }

    return (
        <div className="productos-page">
            <div className="productos-header">
                <div>
                    <h1>Productos</h1>
                    <p>Catálogo de Agua La Mina</p>
                </div>
                {esAdmin && (
                    <button className="btn-primary" type="button" onClick={abrirNuevo}>
                        + Nuevo producto
                    </button>
                )}
            </div>

            {error && !modalAbierto && <div className="productos-error">{error}</div>}

            <div className="productos-toolbar">
                <input
                    className="buscador"
                    placeholder="Buscar producto..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />
                <div className="filtros">
                    {["TODOS", "CIEL", "ELECTROPURA", "BONAFONT"].map(marca => (
                        <button
                            key={marca}
                            className={marcaSeleccionada === marca ? "activo" : ""}
                            onClick={() => setMarcaSeleccionada(marca)}
                            type="button"
                        >
                            {marca === "TODOS" ? "Todos" : marca}
                        </button>
                    ))}
                    {esAdmin && (
                        <button
                            type="button"
                            className={mostrarInactivos ? "activo" : ""}
                            onClick={() => setMostrarInactivos(v => !v)}
                        >
                            {mostrarInactivos ? "Ver activos" : "Ver inactivos"}
                        </button>
                    )}
                </div>
            </div>

            {cargando ? (
                <p className="productos-mensaje">Cargando productos...</p>
            ) : productosFiltrados.length === 0 ? (
                <p className="productos-mensaje">No hay productos para mostrar con estos filtros.</p>
            ) : (
                <div className="productos-grid">
                    {productosFiltrados.map(producto => (
                        <ProductCard
                            key={producto.id}
                            producto={producto}
                            esAdmin={esAdmin}
                            onEditar={() => abrirEdicion(producto)}
                            onAlternarEstado={() => alternarEstado(producto)}
                        />
                    ))}
                </div>
            )}

            {modalAbierto && esAdmin && (
                <div className="producto-modal-fondo" onMouseDown={(e) => {
                    if (e.target === e.currentTarget) setModalAbierto(false);
                }}>
                    <form className="producto-modal" onSubmit={guardar}>
                        <div className="producto-modal-cabecera">
                            <div>
                                <h2>{productoEditando ? "Editar producto" : "Nuevo producto"}</h2>
                                <p>Los cambios se guardarán en el catálogo.</p>
                            </div>
                            <button type="button" className="producto-cerrar" onClick={() => setModalAbierto(false)} aria-label="Cerrar">×</button>
                        </div>

                        {error && <div className="productos-error">{error}</div>}

                        <div className="producto-form-grid">
                            <label>Nombre *
                                <input name="nombre" value={formulario.nombre} onChange={cambiarCampo} required maxLength="120" placeholder="Ej. Garrafón de agua" />
                            </label>
                            <label>Marca *
                                <select name="marca" value={formulario.marca} onChange={cambiarCampo} required>
                                    <option value="CIEL">Ciel</option>
                                    <option value="ELECTROPURA">Electropura</option>
                                    <option value="BONAFONT">Bonafont</option>
                                    <option value="OTRA">Otra</option>
                                </select>
                            </label>
                            <label>Precio *
                                <input name="precio" type="number" min="0" step="0.01" value={formulario.precio} onChange={cambiarCampo} required />
                            </label>
                            <label>Capacidad (litros)
                                <input name="capacidadLitros" type="number" min="0" step="0.01" value={formulario.capacidadLitros} onChange={cambiarCampo} />
                            </label>
                            <label>Color principal
                                <input name="colorPrincipal" type="color" value={formulario.colorPrincipal} onChange={cambiarCampo} />
                            </label>
                            <label>Nombre de imagen
                                <input name="imagen" value={formulario.imagen} onChange={cambiarCampo} placeholder="archivo.png" />
                            </label>
                            <label>Orden visual
                                <input name="ordenVisual" type="number" min="0" step="1" value={formulario.ordenVisual} onChange={cambiarCampo} />
                            </label>
                            <label className="producto-check">
                                <input name="requiereEnvase" type="checkbox" checked={formulario.requiereEnvase} onChange={cambiarCampo} />
                                Requiere envase
                            </label>
                        </div>

                        <div className="producto-modal-acciones">
                            <button type="button" className="producto-btn-cancelar" onClick={() => setModalAbierto(false)}>Cancelar</button>
                            <button type="submit" className="btn-primary" disabled={guardando}>
                                {guardando ? "Guardando..." : productoEditando ? "Guardar cambios" : "Crear producto"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
