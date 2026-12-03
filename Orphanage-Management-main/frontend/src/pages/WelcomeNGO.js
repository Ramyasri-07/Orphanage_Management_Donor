import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, AppHeader, CauseImage, EmptyState, LoadingState, PageIntro, ProgressBar, StatCard, StatusBadge } from "../components/ui";
import { api, getApiError } from "../utils/api";
import { formatCurrency, formatDate } from "../utils/validation";

export default function WelcomeNGO() {
    const navigate = useNavigate();
    const [needs, setNeeds] = useState([]);
    const [children, setChildren] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadOverview = useCallback(async () => {
        try {
            const [needResponse, childResponse] = await Promise.all([api.get("/api/needs/all"), api.get("/api/child/all")]);
            setNeeds(Array.isArray(needResponse.data) ? needResponse.data : []);
            setChildren(Array.isArray(childResponse.data) ? childResponse.data : []);
        } catch (requestError) {
            setError(getApiError(requestError, "Unable to load the community overview."));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (localStorage.getItem("authRole") !== "ngo" || !localStorage.getItem("authLogin")) {
            navigate("/ngo-auth", { replace: true });
            return;
        }
        loadOverview();
    }, [loadOverview, navigate]);

    const logout = () => {
        ["authRole", "authLogin", "login"].forEach((key) => localStorage.removeItem(key));
        navigate("/ngo-auth");
    };
    const totalTarget = needs.reduce((sum, need) => sum + Number(need.targetAmount || 0), 0);
    const totalRaised = needs.reduce((sum, need) => sum + Number(need.donatedAmount || 0), 0);

    return (
        <div className="hb-app-page">
            <AppHeader role="NGO portal" onLogout={logout} />
            <main className="hb-shell hb-page-main">
                <PageIntro eyebrow="Community overview" title="Coordinate verified impact" description="Monitor approved organization requests and child-support profiles from one consistent workspace." />
                <Alert type="error">{error}</Alert>
                <section className="hb-stat-grid hb-stat-grid-4"><StatCard icon="document" label="Approved needs" value={needs.length} /><StatCard icon="child" label="Child profiles" value={children.length} /><StatCard icon="target" label="Combined target" value={formatCurrency(totalTarget)} /><StatCard icon="heart" label="Raised for needs" value={formatCurrency(totalRaised)} /></section>
                <section className="hb-two-column hb-align-start">
                    <article className="hb-panel"><div className="hb-panel-heading"><div><p className="hb-eyebrow">Active requests</p><h2>Organization needs</h2></div><StatusBadge status="Verified" /></div>{loading ? <LoadingState /> : needs.length === 0 ? <EmptyState title="No active requests" /> : <div className="hb-compact-list">{needs.slice(0, 6).map((need) => <div key={need._id}><span className="hb-compact-symbol">Need</span><div><strong>{need.title}</strong><p>{need.organizationName} · {formatDate(need.deadline)}</p><ProgressBar current={need.donatedAmount} total={need.targetAmount} /></div></div>)}</div>}</article>
                    <article className="hb-panel"><div className="hb-panel-heading"><div><p className="hb-eyebrow">Child support</p><h2>Approved profiles</h2></div><StatusBadge status="Verified" /></div>{loading ? <LoadingState /> : children.length === 0 ? <EmptyState title="No active profiles" /> : <div className="hb-compact-list">{children.slice(0, 6).map((child) => <div key={child._id}><CauseImage filename={child.image} alt={child.name} className="hb-compact-thumb" /><div><strong>{child.name}</strong><p>{child.study} · {formatCurrency(child.targetAmount)} goal</p><ProgressBar current={child.donatedAmount} total={child.targetAmount} /></div></div>)}</div>}</article>
                </section>
            </main>
        </div>
    );
}
