// controllers/results.controller.js
// สำหรับ Self-Assessment (evaluatee ประเมินตัวเอง)

const db = require("../db/knex");
const asgRepo = require("../repositories/assignments");

/**
 * POST /api/results/self
 * Evaluatee ประเมินตัวเอง
 * body: { period_id, topic_id, indicator_id, score?, value_yes_no?, notes? }
 * 201: { success:true, data:{ id, ... } }
 * 400: ข้อมูลไม่ครบ หรือ evaluatee ไม่ได้ถูก assign
 */
exports.createSelf = async (req, res, next) => {
  try {
    const evaluatee_id = Number(req.user?.id);
    if (!evaluatee_id) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { period_id, indicator_id, score, value_yes_no, notes } = req.body || {};

    // 1) ตรวจสอบข้อมูลที่จำเป็น
    if (!period_id || !indicator_id) {
      return res
        .status(400)
        .json({ success: false, message: "period_id, indicator_id required" });
    }

    // 2) ตรวจสอบว่า evaluatee ถูก assign ใน period หรือไม่
    const okAssign = await asgRepo.hasEvaluateeInPeriod({
      period_id: Number(period_id),
      evaluatee_id,
    });
    if (!okAssign) {
      return res
        .status(403)
        .json({ success: false, message: "You are not assigned in this period" });
    }

    // 3) ตรวจสอบว่า indicator มีอยู่จริงและดึง topic_id
    const indicator = await db("indicators")
      .where({ id: Number(indicator_id), active: 1 })
      .first();
    if (!indicator) {
      return res.status(404).json({ success: false, message: "Indicator not found" });
    }

    const topic_id = indicator.topic_id;

    // 5) ตรวจสอบว่า score หรือ value_yes_no ต้องมีอย่างน้อย 1 ตัว
    if (score == null && value_yes_no == null) {
      return res
        .status(400)
        .json({ success: false, message: "score or value_yes_no required" });
    }

    // 6) สำหรับ self-assessment: evaluator_id = evaluatee_id (ประเมินตัวเอง)
    const evaluator_id = evaluatee_id;

    // 7) ตรวจสอบว่ามี result อยู่แล้วหรือไม่ (upsert)
    const existing = await db("evaluation_results")
      .where({
        period_id: Number(period_id),
        evaluatee_id,
        evaluator_id,
        topic_id,
        indicator_id: Number(indicator_id),
      })
      .first();

    let result;
    if (existing) {
      // Update existing
      await db("evaluation_results").where({ id: existing.id }).update({
        score: score != null ? Number(score) : null,
        value_yes_no: value_yes_no != null ? Number(value_yes_no) : null,
        notes: notes || null,
      });
      result = await db("evaluation_results").where({ id: existing.id }).first();
    } else {
      // Create new
      const [id] = await db("evaluation_results").insert({
        period_id: Number(period_id),
        evaluatee_id,
        evaluator_id,
        topic_id,
        indicator_id: Number(indicator_id),
        score: score != null ? Number(score) : null,
        value_yes_no: value_yes_no != null ? Number(value_yes_no) : null,
        notes: notes || null,
        status: "draft",
      });
      result = await db("evaluation_results").where({ id }).first();
    }

    res.status(201).json({ success: true, data: result });
  } catch (e) {
    next(e);
  }
};

/**
 * GET /api/results/self
 * Evaluatee ดูผลการประเมินตัวเอง
 * query: period_id? (optional)
 * 200: { success:true, data:[...] }
 */
exports.listSelf = async (req, res, next) => {
  try {
    const evaluatee_id = Number(req.user?.id);
    if (!evaluatee_id) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { period_id } = req.query || {};

    // สำหรับ self-assessment: evaluator_id = evaluatee_id
    let q = db("evaluation_results")
      .where({ evaluatee_id, evaluator_id: evaluatee_id })
      .orderBy("id", "desc");

    if (period_id) {
      q = q.andWhere({ period_id: Number(period_id) });
    }

    const rows = await q;
    res.json({ success: true, data: rows });
  } catch (e) {
    next(e);
  }
};

/**
 * POST /api/results
 * Evaluator ประเมิน evaluatee
 * body: { period_id, evaluatee_id, indicator_id, score?, value_yes_no?, notes? }
 * 201: { success:true, data:{ id, ... } }
 * 400: ข้อมูลไม่ครบ หรือ evaluator ไม่ได้ถูก assign
 */
exports.create = async (req, res, next) => {
  try {
    const evaluator_id = Number(req.user?.id);
    if (!evaluator_id) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { period_id, evaluatee_id, indicator_id, score, value_yes_no, notes } = req.body || {};

    // 1) ตรวจสอบข้อมูลที่จำเป็น
    if (!period_id || !evaluatee_id || !indicator_id) {
      return res
        .status(400)
        .json({ success: false, message: "period_id, evaluatee_id, indicator_id required" });
    }

    // 2) ตรวจสอบว่า evaluator ถูก assign ให้ evaluatee ใน period หรือไม่
    const okPair = await asgRepo.hasPairInPeriod({
      period_id: Number(period_id),
      evaluator_id,
      evaluatee_id: Number(evaluatee_id),
    });
    if (!okPair) {
      return res
        .status(403)
        .json({ success: false, message: "You are not assigned to evaluate this evaluatee in this period" });
    }

    // 3) ตรวจสอบว่า indicator มีอยู่จริงและดึง topic_id
    const indicator = await db("indicators")
      .where({ id: Number(indicator_id), active: 1 })
      .first();
    if (!indicator) {
      return res.status(404).json({ success: false, message: "Indicator not found" });
    }

    const topic_id = indicator.topic_id;

    // 4) ตรวจสอบว่า score หรือ value_yes_no ต้องมีอย่างน้อย 1 ตัว
    if (score == null && value_yes_no == null) {
      return res
        .status(400)
        .json({ success: false, message: "score or value_yes_no required" });
    }

    // 5) ตรวจสอบว่ามี result อยู่แล้วหรือไม่ (upsert)
    const existing = await db("evaluation_results")
      .where({
        period_id: Number(period_id),
        evaluatee_id: Number(evaluatee_id),
        evaluator_id,
        topic_id,
        indicator_id: Number(indicator_id),
      })
      .first();

    let result;
    if (existing) {
      // Update existing
      await db("evaluation_results").where({ id: existing.id }).update({
        score: score != null ? Number(score) : null,
        value_yes_no: value_yes_no != null ? Number(value_yes_no) : null,
        notes: notes || null,
      });
      result = await db("evaluation_results").where({ id: existing.id }).first();
    } else {
      // Create new
      const [id] = await db("evaluation_results").insert({
        period_id: Number(period_id),
        evaluatee_id: Number(evaluatee_id),
        evaluator_id,
        topic_id,
        indicator_id: Number(indicator_id),
        score: score != null ? Number(score) : null,
        value_yes_no: value_yes_no != null ? Number(value_yes_no) : null,
        notes: notes || null,
        status: "draft",
      });
      result = await db("evaluation_results").where({ id }).first();
    }

    res.status(201).json({ success: true, data: result });
  } catch (e) {
    next(e);
  }
};

/**
 * GET /api/results
 * Evaluator ดูผลการประเมินที่ตัวเองทำ
 * query: period_id?, evaluatee_id? (optional)
 * 200: { success:true, data:[...] }
 */
exports.list = async (req, res, next) => {
  try {
    const evaluator_id = Number(req.user?.id);
    if (!evaluator_id) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { period_id, evaluatee_id } = req.query || {};

    // Evaluator ดูเฉพาะผลการประเมินที่ตัวเองทำ (ไม่ใช่ self-assessment)
    let q = db("evaluation_results")
      .where({ evaluator_id })
      .whereNot("evaluator_id", db.raw("evaluatee_id")) // ไม่ใช่ self-assessment
      .orderBy("id", "desc");

    if (period_id) {
      q = q.andWhere({ period_id: Number(period_id) });
    }
    if (evaluatee_id) {
      q = q.andWhere({ evaluatee_id: Number(evaluatee_id) });
    }

    const rows = await q;
    res.json({ success: true, data: rows });
  } catch (e) {
    next(e);
  }
};

/**
 * PUT /api/results/:id
 * Evaluator แก้ไขผลการประเมิน (เฉพาะ draft)
 * body: { score?, value_yes_no?, notes? }
 * 200: { success:true, data:{ id, ... } }
 * 400: ไม่ใช่ draft หรือไม่มีสิทธิ์แก้ไข
 */
exports.update = async (req, res, next) => {
  try {
    const evaluator_id = Number(req.user?.id);
    if (!evaluator_id) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { id } = req.params;
    const { score, value_yes_no, notes } = req.body || {};

    // 1) ตรวจสอบว่า result มีอยู่และเป็นของ evaluator นี้
    const existing = await db("evaluation_results")
      .where({ id: Number(id), evaluator_id })
      .first();
    if (!existing) {
      return res.status(404).json({ success: false, message: "Result not found or you don't have permission" });
    }

    // 2) ตรวจสอบว่าเป็น draft (แก้ไขได้เฉพาะ draft)
    if (existing.status !== "draft") {
      return res.status(400).json({ success: false, message: "Only draft results can be updated" });
    }

    // 3) Update
    const updateData = {};
    if (score !== undefined) updateData.score = score != null ? Number(score) : null;
    if (value_yes_no !== undefined) updateData.value_yes_no = value_yes_no != null ? Number(value_yes_no) : null;
    if (notes !== undefined) updateData.notes = notes || null;

    await db("evaluation_results").where({ id: Number(id) }).update(updateData);
    const updated = await db("evaluation_results").where({ id: Number(id) }).first();

    res.json({ success: true, data: updated });
  } catch (e) {
    next(e);
  }
};

/**
 * PATCH /api/results/:id/submit
 * Evaluator submit ผลการประเมิน (draft → submitted)
 * 200: { success:true, data:{ id, ... } }
 * 400: ไม่ใช่ draft หรือไม่มีสิทธิ์ submit
 */
exports.submit = async (req, res, next) => {
  try {
    const evaluator_id = Number(req.user?.id);
    if (!evaluator_id) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { id } = req.params;

    // 1) ตรวจสอบว่า result มีอยู่และเป็นของ evaluator นี้
    const existing = await db("evaluation_results")
      .where({ id: Number(id), evaluator_id })
      .first();
    if (!existing) {
      return res.status(404).json({ success: false, message: "Result not found or you don't have permission" });
    }

    // 2) ตรวจสอบว่าเป็น draft (submit ได้เฉพาะ draft)
    if (existing.status !== "draft") {
      return res.status(400).json({ success: false, message: "Only draft results can be submitted" });
    }

    // 3) Update status
    await db("evaluation_results").where({ id: Number(id) }).update({ status: "submitted" });
    const updated = await db("evaluation_results").where({ id: Number(id) }).first();

    res.json({ success: true, data: updated });
  } catch (e) {
    next(e);
  }
};

/**
 * GET /api/results/evaluatee/:id
 * Evaluatee ดูผลการประเมินจาก evaluator (รวมทั้งตัวเอง)
 * params: id = evaluatee_id
 * query: period_id? (optional)
 * 200: { success:true, data:{ self: [...], evaluators: [...] } }
 */
exports.getEvaluateeResults = async (req, res, next) => {
  try {
    const evaluatee_id = Number(req.user?.id);
    if (!evaluatee_id) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { id } = req.params;
    const { period_id } = req.query || {};

    // ตรวจสอบว่า evaluatee ดูผลของตัวเองเท่านั้น
    if (Number(id) !== evaluatee_id) {
      return res.status(403).json({ success: false, message: "You can only view your own results" });
    }

    // ดึง self-assessment
    let selfQuery = db("evaluation_results")
      .where({ evaluatee_id, evaluator_id: evaluatee_id })
      .orderBy("id", "desc");

    // ดึงผลจาก evaluators (ไม่ใช่ self-assessment)
    let evaluatorQuery = db("evaluation_results")
      .where({ evaluatee_id })
      .whereNot("evaluator_id", db.raw("evaluatee_id"))
      .orderBy("id", "desc");

    if (period_id) {
      selfQuery = selfQuery.andWhere({ period_id: Number(period_id) });
      evaluatorQuery = evaluatorQuery.andWhere({ period_id: Number(period_id) });
    }

    const [selfResults, evaluatorResults] = await Promise.all([
      selfQuery,
      evaluatorQuery,
    ]);

    res.json({
      success: true,
      data: {
        self: selfResults,
        evaluators: evaluatorResults,
      },
    });
  } catch (e) {
    next(e);
  }
};

