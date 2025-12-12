// routes/results.routes.js
const router = require("express").Router();
const auth = require("../middlewares/auth");
const ctrl = require("../controllers/results.controller");

// Self-Assessment (Evaluatee)
router.post("/self", auth("evaluatee"), ctrl.createSelf);
router.get("/self", auth("evaluatee"), ctrl.listSelf);

// Evaluator Evaluation
router.post("/", auth("evaluator"), ctrl.create);
router.get("/", auth("evaluator"), ctrl.list);
router.put("/:id", auth("evaluator"), ctrl.update);
router.patch("/:id/submit", auth("evaluator"), ctrl.submit);

// Evaluatee View Results
router.get("/evaluatee/:id", auth("evaluatee"), ctrl.getEvaluateeResults);

module.exports = router;

