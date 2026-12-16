import "./ProductCard.css";

export default function ProductCard({ producto, esAdmin = false, onEditar, onAlternarEstado }) {
    const imagen = producto.imagen ? `/productos/${producto.imagen}` : null;
    const activo = producto.activo !== false;

    return (
        <div
            className={`product-card${activo ? "" : " product-card-inactivo"}`}
            style={{ borderTop: `8px solid ${producto.colorPrincipal || "#005A9C"}` }}
        >
            <div
                className="product-image"
                style={{ background: `linear-gradient(180deg, ${(producto.colorPrincipal || "#005A9C")}15 0%, #FFFFFF 100%)` }}
            >
                {imagen ? (
                    <img src={imagen} alt={producto.nombre} onError={(e) => { e.currentTarget.style.display = "none"; }} />
                ) : (
                    <span className="producto-sin-imagen">💧</span>
                )}
            </div>
            <div className="product-content">
                <span className="marca-badge" style={{ background: producto.colorPrincipal || "#005A9C" }}>
                    {producto.marca}
                </span>
                <h2>{producto.nombre}</h2>
                {producto.capacidadLitros != null && <p className="capacidad">{producto.capacidadLitros} Litros</p>}
                <div className="precio">${Number(producto.precio).toFixed(2)}</div>
                <div className={`estado ${activo ? "" : "estado-inactivo"}`}>
                    <span className="punto"></span>
                    {activo ? "Disponible" : "Desactivado"}
                </div>
                {esAdmin && (
                    <div className="acciones">
                        <button type="button" className="btn-editar" onClick={onEditar}>Editar</button>
                        <button type="button" className="btn-desactivar" onClick={onAlternarEstado}>
                            {activo ? "Desactivar" : "Activar"}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
