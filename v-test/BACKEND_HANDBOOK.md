# 📘 Backend Handbook - คู่มือ Setup Backend (แบบง่ายๆ)

## 🎯 เป้าหมาย
คู่มือนี้จะสอนวิธี setup backend จาก v2 ให้เป็นระบบที่สมบูรณ์ **ทีละขั้นตอน ไม่ข้ามขั้น**

---

## 📋 สารบัญ
1. [เตรียมพร้อม](#1-เตรียมพร้อม)
2. [Step 1: Copy ไฟล์จาก v1](#step-1-copy-ไฟล์จาก-v1)
3. [Step 2: สร้างไฟล์ใหม่](#step-2-สร้างไฟล์ใหม่)
4. [Step 3: Setup .env](#step-3-setup-env)
5. [Step 4: แก้ไขไฟล์เดิม](#step-4-แก้ไขไฟล์เดิม)
6. [Step 5: ทดสอบ](#step-5-ทดสอบ)

---

## 1. เตรียมพร้อม

### ตรวจสอบว่ามีอะไรบ้าง:
- ✅ v2/backend/ มีโครงสร้างพื้นฐานอยู่แล้ว
- ✅ v1/backend/ มีไฟล์ที่ต้อง copy

### สิ่งที่ต้องทำ:
1. Copy ไฟล์จาก v1 → v2 (2 ไฟล์)
2. สร้างไฟล์ใหม่ (5 ไฟล์)
3. สร้าง .env (1 ไฟล์)
4. แก้ไขไฟล์เดิม (3 ไฟล์)

---

## Step 1: Copy ไฟล์จาก v1

### 📁 ไฟล์ที่ 1: Assignments Controller

**ทำอะไร:** Copy controller สำหรับสร้าง assignment

**จากไหน:** `v1/backend/controllers/assignments.controller.js`  
**ไปไหน:** `v2/backend/controllers/assignments.controller.js`

**วิธีทำ:**
1. เปิดไฟล์ `v1/backend/controllers/assignments.controller.js`
2. Copy เนื้อหาทั้งหมด (Ctrl+A, Ctrl+C)
3. สร้างไฟล์ใหม่ `v2/backend/controllers/assignments.controller.js`
4. Paste เนื้อหา (Ctrl+V)

**เนื้อหาที่ต้อง Copy:**
```javascript
const db = require("../db/knex");

// POST /api/assignments  { period_id, evaluator_id, evaluatee_id }
// Rule: unique tuple per period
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
```

**✅ เสร็จแล้ว:** ไฟล์ `v2/backend/controllers/assignments.controller.js` ถูกสร้างแล้ว

---

### 📁 ไฟล์ที่ 2: Assignments Routes

**ทำอะไร:** Copy routes สำหรับ assignment API

**จากไหน:** `v1/backend/routes/assignments.routes.js`  
**ไปไหน:** `v2/backend/routes/assignments.routes.js`

**วิธีทำ:**
1. เปิดไฟล์ `v1/backend/routes/assignments.routes.js`
2. Copy เนื้อหาทั้งหมด
3. สร้างไฟล์ใหม่ `v2/backend/routes/assignments.routes.js`
4. Paste เนื้อหา

**เนื้อหาที่ต้อง Copy:**
```javascript
const router = require('express').Router();
const requireAuth = require('../middlewares/requireAuth');
const ctrl = require('../controllers/assignments.controller');

router.get('/', requireAuth, ctrl.list);
router.post('/', requireAuth, ctrl.create);

module.exports = router;
```

**💡 หมายเหตุ:** 
- `GET /api/assignments` - ดูรายการ assignments (ใช้ filter: period_id, evaluator_id)
- `POST /api/assignments` - สร้าง assignment ใหม่

**✅ เสร็จแล้ว:** ไฟล์ `v2/backend/routes/assignments.routes.js` ถูกสร้างแล้ว

---

## Step 2: สร้างไฟล์ใหม่

### 📁 ไฟล์ที่ 3: Results Controller

**ทำอะไร:** สร้าง controller สำหรับ evaluation results

**ไฟล์:** `v2/backend/controllers/results.controller.js` (สร้างใหม่)

**วิธีทำ:**
1. สร้างไฟล์ใหม่ `v2/backend/controllers/results.controller.js`
2. Copy เนื้อหาจาก `v-test/backend/controllers/results.controller.js`
3. หรือเขียนตามโครงสร้างด้านล่าง

**โครงสร้างที่ต้องมี:**
```javascript
const db = require("../db/knex");
const asgRepo = require("../repositories/assignments");

// Self-Assessment (Evaluatee ประเมินตัวเอง)
exports.createSelf = async (req, res, next) => {
  // ... code ...
};

exports.listSelf = async (req, res, next) => {
  // ... code ...
};

// Evaluator Evaluation (Evaluator ประเมิน evaluatee)
exports.create = async (req, res, next) => {
  // ... code ...
};

exports.list = async (req, res, next) => {
  // ... code ...
};

exports.update = async (req, res, next) => {
  // ... code ...
};

exports.submit = async (req, res, next) => {
  // ... code ...
};

// Evaluatee View Results (ดูผลการประเมิน)
exports.getEvaluateeResults = async (req, res, next) => {
  // ... code ...
};
```

**💡 หมายเหตุ:** ดู code เต็มๆ ได้จาก `v-test/backend/controllers/results.controller.js`

**✅ เสร็จแล้ว:** ไฟล์ `v2/backend/controllers/results.controller.js` ถูกสร้างแล้ว

---

### 📁 ไฟล์ที่ 4: Results Routes

**ทำอะไร:** สร้าง routes สำหรับ results API

**ไฟล์:** `v2/backend/routes/results.routes.js` (สร้างใหม่)

**วิธีทำ:**
1. สร้างไฟล์ใหม่ `v2/backend/routes/results.routes.js`
2. เขียน code ตามนี้:

```javascript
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
```

**✅ เสร็จแล้ว:** ไฟล์ `v2/backend/routes/results.routes.js` ถูกสร้างแล้ว

---

### 📁 ไฟล์ที่ 5: Reports Controller

**ทำอะไร:** สร้าง controller สำหรับ reports

**ไฟล์:** `v2/backend/controllers/reports.controller.js` (สร้างใหม่)

**วิธีทำ:**
1. สร้างไฟล์ใหม่ `v2/backend/controllers/reports.controller.js`
2. Copy เนื้อหาจาก `v-test/backend/controllers/reports.controller.js`
3. หรือเขียนตามโครงสร้างด้านล่าง

**โครงสร้างที่ต้องมี:**
```javascript
const db = require("../db/knex");

// รายงานคะแนน normalized
exports.getNormalized = async (req, res, next) => {
  // ... code ...
};

// รายงานความคืบหน้า
exports.getProgress = async (req, res, next) => {
  // ... code ...
};
```

**💡 หมายเหตุ:** ดู code เต็มๆ ได้จาก `v-test/backend/controllers/reports.controller.js`

**✅ เสร็จแล้ว:** ไฟล์ `v2/backend/controllers/reports.controller.js` ถูกสร้างแล้ว

---

### 📁 ไฟล์ที่ 6: Reports Routes

**ทำอะไร:** สร้าง routes สำหรับ reports API

**ไฟล์:** `v2/backend/routes/reports.routes.js` (สร้างใหม่)

**วิธีทำ:**
1. สร้างไฟล์ใหม่ `v2/backend/routes/reports.routes.js`
2. เขียน code ตามนี้:

```javascript
const router = require("express").Router();
const auth = require("../middlewares/auth");
const ctrl = require("../controllers/reports.controller");

// Admin Reports
router.get("/normalized", auth("admin"), ctrl.getNormalized);
router.get("/progress", auth("admin"), ctrl.getProgress);

module.exports = router;
```

**✅ เสร็จแล้ว:** ไฟล์ `v2/backend/routes/reports.routes.js` ถูกสร้างแล้ว

---

## Step 3: Setup .env

### 📁 ไฟล์ที่ 7: .env

**ทำอะไร:** สร้างไฟล์ config สำหรับ database และ JWT

**ไฟล์:** `v2/backend/.env` (สร้างใหม่)

**ตำแหน่ง:** อยู่ในโฟลเดอร์ `v2/backend/` (ระดับเดียวกับ `app.js`)

**วิธีทำ:**
1. สร้างไฟล์ใหม่ `v2/backend/.env`
2. เขียน code ตามนี้:

```env
# Database Configuration
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASS=rootpassword
DB_NAME=skills_db

# JWT Configuration
JWT_SECRET=your-secret-key-here
JWT_EXPIRES=1h

# Server Configuration
PORT=7000
CORS_ORIGIN=*
```

**⚠️ ต้องเปลี่ยน:**
- `DB_HOST`: 
  - ถ้ารัน backend ใน Docker → เปลี่ยนเป็น `db`
  - ถ้ารัน backend บนเครื่อง → ใช้ `127.0.0.1` (ไม่ต้องเปลี่ยน)
- `DB_PASS`: 
  - ดูจาก `docker-compose_mysql.yml` → หา `MYSQL_ROOT_PASSWORD`
  - หรือดูจาก MySQL config ของคุณ
- `JWT_SECRET`: ใช้ค่าอะไรก็ได้ (แต่ต้องเหมือนกันทุกครั้ง)

**✅ เสร็จแล้ว:** ไฟล์ `v2/backend/.env` ถูกสร้างแล้ว

---

## Step 4: แก้ไขไฟล์เดิม

### 📝 ไฟล์ที่ 8: Auth Controller (เพิ่ม register)

**ทำอะไร:** เพิ่ม function `register` ใน auth controller

**ไฟล์:** `v2/backend/controllers/auth.controller.js` (แก้ไข)

**วิธีทำ:**
1. เปิดไฟล์ `v2/backend/controllers/auth.controller.js`
2. หาบรรทัดที่เขียน `exports.login = ...` (ประมาณบรรทัด 19)
3. หลังจาก function `login` เสร็จ (ประมาณบรรทัด 64)
4. เพิ่ม code นี้:

```javascript
/**
 * POST /api/auth/register
 * body: { name_th, email, password, role? }
 * 201: { success:true, user:{ id,name,email,role } }
 */
exports.register = async (req, res, next) => {
  try {
    const { name_th, email, password, role = "evaluatee" } = req.body || {};

    if (!name_th || !email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "name_th, email, password required" });
    }

    const existing = await db("users").where({ email }).first();
    if (existing) {
      return res
        .status(409)
        .json({ success: false, message: "Email already exists" });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const [insertId] = await db("users").insert({
      name_th,
      email,
      password_hash,
      role,
    });

    const created = await db("users")
      .select("id", "name_th", "email", "role", "created_at")
      .where({ id: insertId })
      .first();

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: pickPublic(created),
    });
  } catch (e) {
    next(e);
  }
};
```

**✅ เสร็จแล้ว:** เพิ่ม `register` function แล้ว

---

### 📝 ไฟล์ที่ 9: Auth Routes (เพิ่ม register route)

**ทำอะไร:** เพิ่ม route สำหรับ register

**ไฟล์:** `v2/backend/routes/auth.routes.js` (แก้ไข)

**วิธีทำ:**
1. เปิดไฟล์ `v2/backend/routes/auth.routes.js`
2. หาบรรทัดที่เขียน `router.post('/login', ...)`
3. เพิ่มบรรทัดนี้หลังจาก `router.post('/login', ...)`:

```javascript
router.post('/register', ctrl.register);
```

**✅ เสร็จแล้ว:** เพิ่ม register route แล้ว

---

### 📝 ไฟล์ที่ 10: app.js (เพิ่ม routes)

**ทำอะไร:** เพิ่ม routes สำหรับ assignments, results, reports

**ไฟล์:** `v2/backend/app.js` (แก้ไข)

**วิธีทำ:**

#### 4.1 เพิ่ม require statements

1. เปิดไฟล์ `v2/backend/app.js`
2. หาบรรทัดที่เขียน `const uploadRoutes = require("./routes/upload.routes");` (ประมาณบรรทัด 52)
3. เพิ่ม 3 บรรทัดนี้หลังจากบรรทัดนั้น:

```javascript
const assignmentsRoutes = require("./routes/assignments.routes");
const resultsRoutes = require("./routes/results.routes");
const reportsRoutes = require("./routes/reports.routes");
```

#### 4.2 เพิ่ม route registrations

1. หาบรรทัดที่เขียน `app.use("/api/upload", uploadRoutes);` (ประมาณบรรทัด 63)
2. เพิ่ม 3 บรรทัดนี้หลังจากบรรทัดนั้น:

```javascript
app.use("/api/assignments", assignmentsRoutes);
app.use("/api/results", resultsRoutes);
app.use("/api/reports", reportsRoutes);
```

**ตัวอย่าง app.js ที่สมบูรณ์:**
```javascript
// ... existing code ...

const userRoutes = require("./routes/users.routes");
const authRoutes = require("./routes/auth.routes");
const uploadRoutes = require("./routes/upload.routes");
const assignmentsRoutes = require("./routes/assignments.routes");  // ➕ เพิ่ม
const resultsRoutes = require("./routes/results.routes");          // ➕ เพิ่ม
const reportsRoutes = require("./routes/reports.routes");           // ➕ เพิ่ม

// ... existing code ...

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/assignments", assignmentsRoutes);  // ➕ เพิ่ม
app.use("/api/results", resultsRoutes);          // ➕ เพิ่ม
app.use("/api/reports", reportsRoutes);          // ➕ เพิ่ม

// ... existing code ...
```

**✅ เสร็จแล้ว:** เพิ่ม routes แล้ว

---

## 📚 API Endpoints ที่เพิ่มเข้ามา

### Assignments API
- `GET /api/assignments` - ดูรายการ assignments (query: period_id, evaluator_id)
- `POST /api/assignments` - สร้าง assignment ใหม่ (body: period_id, evaluator_id, evaluatee_id)

### Results API (Self-Assessment)
- `POST /api/results/self` - Evaluatee ประเมินตัวเอง (body: period_id, indicator_id, score/value_yes_no, notes)
- `GET /api/results/self` - ดูผลการประเมินตัวเอง (query: period_id)

### Results API (Evaluator)
- `POST /api/results` - Evaluator สร้างผลการประเมิน (body: period_id, evaluatee_id, indicator_id, score/value_yes_no, notes)
- `GET /api/results` - ดูผลการประเมิน (query: period_id, evaluatee_id, evaluator_id)
- `PUT /api/results/:id` - แก้ไขผลการประเมิน (body: score/value_yes_no, notes)
- `PATCH /api/results/:id/submit` - ส่งผลการประเมิน (เปลี่ยน status จาก draft → submitted)

### Results API (Evaluatee View)
- `GET /api/results/evaluatee/:id` - Evaluatee ดูผลการประเมินของตัวเอง (query: period_id)

### Reports API (Admin)
- `GET /api/reports/progress` - ดูความคืบหน้าการประเมิน (query: period_id)
- `GET /api/reports/normalized` - ดูรายงานคะแนน normalized (query: period_id, base=60)

---

## Step 5: ทดสอบ

### 5.1 เริ่มต้น Database

**ทำอะไร:** รัน MySQL database

**วิธีทำ:**
```bash
# วิธีที่ 1: ใช้ Docker Compose
cd v2
docker-compose -f docker-compose_mysql.yml up -d

# วิธีที่ 2: ใช้ MySQL ที่ติดตั้งอยู่แล้ว
# ตรวจสอบว่า MySQL รันอยู่ที่ port 3306
```

**✅ เสร็จแล้ว:** Database รันอยู่แล้ว

---

### 5.2 สร้าง Database และ Tables

**ทำอะไร:** สร้าง database และ tables จาก schema

**วิธีทำ:**
```bash
# เข้า MySQL
mysql -u root -p

# รัน schema
source v2/schema.sql
# หรือ
mysql -u root -p skills_db < v2/schema.sql
```

**✅ เสร็จแล้ว:** Database และ tables ถูกสร้างแล้ว

---

### 5.3 เริ่ม Backend Server

**ทำอะไร:** รัน backend server

**วิธีทำ:**
```bash
cd v2/backend
npm install
npm run dev
```

**ตรวจสอบ:** เปิด `http://localhost:7000/health` ควรได้:
```json
{"service":"okoak","time":"..."}
```

**✅ เสร็จแล้ว:** Backend server รันอยู่แล้ว

---

### 5.4 ทดสอบ Register API

**ทำอะไร:** ทดสอบการสร้าง user ใหม่

**วิธีที่ 1: ใช้ Postman**

1. เปิด Postman
2. สร้าง Request ใหม่:
   - Method: `POST`
   - URL: `http://localhost:7000/api/auth/register`
   - Headers:
     ```
     Content-Type: application/json
     ```
   - Body (raw JSON):
     ```json
     {
       "name_th": "ทดสอบ 01",
       "email": "test@example.com",
       "password": "test123",
       "role": "evaluatee"
     }
     ```
3. คลิก Send

**Response ที่คาดหวัง:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "name": "ทดสอบ 01",
    "email": "test@example.com",
    "role": "evaluatee"
  }
}
```

**วิธีที่ 2: ใช้ Thunder Client (VS Code)**

1. ติดตั้ง Thunder Client extension ใน VS Code
2. คลิก "New Request"
3. Method: `POST`
4. URL: `http://localhost:7000/api/auth/register`
5. Body → JSON:
   ```json
   {
     "name_th": "ทดสอบ 01",
     "email": "test@example.com",
     "password": "test123",
     "role": "evaluatee"
   }
   ```
6. คลิก Send

**✅ เสร็จแล้ว:** Register API ทำงานได้แล้ว

---

### 5.5 ทดสอบ Login API

**ทำอะไร:** ทดสอบการ login

**วิธีทำ:**
1. ใช้ Postman หรือ Thunder Client
2. Method: `POST`
3. URL: `http://localhost:7000/api/auth/login`
4. Body:
   ```json
   {
     "email": "test@example.com",
     "password": "test123"
   }
   ```

**Response:**
```json
{
  "success": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "ทดสอบ 01",
    "email": "test@example.com",
    "role": "evaluatee"
  }
}
```

**💡 หมายเหตุ:** Copy `accessToken` ไว้ใช้ทดสอบ API อื่นๆ

**✅ เสร็จแล้ว:** Login API ทำงานได้แล้ว

---

## ✅ Checklist สรุป

### ไฟล์ที่ Copy จาก v1 (2 ไฟล์):
- [ ] `v1/backend/controllers/assignments.controller.js` → `v2/backend/controllers/`
- [ ] `v1/backend/routes/assignments.routes.js` → `v2/backend/routes/`

### ไฟล์ที่สร้างใหม่ (5 ไฟล์):
- [ ] `v2/backend/controllers/results.controller.js`
- [ ] `v2/backend/controllers/reports.controller.js`
- [ ] `v2/backend/routes/results.routes.js`
- [ ] `v2/backend/routes/reports.routes.js`
- [ ] `v2/backend/.env`

### ไฟล์ที่แก้ไข (3 ไฟล์):
- [ ] `v2/backend/controllers/auth.controller.js` (เพิ่ม `register`)
- [ ] `v2/backend/routes/auth.routes.js` (เพิ่ม `POST /register`)
- [ ] `v2/backend/app.js` (เพิ่ม routes)

### Setup:
- [ ] สร้าง `.env` file
- [ ] เปลี่ยน `DB_HOST`, `DB_PASS` ใน `.env`
- [ ] รัน database (Docker หรือ MySQL)
- [ ] รัน `schema.sql`
- [ ] รัน `npm install`
- [ ] รัน `npm run dev`

### ทดสอบ:
- [ ] Register user
- [ ] Login
- [ ] Create assignment
- [ ] Self-assessment
- [ ] Evaluator evaluation
- [ ] View results
- [ ] Reports

---

## 🎯 สรุปลำดับขั้นตอน

### ขั้นตอนที่ 1: Copy ไฟล์ (2 ไฟล์)
1. Copy `assignments.controller.js` จาก v1 → v2
2. Copy `assignments.routes.js` จาก v1 → v2

### ขั้นตอนที่ 2: สร้างไฟล์ใหม่ (5 ไฟล์)
3. สร้าง `results.controller.js`
4. สร้าง `results.routes.js`
5. สร้าง `reports.controller.js`
6. สร้าง `reports.routes.js`
7. สร้าง `.env`

### ขั้นตอนที่ 3: แก้ไขไฟล์เดิม (3 ไฟล์)
8. เพิ่ม `register` ใน `auth.controller.js`
9. เพิ่ม route ใน `auth.routes.js`
10. เพิ่ม routes ใน `app.js`

### ขั้นตอนที่ 4: Setup และทดสอบ
11. Setup database
12. รัน server
13. ทดสอบ API

---

## ⏱️ เวลาที่ใช้

- Copy ไฟล์: **2 นาที**
- สร้างไฟล์ใหม่: **10-15 นาที**
- Setup .env: **2 นาที**
- แก้ไขไฟล์: **3 นาที**
- Setup database: **5 นาที**
- ทดสอบ: **5 นาที**

**รวม: ประมาณ 25-30 นาที**

---

## 🆘 Troubleshooting

### ปัญหา: Database connection error
- ตรวจสอบ `.env` ว่า `DB_HOST`, `DB_PASS` ถูกต้อง
- ตรวจสอบว่า MySQL/Docker รันอยู่

### ปัญหา: Module not found
- รัน `npm install` อีกครั้ง
- ตรวจสอบว่าไฟล์อยู่ในตำแหน่งที่ถูกต้อง

### ปัญหา: 401 Unauthorized
- ตรวจสอบว่า token ถูกต้อง
- ตรวจสอบว่า token ยังไม่หมดอายุ

---

**🎉 เสร็จสิ้น! Backend พร้อมใช้งานแล้ว!**
