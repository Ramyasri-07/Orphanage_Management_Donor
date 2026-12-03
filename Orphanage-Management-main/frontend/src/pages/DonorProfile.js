import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, AppHeader, LoadingState, PageIntro, StatCard, StatusBadge } from "../components/ui";
import { api, getApiError } from "../utils/api";
import { formatCurrency, formatDate } from "../utils/validation";

export default function DonorProfile() {
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [children, setChildren] = useState([]);
    const [error, setError] = useState("");

    const loadProfile = useCallback(async () => {
        try {
            const login = localStorage.getItem("authLogin");
            const [profileResponse, childResponse] = await Promise.all([
                api.get(`/api/donor/profile/${encodeURIComponent(login)}`),
                api.get(`/api/child/mychildren/${encodeURIComponent(login)}`)
            ]);
            setProfile(profileResponse.data);
            setChildren(childResponse.data.children || []);
        } catch (requestError) {
            setError(getApiError(requestError, "Unable to load your profile."));
        }
    }, []);

    useEffect(() => {
        if (localStorage.getItem("authRole") !== "donor" || !localStorage.getItem("authLogin")) {
            navigate("/donor-auth", { replace: true });
            return;
        }
        loadProfile();
    }, [loadProfile, navigate]);

    const logout = () => {
        ["authRole", "authLogin", "login"].forEach((key) => localStorage.removeItem(key));
        navigate("/donor-auth");
    };

    return (
        <div className="hb-app-page">
            <AppHeader role="Donor portal" links={[{ to: "/welcome-donor", label: "Discover" }, { to: "/donation-history", label: "History" }, { to: "/my-children", label: "My children" }]} onLogout={logout} />
            <main className="hb-shell hb-page-main">
                <PageIntro eyebrow="Account overview" title="Your HopeBridge profile" description="Review your account, donation activity, and registered child requests." />
                <Alert type="error">{error}</Alert>
                {!profile ? <LoadingState label="Loading your profile" /> : (
                    <>
                        <section className="hb-stat-grid hb-stat-grid-3">
                            <StatCard icon="gift" label="Total donations" value={profile.totalDonations || 0} note="Successful contributions" />
                            <StatCard icon="heart" label="Amount donated" value={formatCurrency(profile.totalAmount)} note="Across verified causes" />
                            <StatCard icon="child" label="Registered children" value={children.length} note="All approval statuses" />
                        </section>
                        <section className="hb-two-column">
                            <article className="hb-panel"><div className="hb-panel-heading"><div><p className="hb-eyebrow">Personal information</p><h2>{profile.donor.name}</h2></div><StatusBadge status="Verified" /></div><dl className="hb-data-list"><div><dt>Email</dt><dd>{profile.donor.email}</dd></div><div><dt>Mobile</dt><dd>{profile.donor.mobile}</dd></div><div><dt>Member since</dt><dd>{formatDate(profile.donor.createdAt)}</dd></div></dl></article>
                            <article className="hb-panel"><div className="hb-panel-heading"><div><p className="hb-eyebrow">Quick actions</p><h2>Continue your impact</h2></div></div><div className="hb-action-stack"><button className="hb-button hb-button-primary" type="button" onClick={() => navigate("/welcome-donor")}>Browse verified causes</button><button className="hb-button hb-button-outline" type="button" onClick={() => navigate("/register-child")}>Register a child</button><button className="hb-button hb-button-quiet" type="button" onClick={() => navigate("/donation-history")}>View full history</button></div></article>
                        </section>
                        <section className="hb-panel"><div className="hb-panel-heading"><div><p className="hb-eyebrow">Recent giving</p><h2>Latest donations</h2></div><button type="button" className="hb-link-button" onClick={() => navigate("/donation-history")}>View all</button></div>{(profile.history || []).length === 0 ? <p className="hb-muted">Your successful donations will appear here.</p> : <div className="hb-table-wrap"><table className="hb-table"><thead><tr><th>Contribution</th><th>Amount</th><th>Payment</th><th>Date</th></tr></thead><tbody>{profile.history.slice(0, 5).map((item) => <tr key={item._id}><td>{item.type === "child_registration" ? "Child support" : "Organization need"}</td><td><strong>{formatCurrency(item.amount)}</strong></td><td>{item.paymentMethod}</td><td>{formatDate(item.createdAt, true)}</td></tr>)}</tbody></table></div>}</section>
                    </>
                )}
            </main>
        </div>
    );
}
