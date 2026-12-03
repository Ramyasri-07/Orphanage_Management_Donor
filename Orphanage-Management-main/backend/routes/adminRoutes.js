const express = require("express");

const router = express.Router();

const adminAuth = require("../middleware/adminAuth");

const {

    login,

    getDashboardStats,

    getPendingNeeds,

    approveNeed,

    rejectNeed,

    getPendingChildren,

    approveChild,

    rejectChild,

    getNeedsByStatus,

    getChildrenByStatus

} = require("../controllers/adminController");

// =======================================
// ADMIN LOGIN
// =======================================

router.post(

    "/login",

    login

);

// =======================================
// DASHBOARD
// =======================================

router.get(

    "/dashboard",

    adminAuth,

    getDashboardStats

);
// =======================================
// GET PENDING NEEDS
// =======================================

router.get(

    "/pending-needs",

    adminAuth,

    getPendingNeeds

);

// =======================================
// APPROVE NEED
// =======================================

router.put(

    "/approve-need/:id",

    adminAuth,

    approveNeed

);

// =======================================
// REJECT NEED
// =======================================

router.put(

    "/reject-need/:id",

    adminAuth,

    rejectNeed

);
// =======================================
// GET PENDING CHILDREN
// =======================================

router.get(

    "/pending-children",

    adminAuth,

    getPendingChildren

);

// =======================================
// APPROVE CHILD
// =======================================

router.put(

    "/approve-child/:id",

    adminAuth,

    approveChild

);

// =======================================
// REJECT CHILD
// =======================================

router.put(

    "/reject-child/:id",

    adminAuth,

    rejectChild

);
// =======================================
// NEEDS BY STATUS
// =======================================

router.get(

    "/needs/:status",

    adminAuth,

    getNeedsByStatus

);

// =======================================
// CHILDREN BY STATUS
// =======================================

router.get(

    "/children/:status",

    adminAuth,

    getChildrenByStatus

);

module.exports = router;