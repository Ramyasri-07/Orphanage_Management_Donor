const path = require("path");
const { put } = require("@vercel/blob");
const Child = require("../models/Child");
const Donor = require("../models/Donor");
const {
    isValidEmail,
    isValidPhone,
    normalizeEmail,
    normalizePhone,
    parseLogin,
    parsePositiveAmount
} = require("../utils/validation");

// ==========================================
// REGISTER CHILD
// ==========================================

const registerChild = async (req, res) => {
    try {
        const name = String(req.body.name || "").trim().replace(/\s+/g, " ");
        const phone = normalizePhone(req.body.phone);
        const email = normalizeEmail(req.body.email);
        const study = String(req.body.study || "").trim().replace(/\s+/g, " ");
        const amount = parsePositiveAmount(req.body.amount);
        const registrationDate = new Date(req.body.date);
        const login = parseLogin(req.body.registeredBy, "mobile");

        if (name.length < 2 || name.length > 80) {
            return res.status(400).json({ success: false, message: "Child name must contain between 2 and 80 characters." });
        }
        if (!isValidPhone(phone)) {
            return res.status(400).json({ success: false, message: "Mobile number must contain exactly 10 digits." });
        }
        if (!isValidEmail(email)) {
            return res.status(400).json({ success: false, message: "Enter a valid email address." });
        }
        if (study.length < 2 || study.length > 120) {
            return res.status(400).json({ success: false, message: "Education details must contain between 2 and 120 characters." });
        }
        if (!amount) {
            return res.status(400).json({ success: false, message: "Required amount must be at least ₹1." });
        }
        if (Number.isNaN(registrationDate.getTime()) || registrationDate > new Date()) {
            return res.status(400).json({ success: false, message: "Enter a valid registration date that is not in the future." });
        }
        if (!login) {
            return res.status(400).json({ success: false, message: "Sign in with a valid donor account." });
        }
        if (!req.file) {
            return res.status(400).json({ success: false, message: "Select a child profile image." });
        }

        const donor = await Donor.findOne(login.query).select("email");
        if (!donor) {
            return res.status(404).json({ success: false, message: "Donor account not found." });
        }

        const duplicate = await Child.findOne({ $or: [{ phone }, { email }] });
        if (duplicate) {
            return res.status(409).json({
                success: false,
                message: duplicate.phone === phone
                    ? "A child profile with this mobile number already exists."
                    : "A child profile with this email already exists."
            });
        }

        const image = await put(
            `child-images/${Date.now()}${path.extname(req.file.originalname)}`,
            req.file.buffer,
            {
                access: "public",
                addRandomSuffix: true,
                contentType: req.file.mimetype
            }
        );

        const child = await Child.create({
            name,
            phone,
            email,
            registeredBy: donor.email,
            study,
            amount,
            date: registrationDate,
            image: image.url,
            status: "Pending"
        });

        return res.status(201).json({
            success: true,
            message: "Child profile submitted successfully and is waiting for administrator review.",
            child
        });
    } catch (error) {
        console.error("Child registration error:", error.message);
        return res.status(500).json({ success: false, message: "Unable to register the child profile." });
    }
};

// ==========================================
// DONOR DASHBOARD
// ONLY APPROVED CHILDREN
// ==========================================

const getAllChildren = async (req, res) => {

    try {

        const children = await Child.find({

            status: "Approved"

        }).sort({

            createdAt: -1

        });

        const finalChildren = [];

        for (const child of children) {

            const donatedAmount =
                child.donatedAmount || 0;

            const remainingAmount =
                child.amount - donatedAmount;

            // Remove fully funded child

            if (remainingAmount <= 0) continue;

            finalChildren.push({

                _id: child._id,

                name: child.name,

                phone: child.phone,

                email: child.email,

                study: child.study,

                image: child.image,

                date: child.date,

                targetAmount: child.amount,

                donatedAmount,

                remainingAmount,

                status: child.status,
                createdAt: child.createdAt

            });

        }

        res.json(finalChildren);

    }

    catch (error) {

        console.log(error);

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

// ==========================================
// GET SINGLE CHILD
// ==========================================

const getChildById = async (req, res) => {

    try {

        const child = await Child.findById(

            req.params.id

        );

        if (!child) {

            return res.status(404).json({

                success: false,

                message: "Child not found"

            });

        }

        res.json(child);

    }

    catch (error) {

        console.log(error);

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};// ==========================================
// ADMIN
// GET PENDING CHILDREN
// ==========================================

const getPendingChildren = async (req, res) => {

    try {

        const children = await Child.find({

            status: "Pending"

        }).sort({

            createdAt: -1

        });

        res.json({

            success: true,

            children

        });

    }

    catch (error) {

        console.log(error);

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

// ==========================================
// ADMIN
// GET APPROVED CHILDREN
// ==========================================

const getApprovedChildren = async (req, res) => {

    try {

        const children = await Child.find({

            status: "Approved"

        }).sort({

            approvedAt: -1

        });

        res.json({

            success: true,

            children

        });

    }

    catch (error) {

        console.log(error);

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

// ==========================================
// ADMIN
// GET REJECTED CHILDREN
// ==========================================

const getRejectedChildren = async (req, res) => {

    try {

        const children = await Child.find({

            status: "Rejected"

        }).sort({

            updatedAt: -1

        });

        res.json({

            success: true,

            children

        });

    }

    catch (error) {

        console.log(error);

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

// ==========================================
// ADMIN
// APPROVE CHILD
// ==========================================

const approveChild = async (req, res) => {

    try {

        const child = await Child.findById(

            req.params.id

        );

        if (!child) {

            return res.status(404).json({

                success: false,

                message: "Child not found"

            });

        }

        child.status = "Approved";

        child.approvedBy = req.admin.email;

        child.approvedAt = new Date();

        child.rejectionReason = "";

        await child.save();

        res.json({

            success: true,

            message: "Child Approved Successfully"

        });

    }

    catch (error) {

        console.log(error);

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

// ==========================================
// ADMIN
// REJECT CHILD
// ==========================================

const rejectChild = async (req, res) => {

    try {

        const { reason } = req.body;

        const child = await Child.findById(

            req.params.id

        );

        if (!child) {

            return res.status(404).json({

                success: false,

                message: "Child not found"

            });

        }

        child.status = "Rejected";

        child.approvedBy = req.admin.email;

        child.approvedAt = new Date();

        child.rejectionReason = reason || "No reason provided";

        await child.save();

        res.json({

            success: true,

            message: "Child Rejected Successfully"

        });

    }

    catch (error) {

        console.log(error);

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};
// ==========================================
// DONOR
// GET MY REGISTERED CHILDREN
// ==========================================

const getDonorChildrenStatus = async (req, res) => {

    try {

        const login = req.params.login;

        const children = await Child.find({

            registeredBy: login

        }).sort({

            createdAt: -1

        });

        res.json({

            success: true,

            children

        });

    }

    catch (error) {

        console.log(error);

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

// ==========================================
// DELETE CHILD
// ==========================================

const deleteChild = async (req, res) => {

    try {

        const child = await Child.findByIdAndDelete(

            req.params.id

        );

        if (!child) {

            return res.status(404).json({

                success: false,

                message: "Child not found"

            });

        }

        res.json({

            success: true,

            message: "Child Deleted Successfully"

        });

    }

    catch (error) {

        console.log(error);

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

// ==========================================
// UPDATE CHILD
// ==========================================

const updateChild = async (req, res) => {

    try {

        const child = await Child.findByIdAndUpdate(

            req.params.id,

            req.body,

            {

                new: true

            }

        );

        if (!child) {

            return res.status(404).json({

                success: false,

                message: "Child not found"

            });

        }

        res.json({

            success: true,

            message: "Child Updated Successfully",

            child

        });

    }

    catch (error) {

        console.log(error);

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};
// ==========================================
// GET CHILDREN REGISTERED BY DONOR
// ==========================================

const getMyChildren = async (req, res) => {

    try {

        const login = req.params.login;

        const children = await Child.find({

            registeredBy: login

        }).sort({

            createdAt: -1

        });

        res.json({

            success: true,

            children

        });

    }

    catch (error) {

        console.log(error);

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};  

// ==========================================
// EXPORTS
// ==========================================

module.exports = {

    registerChild,

    getAllChildren,

    getChildById,

    getPendingChildren,

    getApprovedChildren,

    getRejectedChildren,

    approveChild,

    rejectChild,

    getDonorChildrenStatus,

    deleteChild,

    updateChild,

    getMyChildren

};
