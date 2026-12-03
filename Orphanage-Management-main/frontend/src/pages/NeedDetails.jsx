import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert, AppHeader, Field, Icon, LoadingState, Modal, ProgressBar, StatusBadge } from "../components/ui";
import { api, getApiError } from "../utils/api";
import { formatCurrency, formatDate, validateAmount } from "../utils/validation";
import { getPaymentErrorMessage, startRazorpayDonation } from "../utils/razorpay";

export default function NeedDetails() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [need, setNeed] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [amount, setAmount] = useState("");
    const [paymentProcessing, setPaymentProcessing] = useState(false);

    const loadNeed = useCallback(async () => {
        try {
            setError("");
            const { data } = await api.get(`/api/needs/${id}`);
            setNeed(data.need || data);
        } catch (requestError) {
            setError(getApiError(requestError, "Unable to load this request."));
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        if (localStorage.getItem("authRole") !== "donor" || !localStorage.getItem("authLogin")) {
            navigate("/donor-auth", { replace: true });
            return;
        }
        loadNeed();
    }, [loadNeed, navigate]);

    const donate = async () => {
        const remaining = Math.max(0, Number(need.targetAmount) - Number(need.donatedAmount || 0));
        const amountError = validateAmount(amount, remaining);
        if (amountError) {
            setError(amountError);
            return;
        }

        try {
            setPaymentProcessing(true);
            setError("");
            const payment = await startRazorpayDonation({
                amount: Number(amount),
                donorLogin: localStorage.getItem("authLogin"),
                donationType: "need",
                donationId: need._id,
                description: `Donation for ${need.title}`
            });
            setNotice(`Donation confirmed. Transaction ${payment.paymentId}.`);
            setShowModal(false);
            setAmount("");
            await loadNeed();
        } catch (paymentError) {
            if (!paymentError.cancelled) setError(getPaymentErrorMessage(paymentError));
        } finally {
            setPaymentProcessing(false);
        }
    };

    if (loading) return <LoadingState label="Loading request details" />;

    return (
        <div className="hb-app-page">
            <AppHeader role="Donor portal" links={[{ to: "/welcome-donor", label: "Discover" }, { to: "/donation-history", label: "History" }]} />
            <main className="hb-shell hb-page-main">
                <button type="button" className="hb-back-link" onClick={() => navigate("/welcome-donor")}>← Back to verified causes</button>
                <Alert type="error">{error}</Alert>
                <Alert type="success">{notice}</Alert>
                {!need ? (
                    <div className="hb-empty"><h2>Request not found</h2><p>This request may no longer be active.</p></div>
                ) : (
                    <section className="hb-detail-grid">
                        <div className="hb-detail-main">
                            <div className="hb-detail-organization-cover"><Icon name="building" size={42} /><div><span>Organization need</span><strong>{need.organizationName}</strong></div></div>
                            <div className="hb-detail-title"><div><p className="hb-eyebrow">Verified organization request</p><h1>{need.title}</h1><p>{need.organizationName}</p></div><StatusBadge status={need.category || "Verified"} /></div>
                            <article className="hb-panel"><h2>About this need</h2><p className="hb-long-copy">{need.description}</p></article>
                            <article className="hb-panel"><h2>Verification overview</h2><div className="hb-verification-grid"><span><Icon name="check" /> Organization reviewed</span><span><Icon name="check" /> Request approved</span><span><Icon name="check" /> Payment protected</span><span><Icon name="check" /> Progress recorded</span></div></article>
                        </div>
                        <aside className="hb-detail-aside">
                            <div className="hb-panel hb-sticky-card"><p className="hb-eyebrow">Funding status</p><h2>{formatCurrency(need.donatedAmount)} raised</h2><ProgressBar current={need.donatedAmount} total={need.targetAmount} /><dl className="hb-data-list"><div><dt>Remaining</dt><dd>{formatCurrency(Math.max(0, need.targetAmount - (need.donatedAmount || 0)))}</dd></div><div><dt>Deadline</dt><dd>{formatDate(need.deadline)}</dd></div><div><dt>Status</dt><dd>Verified</dd></div></dl><button type="button" className="hb-button hb-button-primary hb-button-wide" onClick={() => { setShowModal(true); setError(""); }}>Donate to this need</button><p className="hb-secure-note"><Icon name="shield" size={16} /> Payment is verified by the server before it is recorded.</p></div>
                        </aside>
                    </section>
                )}
            </main>
            {showModal && need && (
                <Modal title="Make a secure donation" description={`Supporting ${need.title}`} onClose={() => !paymentProcessing && setShowModal(false)}>
                    <div className="hb-form"><Alert type="error">{error}</Alert><Field label="Donation amount" hint={`Maximum ${formatCurrency(Math.max(0, need.targetAmount - (need.donatedAmount || 0)))}`}><div className="hb-money-input"><span>₹</span><input autoFocus type="number" inputMode="decimal" min="1" step="1" value={amount} onChange={(event) => { setAmount(event.target.value); setError(""); }} placeholder="500" /></div></Field><div className="hb-modal-actions"><button type="button" className="hb-button hb-button-quiet" disabled={paymentProcessing} onClick={() => setShowModal(false)}>Cancel</button><button type="button" className="hb-button hb-button-primary" disabled={paymentProcessing} onClick={donate}>{paymentProcessing ? "Opening secure checkout..." : "Continue to payment"}</button></div></div>
                </Modal>
            )}
        </div>
    );
}
