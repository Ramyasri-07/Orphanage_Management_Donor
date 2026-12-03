import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminShell from "../components/AdminShell";
import { Alert, Icon, LoadingState, PageIntro, StatCard } from "../components/ui";
import { adminHeaders, api, getApiError } from "../utils/api";
import { formatCurrency } from "../utils/validation";

const initialStats = { totalDonors: 0, totalOrganizations: 0, totalDonations: 0, totalDonationAmount: 0, totalNeeds: 0, pendingNeeds: 0, approvedNeeds: 0, rejectedNeeds: 0, pendingChildren: 0, approvedChildren: 0, rejectedChildren: 0 };

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [stats, setStats] = useState(initialStats);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadDashboard = useCallback(async () => {
        try {
            const { data } = await api.get("/api/admin/dashboard", { headers: adminHeaders() });
            setStats({ ...initialStats, ...data.stats });
        } catch (requestError) {
            setError(getApiError(requestError, "Unable to load dashboard statistics."));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadDashboard(); }, [loadDashboard]);

    return (
        <AdminShell>
            <PageIntro eyebrow="Platform overview" title={`Welcome, ${localStorage.getItem("adminName") || "Administrator"}`} description="Review new submissions and monitor verified activity across HopeBridge." />
            <Alert type="error">{error}</Alert>
            {loading ? <LoadingState /> : (
                <>
                    <section className="hb-stat-grid hb-stat-grid-4"><StatCard icon="users" label="Registered donors" value={stats.totalDonors} /><StatCard icon="building" label="Orphanages" value={stats.totalOrganizations} /><StatCard icon="gift" label="Successful donations" value={stats.totalDonations} /><StatCard icon="heart" label="Donation volume" value={formatCurrency(stats.totalDonationAmount)} /></section>
                    <section className="hb-admin-dashboard-grid">
                        <article className="hb-panel"><div className="hb-panel-heading"><div><p className="hb-eyebrow">Needs workflow</p><h2>Organization requests</h2></div><span className="hb-panel-total">{stats.totalNeeds} total</span></div><div className="hb-workflow-grid"><button type="button" onClick={() => navigate("/admin/pending-needs")}><span className="is-warning"><Icon name="clock" /></span><strong>{stats.pendingNeeds}</strong><small>Pending review</small></button><button type="button" onClick={() => navigate("/admin/approved-needs")}><span className="is-success"><Icon name="check" /></span><strong>{stats.approvedNeeds}</strong><small>Approved</small></button><button type="button" onClick={() => navigate("/admin/rejected-needs")}><span className="is-danger"><Icon name="document" /></span><strong>{stats.rejectedNeeds}</strong><small>Rejected</small></button></div></article>
                        <article className="hb-panel"><div className="hb-panel-heading"><div><p className="hb-eyebrow">Child workflow</p><h2>Support profiles</h2></div><span className="hb-panel-total">{stats.pendingChildren + stats.approvedChildren + stats.rejectedChildren} total</span></div><div className="hb-workflow-grid"><button type="button" onClick={() => navigate("/admin/pending-children")}><span className="is-warning"><Icon name="clock" /></span><strong>{stats.pendingChildren}</strong><small>Pending review</small></button><button type="button" onClick={() => navigate("/admin/approved-children")}><span className="is-success"><Icon name="check" /></span><strong>{stats.approvedChildren}</strong><small>Approved</small></button><button type="button" onClick={() => navigate("/admin/rejected-children")}><span className="is-danger"><Icon name="document" /></span><strong>{stats.rejectedChildren}</strong><small>Rejected</small></button></div></article>
                    </section>
                    <section className="hb-panel"><div className="hb-panel-heading"><div><p className="hb-eyebrow">Quick actions</p><h2>Review queue</h2></div></div><div className="hb-quick-actions"><button className="hb-button hb-button-primary" type="button" onClick={() => navigate("/admin/pending-needs")}>Review pending needs</button><button className="hb-button hb-button-outline" type="button" onClick={() => navigate("/admin/pending-children")}>Review child profiles</button></div></section>
                </>
            )}
        </AdminShell>
    );
}
