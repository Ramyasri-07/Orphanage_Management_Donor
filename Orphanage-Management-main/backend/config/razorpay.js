const Razorpay = require("razorpay");

let razorpay;

const getRazorpay = () => {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

    if (!keyId || !keySecret) {
        throw new Error(
            "Razorpay is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to backend/.env."
        );
    }

    if (!razorpay) {
        razorpay = new Razorpay({
            key_id: keyId,
            key_secret: keySecret
        });
    }

    return razorpay;
};

module.exports = getRazorpay;
