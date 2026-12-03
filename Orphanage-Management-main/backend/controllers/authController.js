const crypto = require("crypto");

const {
    sendOtpEmail,
    sendOtpSms,
    sendWelcomeEmail
} = require("../services/notificationService");
const {
    isValidEmail,
    isValidPhone,
    normalizeEmail,
    normalizePhone,
    parseLogin
} = require("../utils/validation");

const OTP_EXPIRY_MS = 5 * 60 * 1000;
const OTP_RESEND_DELAY_MS = 30 * 1000;
const OTP_MAX_ATTEMPTS = 5;

const createOtpHash = (otp) => {
    const secret = process.env.JWT_SECRET || "hopebridge-local-otp";
    return crypto.createHmac("sha256", secret).update(otp).digest("hex");
};

const secureCompare = (left, right) => {
    const leftBuffer = Buffer.from(left || "", "hex");
    const rightBuffer = Buffer.from(right || "", "hex");

    return (
        leftBuffer.length > 0 &&
        leftBuffer.length === rightBuffer.length &&
        crypto.timingSafeEqual(leftBuffer, rightBuffer)
    );
};

const maskDestination = (type, value) => {
    if (type === "phone") {
        return `mobile ending in ${value.slice(-4)}`;
    }

    const [name, domain] = value.split("@");
    const visibleName = name.length <= 2 ? name[0] : name.slice(0, 2);
    return `${visibleName}${"*".repeat(Math.max(1, name.length - visibleName.length))}@${domain}`;
};

const validateName = (value, label) => {
    const normalized = String(value || "").trim().replace(/\s+/g, " ");

    if (normalized.length < 2 || normalized.length > 80) {
        return { error: `${label} must contain between 2 and 80 characters.` };
    }

    return { value: normalized };
};

const createAuthController = ({
    Model,
    accountLabel,
    role,
    phoneField,
    nameFields
}) => {
    const signup = async (req, res) => {
        try {
            const email = normalizeEmail(req.body.email);
            const phone = normalizePhone(req.body[phoneField]);
            const account = { email, [phoneField]: phone };

            for (const field of nameFields) {
                const result = validateName(req.body[field.name], field.label);

                if (result.error) {
                    return res.status(400).json({
                        success: false,
                        message: result.error
                    });
                }

                account[field.name] = result.value;
            }

            if (!isValidPhone(phone)) {
                return res.status(400).json({
                    success: false,
                    message: "Mobile number must contain exactly 10 digits."
                });
            }

            if (!isValidEmail(email)) {
                return res.status(400).json({
                    success: false,
                    message: "Enter a valid email address."
                });
            }

            const existingAccount = await Model.findOne({
                $or: [{ email }, { [phoneField]: phone }]
            });

            if (existingAccount) {
                const duplicateField =
                    existingAccount.email === email ? "email" : "mobile number";

                return res.status(409).json({
                    success: false,
                    message: `An account with this ${duplicateField} already exists.`
                });
            }

            const user = await Model.create(account);

            sendWelcomeEmail({ email: user.email, accountLabel }).catch((error) => {
                console.error("Welcome email error:", error.message);
            });

            return res.status(201).json({
                success: true,
                message: "Account created. You can now sign in with email or mobile."
            });
        } catch (error) {
            console.error(`${accountLabel} signup error:`, error.message);
            return res.status(500).json({
                success: false,
                message: "Unable to create the account. Please try again."
            });
        }
    };

    const sendOtp = async (req, res) => {
        const login = parseLogin(req.body.login, phoneField);

        if (!login) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email address or 10-digit mobile number."
            });
        }

        try {
            const user = await Model.findOne(login.query);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "No account was found with those details."
                });
            }

            const lastSent = user.otpLastSentAt?.getTime?.() || 0;
            const waitTime = OTP_RESEND_DELAY_MS - (Date.now() - lastSent);

            if (waitTime > 0) {
                return res.status(429).json({
                    success: false,
                    message: `Please wait ${Math.ceil(waitTime / 1000)} seconds before requesting another code.`
                });
            }

            const otp = crypto.randomInt(100000, 1000000).toString();
            user.otpHash = createOtpHash(otp);
            user.otpExpires = new Date(Date.now() + OTP_EXPIRY_MS);
            user.otpLastSentAt = new Date();
            user.otpAttempts = 0;
            await user.save();

            try {
                if (login.type === "email") {
                    await sendOtpEmail({
                        email: user.email,
                        otp,
                        accountLabel
                    });
                } else {
                    await sendOtpSms({
                        phone: user[phoneField],
                        otp,
                        accountLabel
                    });
                }
            } catch (deliveryError) {
                user.otpHash = "";
                user.otpExpires = null;
                user.otpLastSentAt = null;
                user.otpAttempts = 0;
                await user.save();
                throw deliveryError;
            }

            return res.json({
                success: true,
                message: `A 6-digit code was sent to ${maskDestination(
                    login.type,
                    login.value
                )}.`,
                deliveryMethod: login.type,
                expiresIn: OTP_EXPIRY_MS / 1000,
                resendAfter: OTP_RESEND_DELAY_MS / 1000
            });
        } catch (error) {
            console.error(`${accountLabel} OTP delivery error:`, error.message);
            return res.status(error.publicMessage ? 503 : 500).json({
                success: false,
                message:
                    error.publicMessage ||
                    "Unable to send the login code. Please try again."
            });
        }
    };

    const verifyOtp = async (req, res) => {
        const login = parseLogin(req.body.login, phoneField);
        const otp = String(req.body.otp || "").trim();

        if (!login || !/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                success: false,
                message: "Enter the complete 6-digit verification code."
            });
        }

        try {
            const user = await Model.findOne(login.query);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Account not found."
                });
            }

            if (!user.otpHash || !user.otpExpires) {
                return res.status(400).json({
                    success: false,
                    message: "Request a new verification code first."
                });
            }

            if (user.otpExpires.getTime() < Date.now()) {
                user.otpHash = "";
                user.otpExpires = null;
                user.otpAttempts = 0;
                await user.save();

                return res.status(410).json({
                    success: false,
                    message: "This code has expired. Request a new one."
                });
            }

            if (user.otpAttempts >= OTP_MAX_ATTEMPTS) {
                return res.status(429).json({
                    success: false,
                    message: "Too many attempts. Request a new verification code."
                });
            }

            if (!secureCompare(user.otpHash, createOtpHash(otp))) {
                user.otpAttempts += 1;
                await user.save();

                return res.status(401).json({
                    success: false,
                    message: `Incorrect code. ${Math.max(
                        0,
                        OTP_MAX_ATTEMPTS - user.otpAttempts
                    )} attempts remaining.`
                });
            }

            user.otpHash = "";
            user.otpExpires = null;
            user.otpAttempts = 0;
            await user.save();

            return res.json({
                success: true,
                message: "Login successful.",
                user: {
                    id: user._id,
                    login: user.email,
                    email: user.email,
                    phone: user[phoneField],
                    role
                }
            });
        } catch (error) {
            console.error(`${accountLabel} OTP verification error:`, error.message);
            return res.status(500).json({
                success: false,
                message: "Unable to verify the code. Please try again."
            });
        }
    };

    return { signup, sendOtp, verifyOtp };
};

module.exports = createAuthController;
