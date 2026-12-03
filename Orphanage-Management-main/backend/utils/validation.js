const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^\d{10}$/;

const normalizeEmail = (value) => String(value || "").trim().toLowerCase();

const normalizePhone = (value) => {
    const digits = String(value || "").replace(/\D/g, "");

    if (digits.length === 12 && digits.startsWith("91")) {
        return digits.slice(2);
    }

    return digits;
};

const isValidEmail = (value) => EMAIL_PATTERN.test(normalizeEmail(value));
const isValidPhone = (value) => PHONE_PATTERN.test(normalizePhone(value));

const parseLogin = (value, phoneField = "phone") => {
    const rawValue = String(value || "").trim();

    if (isValidEmail(rawValue)) {
        const email = normalizeEmail(rawValue);
        return {
            type: "email",
            value: email,
            query: { email }
        };
    }

    if (isValidPhone(rawValue)) {
        const phone = normalizePhone(rawValue);
        return {
            type: "phone",
            value: phone,
            query: { [phoneField]: phone }
        };
    }

    return null;
};

const parsePositiveAmount = (value) => {
    const amount = Number(value);

    if (!Number.isFinite(amount) || amount <= 0) {
        return null;
    }

    return Math.round(amount * 100) / 100;
};

module.exports = {
    isValidEmail,
    isValidPhone,
    normalizeEmail,
    normalizePhone,
    parseLogin,
    parsePositiveAmount
};
