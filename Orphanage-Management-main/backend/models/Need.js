const mongoose = require("mongoose");

const needSchema = new mongoose.Schema(
{
    organizationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
        required: true
    },

    organizationName: {
        type: String,
        required: true
    },

    title: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 100
    },

    description: {
        type: String,
        required: true,
        trim: true,
        minlength: 20,
        maxlength: 500
    },

    category: {
        type: String,
        required: true,
        trim: true
    },
image: {

    type: String,

    default: ""

},
    targetAmount: {
        type: Number,
        required: true,
        min: 1
    },

    // NEW FIELD
    donatedAmount: {
        type: Number,
        default: 0,
        min: 0
    },

    deadline: {
        type: Date,
        required: true
    },
    status: {
    type: String,
    enum: ["Pending", "Approved", "Rejected"],
    default: "Pending"
},

approvedBy: String,

approvedAt: Date,

rejectionReason: {
    type: String,
    default: "",
    maxlength: 300
}
},

{
    timestamps: true
},
);

module.exports = mongoose.model("Need", needSchema);
