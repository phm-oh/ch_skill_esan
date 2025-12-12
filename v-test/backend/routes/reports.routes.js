// routes/reports.routes.js
const router = require("express").Router();
const auth = require("../middlewares/auth");
const ctrl = require("../controllers/reports.controller");

// Admin Reports
router.get("/normalized", auth("admin"), ctrl.getNormalized);
router.get("/progress", auth("admin"), ctrl.getProgress);

module.exports = router;

