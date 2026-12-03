import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, AppHeader, EmptyState, LoadingState, PageIntro, StatCard, StatusBadge } from "../components/ui";
import { api, getApiError } from "../utils/api";
import { formatCurrency, formatDate } from "../utils/validation";

export default function DonationHistory() {
    const navigate = useNavigate();
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadHistory = useCallback(async () => {
        try {
            const login = localStorage.getItem("authLogin");
            const { data } = await api.get(`/api/donation/history/${encodeURIComponent(login)}`);
            setHistory(data.history || []);
        } catch (requestError) {
            setError(getApiError(requestError, "Unable to load donation history."));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (localStorage.getItem("authRole") !== "donor" || !localStorage.getItem("authLogin")) {
            navigate("/donor-auth", { replace: true });
            return;
        }
        loadHistory();
    }, [loadHistory, navigate]);

    const total = useMemo(() => history.reduce((sum, item) => sum + Number(item.amount || 0), 0), [history]);
    const childDonations = history.filter((item) => item.type === "child_registration").length;

    return (
        <div className="hb-app-page">
            <AppHeader role="Donor portal" links={[{ to: "/welcome-donor", label: "Discover" }, { to: "/donation-history", label: "History" }, { to: "/my-children", label: "My children" }]} />
            <main className="hb-shell hb-page-main">
                <PageIntro eyebrow="Giving record" title="Donation history" description="A clear record of contributions confirmed by the payment server." />
                <Alert type="error">{error}</Alert>
                <section className="hb-stat-grid hb-stat-grid-3"><StatCard icon="gift" label="Contributions" value={history.length} /><StatCard icon="heart" label="Total donated" value={formatCurrency(total)} /><StatCard icon="child" label="Child support" value={childDonations} /></section>
                {loading ? <LoadingState /> : history.length === 0 ? <EmptyState title="No donations yet" description="Choose a verified cause when you are ready to help." action={<button type="button" className="hb-button hb-button-primary" onClick={() => navigate("/welcome-donor")}>Browse causes</button>} /> : (
                    <section className="hb-panel"><div className="hb-table-wrap"><table className="hb-table"><thead><tr><th>Contribution</th><th>Amount</th><th>Payment method</th><th>Transaction</th><th>Date</th></tr></thead><tbody>{history.map((item) => <tr key={item._id}><td><StatusBadge status={item.type === "child_registration" ? "Child support" : "Organization need"} /></td><td><strong>{formatCurrency(item.amount)}</strong></td><td>{item.paymentMethod}</td><td><code className="hb-transaction">{item.transactionId}</code></td><td>{formatDate(item.createdAt, true)}</td></tr>)}</tbody></table></div></section>
                )}
            </main>
        </div>
    );
}
