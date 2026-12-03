import { Link, NavLink, useNavigate } from "react-router-dom";
import { assetUrl } from "../utils/api";
import { formatCurrency } from "../utils/validation";

export function Icon({ name, size = 20 }) {
    const paths = {
        heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
        users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
        building: <><path d="M3 21h18M6 21V5l6-3 6 3v16M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4" /></>,
        target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
        gift: <><rect x="3" y="8" width="18" height="13" rx="1" /><path d="M12 8v13M3 12h18M7.5 8C5 8 5 4 7.5 4 10 4 12 8 12 8s2-4 4.5-4C19 4 19 8 16.5 8" /></>,
        check: <path d="m5 12 4 4L19 6" />,
        search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
        shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></>,
        card: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></>,
        clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
        child: <><circle cx="12" cy="6" r="3" /><path d="M6 21v-4a6 6 0 0 1 12 0v4M8 12l-3 3M16 12l3 3" /></>,
        arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
        logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" /></>,
        plus: <path d="M12 5v14M5 12h14" />,
        document: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M8 13h8M8 17h6" /></>,
        mail: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 7L2 7" /></>,
        phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c1 .3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
    };

    return (
        <svg className="hb-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {paths[name] || paths.heart}
        </svg>
    );
}

export function Brand({ to = "/", compact = false }) {
    return (
        <Link to={to} className={`hb-brand ${compact ? "is-compact" : ""}`}>
            <span className="hb-brand-mark"><Icon name="heart" size={compact ? 17 : 21} /></span>
            <span>HopeBridge</span>
        </Link>
    );
}

export function AppHeader({ role = "", links = [], actions, onLogout }) {
    return (
        <header className="hb-header">
            <div className="hb-shell hb-header-inner">
                <Brand compact />
                <nav className="hb-nav" aria-label="Main navigation">
                    {links.map((link) => (
                        <NavLink key={link.to} to={link.to} className={({ isActive }) => isActive ? "is-active" : ""}>
                            {link.label}
                        </NavLink>
                    ))}
                </nav>
                <div className="hb-header-actions">
                    {role && <span className="hb-role-label">{role}</span>}
                    {actions}
                    {onLogout && (
                        <button className="hb-button hb-button-quiet hb-button-small" type="button" onClick={onLogout}>
                            <Icon name="logout" size={16} /> Logout
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
}

export function PageIntro({ eyebrow, title, description, actions }) {
    return (
        <section className="hb-page-intro">
            <div>
                {eyebrow && <p className="hb-eyebrow">{eyebrow}</p>}
                <h1>{title}</h1>
                {description && <p>{description}</p>}
            </div>
            {actions && <div className="hb-page-actions">{actions}</div>}
        </section>
    );
}

export function StatCard({ icon = "heart", label, value, note, tone = "default", onClick }) {
    const content = (
        <>
            <span className={`hb-stat-icon is-${tone}`}><Icon name={icon} size={20} /></span>
            <div><p>{label}</p><strong>{value}</strong>{note && <small>{note}</small>}</div>
        </>
    );

    return onClick ? <button type="button" className="hb-stat-card is-button" onClick={onClick}>{content}</button> : <div className="hb-stat-card">{content}</div>;
}

export function StatusBadge({ status = "Pending" }) {
    return <span className={`hb-status is-${String(status).toLowerCase()}`}>{status}</span>;
}

export function ProgressBar({ current = 0, total = 0 }) {
    const safeTotal = Number(total) || 0;
    const percentage = safeTotal > 0
        ? Math.max(0, Math.min(100, Math.round((Number(current || 0) / safeTotal) * 100)))
        : 0;

    return (
        <div className="hb-progress-group">
            <div className="hb-progress-label"><span>{formatCurrency(current)} raised</span><strong>{percentage}%</strong></div>
            <div className="hb-progress" role="progressbar" aria-valuenow={percentage} aria-valuemin="0" aria-valuemax="100">
                <span style={{ width: `${percentage}%` }} />
            </div>
            <small>Goal {formatCurrency(total)}</small>
        </div>
    );
}

export function EmptyState({ title, description, action }) {
    return (
        <div className="hb-empty">
            <span><Icon name="heart" size={24} /></span>
            <h3>{title}</h3>
            {description && <p>{description}</p>}
            {action}
        </div>
    );
}

export function LoadingState({ label = "Loading information" }) {
    return <div className="hb-loading"><span className="hb-spinner" />{label}</div>;
}

export function Alert({ type = "info", children }) {
    if (!children) return null;
    return <div className={`hb-alert is-${type}`} role={type === "error" ? "alert" : "status"}>{children}</div>;
}

export function Modal({ title, description, children, onClose }) {
    return (
        <div className="hb-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
            <section className="hb-modal" role="dialog" aria-modal="true" aria-labelledby="hb-modal-title">
                <div className="hb-modal-header">
                    <div><h2 id="hb-modal-title">{title}</h2>{description && <p>{description}</p>}</div>
                    <button type="button" className="hb-modal-close" aria-label="Close dialog" onClick={onClose}>×</button>
                </div>
                {children}
            </section>
        </div>
    );
}

export function Field({ label, error, hint, children }) {
    return (
        <label className={`hb-field ${error ? "has-error" : ""}`}>
            <span>{label}</span>
            {children}
            {error ? <small className="hb-field-error">{error}</small> : hint ? <small>{hint}</small> : null}
        </label>
    );
}

export function ProtectedPage({ role, children }) {
    const navigate = useNavigate();
    const matches = localStorage.getItem("authRole") === role && localStorage.getItem("authLogin");

    if (!matches) {
        setTimeout(() => navigate(`/${role === "orphanage" ? "orphanage" : role}-auth`, { replace: true }), 0);
        return <LoadingState label="Opening sign in" />;
    }

    return children;
}

export function CauseImage({ filename, alt, className = "" }) {
    const src = assetUrl(filename);
    return src ? <img className={className} src={src} alt={alt} /> : <div className={`hb-image-placeholder ${className}`}><Icon name="heart" size={32} /><span>HopeBridge</span></div>;
}
