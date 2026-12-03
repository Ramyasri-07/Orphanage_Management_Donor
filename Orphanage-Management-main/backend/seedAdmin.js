require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("./models/Admin");
const { isValidEmail, normalizeEmail } = require("./utils/validation");

async function createAdmin() {
    const email = normalizeEmail(process.env.ADMIN_EMAIL);
    const password = String(process.env.ADMIN_PASSWORD || "");
    const name = String(process.env.ADMIN_NAME || "HopeBridge Administrator").trim();

    if (!process.env.MONGO_URI || !isValidEmail(email) || password.length < 10) {
        throw new Error(
            "Set MONGO_URI, a valid ADMIN_EMAIL, and an ADMIN_PASSWORD of at least 10 characters."
        );
    }

    await mongoose.connect(process.env.MONGO_URI);
    const existingAdmin = await Admin.findOne({ email });

    if (existingAdmin) {
        console.log(`Administrator ${email} already exists.`);
        return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    await Admin.create({ name, email, password: hashedPassword, role: "admin" });
    console.log(`Administrator ${email} created successfully.`);
}

createAdmin()
    .catch((error) => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });
