import { useCallback, useEffect, useState } from "react";
import AdminShell from "./AdminShell";
import { Alert, CauseImage, EmptyState, Field, Icon, LoadingState, Modal, PageIntro, StatusBadge } from "./ui";
import { adminHeaders, api, getApiError } from "../utils/api";
import { formatCurrency, formatDate } from "../utils/validation";

export default function AdminCollectionPage({ type, status }) {
    const itemLabel = type === "needs" ? "need" : "child profile";
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [rejecting, setRejecting] = useState(null);
    const [reason, setReason] = useState("");
    const [workingId, setWorkingId] = useState("");

    const loadItems = useCallback(async () => {
        try {
            setError("");
            const endpoint = status === "Pending" ? `/api/admin/pending-${type}` : `/api/admin/${type}/${status}`;
            const { data } = await api.get(endpoint, { headers: adminHeaders() });
            setItems(data[type] || []);
        } catch (requestError) {
            setError(getApiError(requestError, `Unable to load ${status.toLowerCase()} ${type}.`));
        } finally {
            setLoading(false);
        }
    }, [status, type]);

    useEffect(() => { loadItems(); }, [loadItems]);

    const updateStatus = async (item, action) => {
        if (action === "reject" && reason.trim().length < 5) {
            setError("Provide a clear rejection reason of at least 5 characters.");
            return;
        }
        try {
            setWorkingId(item._id);
            setError("");
            const singular = type === "needs" ? "need" : "child";
            const { data } = await api.put(`/api/admin/${action}-${singular}/${item._id}`, action === "reject" ? { reason: reason.trim() } : {}, { headers: adminHeaders() });
            setNotice(data.message);
            setRejecting(null);
            setReason("");
            await loadItems();
        } catch (requestError) {
            setError(getApiError(requestError, `Unable to ${action} this ${itemLabel}.`));
        } finally {
            setWorkingId("");
        }
    };

    return (
        <AdminShell>
            <PageIntro eyebrow="Review workspace" title={`${status} ${type === "needs" ? "organization needs" : "child profiles"}`} description={`${items.length} ${items.length === 1 ? "record" : "records"} in this view.`} />
            <Alert type="error">{error}</Alert><Alert type="success">{notice}</Alert>
            {loading ? <LoadingState /> : items.length === 0 ? <EmptyState title={`No ${status.toLowerCase()} ${type}`} description="There are no records in this review stage." /> : (
                <section className="hb-admin-records">{items.map((item) => <article className="hb-admin-record" key={item._id}>{type === "children" ? <CauseImage filename={item.image} alt={item.name} className="hb-admin-record-image" /> : <div className="hb-admin-record-symbol"><Icon name="building" size={34} /><span>Organization need</span></div>}<div className="hb-admin-record-content"><div className="hb-panel-heading"><div><h2>{item.title || item.name}</h2><p>{item.organizationName || item.study}</p></div><StatusBadge status={item.status} /></div><p>{item.description || `Contact: ${item.email} · ${item.phone}`}</p><dl className="hb-record-facts"><div><dt>Amount</dt><dd>{formatCurrency(item.targetAmount || item.amount)}</dd></div><div><dt>{type === "needs" ? "Deadline" : "Registered"}</dt><dd>{formatDate(item.deadline || item.date)}</dd></div><div><dt>Submitted</dt><dd>{formatDate(item.createdAt, true)}</dd></div></dl>{item.rejectionReason && <Alert type="error">Reason: {item.rejectionReason}</Alert>}{status === "Pending" && <div className="hb-card-actions"><button type="button" className="hb-button hb-button-quiet" disabled={workingId === item._id} onClick={() => { setRejecting(item); setReason(""); setError(""); }}>Reject</button><button type="button" className="hb-button hb-button-primary" disabled={workingId === item._id} onClick={() => updateStatus(item, "approve")}>{workingId === item._id ? "Updating..." : "Approve"}</button></div>}</div></article>)}</section>
            )}
            {rejecting && <Modal title={`Reject ${itemLabel}`} description={`Explain why “${rejecting.title || rejecting.name}” cannot be approved.`} onClose={() => !workingId && setRejecting(null)}><div className="hb-form"><Alert type="error">{error}</Alert><Field label="Rejection reason" hint={`${reason.length}/300 characters`}><textarea autoFocus rows="4" minLength="5" maxLength="300" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Give a specific reason so the submitter can correct the request." /></Field><div className="hb-modal-actions"><button type="button" className="hb-button hb-button-quiet" disabled={Boolean(workingId)} onClick={() => setRejecting(null)}>Cancel</button><button type="button" className="hb-button hb-button-danger" disabled={Boolean(workingId)} onClick={() => updateStatus(rejecting, "reject")}>{workingId ? "Rejecting..." : "Reject record"}</button></div></div></Modal>}
        </AdminShell>
    );
}
