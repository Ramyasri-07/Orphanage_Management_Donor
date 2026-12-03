const Donation = require("../models/Donation");
const DonationDetail = require("../models/DonationDetail");
const Need = require("../models/Need");
const Child = require("../models/Child");

// =====================================
// DONATE TO ORGANIZATION NEED
// =====================================
const donateNeed = async (req, res) => {
    try {

        const {
            amount,
            paymentMethod,
            transactionId,
            needId,
            donorLogin
        } = req.body;

        if (!amount || !paymentMethod || !transactionId || !needId || !donorLogin) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        const need = await Need.findById(needId);

        if (!need) {
            return res.status(404).json({
                success: false,
                message: "Need not found."
            });
        }

        const donateAmount = Number(amount);

        if (donateAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid amount."
            });
        }

        if (donateAmount > need.targetAmount) {
            return res.status(400).json({
                success: false,
                message: "Amount exceeds remaining target."
            });
        }

        const donation = new Donation({
            amount: donateAmount,
            paymentMethod,
            transactionId,
            needId,
            donorLogin
        });

        await donation.save();

        const donationDetail = new DonationDetail({
            donorLogin,
            amount: donateAmount,
            paymentMethod,
            transactionId,
            type: "organization_need",
            needId
        });

        await donationDetail.save();

        need.donatedAmount = (need.donatedAmount || 0) + donateAmount;

const remainingAmount = need.targetAmount - need.donatedAmount;

if (remainingAmount <= 0) {
    await Need.findByIdAndDelete(need._id);
} else {
    await need.save();
}
        res.json({
            success: true,
            message: "Donation Successful"
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

// =====================================
// DONATE TO CHILD
// =====================================
const donateChild = async (req, res) => {

    try {

        const {
            amount,
            paymentMethod,
            transactionId,
            childId,
            donorLogin
        } = req.body;

        if (!amount || !paymentMethod || !transactionId || !childId || !donorLogin) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        const child = await Child.findById(childId);

        if (!child) {
            return res.status(404).json({
                success: false,
                message: "Child not found."
            });
        }

        const donateAmount = Number(amount);

        if (donateAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid amount."
            });
        }

        if (donateAmount > child.amount) {
            return res.status(400).json({
                success: false,
                message: "Amount exceeds remaining requirement."
            });
        }

        const donation = new Donation({
            amount: donateAmount,
            paymentMethod,
            transactionId,
            donorLogin,
            childId
        });

        await donation.save();

        const donationDetail = new DonationDetail({
            donorLogin,
            amount: donateAmount,
            paymentMethod,
            transactionId,
            type: "child_registration",
            childId
        });

        await donationDetail.save();

        child.donatedAmount = (child.donatedAmount || 0) + donateAmount;

const remainingAmount =
    child.amount - child.donatedAmount;

if (remainingAmount <= 0) {

    await Child.findByIdAndDelete(child._id);

} else {

    await child.save();

}

        res.json({
            success: true,
            message: "Donation Successful"
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

// =====================================
// GET DONATION HISTORY
// =====================================
const getDonationHistory = async (req, res) => {

    try {

        const { login } = req.params;

        const history = await DonationDetail.find({
            donorLogin: login
        }).sort({ createdAt: -1 });

        res.json({
            success: true,
            history
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

module.exports = {
    donateNeed,
    donateChild,
    getDonationHistory
};