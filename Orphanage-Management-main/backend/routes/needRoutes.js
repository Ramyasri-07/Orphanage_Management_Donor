const express = require("express");

const router = express.Router();
const adminAuth = require("../middleware/adminAuth");

const {

    createNeed,

    getOrganizationNeeds,

    getAllNeeds,

    getPendingNeeds,

    getApprovedNeeds,

    getRejectedNeeds,

    approveNeed,

    rejectNeed,

    deleteNeed,

    updateNeed,

    getNeedById

} = require("../controllers/needController");

// =======================================
// ORPHANAGE ROUTES
// =======================================

// Create Need

router.post(

    "/create",

    createNeed

);

// Logged-in Orphanage Needs

router.get(

    "/orphanage/:login",

    getOrganizationNeeds

);

// Donor Dashboard

router.get(

    "/all",

    getAllNeeds

);

// =======================================
// ADMIN ROUTES
// =======================================

// Pending Needs

router.get(

    "/admin/pending",

    adminAuth,

    getPendingNeeds

);

// Approved Needs

router.get(

    "/admin/approved",

    adminAuth,

    getApprovedNeeds

);

// Rejected Needs

router.get(

    "/admin/rejected",

    adminAuth,

    getRejectedNeeds

);

// Approve Need

router.put(

    "/admin/approve/:id",

    adminAuth,

    approveNeed

);

// Reject Need

router.put(

    "/admin/reject/:id",

    adminAuth,

    rejectNeed

);

// Delete Need

router.delete(

    "/admin/delete/:id",

    adminAuth,

    deleteNeed

);

// Update Need

router.put(

    "/admin/update/:id",

    adminAuth,

    updateNeed

);
router.get(

    "/:id",

    getNeedById

);

module.exports = router;
