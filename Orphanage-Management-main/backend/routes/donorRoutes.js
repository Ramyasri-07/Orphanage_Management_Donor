const express = require("express");

const createAuthController = require("../controllers/authController");
const DonationDetail = require("../models/DonationDetail");
const Donor = require("../models/Donor");
const { parseLogin } = require("../utils/validation");

const router = express.Router();
const auth = createAuthController({
    Model: Donor,
    accountLabel: "donor",
    role: "donor",
    phoneField: "mobile",
    nameFields: [{ name: "name", label: "Name" }]
});

router.post("/signup", auth.signup);
router.post("/send-otp", auth.sendOtp);
router.post("/verify-otp", auth.verifyOtp);

router.get("/profile/:login", async (req, res) => {
    try {
        const login = parseLogin(req.params.login, "mobile");

        if (!login) {
            return res.status(400).json({
                success: false,
                message: "Invalid donor login."
            });
        }

        const donor = await Donor.findOne(login.query).select(
            "name email mobile createdAt"
        );

        if (!donor) {
            return res.status(404).json({
                success: false,
                message: "Donor not found."
            });
        }

        const history = await DonationDetail.find({
            donorLogin: donor.email
        }).sort({ createdAt: -1 });
        const totalAmount = history.reduce(
            (sum, donation) => sum + Number(donation.amount || 0),
            0
        );

        return res.json({
            success: true,
            donor,
            totalAmount,
            totalDonations: history.length,
            history
        });
    } catch (error) {
        console.error("Donor profile error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to load the donor profile."
        });
    }
});

module.exports = router;
