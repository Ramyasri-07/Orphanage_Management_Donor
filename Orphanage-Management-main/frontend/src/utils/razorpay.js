import { api } from "./api";

let checkoutLoader;

export const loadRazorpayCheckout = () => {
    if (window.Razorpay) {
        return Promise.resolve();
    }

    if (checkoutLoader) {
        return checkoutLoader;
    }

    checkoutLoader = new Promise((resolve, reject) => {
        const existingScript = document.querySelector(
            'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
        );
        const script = document.createElement("script");

        const handleLoad = () => {
            if (window.Razorpay) {
                resolve();
            } else {
                reject(new Error("Razorpay Checkout did not load correctly."));
            }
        };

        const handleError = () => {
            checkoutLoader = null;
            reject(
                new Error(
                    "Unable to load Razorpay Checkout. Check your internet connection and try again."
                )
            );
        };

        existingScript?.remove();
        script.addEventListener("load", handleLoad, { once: true });
        script.addEventListener("error", handleError, { once: true });
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        document.body.appendChild(script);
    });

    return checkoutLoader;
};

export const getPaymentErrorMessage = (error) => {
    return (
        error?.response?.data?.message ||
        error?.message ||
        "Unable to complete the payment. Please try again."
    );
};

export const startRazorpayDonation = async ({
    amount,
    donorLogin,
    donationType,
    donationId,
    description = "Donation"
}) => {
    await loadRazorpayCheckout();

    const { data } = await api.post(
        "/api/payment/create-order",
        {
            amount,
            donorLogin,
            donationType,
            donationId
        }
    );

    if (!data?.success || !data?.keyId || !data?.order?.id) {
        throw new Error("The server returned an invalid Razorpay order.");
    }

    return new Promise((resolve, reject) => {
        let paymentSubmitted = false;
        let paymentFailure;

        const checkout = new window.Razorpay({
            key: data.keyId,
            amount: data.order.amount,
            currency: data.order.currency,
            name: "HopeBridge",
            description,
            order_id: data.order.id,
            prefill: {
                name: donorLogin
            },
            notes: {
                donationType,
                donationId,
                donorLogin
            },
            theme: {
                color: "#B4233A"
            },
            modal: {
                ondismiss: () => {
                    if (!paymentSubmitted) {
                        if (paymentFailure) {
                            reject(paymentFailure);
                        } else {
                            const error = new Error("Payment was cancelled.");
                            error.cancelled = true;
                            reject(error);
                        }
                    }
                }
            },
            handler: async (response) => {
                paymentSubmitted = true;

                try {
                    const verification = await api.post(
                        "/api/payment/verify-payment",
                        {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature
                        }
                    );

                    if (!verification.data?.success) {
                        throw new Error("Payment verification failed.");
                    }

                    resolve({
                        paymentId: response.razorpay_payment_id,
                        message: verification.data.message
                    });
                } catch (error) {
                    reject(error);
                }
            }
        });

        checkout.on("payment.failed", (response) => {
            paymentFailure = new Error(
                response?.error?.description ||
                    "Razorpay could not complete the payment."
            );
        });

        checkout.open();
    });
};
