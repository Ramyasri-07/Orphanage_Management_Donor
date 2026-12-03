const express = require("express");

const router = express.Router();

const {
    getDonationHistory
} = require("../controllers/donationController");

const paymentRequired = (req, res) => {
    return res.status(410).json({
        success: false,
        message: "Start donations through the secure Razorpay checkout."
    });
};

// ======================================
// DONATE TO ORGANIZATION NEED
// ======================================
router.post(

    "/need",

    paymentRequired

);


// ======================================
// DONATE TO CHILD
// ======================================
router.post(

    "/child",

    paymentRequired

);


// ======================================
// GET DONATION HISTORY OF A DONOR
// ======================================
router.get(

    "/history/:login",

    getDonationHistory

);


module.exports = router;
