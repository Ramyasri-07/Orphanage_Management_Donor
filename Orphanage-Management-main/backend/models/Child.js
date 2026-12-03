const mongoose = require("mongoose");

const childSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
        phone: { type: String, required: true, unique: true, trim: true, match: /^\d{10}$/ },
        email: { type: String, required: true, unique: true, trim: true, lowercase: true },
        study: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
        image: { type: String, default: "" },
        amount: { type: Number, required: true, min: 1 },
        date: { type: Date, required: true },
        donatedAmount: { type: Number, default: 0, min: 0 },
        status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
        registeredBy: { type: String, required: true, trim: true, lowercase: true },
        approvedBy: String,
        approvedAt: Date,
        rejectionReason: { type: String, default: "", maxlength: 300 }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Child", childSchema);
