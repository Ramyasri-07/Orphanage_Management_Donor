const express = require("express");

const router = express.Router();

const upload = require("../config/multer");

const adminAuth = require("../middleware/adminAuth");

const {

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

} = require("../controllers/childController");

// ========================================
// DONOR ROUTES
// ========================================

// Register Child

router.post(

    "/register",

    upload.single("image"),

    registerChild

);

// Approved Children (Donor Dashboard)

router.get(

    "/all",

    getAllChildren

);

// Donor's Own Registered Children

router.get(

    "/donor/:login",

    getDonorChildrenStatus

);
// ========================================
// GET CHILDREN REGISTERED BY LOGGED-IN DONOR
// ========================================

router.get(

    "/mychildren/:login",

    getMyChildren

);

// Get Single Child

router.get(

    "/:id",

    getChildById

);

// ========================================
// ADMIN ROUTES
// ========================================

// Pending Children

router.get(

    "/admin/pending",

    adminAuth,

    getPendingChildren

);

// Approved Children

router.get(

    "/admin/approved",

    adminAuth,

    getApprovedChildren

);

// Rejected Children

router.get(

    "/admin/rejected",

    adminAuth,

    getRejectedChildren

);

// Approve Child

router.put(

    "/admin/approve/:id",

    adminAuth,

    approveChild

);

// Reject Child

router.put(

    "/admin/reject/:id",

    adminAuth,

    rejectChild

);

// Delete Child

router.delete(

    "/admin/delete/:id",

    adminAuth,

    deleteChild

);

// Update Child

router.put(

    "/admin/update/:id",

    adminAuth,

    updateChild

);



module.exports = router;