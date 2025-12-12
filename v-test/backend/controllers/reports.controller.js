// controllers/reports.controller.js
// สำหรับ Admin Reports

const db = require("../db/knex");

/**
 * GET /api/reports/normalized
 * รายงานคะแนน normalized (สำหรับ submitted results เท่านั้น)
 * query: period_id (required), base (default: 60)
 * 200: { success:true, data:[...] }
 */
exports.getNormalized = async (req, res, next) => {
  try {
    const { period_id, base = 60 } = req.query || {};

    if (!period_id) {
      return res.status(400).json({ success: false, message: "period_id is required" });
    }

    // ดึง submitted results พร้อมข้อมูล indicator
    const results = await db("evaluation_results")
      .select(
        "evaluation_results.*",
        "indicators.max_score",
        "indicators.type as indicator_type",
        "users.name_th as evaluatee_name",
        "evaluation_topics.title_th as topic_name"
      )
      .leftJoin("indicators", "evaluation_results.indicator_id", "indicators.id")
      .leftJoin("users", "evaluation_results.evaluatee_id", "users.id")
      .leftJoin("evaluation_topics", "evaluation_results.topic_id", "evaluation_topics.id")
      .where({ "evaluation_results.period_id": Number(period_id) })
      .where({ "evaluation_results.status": "submitted" })
      .whereNot("evaluation_results.evaluator_id", db.raw("evaluation_results.evaluatee_id")); // ไม่ใช่ self-assessment

    // คำนวณ normalized score
    const normalized = results.map((result) => {
      let rawScore = null;
      let normalizedScore = null;

      if (result.indicator_type === "score_1_4" && result.score != null) {
        // สำหรับ score_1_4: normalized = (score / max_score) * base
        rawScore = Number(result.score);
        const maxScore = Number(result.max_score) || 4; // default 4 ถ้าไม่มี
        normalizedScore = (rawScore / maxScore) * Number(base);
      } else if (result.indicator_type === "yes_no" && result.value_yes_no != null) {
        // สำหรับ yes_no: normalized = (value_yes_no / 1) * base
        rawScore = Number(result.value_yes_no);
        normalizedScore = rawScore * Number(base);
      }

      return {
        ...result,
        raw_score: rawScore,
        normalized_score: normalizedScore ? Number(normalizedScore.toFixed(2)) : null,
        base: Number(base),
      };
    });

    // จัดกลุ่มตาม evaluatee
    const grouped = normalized.reduce((acc, item) => {
      const key = item.evaluatee_id;
      if (!acc[key]) {
        acc[key] = {
          evaluatee_id: item.evaluatee_id,
          evaluatee_name: item.evaluatee_name,
          results: [],
          total_normalized: 0,
          count: 0,
        };
      }
      acc[key].results.push(item);
      if (item.normalized_score != null) {
        acc[key].total_normalized += item.normalized_score;
        acc[key].count += 1;
      }
      return acc;
    }, {});

    const summary = Object.values(grouped).map((group) => ({
      ...group,
      average_normalized: group.count > 0 ? Number((group.total_normalized / group.count).toFixed(2)) : 0,
    }));

    res.json({
      success: true,
      data: {
        period_id: Number(period_id),
        base: Number(base),
        summary,
        details: normalized,
      },
    });
  } catch (e) {
    next(e);
  }
};

/**
 * GET /api/reports/progress
 * รายงานความคืบหน้า (submitted / total evaluatees)
 * query: period_id (required)
 * 200: { success:true, data:{...} }
 */
exports.getProgress = async (req, res, next) => {
  try {
    const { period_id } = req.query || {};

    if (!period_id) {
      return res.status(400).json({ success: false, message: "period_id is required" });
    }

    // นับจำนวน evaluatees ที่ถูก assign ใน period
    const totalEvaluatees = await db("assignments")
      .where({ period_id: Number(period_id) })
      .countDistinct("evaluatee_id as count")
      .first();

    const total = Number(totalEvaluatees?.count || 0);

    // นับจำนวน evaluatees ที่มี submitted results (ไม่ใช่ self-assessment)
    const submittedEvaluatees = await db("evaluation_results")
      .where({ period_id: Number(period_id), status: "submitted" })
      .whereNot("evaluator_id", db.raw("evaluatee_id"))
      .countDistinct("evaluatee_id as count")
      .first();

    const submitted = Number(submittedEvaluatees?.count || 0);

    // ดึงรายละเอียด evaluatees
    const evaluatees = await db("assignments")
      .select(
        "users.id as evaluatee_id",
        "users.name_th as evaluatee_name",
        db.raw("COUNT(DISTINCT evaluation_results.id) as submitted_count"),
        db.raw("MAX(evaluation_results.updated_at) as last_submitted_at")
      )
      .leftJoin("users", "assignments.evaluatee_id", "users.id")
      .leftJoin("evaluation_results", function () {
        this.on("evaluation_results.evaluatee_id", "=", "assignments.evaluatee_id")
          .andOn("evaluation_results.period_id", "=", "assignments.period_id")
          .andOn("evaluation_results.status", "=", db.raw("'submitted'"))
          .andOn("evaluation_results.evaluator_id", "!=", db.raw("evaluation_results.evaluatee_id"));
      })
      .where({ "assignments.period_id": Number(period_id) })
      .groupBy("users.id", "users.name_th");

    res.json({
      success: true,
      data: {
        period_id: Number(period_id),
        total_evaluatees: total,
        submitted_evaluatees: submitted,
        pending_evaluatees: total - submitted,
        progress_percentage: total > 0 ? Number(((submitted / total) * 100).toFixed(2)) : 0,
        evaluatees: evaluatees.map((e) => ({
          ...e,
          submitted_count: Number(e.submitted_count || 0),
          is_completed: Number(e.submitted_count || 0) > 0,
        })),
      },
    });
  } catch (e) {
    next(e);
  }
};

