const db = require("../db/knex");

exports.list = async (req, res, next) => {
  try {
    const { period_id, evaluator_id, evaluatee_id } = req.query || {};
    let q = db("assignments")
      .leftJoin("users as evaluatee", "assignments.evaluatee_id", "evaluatee.id")
      .leftJoin("users as evaluator", "assignments.evaluator_id", "evaluator.id")
      .select(
        "assignments.*",
        "evaluatee.name_th as evaluatee_name",
        "evaluatee.email as evaluatee_email",
        "evaluator.name_th as evaluator_name",
        "evaluator.email as evaluator_email"
      );
    if (period_id) q = q.where({ "assignments.period_id": Number(period_id) });
    if (evaluator_id) q = q.where({ "assignments.evaluator_id": Number(evaluator_id) });
    if (evaluatee_id) q = q.where({ "assignments.evaluatee_id": Number(evaluatee_id) });
    const rows = await q;
    res.json({ success: true, data: rows });
  } catch (e) {
    next(e);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { period_id, evaluator_id, evaluatee_id } = req.body;
    if (!period_id || !evaluator_id || !evaluatee_id) {
      return res
        .status(400)
        .json({ success: false, message: "missing fields" });
    }
    const exists = await db("assignments")
      .where({ period_id, evaluator_id, evaluatee_id })
      .first();
    if (exists)
      return res
        .status(409)
        .json({ success: false, message: "duplicate assignment" });

    const [id] = await db("assignments").insert({
      period_id,
      evaluator_id,
      evaluatee_id,
    });
    res.status(201).json({ success: true, id });
  } catch (e) {
    next(e);
  }
};
