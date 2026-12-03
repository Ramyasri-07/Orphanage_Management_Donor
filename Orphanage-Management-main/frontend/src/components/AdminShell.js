import { useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { AppHeader, LoadingState } from "./ui";

const links = [
    { to: "/admin/dashboard", label: "Overview" },
    { to: "/admin/pending-needs", label: "Pending needs" },
    { to: "/admin/pending-children", label: "Pending children" },
    { to: "/admin/approved-needs", label: "Approved needs" },
    { to: "/admin/approved-children", label: "Approved children" },
    { to: "/admin/rejected-needs", label: "Rejected needs" },
    { to: "/admin/rejected-children", label: "Rejected children" }
];

export default function AdminShell({ children }) {
    const navigate = useNavigate();
    const token = localStorage.getItem("adminToken");

    useEffect(() => {
        if (!token) navigate("/admin", { replace: true });
    }, [navigate, token]);

    const logout = () => {
        ["adminToken", "adminEmail", "adminName"].forEach((key) => localStorage.removeItem(key));
        navigate("/admin");
    };

    if (!token) return <LoadingState label="Opening administrator sign in" />;

    return (
        <div className="hb-app-page hb-admin-page">
            <AppHeader role="Administration" onLogout={logout} />
            <div className="hb-admin-subnav"><div className="hb-shell">{links.map((link) => <NavLink key={link.to} to={link.to} className={({ isActive }) => isActive ? "is-active" : ""}>{link.label}</NavLink>)}</div></div>
            <main className="hb-shell hb-page-main">{children}</main>
        </div>
    );
}
