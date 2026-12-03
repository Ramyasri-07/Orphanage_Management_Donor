const mongoose = require("mongoose");

const paymentOrderSchema = new mongoose.Schema(
    {
        razorpayOrderId: {
            type: String,
            required: true,
            unique: true,
            index: true
        },
        razorpayPaymentId: {
            type: String,
            sparse: true,
            unique: true
        },
        amount: {
            type: Number,
            required: true
        },
        currency: {
            type: String,
            default: "INR"
        },
        donorLogin: {
            type: String,
            required: true
        },
        donationType: {
            type: String,
            required: true,
            enum: ["child", "need"]
        },
        donationId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },
        status: {
            type: String,
            enum: ["created", "processing", "verified", "failed"],
            default: "created"
        },
        failureReason: {
            type: String,
            default: null
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("PaymentOrder", paymentOrderSchema);
