import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, AppHeader, EmptyState, Field, Icon, LoadingState, Modal, PageIntro, ProgressBar, StatCard, StatusBadge } from "../components/ui";
import { api, getApiError } from "../utils/api";
import { formatCurrency, formatDate, validateAmount } from "../utils/validation";

const initialForm = { title: "", description: "", category: "Education", targetAmount: "", deadline: "" };

export default function WelcomeOrphanage() {
    const navigate = useNavigate();
    const [needs, setNeeds] = useState([]);
    const [activeTab, setActiveTab] = useState("Pending");
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(initialForm);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const loadNeeds = useCallback(async () => {
        try {
            setError("");
            const login = localStorage.getItem("authLogin");
            const { data } = await api.get(`/api/needs/orphanage/${encodeURIComponent(login)}`);
            setNeeds(Array.isArray(data) ? data : []);
        } catch (requestError) {
            setError(getApiError(requestError, "Unable to load organization needs."));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (localStorage.getItem("authRole") !== "orphanage" || !localStorage.getItem("authLogin")) {
            navigate("/orphanage-auth", { replace: true });
            return;
        }
        loadNeeds();
    }, [loadNeeds, navigate]);

    const grouped = useMemo(() => Object.fromEntries(["Pending", "Approved", "Rejected"].map((status) => [status, needs.filter((need) => need.status === status)])), [needs]);
    const totalRaised = needs.reduce((sum, need) => sum + Number(need.donatedAmount || 0), 0);

    const update = (name, value) => setForm((current) => ({ ...current, [name]: value }));
    const postNeed = async (event) => {
        event.preventDefault();
        if (form.title.trim().length < 3 || form.description.trim().length < 20 || !form.category) {
            setError("Add a clear title, category, and description of at least 20 characters.");
            return;
        }
        const amountError = validateAmount(form.targetAmount);
        if (amountError) {
            setError(amountError);
            return;
        }
        if (!form.deadline || new Date(form.deadline) <= new Date()) {
            setError("Choose a deadline in the future.");
            return;
        }

        const payload = {
            ...form,
            login: localStorage.getItem("authLogin"),
            targetAmount: Number(form.targetAmount)
        };

        try {
            setSubmitting(true);
            setError("");
            const { data } = await api.post("/api/needs/create", payload);
            setNotice(data.message);
            setForm(initialForm);
            setShowForm(false);
            setActiveTab("Pending");
            await loadNeeds();
        } catch (requestError) {
            setError(getApiError(requestError, "Unable to submit this need."));
        } finally {
            setSubmitting(false);
        }
    };

    const logout = () => {
        ["authRole", "authLogin", "login"].forEach((key) => localStorage.removeItem(key));
        navigate("/orphanage-auth");
    };

    return (
        <div className="hb-app-page">
            <AppHeader role="Orphanage portal" actions={<button className="hb-button hb-button-primary hb-button-small" type="button" onClick={() => { setShowForm(true); setError(""); }}><Icon name="plus" size={16} /> Add need</button>} onLogout={logout} />
            <main className="hb-shell hb-page-main">
                <PageIntro eyebrow="Organization workspace" title="Manage support requests" description="Create needs, follow their review status, and monitor progress after approval." />
                <Alert type="error">{!showForm && error}</Alert><Alert type="success">{notice}</Alert>
                <section className="hb-stat-grid hb-stat-grid-4"><StatCard icon="document" label="All requests" value={needs.length} /><StatCard icon="clock" label="Pending review" value={grouped.Pending.length} tone="warning" /><StatCard icon="check" label="Approved" value={grouped.Approved.length} tone="success" /><StatCard icon="heart" label="Total raised" value={new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(totalRaised)} /></section>
                <section className="hb-panel">
                    <div className="hb-tabs" role="tablist">{["Pending", "Approved", "Rejected"].map((status) => <button key={status} type="button" className={activeTab === status ? "is-active" : ""} onClick={() => setActiveTab(status)}>{status}<span>{grouped[status].length}</span></button>)}</div>
                    {loading ? <LoadingState /> : grouped[activeTab].length === 0 ? <EmptyState title={`No ${activeTab.toLowerCase()} requests`} description={activeTab === "Pending" ? "New requests submitted for review appear here." : `Requests marked ${activeTab.toLowerCase()} appear here.`} /> : (
                        <div className="hb-list-grid">
                            {grouped[activeTab].map((need) => (
                                <article className="hb-request-row" key={need._id}>
                                    <div className="hb-request-symbol"><Icon name="building" size={25} /></div>
                                    <div className="hb-request-content">
                                        <div className="hb-panel-heading"><div><h2>{need.title}</h2><p>{need.category}</p></div><StatusBadge status={need.status} /></div>
                                        <p>{need.description}</p>
                                        <ProgressBar current={need.donatedAmount} total={need.targetAmount} />
                                        <div className="hb-card-meta"><span>Target {formatCurrency(need.targetAmount)}</span><span>Deadline {formatDate(need.deadline)}</span></div>
                                        {need.status === "Rejected" && <Alert type="error">Reason: {need.rejectionReason || "No reason provided"}</Alert>}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>
            {showForm && <Modal title="Add a support need" description="This request will be sent to the administrator for review." onClose={() => !submitting && setShowForm(false)}><form className="hb-form" onSubmit={postNeed} noValidate><Alert type="error">{error}</Alert><Field label="Need title"><input required minLength="3" maxLength="100" value={form.title} onChange={(event) => update("title", event.target.value)} placeholder="School books for the new term" /></Field><Field label="Description" hint={`${form.description.length}/500 characters`}><textarea required minLength="20" maxLength="500" rows="5" value={form.description} onChange={(event) => update("description", event.target.value)} placeholder="Explain what is required, who will benefit, and how the funds will be used." /></Field><div className="hb-form-grid"><Field label="Category"><select value={form.category} onChange={(event) => update("category", event.target.value)}><option>Education</option><option>Food</option><option>Healthcare</option><option>Shelter</option><option>Clothing</option><option>Other</option></select></Field><Field label="Target amount"><div className="hb-money-input"><span>₹</span><input required type="number" min="1" step="1" value={form.targetAmount} onChange={(event) => update("targetAmount", event.target.value)} placeholder="50000" /></div></Field><Field label="Deadline"><input required type="date" min={new Date(Date.now() + 86400000).toISOString().slice(0, 10)} value={form.deadline} onChange={(event) => update("deadline", event.target.value)} /></Field></div><div className="hb-modal-actions"><button className="hb-button hb-button-quiet" type="button" disabled={submitting} onClick={() => setShowForm(false)}>Cancel</button><button className="hb-button hb-button-primary" type="submit" disabled={submitting}>{submitting ? "Submitting..." : "Submit for review"}</button></div></form></Modal>}
        </div>
    );
}
