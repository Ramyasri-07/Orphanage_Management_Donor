const mongoose = require("mongoose");

const donationDetailSchema = new mongoose.Schema(
  {
    donorLogin: { type: String, required: true, index: true },
    amount: { type: Number, required: true },
    paymentMethod: { type: String, required: true },
    transactionId: { type: String, required: true, unique: true },

    // ties donation to either an organization need or child registration
    type: {
      type: String,
      required: true,
      enum: ["organization_need", "child_registration"]
    },

    // for organization_need
    needId: { type: String, default: null },

    // for child_registration
    childId: { type: String, default: null }
  },
  { timestamps: true }
);

module.exports = mongoose.model("DonationDetail", donationDetailSchema);

