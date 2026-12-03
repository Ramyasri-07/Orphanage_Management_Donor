import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, AppHeader, Field, Icon, PageIntro } from "../components/ui";
import { api, getApiError } from "../utils/api";
import { normalizePhone, validateAmount, validateEmail, validatePhone } from "../utils/validation";

const initialForm = { name: "", phone: "", email: "", study: "", amount: "", date: "", image: null };

export default function RegisterChild() {
    const navigate = useNavigate();
    const [form, setForm] = useState(initialForm);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (localStorage.getItem("authRole") !== "donor" || !localStorage.getItem("authLogin")) navigate("/donor-auth", { replace: true });
    }, [navigate]);

    const update = (name, value) => setForm((current) => ({ ...current, [name]: value }));

    const submit = async (event) => {
        event.preventDefault();
        if (form.name.trim().length < 2 || form.study.trim().length < 2) {
            setError("Name and education details must contain at least 2 characters.");
            return;
        }
        const validationError = validatePhone(form.phone) || validateEmail(form.email) || validateAmount(form.amount);
        if (validationError) {
            setError(validationError);
            return;
        }
        if (!form.date || new Date(form.date) > new Date()) {
            setError("Enter a valid registration date that is not in the future.");
            return;
        }
        if (!form.image) {
            setError("Select a clear child profile image.");
            return;
        }

        const payload = new FormData();
        Object.entries({ ...form, registeredBy: localStorage.getItem("authLogin") }).forEach(([key, value]) => payload.append(key, value));

        try {
            setSubmitting(true);
            setError("");
            await api.post("/api/child/register", payload);
            navigate("/my-children", { state: { notice: "Child profile submitted for review." } });
        } catch (requestError) {
            setError(getApiError(requestError, "Unable to register the child."));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="hb-app-page">
            <AppHeader role="Donor portal" links={[{ to: "/welcome-donor", label: "Discover" }, { to: "/donation-history", label: "History" }, { to: "/my-children", label: "My children" }]} />
            <main className="hb-shell hb-page-main hb-narrow-main">
                <PageIntro eyebrow="New support profile" title="Register a child" description="Provide accurate details. An administrator reviews the profile before it becomes visible to donors." />
                <form className="hb-panel hb-form" onSubmit={submit} noValidate>
                    <Alert type="error">{error}</Alert>
                    <div className="hb-form-grid">
                        <Field label="Child name"><input required minLength="2" maxLength="80" value={form.name} onChange={(event) => update("name", event.target.value)} /></Field>
                        <Field label="Mobile number" hint="Exactly 10 digits"><input required inputMode="numeric" pattern="[0-9]{10}" maxLength="10" value={form.phone} onChange={(event) => update("phone", normalizePhone(event.target.value))} placeholder="9876543210" /></Field>
                        <Field label="Email address"><input required type="email" value={form.email} onChange={(event) => update("email", event.target.value)} placeholder="name@example.com" /></Field>
                        <Field label="Education or grade"><input required minLength="2" maxLength="120" value={form.study} onChange={(event) => update("study", event.target.value)} placeholder="Class 8" /></Field>
                        <Field label="Required amount"><div className="hb-money-input"><span>₹</span><input required type="number" min="1" step="1" inputMode="decimal" value={form.amount} onChange={(event) => update("amount", event.target.value)} placeholder="25000" /></div></Field>
                        <Field label="Registration date"><input required type="date" max={new Date().toISOString().slice(0, 10)} value={form.date} onChange={(event) => update("date", event.target.value)} /></Field>
                    </div>
                    <Field label="Profile image" hint="Use a clear JPG, PNG, or WebP image."><input required type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => update("image", event.target.files?.[0] || null)} /></Field>
                    <div className="hb-secure-note"><Icon name="shield" size={17} /> Personal details are shown only as required for verification and support.</div>
                    <div className="hb-modal-actions"><button className="hb-button hb-button-quiet" type="button" onClick={() => navigate("/my-children")}>Cancel</button><button className="hb-button hb-button-primary" disabled={submitting} type="submit">{submitting ? "Submitting for review..." : "Submit child profile"}</button></div>
                </form>
            </main>
        </div>
    );
}
