export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_PATTERN = /^\d{10}$/;

export const normalizePhone = (value) =>
    String(value || "").replace(/\D/g, "").slice(0, 10);

export const validateLogin = (value) => {
    const login = String(value || "").trim();

    if (login.includes("@")) {
        return EMAIL_PATTERN.test(login.toLowerCase())
            ? ""
            : "Enter a valid email address.";
    }

    return PHONE_PATTERN.test(login)
        ? ""
        : "Enter a valid email or a 10-digit mobile number.";
};

export const validateEmail = (value) =>
    EMAIL_PATTERN.test(String(value || "").trim().toLowerCase())
        ? ""
        : "Enter a valid email address.";

export const validatePhone = (value) =>
    PHONE_PATTERN.test(String(value || "").trim())
        ? ""
        : "Mobile number must contain exactly 10 digits.";

export const validateAmount = (value, max) => {
    const amount = Number(value);

    if (!Number.isFinite(amount) || amount < 1) {
        return "Enter an amount of at least ₹1.";
    }

    if (max && amount > Number(max)) {
        return `Amount cannot be more than ${formatCurrency(max)}.`;
    }

    return "";
};

export const formatCurrency = (value) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(Number(value || 0));

export const formatDate = (value, includeTime = false) => {
    if (!value) {
        return "Not available";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return date.toLocaleString("en-IN", includeTime
        ? { dateStyle: "medium", timeStyle: "short" }
        : { dateStyle: "medium" });
};
