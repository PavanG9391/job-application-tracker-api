const express = require('express');
const router = express.Router();

const {getAllApplications,getApplicationById, getStats, createApplication,updateApplication,deleteApplication} = require("../controllers/applications.controller");

// Get all applications
router.get("/",getAllApplications)

//Get applications by status
router.get("/stats",getStats)
//Get single  application by Id
router.get("/:id",getApplicationById)
// create new application
router.post("/",createApplication)
// Update application by Id
router.put("/:id", updateApplication)

// Delete application by Id
router.delete("/:id", deleteApplication)

module.exports = router;
