const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const fs = require("fs");

dotenv.config();

const donorRoutes = require("./routes/donorRoutes");
const orphanageRoutes = require("./routes/OrphanageRoutes");
const ngoRoutes = require("./routes/ngoRoutes");
const childRoutes = require("./routes/childRoutes");
const needRoutes = require("./routes/needRoutes");
const donationRoutes = require("./routes/donationRoutes");
const adminRoutes = require("./routes/adminRoutes"); // NEW
const paymentRoutes = require("./routes/paymentRoutes");

const app = express();
let databaseConnectionPromise;

const connectDatabase = async () => {
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is required.");
    }

    if (mongoose.connection.readyState === 1) {
        return;
    }

    if (!databaseConnectionPromise) {
        databaseConnectionPromise = mongoose.connect(process.env.MONGO_URI).catch((error) => {
            databaseConnectionPromise = null;
            throw error;
        });
    }

    await databaseConnectionPromise;
};

mongoose.connection.on("disconnected", () => {
    databaseConnectionPromise = null;
});

// =========================
// MIDDLEWARE
// =========================

const allowedOrigins = String(process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: allowedOrigins.length
        ? (origin, callback) => callback(null, !origin || allowedOrigins.includes(origin))
        : true
}));
app.use(express.json({ limit: "1mb" }));

app.use("/api", async (req, res, next) => {
    await connectDatabase();
    next();
});

app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

// =========================
// ROUTES
// =========================

app.use("/api/donor", donorRoutes);

app.use("/api/orphanage", orphanageRoutes);

app.use("/api/ngo", ngoRoutes);

app.use("/api/needs", needRoutes);

app.use("/api/child", childRoutes);

app.use("/api/donation", donationRoutes);

// NEW ADMIN ROUTES

app.use("/api/admin", adminRoutes);

app.use("/api/payment", paymentRoutes);

app.get("/api/health", (req, res) => {
    res.json({ success: true, service: "HopeBridge API" });
});

app.use((error, req, res, next) => {
    if (!error) return next();

    const isUploadError = error.name === "MulterError" || error.message?.includes("images are allowed");
    return res.status(isUploadError ? 400 : 500).json({
        success: false,
        message: isUploadError ? error.message : "The server could not complete this request."
    });
});

const frontendBuild = path.join(__dirname, "..", "frontend", "build");
if (process.env.NODE_ENV === "production" && fs.existsSync(frontendBuild)) {
    app.use(express.static(frontendBuild));
    app.get(/^(?!\/api|\/uploads).*/, (req, res) => {
        res.sendFile(path.join(frontendBuild, "index.html"));
    });
}

// =========================
// SERVER
// =========================

const port = Number(process.env.PORT) || 5000;

const startServer = async () => {
    await connectDatabase();
    console.log("MongoDB Connected");

    return app.listen(port, () => {
        console.log(`Server Running on port ${port}`);
    });
};

if (require.main === module) {
    startServer().catch((error) => {
        console.error("Server startup failed:", error.message);
        process.exitCode = 1;
    });
}

module.exports = app;
module.exports.startServer = startServer;
