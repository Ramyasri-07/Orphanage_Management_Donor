const crypto = require("crypto");
const mongoose = require("mongoose");

const getRazorpay = require("../config/razorpay");
const Child = require("../models/Child");
const Donation = require("../models/Donation");
const DonationDetail = require("../models/DonationDetail");
const Donor = require("../models/Donor");
const Need = require("../models/Need");
const PaymentOrder = require("../models/PaymentOrder");
const { parseLogin } = require("../utils/validation");

const TARGETS = {
    child: {
        Model: Child,
        targetField: "amount",
        detailType: "child_registration",
        referenceField: "childId"
    },
    need: {
        Model: Need,
        targetField: "targetAmount",
        detailType: "organization_need",
        referenceField: "needId"
    }
};

const normalizeAmount = (value) => {
    const amount = Number(value);

    if (!Number.isFinite(amount) || amount <= 0) {
        return null;
    }

    const amountInPaise = Math.round(amount * 100);

    if (amountInPaise < 100 || !Number.isSafeInteger(amountInPaise)) {
        return null;
    }

    return {
        amount: amountInPaise / 100,
        amountInPaise
    };
};

const getGatewayMessage = (error, fallback) => {
    return error?.error?.description || error?.description || fallback;
};

const createOrder = async (req, res) => {
    try {
        const { amount: rawAmount, donorLogin, donationType, donationId } = req.body;
        const normalizedAmount = normalizeAmount(rawAmount);
        const targetConfig = TARGETS[donationType];
        const donorLookup = parseLogin(donorLogin, "mobile");

        if (!normalizedAmount) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid donation amount of at least ₹1."
            });
        }

        if (!donorLookup) {
            return res.status(400).json({
                success: false,
                message: "Please sign in as a donor before making a payment."
            });
        }

        if (!targetConfig || !mongoose.isValidObjectId(donationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid donation target."
            });
        }

        const donor = await Donor.findOne(donorLookup.query).select("email");
        if (!donor) {
            return res.status(404).json({
                success: false,
                message: "The signed-in donor account could not be found."
            });
        }

        const target = await targetConfig.Model.findOne({
            _id: donationId,
            status: "Approved"
        });

        if (!target) {
            return res.status(404).json({
                success: false,
                message: "This donation target is no longer available."
            });
        }

        const remainingAmount = Math.max(
            0,
            Number(target[targetConfig.targetField]) -
                Number(target.donatedAmount || 0)
        );

        if (normalizedAmount.amount > remainingAmount) {
            return res.status(400).json({
                success: false,
                message: `The maximum amount you can donate is ₹${remainingAmount}.`
            });
        }

        const razorpay = getRazorpay();
        const order = await razorpay.orders.create({
            amount: normalizedAmount.amountInPaise,
            currency: "INR",
            receipt: `hope_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`,
            notes: {
                donationType,
                donationId: String(donationId),
                donorLogin: donor.email
            }
        });

        await PaymentOrder.create({
            razorpayOrderId: order.id,
            amount: normalizedAmount.amount,
            currency: order.currency,
            donorLogin: donor.email,
            donationType,
            donationId
        });

        return res.status(201).json({
            success: true,
            keyId: process.env.RAZORPAY_KEY_ID.trim(),
            order: {
                id: order.id,
                amount: order.amount,
                currency: order.currency
            }
        });
    } catch (error) {
        console.error("Razorpay order error:", error?.message || error);

        const isConfigurationError = error?.message?.startsWith(
            "Razorpay is not configured"
        );

        return res.status(isConfigurationError ? 503 : 502).json({
            success: false,
            message: getGatewayMessage(
                error,
                isConfigurationError
                    ? error.message
                    : "Unable to create the payment order. Please try again."
            )
        });
    }
};

const signaturesMatch = (orderId, paymentId, receivedSignature) => {
    const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET.trim())
        .update(`${orderId}|${paymentId}`)
        .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(receivedSignature, "hex");

    return (
        expectedBuffer.length === receivedBuffer.length &&
        crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    );
};

const updateDonationTarget = async (paymentOrder) => {
    const targetConfig = TARGETS[paymentOrder.donationType];
    const targetPath = `$${targetConfig.targetField}`;
    const amount = paymentOrder.amount;

    return targetConfig.Model.findOneAndUpdate(
        {
            _id: paymentOrder.donationId,
            status: "Approved",
            $expr: {
                $gte: [
                    {
                        $subtract: [
                            targetPath,
                            { $ifNull: ["$donatedAmount", 0] }
                        ]
                    },
                    amount
                ]
            }
        },
        { $inc: { donatedAmount: amount } },
        { new: true }
    );
};

const rollBackDonationTarget = async (paymentOrder) => {
    const { Model } = TARGETS[paymentOrder.donationType];

    await Model.updateOne(
        { _id: paymentOrder.donationId },
        { $inc: { donatedAmount: -paymentOrder.amount } }
    );
};

const verifyPayment = async (req, res) => {
    const {
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: signature
    } = req.body;

    if (
        typeof orderId !== "string" ||
        typeof paymentId !== "string" ||
        typeof signature !== "string" ||
        !orderId ||
        !paymentId ||
        !/^[a-f0-9]{64}$/i.test(signature)
    ) {
        return res.status(400).json({
            success: false,
            message: "Incomplete or invalid payment verification details."
        });
    }

    let paymentOrder;
    let targetUpdated = false;
    let verificationClaimed = false;

    try {
        getRazorpay();

        paymentOrder = await PaymentOrder.findOne({
            razorpayOrderId: orderId
        });

        if (!paymentOrder) {
            return res.status(404).json({
                success: false,
                message: "Payment order not found."
            });
        }

        if (paymentOrder.status === "verified") {
            if (paymentOrder.razorpayPaymentId !== paymentId) {
                return res.status(409).json({
                    success: false,
                    message: "This order is already linked to another payment."
                });
            }

            return res.json({
                success: true,
                message: "Payment was already verified.",
                paymentId
            });
        }

        if (!signaturesMatch(paymentOrder.razorpayOrderId, paymentId, signature)) {
            return res.status(400).json({
                success: false,
                message: "Payment signature verification failed."
            });
        }

        const razorpay = getRazorpay();
        let payment = await razorpay.payments.fetch(paymentId);
        const expectedAmount = Math.round(paymentOrder.amount * 100);

        if (
            payment.order_id !== paymentOrder.razorpayOrderId ||
            Number(payment.amount) !== expectedAmount ||
            payment.currency !== paymentOrder.currency
        ) {
            return res.status(400).json({
                success: false,
                message: "The payment details do not match the created order."
            });
        }

        if (payment.status === "authorized") {
            try {
                payment = await razorpay.payments.capture(
                    paymentId,
                    expectedAmount,
                    paymentOrder.currency
                );
            } catch (captureError) {
                payment = await razorpay.payments.fetch(paymentId);

                if (payment.status !== "captured") {
                    throw captureError;
                }
            }
        }

        if (payment.status !== "captured") {
            return res.status(409).json({
                success: false,
                message: `Payment is ${payment.status}. It must be captured before the donation is recorded.`
            });
        }

        const staleProcessingCutoff = new Date(Date.now() - 5 * 60 * 1000);
        const claimedOrder = await PaymentOrder.findOneAndUpdate(
            {
                _id: paymentOrder._id,
                $or: [
                    { status: "created" },
                    { status: "failed" },
                    {
                        status: "processing",
                        updatedAt: { $lt: staleProcessingCutoff }
                    }
                ],
                $and: [
                    {
                        $or: [
                            { razorpayPaymentId: null },
                            { razorpayPaymentId: paymentId }
                        ]
                    }
                ]
            },
            {
                $set: {
                    status: "processing",
                    razorpayPaymentId: paymentId,
                    failureReason: null
                }
            },
            { new: true }
        );

        if (!claimedOrder) {
            const latestOrder = await PaymentOrder.findById(paymentOrder._id);

            if (
                latestOrder?.status === "verified" &&
                latestOrder.razorpayPaymentId === paymentId
            ) {
                return res.json({
                    success: true,
                    message: "Payment was already verified.",
                    paymentId
                });
            }

            return res.status(409).json({
                success: false,
                message:
                    "Payment verification is already in progress. Please try again in a moment."
            });
        }

        paymentOrder = claimedOrder;
        verificationClaimed = true;

        const alreadyRecorded = await Donation.findOne({
            transactionId: paymentId
        });

        if (alreadyRecorded) {
            paymentOrder.status = "verified";
            paymentOrder.razorpayPaymentId = paymentId;
            paymentOrder.failureReason = null;
            await paymentOrder.save();

            return res.json({
                success: true,
                message: "Payment was already verified.",
                paymentId
            });
        }

        const updatedTarget = await updateDonationTarget(paymentOrder);

        if (!updatedTarget) {
            paymentOrder.status = "failed";
            paymentOrder.failureReason = "Donation target is no longer available.";
            await paymentOrder.save();

            return res.status(409).json({
                success: false,
                message:
                    "The donation target was completed before this payment was recorded. Please contact support with your payment ID."
            });
        }

        targetUpdated = true;

        const targetConfig = TARGETS[paymentOrder.donationType];
        const reference = {
            [targetConfig.referenceField]: String(paymentOrder.donationId)
        };
        const paymentMethod = `Razorpay ${payment.method || "online"}`;

        await Donation.create({
            amount: paymentOrder.amount,
            paymentMethod,
            transactionId: paymentId,
            razorpayOrderId: paymentOrder.razorpayOrderId,
            razorpayPaymentId: paymentId,
            razorpaySignature: signature,
            paymentStatus: "success",
            donorLogin: paymentOrder.donorLogin,
            ...reference
        });

        await DonationDetail.create({
            donorLogin: paymentOrder.donorLogin,
            amount: paymentOrder.amount,
            paymentMethod,
            transactionId: paymentId,
            type: targetConfig.detailType,
            ...reference
        });

        paymentOrder.status = "verified";
        paymentOrder.razorpayPaymentId = paymentId;
        paymentOrder.failureReason = null;
        await paymentOrder.save();

        return res.json({
            success: true,
            message: "Payment verified and donation recorded.",
            paymentId
        });
    } catch (error) {
        let rollbackSucceeded = !targetUpdated;

        if (targetUpdated && paymentOrder) {
            try {
                await rollBackDonationTarget(paymentOrder);
                await Donation.deleteOne({ transactionId: paymentId });
                await DonationDetail.deleteOne({ transactionId: paymentId });
                rollbackSucceeded = true;
            } catch (rollbackError) {
                console.error(
                    "Payment rollback error:",
                    rollbackError?.message || rollbackError
                );
            }
        }

        if (verificationClaimed && paymentOrder) {
            try {
                await PaymentOrder.updateOne(
                    { _id: paymentOrder._id, status: "processing" },
                    {
                        $set: {
                            status: rollbackSucceeded ? "created" : "failed",
                            failureReason:
                                error?.message || "Payment verification failed."
                        }
                    }
                );
            } catch (statusError) {
                console.error(
                    "Payment status reset error:",
                    statusError?.message || statusError
                );
            }
        }

        console.error("Razorpay verification error:", error?.message || error);

        return res.status(502).json({
            success: false,
            message: getGatewayMessage(
                error,
                "Unable to verify the payment. Please try again using the same payment ID."
            )
        });
    }
};

module.exports = {
    createOrder,
    verifyPayment
};
