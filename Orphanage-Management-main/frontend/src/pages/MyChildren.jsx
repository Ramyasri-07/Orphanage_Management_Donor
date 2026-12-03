import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, AppHeader, CauseImage, EmptyState, Icon, LoadingState, PageIntro, ProgressBar, StatusBadge } from "../components/ui";
import { api, getApiError } from "../utils/api";
import { formatCurrency, formatDate } from "../utils/validation";

export default function MyChildren() {
    const navigate = useNavigate();
    const [children, setChildren] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadChildren = useCallback(async () => {
        try {
            const login = localStorage.getItem("authLogin");
            const { data } = await api.get(`/api/child/mychildren/${encodeURIComponent(login)}`);
            setChildren(data.children || []);
        } catch (requestError) {
            setError(getApiError(requestError, "Unable to load registered children."));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (localStorage.getItem("authRole") !== "donor" || !localStorage.getItem("authLogin")) {
            navigate("/donor-auth", { replace: true });
            return;
        }
        loadChildren();
    }, [loadChildren, navigate]);

    return (
        <div className="hb-app-page">
            <AppHeader role="Donor portal" links={[{ to: "/welcome-donor", label: "Discover" }, { to: "/donation-history", label: "History" }, { to: "/my-children", label: "My children" }]} />
            <main className="hb-shell hb-page-main">
                <PageIntro eyebrow="Submitted profiles" title="My registered children" description="Track review status and funding progress for every child profile you have submitted." actions={<button className="hb-button hb-button-primary" type="button" onClick={() => navigate("/register-child")}><Icon name="plus" size={16} /> Register child</button>} />
                <Alert type="error">{error}</Alert>
                {loading ? <LoadingState /> : children.length === 0 ? <EmptyState title="No child profiles yet" description="Register a child to submit a support request for review." action={<button type="button" className="hb-button hb-button-primary" onClick={() => navigate("/register-child")}>Register a child</button>} /> : (
                    <section className="hb-cause-grid">{children.map((child) => <article className="hb-cause-card" key={child._id}><div className="hb-cause-image-wrap"><CauseImage className="hb-cause-image" filename={child.image} alt={child.name} /><span className="hb-verified"><StatusBadge status={child.status} /></span></div><div className="hb-cause-body"><div className="hb-cause-heading"><div><h2>{child.name}</h2><p>{child.study}</p></div></div><dl className="hb-mini-list"><div><dt>Mobile</dt><dd>{child.phone}</dd></div><div><dt>Email</dt><dd>{child.email}</dd></div><div><dt>Registered</dt><dd>{formatDate(child.date)}</dd></div></dl><ProgressBar current={child.donatedAmount} total={child.amount} />{child.status === "Rejected" && <Alert type="error">Reason: {child.rejectionReason || "No reason provided"}</Alert>}<p className="hb-card-note">Required support: <strong>{formatCurrency(child.amount)}</strong></p></div></article>)}</section>
                )}
            </main>
        </div>
    );
}
