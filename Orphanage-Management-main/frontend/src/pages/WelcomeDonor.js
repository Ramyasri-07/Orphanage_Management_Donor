import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Alert,
    AppHeader,
    CauseImage,
    EmptyState,
    Field,
    Icon,
    LoadingState,
    Modal,
    PageIntro,
    ProgressBar,
    StatCard,
    StatusBadge
} from "../components/ui";
import { api, getApiError } from "../utils/api";
import { formatCurrency, formatDate, validateAmount } from "../utils/validation";
import { getPaymentErrorMessage, startRazorpayDonation } from "../utils/razorpay";

export default function WelcomeDonor() {
    const navigate = useNavigate();
    const [needs, setNeeds] = useState([]);
    const [children, setChildren] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("All");
    const [selectedCause, setSelectedCause] = useState(null);
    const [amount, setAmount] = useState("");
    const [amountError, setAmountError] = useState("");
    const [paymentProcessing, setPaymentProcessing] = useState(false);

    const loadData = useCallback(async () => {
        try {
            setError("");
            const [needsResponse, childrenResponse] = await Promise.all([
                api.get("/api/needs/all"),
                api.get("/api/child/all")
            ]);
            setNeeds(Array.isArray(needsResponse.data) ? needsResponse.data : []);
            setChildren(Array.isArray(childrenResponse.data) ? childrenResponse.data : []);
        } catch (requestError) {
            setError(getApiError(requestError, "Unable to load verified causes."));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (localStorage.getItem("authRole") !== "donor" || !localStorage.getItem("authLogin")) {
            navigate("/donor-auth", { replace: true });
            return;
        }
        loadData();
    }, [loadData, navigate]);

    const causes = useMemo(() => [
        ...needs.map((item) => ({ ...item, causeType: "need", name: item.title, organization: item.organizationName })),
        ...children.map((item) => ({ ...item, causeType: "child", name: item.name, organization: item.study, category: "Child support" }))
    ].sort((left, right) => new Date(right.createdAt || right.date || 0) - new Date(left.createdAt || left.date || 0)), [children, needs]);

    const categories = useMemo(() => ["All", ...new Set(causes.map((item) => item.category).filter(Boolean))], [causes]);
    const filteredCauses = causes.filter((cause) => {
        const content = `${cause.name} ${cause.organization || ""} ${cause.description || ""}`.toLowerCase();
        return (category === "All" || cause.category === category) && content.includes(query.toLowerCase());
    });
    const totalGoal = causes.reduce((sum, item) => sum + Number(item.targetAmount || 0), 0);
    const totalRaised = causes.reduce((sum, item) => sum + Number(item.donatedAmount || 0), 0);

    const logout = () => {
        ["authRole", "authLogin", "login"].forEach((key) => localStorage.removeItem(key));
        navigate("/donor-auth");
    };

    const openDonation = (cause) => {
        setSelectedCause(cause);
        setAmount("");
        setAmountError("");
        setNotice("");
    };

    const submitDonation = async () => {
        const remaining = Number(selectedCause?.remainingAmount || selectedCause?.targetAmount || 0);
        const validationError = validateAmount(amount, remaining);
        if (validationError) {
            setAmountError(validationError);
            return;
        }

        try {
            setPaymentProcessing(true);
            setAmountError("");
            const payment = await startRazorpayDonation({
                amount: Number(amount),
                donorLogin: localStorage.getItem("authLogin"),
                donationType: selectedCause.causeType,
                donationId: selectedCause._id,
                description: `Donation for ${selectedCause.name}`
            });
            setNotice(`Payment confirmed. Transaction ${payment.paymentId}.`);
            setSelectedCause(null);
            await loadData();
        } catch (paymentError) {
            if (!paymentError.cancelled) setAmountError(getPaymentErrorMessage(paymentError));
        } finally {
            setPaymentProcessing(false);
        }
    };

    return (
        <div className="hb-app-page">
            <AppHeader
                role="Donor portal"
                links={[
                    { to: "/welcome-donor", label: "Discover" },
                    { to: "/donation-history", label: "History" },
                    { to: "/my-children", label: "My children" }
                ]}
                actions={<button type="button" className="hb-button hb-button-outline hb-button-small" onClick={() => navigate("/register-child")}><Icon name="plus" size={16} /> Register child</button>}
                onLogout={logout}
            />
            <main className="hb-shell hb-page-main">
                <PageIntro eyebrow="Verified opportunities" title="Choose where your support goes." description="Browse reviewed causes, follow funding progress, and donate through a secure checkout." actions={<button className="hb-button hb-button-quiet" type="button" onClick={() => navigate("/donor-profile")}>View profile</button>} />
                <Alert type="error">{error}</Alert>
                <Alert type="success">{notice}</Alert>

                <section className="hb-stat-grid hb-stat-grid-4">
                    <StatCard icon="heart" label="Open causes" value={causes.length} note="Approved and accepting support" />
                    <StatCard icon="building" label="Organization needs" value={needs.length} note="Verified requests" />
                    <StatCard icon="child" label="Children supported" value={children.length} note="Active profiles" />
                    <StatCard icon="target" label="Funding progress" value={totalGoal ? `${Math.round((totalRaised / totalGoal) * 100)}%` : "0%"} note={`${formatCurrency(totalRaised)} raised`} />
                </section>

                <section className="hb-toolbar">
                    <label className="hb-search"><Icon name="search" size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search causes or organizations" /></label>
                    <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by category">
                        {categories.map((item) => <option key={item}>{item}</option>)}
                    </select>
                </section>

                {loading ? <LoadingState label="Loading verified causes" /> : filteredCauses.length === 0 ? (
                    <EmptyState title="No matching causes" description="Try a different search term or category." />
                ) : (
                    <section className="hb-cause-grid">
                        {filteredCauses.map((cause) => (
                            <article className="hb-cause-card" key={`${cause.causeType}-${cause._id}`}>
                                <div className={`hb-cause-image-wrap ${cause.causeType === "need" ? "is-organization" : ""}`}>
                                    {cause.causeType === "child" ? <CauseImage className="hb-cause-image" filename={cause.image} alt={cause.name} /> : <div className="hb-organization-card-cover"><Icon name="building" size={34} /><span>Organization need</span></div>}
                                    <span className="hb-verified"><Icon name="check" size={14} /> Verified</span>
                                </div>
                                <div className="hb-cause-body">
                                    <div className="hb-cause-heading"><div><h2>{cause.name}</h2><p>{cause.organization || "HopeBridge verified profile"}</p></div><StatusBadge status={cause.category || "Verified"} /></div>
                                    <p className="hb-clamp">{cause.description || `Support ${cause.name} with the resources required to continue education and care.`}</p>
                                    <ProgressBar current={cause.donatedAmount} total={cause.targetAmount} />
                                    <div className="hb-card-meta"><span><Icon name="clock" size={15} /> {cause.deadline ? `Until ${formatDate(cause.deadline)}` : `Registered ${formatDate(cause.date)}`}</span></div>
                                    <div className="hb-card-actions">
                                        {cause.causeType === "need" && <button type="button" className="hb-button hb-button-quiet" onClick={() => navigate(`/need-details/${cause._id}`)}>Details</button>}
                                        <button type="button" className="hb-button hb-button-primary" onClick={() => openDonation(cause)}>Donate now</button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </section>
                )}
            </main>

            {selectedCause && (
                <Modal title="Make a secure donation" description={`Supporting ${selectedCause.name}`} onClose={() => !paymentProcessing && setSelectedCause(null)}>
                    <div className="hb-form">
                        <Alert type="error">{amountError}</Alert>
                        <Field label="Donation amount" hint={`Available requirement: ${formatCurrency(selectedCause.remainingAmount || selectedCause.targetAmount)}`}>
                            <div className="hb-money-input"><span>₹</span><input autoFocus type="number" inputMode="decimal" min="1" max={selectedCause.remainingAmount || selectedCause.targetAmount} step="1" value={amount} onChange={(event) => { setAmount(event.target.value); setAmountError(""); }} placeholder="500" /></div>
                        </Field>
                        <p className="hb-secure-note"><Icon name="shield" size={17} /> Secure payment powered by Razorpay</p>
                        <div className="hb-modal-actions"><button type="button" className="hb-button hb-button-quiet" disabled={paymentProcessing} onClick={() => setSelectedCause(null)}>Cancel</button><button type="button" className="hb-button hb-button-primary" disabled={paymentProcessing} onClick={submitDonation}>{paymentProcessing ? "Opening secure checkout..." : "Continue to payment"}</button></div>
                    </div>
                </Modal>
            )}
        </div>
    );
}
