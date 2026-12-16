import "./StatCard.css";

export default function StatCard({ title, value, icon, color, onClick, description }) {
    const contenido = (
        <>
            <span className="stat-card-header">
                <span className="stat-icon">{icon}</span>
            </span>
            <span className="stat-card-body">
                <span className="stat-card-title">{title}</span>
                <span className="stat-card-value">{value}</span>
                {description && <span className="stat-card-description">{description}</span>}
                {onClick && <span className="stat-card-action">Ver detalle <span aria-hidden="true">→</span></span>}
            </span>
        </>
    );

    if (onClick) {
        return (
            <button
                type="button"
                className="stat-card stat-card-interactive"
                style={{ borderTop: `6px solid ${color}` }}
                onClick={onClick}
                aria-label={`${title}: ${value}. Abrir detalle`}
            >
                {contenido}
            </button>
        );
    }

    return <section className="stat-card" style={{ borderTop: `6px solid ${color}` }}>{contenido}</section>;
}
