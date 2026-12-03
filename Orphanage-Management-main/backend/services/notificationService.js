const nodemailer = require("nodemailer");

let mailTransporter;

class DeliveryError extends Error {
    constructor(message) {
        super(message);
        this.name = "DeliveryError";
        this.publicMessage = message;
    }
}

const getMailTransporter = () => {
    const user = process.env.EMAIL_USER?.trim();
    const pass = process.env.EMAIL_PASS?.trim();

    if (!user || !pass) {
        throw new DeliveryError(
            "Email delivery is not configured. Add EMAIL_USER and EMAIL_PASS to the server environment."
        );
    }

    if (!mailTransporter) {
        mailTransporter = nodemailer.createTransport({
            service: "gmail",
            auth: { user, pass }
        });
    }

    return mailTransporter;
};

const sendOtpEmail = async ({ email, otp, accountLabel }) => {
    const transporter = getMailTransporter();

    await transporter.sendMail({
        from: `HopeBridge <${process.env.EMAIL_USER.trim()}>`,
        to: email,
        subject: "Your HopeBridge login code",
        text: `Your HopeBridge ${accountLabel} login code is ${otp}. It expires in 5 minutes. Do not share this code.`,
        html: `
            <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:28px;color:#1f2937">
                <h2 style="color:#b4233a;margin:0 0 12px">HopeBridge verification</h2>
                <p>Use this code to sign in to your ${accountLabel} account:</p>
                <p style="font-size:32px;font-weight:700;letter-spacing:8px;margin:24px 0">${otp}</p>
                <p style="color:#667085">The code expires in 5 minutes. If you did not request it, you can ignore this email.</p>
            </div>
        `
    });
};

const sendWelcomeEmail = async ({ email, accountLabel }) => {
    const transporter = getMailTransporter();

    await transporter.sendMail({
        from: `HopeBridge <${process.env.EMAIL_USER.trim()}>`,
        to: email,
        subject: "Welcome to HopeBridge",
        text: `Your HopeBridge ${accountLabel} account is ready.`
    });
};

const sendOtpSms = async ({ phone, otp, accountLabel }) => {
    const accountSid = process.env.TWILIO_ACCOUNT_SID?.trim();
    const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
    const fromNumber = process.env.TWILIO_PHONE_NUMBER?.trim();

    if (!accountSid || !authToken || !fromNumber) {
        throw new DeliveryError(
            "Mobile OTP delivery is not configured. Add the Twilio credentials listed in README.md."
        );
    }

    const countryCode = process.env.SMS_COUNTRY_CODE?.trim() || "+91";
    const form = new URLSearchParams({
        Body: `Your HopeBridge ${accountLabel} login code is ${otp}. It expires in 5 minutes.`,
        From: fromNumber,
        To: `${countryCode}${phone}`
    });
    const authorization = Buffer.from(`${accountSid}:${authToken}`).toString(
        "base64"
    );
    const response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
        {
            method: "POST",
            headers: {
                Authorization: `Basic ${authorization}`,
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: form
        }
    );

    if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        console.error("Twilio delivery error:", result.message || response.status);
        throw new DeliveryError(
            "The login code could not be sent to this mobile number. Please verify the number or try email login."
        );
    }
};

module.exports = {
    DeliveryError,
    sendOtpEmail,
    sendOtpSms,
    sendWelcomeEmail
};
