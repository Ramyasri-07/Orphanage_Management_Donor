const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema({
    amount: {
        type: Number,
        required: true
    },

    paymentMethod: {
        type: String,
        required: true
    },

    transactionId: {
        type: String,
        required: true,
        unique: true
    },

    razorpayOrderId: {
        type: String,
        default: null
    },

    razorpayPaymentId: {
        type: String,
        default: null
    },

    razorpaySignature: {
        type: String,
        default: null
    },

    paymentStatus: {
        type: String,
        enum: ["created", "success", "failed"],
        default: "created"
    },

    needId: {
        type: String,
        default: null
    },

    childId: {
        type: String,
        default: null
    },

    donorLogin: {
        type: String,
        default: null
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Donation", donationSchema);