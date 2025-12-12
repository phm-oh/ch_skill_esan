// routes/attachments.js
const express = require("express");
const path = require("path");
const router = express.Router();
const db = require("../db/knex");
const asgRepo = require("../repositories/assignments");
const authz = require("../middlewares/auth"); // ถูกแก้จาก authz เป็น auth เพราะไฟล์นี้ใช้ authz ไม่ได้
const upload = require("../middlewares/upload");

// Helper function: แปลง absolute path เป็น relative path จาก uploads folder
function relFromUploads(absPath) {
  const uploadsBase = path.join(__dirname, '..', 'uploads');
  return path.relative(uploadsBase, absPath).replace(/\\/g, '/');
}

// GET /api/periods/active
router.get(
  "/periods/active",
  authz("evaluatee", "evaluator", "admin"),
  async (req, res) => {
    const rows = await db("evaluation_periods")
      .where({ is_active: 1 })
      .orderBy("id", "desc");
    res.json(
      rows.map((r) => ({
        id: r.id,
        code: r.code,
        name_th: r.name_th || r.name || r.title,
      }))
    );
  }
);

// GET /api/periods (Admin only - ดูทั้งหมด)
router.get(
  "/periods",
  authz("admin"),
  async (req, res) => {
    try {
      const rows = await db("evaluation_periods")
        .orderBy("id", "desc");
      res.json(rows);
    } catch (e) {
      res.status(500).json({ success: false, message: e.message });
    }
  }
);

// POST /api/periods (Admin only - สร้าง period ใหม่)
router.post(
  "/periods",
  authz("admin"),
  async (req, res) => {
    try {
      const { code, name_th, buddhist_year, start_date, end_date, is_active = 0 } = req.body;
      if (!code || !name_th) {
        return res.status(400).json({ success: false, message: "code, name_th required" });
      }
      const [id] = await db("evaluation_periods").insert({
        code,
        name_th,
        buddhist_year: buddhist_year || null,
        start_date: start_date || null,
        end_date: end_date || null,
        is_active: is_active ? 1 : 0,
      });
      const created = await db("evaluation_periods").where({ id }).first();
      res.status(201).json({ success: true, data: created });
    } catch (e) {
      res.status(500).json({ success: false, message: e.message });
    }
  }
);

// PUT /api/periods/:id (Admin only - แก้ไข period)
router.put(
  "/periods/:id",
  authz("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { code, name_th, buddhist_year, start_date, end_date, is_active } = req.body;
      const updateData = {};
      if (code !== undefined) updateData.code = code;
      if (name_th !== undefined) updateData.name_th = name_th;
      if (buddhist_year !== undefined) updateData.buddhist_year = buddhist_year;
      if (start_date !== undefined) updateData.start_date = start_date;
      if (end_date !== undefined) updateData.end_date = end_date;
      if (is_active !== undefined) updateData.is_active = is_active ? 1 : 0;
      
      await db("evaluation_periods").where({ id }).update(updateData);
      const updated = await db("evaluation_periods").where({ id }).first();
      res.json({ success: true, data: updated });
    } catch (e) {
      res.status(500).json({ success: false, message: e.message });
    }
  }
);

// PATCH /api/periods/:id/activate (Admin only - เปิด/ปิด period)
router.patch(
  "/periods/:id/activate",
  authz("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { is_active } = req.body;
      if (is_active === undefined) {
        return res.status(400).json({ success: false, message: "is_active required" });
      }
      await db("evaluation_periods").where({ id }).update({ is_active: is_active ? 1 : 0 });
      const updated = await db("evaluation_periods").where({ id }).first();
      res.json({ success: true, data: updated });
    } catch (e) {
      res.status(500).json({ success: false, message: e.message });
    }
  }
);

// GET /api/indicators?period_id=..  (ตัวอย่าง: filter ตาม active; หากมี mapping กับ period ให้ JOIN ตามจริง)
router.get(
  "/indicators",
  authz("evaluatee", "evaluator", "admin"),
  async (req, res) => {
    try {
      const { period_id, topic_id } = req.query;
      let q = db("indicators");
      // ถ้าไม่ใช่ admin ให้แสดงแค่ active
      if (req.user.role !== "admin") {
        q = q.where({ active: 1 });
      }
      // ถ้ามี topic_id ให้ filter
      if (topic_id) {
        q = q.where({ topic_id: Number(topic_id) });
      }
      // ถ้าระบบของคุณมีตารางเชื่อม indicator กับ period ให้ JOIN/WHERE เพิ่มตามจริงที่นี่
      const rows = await q.select("id", "code", "name_th", "type", "topic_id", "max_score", "min_score", "weight", "active", "description");
      res.json(rows);
    } catch (e) {
      res.status(500).json({ success: false, message: e.message });
    }
  }
);

// POST /api/indicators (Admin only - สร้าง indicator ใหม่)
router.post(
  "/indicators",
  authz("admin"),
  async (req, res) => {
    try {
      const { topic_id, code, name_th, description, type = "score_1_4", weight = 1, min_score = 1, max_score = 4, active = 1 } = req.body;
      if (!topic_id || !code || !name_th) {
        return res.status(400).json({ success: false, message: "topic_id, code, name_th required" });
      }
      // ตรวจสอบว่า topic มีอยู่จริง
      const topic = await db("evaluation_topics").where({ id: topic_id }).first();
      if (!topic) {
        return res.status(404).json({ success: false, message: "Topic not found" });
      }
      const [id] = await db("indicators").insert({
        topic_id: Number(topic_id),
        code,
        name_th,
        description: description || null,
        type,
        weight: weight || 1,
        min_score: min_score || 1,
        max_score: max_score || 4,
        active: active ? 1 : 0,
      });
      const created = await db("indicators").where({ id }).first();
      res.status(201).json({ success: true, data: created });
    } catch (e) {
      res.status(500).json({ success: false, message: e.message });
    }
  }
);

// PUT /api/indicators/:id (Admin only - แก้ไข indicator)
router.put(
  "/indicators/:id",
  authz("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { topic_id, code, name_th, description, type, weight, min_score, max_score, active } = req.body;
      const updateData = {};
      if (topic_id !== undefined) updateData.topic_id = Number(topic_id);
      if (code !== undefined) updateData.code = code;
      if (name_th !== undefined) updateData.name_th = name_th;
      if (description !== undefined) updateData.description = description;
      if (type !== undefined) updateData.type = type;
      if (weight !== undefined) updateData.weight = weight;
      if (min_score !== undefined) updateData.min_score = min_score;
      if (max_score !== undefined) updateData.max_score = max_score;
      if (active !== undefined) updateData.active = active ? 1 : 0;
      
      await db("indicators").where({ id }).update(updateData);
      const updated = await db("indicators").where({ id }).first();
      res.json({ success: true, data: updated });
    } catch (e) {
      res.status(500).json({ success: false, message: e.message });
    }
  }
);

// DELETE /api/indicators/:id (Admin only - ลบ indicator)
router.delete(
  "/indicators/:id",
  authz("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      // ตรวจสอบว่ามี evaluation_results ใช้ indicator นี้อยู่หรือไม่
      const resultsCount = await db("evaluation_results").where({ indicator_id: id }).count("id as count").first();
      if (resultsCount.count > 0) {
        return res.status(409).json({ 
          success: false, 
          message: `Cannot delete indicator: ${resultsCount.count} evaluation result(s) are using this indicator` 
        });
      }
      await db("indicators").where({ id }).delete();
      res.json({ success: true, message: "Indicator deleted" });
    } catch (e) {
      res.status(500).json({ success: false, message: e.message });
    }
  }
);

// GET /api/topics (Admin only - ดู topics ทั้งหมด)
router.get(
  "/topics",
  authz("admin"),
  async (req, res) => {
    try {
      const rows = await db("evaluation_topics")
        .orderBy("id", "desc");
      res.json(rows);
    } catch (e) {
      res.status(500).json({ success: false, message: e.message });
    }
  }
);

// POST /api/topics (Admin only - สร้าง topic ใหม่)
router.post(
  "/topics",
  authz("admin"),
  async (req, res) => {
    try {
      const { code, title_th, description, weight = 0, active = 1 } = req.body;
      if (!code || !title_th) {
        return res.status(400).json({ success: false, message: "code, title_th required" });
      }
      const [id] = await db("evaluation_topics").insert({
        code,
        title_th,
        description: description || null,
        weight: weight || 0,
        active: active ? 1 : 0,
      });
      const created = await db("evaluation_topics").where({ id }).first();
      res.status(201).json({ success: true, data: created });
    } catch (e) {
      res.status(500).json({ success: false, message: e.message });
    }
  }
);

// PUT /api/topics/:id (Admin only - แก้ไข topic)
router.put(
  "/topics/:id",
  authz("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { code, title_th, description, weight, active } = req.body;
      const updateData = {};
      if (code !== undefined) updateData.code = code;
      if (title_th !== undefined) updateData.title_th = title_th;
      if (description !== undefined) updateData.description = description;
      if (weight !== undefined) updateData.weight = weight;
      if (active !== undefined) updateData.active = active ? 1 : 0;
      
      await db("evaluation_topics").where({ id }).update(updateData);
      const updated = await db("evaluation_topics").where({ id }).first();
      res.json({ success: true, data: updated });
    } catch (e) {
      res.status(500).json({ success: false, message: e.message });
    }
  }
);

// DELETE /api/topics/:id (Admin only - ลบ topic)
router.delete(
  "/topics/:id",
  authz("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      // ตรวจสอบว่ามี indicators ใช้ topic นี้อยู่หรือไม่
      const indicatorsCount = await db("indicators").where({ topic_id: id }).count("id as count").first();
      if (indicatorsCount.count > 0) {
        return res.status(409).json({ 
          success: false, 
          message: `Cannot delete topic: ${indicatorsCount.count} indicator(s) are using this topic` 
        });
      }
      await db("evaluation_topics").where({ id }).delete();
      res.json({ success: true, message: "Topic deleted" });
    } catch (e) {
      res.status(500).json({ success: false, message: e.message });
    }
  }
);

// GET /api/indicators/:id/evidence-types
// router.get('/indicators/:id/evidence-types', authz('evaluatee','evaluator','admin'), async (req, res) => {
//   const id = req.params.id;
//   const rows = await db('indicator_evidence as ie')
//     .join('evidence_types as et', 'et.id', 'ie.evidence_type_id')
//     .where('ie.indicator_id', id)
//     .select('et.id','et.name_th','et.mime_csv','et.mime_list_json','et.max_mb');
//   const mapped = rows.map(r => ({
//     id: r.id,
//     name_th: r.name_th,
//     // รองรับได้ทั้ง mime_list_json (JSON) และ mime_csv (CSV)
//     mime_list: r.mime_list_json ? JSON.parse(r.mime_list_json) :
//                (r.mime_csv ? String(r.mime_csv).split(',').map(s => s.trim()).filter(Boolean) : []),
//     max_mb: Number(r.max_mb || 10)
//   }));
//   res.json(mapped);
// });

// GET /api/indicators/:id/evidence-types
router.get(
  "/indicators/:id/evidence-types",
  authz("evaluatee", "evaluator", "admin"),
  async (req, res) => {
    const id = req.params.id;
    const rows = await db("indicator_evidence as ie")
      .join("evidence_types as et", "et.id", "ie.evidence_type_id")
      .where("ie.indicator_id", id)
      .select("et.id", "et.name_th"); // สคีมามีเท่านี้
    // คืนค่าเริ่มต้น (ฝั่งหน้าเว็บก็มี default ซ้ำชั้น ปลอดภัย)
    const mapped = rows.map((r) => ({
      id: r.id,
      name_th: r.name_th,
      mime_list: ["application/pdf", "image/png", "image/jpeg", "image/webp"],
      max_mb: 10,
    }));
    res.json(mapped);
  }
);

// POST /api/attachments
router.post(
  "/attachments",
  authz("evaluatee"), // เฉพาะ evaluatee เท่านั้น
  upload.single("file"),
  async (req, res) => {
    try {
      const {
        period_id,
        indicator_id,
        evidence_type_id,
        note,
        evaluatee_id: bodyEvaluatee,
      } = req.body;
      if (!period_id || !indicator_id || !evidence_type_id || !req.file) {
        return res.status(422).json({ message: "Missing required fields" });
      }

      // 1) period active
      const per = await db("evaluation_periods")
        .where({ id: period_id, is_active: 1 })
        .first();
      if (!per) return res.status(404).json({ message: "Period not active" });

      // 2) indicator exists
      const ind = await db("indicators")
        .where({ id: indicator_id, active: 1 })
        .first();
      if (!ind) return res.status(404).json({ message: "Indicator not found" });

      // 3) indicator ↔ evidence allowed
      const allowed = await db("indicator_evidence")
        .where({ indicator_id, evidence_type_id })
        .first();
      if (!allowed)
        return res
          .status(409)
          .json({ message: "Evidence type not allowed for this indicator" });

      // 4) resolve evaluatee + check rights (เฉพาะ evaluatee เท่านั้น)
      const { id: userId, role } = req.user;
      if (role !== "evaluatee") {
        return res.status(403).json({ message: "Only evaluatee can upload evidence" });
      }
      const evaluatee_id = userId;
      const ok = await asgRepo.hasEvaluateeInPeriod({
        period_id,
        evaluatee_id,
      });
      if (!ok)
        return res
          .status(403)
          .json({ message: "You are not in this period" });

      // 5) Optional: ตรวจ MIME/size ตาม policy ฝั่ง server (แนะนำให้มีตารางกำหนดชัด)
      // ข้ามในตัวอย่างนี้ (เพราะได้ตรวจหน้าเว็บแล้ว) แต่ควรเพิ่มจริงจังในระบบ production

      // คำนวณ relative path จาก uploads folder
      const storage_path = relFromUploads(req.file.path);
      
      const [id] = await db("attachments").insert({
        period_id,
        evaluatee_id,
        indicator_id,
        evidence_type_id,
        file_name: req.file.originalname,
        mime_type: req.file.mimetype,
        size_bytes: req.file.size,
        storage_path,
        note: note || null,
      });

      res.status(201).json({
        id,
        message: "uploaded",
        meta: {
          period_id: Number(period_id),
          indicator_id: Number(indicator_id),
          evidence_type_id: Number(evidence_type_id),
          evaluatee_id,
        },
        file: {
          name: req.file.originalname,
          mime: req.file.mimetype,
          size_bytes: req.file.size,
        },
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal error", detail: err.message });
    }
  }
);

module.exports = router;
