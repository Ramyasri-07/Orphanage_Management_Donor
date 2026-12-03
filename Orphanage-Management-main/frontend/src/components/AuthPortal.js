import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Brand, Field, Icon } from "./ui";
import OtpInput from "./OtpInput";
import { api, getApiError } from "../utils/api";
import {
    normalizePhone,
    validateEmail,
    validateLogin,
    validatePhone
} from "../utils/validation";

const ROLE_CONTENT = {
    donor: {
        label: "Donor",
        title: "Support verified causes",
        description: "Sign in securely to discover needs, register a child, and view your donation history.",
        endpoint: "/api/donor",
        destination: "/welcome-donor",
        signupFields: [{ name: "name", label: "Full name", autoComplete: "name" }],
        phoneField: "mobile"
    },
    orphanage: {
        label: "Orphanage",
        title: "Create transparent requests",
        description: "Manage your organization’s needs and follow every request from review to approval.",
        endpoint: "/api/orphanage",
        destination: "/welcome-orphanage",
        signupFields: [
            { name: "orphanageName", label: "Orphanage name", autoComplete: "organization" },
            { name: "personName", label: "Contact person", autoComplete: "name" }
        ],
        phoneField: "phone"
    }
};

export default function AuthPortal({ role }) {
    const navigate = useNavigate();
    const config = ROLE_CONTENT[role];
    const initialSignup = useMemo(() => ({
        ...Object.fromEntries(config.signupFields.map((field) => [field.name, ""])),
        email: "",
        [config.phoneField]: ""
    }), [config]);
    const [mode, setMode] = useState("login");
    const [step, setStep] = useState("login");
    const [login, setLogin] = useState("");
    const [signup, setSignup] = useState(initialSignup);
    const [otp, setOtp] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [countdown, setCountdown] = useState(0);

    useEffect(() => {
        if (countdown <= 0) return undefined;
        const timer = window.setInterval(() => setCountdown((seconds) => Math.max(0, seconds - 1)), 1000);
        return () => window.clearInterval(timer);
    }, [countdown]);

    const switchMode = (nextMode) => {
        setMode(nextMode);
        setStep("login");
        setOtp("");
        setMessage("");
        setError("");
    };

    const sendOtp = async () => {
        const loginError = validateLogin(login);
        if (loginError) {
            setError(loginError);
            return;
        }

        try {
            setLoading(true);
            setError("");
            const { data } = await api.post(`${config.endpoint}/send-otp`, { login: login.trim() });

            if (!data?.success) {
                throw new Error(data?.message || "Unable to send the verification code.");
            }

            setMessage(data.message);
            setCountdown(data.resendAfter || 30);
            setStep("otp");
            setOtp("");
        } catch (requestError) {
            setError(getApiError(requestError, "Unable to send the verification code."));
        } finally {
            setLoading(false);
        }
    };

    const verifyOtp = async () => {
        if (!/^\d{6}$/.test(otp)) {
            setError("Enter the complete 6-digit verification code.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            const { data } = await api.post(`${config.endpoint}/verify-otp`, { login: login.trim(), otp });

            if (!data?.success) {
                throw new Error(data?.message || "Unable to verify the code.");
            }

            const canonicalLogin =
                data.user?.login ||
                (login.includes("@")
                    ? login.trim().toLowerCase()
                    : login.replace(/\D/g, ""));

            localStorage.setItem("authRole", role);
            localStorage.setItem("authLogin", canonicalLogin);
            localStorage.setItem("login", canonicalLogin);
            navigate(config.destination, { replace: true });
        } catch (requestError) {
            setError(getApiError(requestError, "Unable to verify the code."));
        } finally {
            setLoading(false);
        }
    };

    const submitSignup = async (event) => {
        event.preventDefault();
        const emailError = validateEmail(signup.email);
        const phoneError = validatePhone(signup[config.phoneField]);
        const incompleteName = config.signupFields.find((field) => signup[field.name].trim().length < 2);

        if (incompleteName) {
            setError(`${incompleteName.label} must contain at least 2 characters.`);
            return;
        }
        if (emailError || phoneError) {
            setError(emailError || phoneError);
            return;
        }

        try {
            setLoading(true);
            setError("");
            const payload = {
                ...signup,
                email: signup.email.trim().toLowerCase(),
                [config.phoneField]: signup[config.phoneField].trim()
            };
            const { data } = await api.post(`${config.endpoint}/signup`, payload);
            setMessage(data.message);
            setLogin(payload.email);
            setMode("login");
        } catch (requestError) {
            setError(getApiError(requestError, "Unable to create the account."));
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="hb-auth-page">
            <Link className="hb-auth-back" to="/">Back to home</Link>
            <section className="hb-auth-layout">
                <div className="hb-auth-story">
                    <Brand />
                    <div>
                        <p className="hb-eyebrow">{config.label} access</p>
                        <h1>{config.title}</h1>
                        <p>{config.description}</p>
                    </div>
                    <div className="hb-trust-list">
                        <span><Icon name="shield" /> Secure OTP verification</span>
                        <span><Icon name="check" /> Verified opportunities</span>
                        <span><Icon name="card" /> Protected Razorpay checkout</span>
                    </div>
                </div>

                <div className="hb-auth-card">
                    <div className="hb-segmented" aria-label="Authentication mode">
                        <button type="button" className={mode === "login" ? "is-active" : ""} onClick={() => switchMode("login")}>Sign in</button>
                        <button type="button" className={mode === "signup" ? "is-active" : ""} onClick={() => switchMode("signup")}>Create account</button>
                    </div>

                    {mode === "signup" ? (
                        <form className="hb-form" onSubmit={submitSignup} noValidate>
                            <div><h2>Create {config.label} account</h2><p>Use details that can be verified by the platform.</p></div>
                            <Alert type="error">{error}</Alert>
                            <Alert type="success">{message}</Alert>
                            {config.signupFields.map((field) => (
                                <Field key={field.name} label={field.label}>
                                    <input required minLength="2" maxLength="80" autoComplete={field.autoComplete} value={signup[field.name]} onChange={(event) => setSignup({ ...signup, [field.name]: event.target.value })} />
                                </Field>
                            ))}
                            <Field label="Email address">
                                <input required type="email" autoComplete="email" value={signup.email} onChange={(event) => setSignup({ ...signup, email: event.target.value })} placeholder="name@example.com" />
                            </Field>
                            <Field label="Mobile number" hint="Enter exactly 10 digits. Country code is added by the SMS service.">
                                <input required inputMode="numeric" autoComplete="tel-national" maxLength="10" pattern="[0-9]{10}" value={signup[config.phoneField]} onChange={(event) => setSignup({ ...signup, [config.phoneField]: normalizePhone(event.target.value) })} placeholder="9876543210" />
                            </Field>
                            <button className="hb-button hb-button-primary hb-button-wide" disabled={loading} type="submit">{loading ? "Creating account..." : "Create account"}</button>
                        </form>
                    ) : (
                        <div className="hb-form">
                            <div><h2>{step === "otp" ? "Enter verification code" : `Sign in as ${config.label}`}</h2><p>{step === "otp" ? message : "Use the email address or mobile number registered in your account."}</p></div>
                            <Alert type="error">{error}</Alert>
                            {step === "login" && <Alert type="success">{message}</Alert>}
                            {step === "login" ? (
                                <>
                                    <Field label="Email or 10-digit mobile number">
                                        <input autoFocus autoComplete="username" value={login} onChange={(event) => setLogin(event.target.value)} onKeyDown={(event) => event.key === "Enter" && sendOtp()} placeholder="name@example.com or 9876543210" />
                                    </Field>
                                    <button className="hb-button hb-button-primary hb-button-wide" disabled={loading} type="button" onClick={sendOtp}>{loading ? "Sending code..." : "Send verification code"}</button>
                                </>
                            ) : (
                                <>
                                    <OtpInput value={otp} onChange={(value) => { setOtp(value); setError(""); }} disabled={loading} />
                                    <button className="hb-button hb-button-primary hb-button-wide" disabled={loading || otp.length !== 6} type="button" onClick={verifyOtp}>{loading ? "Verifying..." : "Verify and continue"}</button>
                                    <div className="hb-otp-actions">
                                        <button type="button" className="hb-link-button" disabled={loading || countdown > 0} onClick={sendOtp}>{countdown > 0 ? `Resend in ${countdown}s` : "Resend code"}</button>
                                        <button type="button" className="hb-link-button" onClick={() => { setStep("login"); setOtp(""); setError(""); }}>Change email or mobile</button>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                    {role !== "donor" && <p className="hb-auth-footnote">Looking for donor access? <Link to="/donor-auth">Open donor sign in</Link></p>}
                </div>
            </section>
        </main>
    );
}
