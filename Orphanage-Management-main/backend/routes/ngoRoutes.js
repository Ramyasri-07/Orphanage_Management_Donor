const express = require("express");

const createAuthController = require("../controllers/authController");
const NGO = require("../models/NGO");

const router = express.Router();
const auth = createAuthController({
    Model: NGO,
    accountLabel: "NGO",
    role: "ngo",
    phoneField: "phone",
    nameFields: [
        { name: "ngoName", label: "NGO name" },
        { name: "personName", label: "Contact person name" }
    ]
});

router.post("/signup", auth.signup);
router.post("/send-otp", auth.sendOtp);
router.post("/verify-otp", auth.verifyOtp);

module.exports = router;
