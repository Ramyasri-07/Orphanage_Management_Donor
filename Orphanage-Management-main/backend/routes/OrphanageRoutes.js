const express = require("express");

const createAuthController = require("../controllers/authController");
const Organization = require("../models/Organization");

const router = express.Router();
const auth = createAuthController({
    Model: Organization,
    accountLabel: "orphanage",
    role: "orphanage",
    phoneField: "phone",
    nameFields: [
        { name: "orphanageName", label: "Orphanage name" },
        { name: "personName", label: "Contact person name" }
    ]
});

router.post("/signup", auth.signup);
router.post("/send-otp", auth.sendOtp);
router.post("/verify-otp", auth.verifyOtp);

module.exports = router;
