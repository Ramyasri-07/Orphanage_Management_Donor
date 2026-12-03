import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Brand, Field, Icon } from "../components/ui";
import { api, getApiError } from "../utils/api";
import { validateEmail } from "../utils/validation";

export default function AdminLogin() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const login = async (event) => {
        event.preventDefault();
        if (validateEmail(email) || !password) {
            setError(validateEmail(email) || "Enter your administrator password.");
            return;
        }
        try {
            setLoading(true);
            setError("");
            const { data } = await api.post("/api/admin/login", { email: email.trim().toLowerCase(), password });
            localStorage.setItem("adminToken", data.token);
            localStorage.setItem("adminEmail", data.admin.email);
            localStorage.setItem("adminName", data.admin.name);
            navigate("/admin/dashboard", { replace: true });
        } catch (requestError) {
            setError(getApiError(requestError, "Administrator login failed."));
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="hb-auth-page">
            <Link className="hb-auth-back" to="/">Back to home</Link>
            <section className="hb-auth-layout">
                <div className="hb-auth-story"><Brand /><div><p className="hb-eyebrow">Secure administration</p><h1>Review every request with clarity.</h1><p>Approve verified cases, document rejections, and monitor platform activity from one official workspace.</p></div><div className="hb-trust-list"><span><Icon name="shield" /> Protected administrator session</span><span><Icon name="document" /> Structured request review</span><span><Icon name="check" /> Clear approval records</span></div></div>
                <div className="hb-auth-card"><form className="hb-form" onSubmit={login} noValidate><div><h2>Administrator sign in</h2><p>Use the credentials created for this HopeBridge installation.</p></div><Alert type="error">{error}</Alert><Field label="Administrator email"><input autoFocus required type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@example.com" /></Field><Field label="Password"><input required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} /></Field><button className="hb-button hb-button-primary hb-button-wide" disabled={loading} type="submit">{loading ? "Signing in..." : "Open administration"}</button></form><p className="hb-auth-footnote">This area is restricted to authorized reviewers.</p></div>
            </section>
        </main>
    );
}
