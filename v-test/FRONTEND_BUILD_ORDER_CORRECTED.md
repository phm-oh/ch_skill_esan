# 📋 ลำดับการสร้าง Frontend Pages (ตาม Flow จริง)

## ⚠️ หมายเหตุสำคัญ
**ไฟล์เหล่านี้สร้างเสร็จแล้วใน `v-test/frontend/pages/`**  
**เอกสารนี้บอกลำดับการสร้างที่ถูกต้องเท่านั้น** (สำหรับอ้างอิง)

---

## 🎯 ลำดับการสร้างที่ถูกต้อง (ตาม Flow จริง)

### Phase 1: Admin Setup (ต้องทำก่อน) ⭐

**1. `pages/admin/periods.vue`**
- เปิดไฟล์นี้มาลอก: `pages/admin/assignments.vue`
- ใช้ API: `/api/periods/active` (GET)
- Flow: Admin → ดู periods ที่ active

**2. `pages/admin/topics.vue`**
- เปิดไฟล์นี้มาลอก: `pages/admin/periods.vue`
- ใช้ API: `/api/topics` (GET), `/api/indicators` (GET)
- Flow: Admin → ดู topics และ indicators

**3. `pages/admin/assignments.vue`** ⭐ **สำคัญมาก - ต้องทำก่อน**
- เปิดไฟล์นี้มาลอก: `pages/admin/periods.vue`
- ใช้ API: `/api/assignments` (GET, POST)
- Flow: Admin → สร้าง assignment (มอบหมายว่าใครประเมินใคร รอบไหน)

**4. `pages/admin/monitor.vue`**
- เปิดไฟล์นี้มาลอก: `pages/admin/periods.vue`
- ใช้ API: `/api/reports/progress` (GET)
- Flow: Admin → ดูความคืบหน้าการประเมิน

---

### Phase 2: Evaluatee Workflow (ทำหลังจาก Admin สร้าง assignments แล้ว)

**5. `pages/me/self-score.vue`** ⭐
- เปิดไฟล์นี้มาลอก: `pages/admin/assignments.vue`
- ใช้ API: `/api/results/self` (POST, GET)
- Flow: Evaluatee → ประเมินตัวเอง → ดูผล

**6. `pages/upload.vue`**
- **มีอยู่แล้ว** (ไม่ต้องสร้าง)
- ใช้ API: `/api/upload` (POST), `/api/upload/mine` (GET)
- Flow: Evaluatee → อัปโหลดหลักฐาน

---

### Phase 3: Evaluator Workflow (ทำหลังจาก Evaluatee ประเมินตัวเองแล้ว)

**7. `pages/eval/tasks.vue`**
- เปิดไฟล์นี้มาลอก: `pages/admin/monitor.vue`
- ใช้ API: `/api/assignments` (GET) - filter by evaluator_id
- Flow: Evaluator → ดู tasks ที่ได้รับมอบหมาย

**8. `pages/eval/scoring.vue`** ⭐
- เปิดไฟล์นี้มาลอก: `pages/me/self-score.vue`
- ใช้ API: `/api/results` (POST, GET), `/api/results/:id/submit` (PATCH)
- Flow: Evaluator → ให้คะแนน evaluatee → Submit

**9. `pages/eval/results.vue`**
- เปิดไฟล์นี้มาลอก: `pages/eval/tasks.vue`
- ใช้ API: `/api/results` (GET)
- Flow: Evaluator → ดูผลการประเมินที่ทำไปแล้ว

---

### Phase 4: View Reports (ทำหลังจากทุกคนทำงานเสร็จแล้ว)

**10. `pages/reports.vue`**
- เปิดไฟล์นี้มาลอก: `pages/admin/monitor.vue`
- ใช้ API: `/api/reports/progress`, `/api/reports/normalized`
- Flow: Admin → ดูรายงานผลการประเมิน

**11. `pages/me/results.vue`** ✅ **สร้างแล้ว**
- เปิดไฟล์นี้มาลอก: `pages/me/self-score.vue`
- ใช้ API: `/api/results/evaluatee/:id` (GET)
- Flow: Evaluatee → ดูผลการประเมินตัวเอง + ผลจาก evaluator

---

## 📊 สรุปลำดับการสร้าง

### ✅ ไฟล์ที่สร้างเสร็จแล้ว (10 ไฟล์):
1. `pages/admin/periods.vue`
2. `pages/admin/topics.vue`
3. `pages/admin/assignments.vue` ⭐
4. `pages/admin/monitor.vue`
5. `pages/me/self-score.vue` ⭐
6. `pages/eval/tasks.vue`
7. `pages/eval/scoring.vue` ⭐
8. `pages/eval/results.vue`
9. `pages/reports.vue`

### ✅ ไฟล์ที่สร้างเสร็จแล้วทั้งหมด (10 ไฟล์):
10. `pages/me/results.vue` ✅

---

## 🎯 Flow ที่สมบูรณ์ (ตามลำดับ)

```
1. Admin Setup
   → จัดการ Periods (1)
   → จัดการ Topics (2)
   → สร้าง Assignments (3) ⭐ สำคัญ
   → Monitor Progress (4)

2. Evaluatee Workflow
   → Self-Assessment (5) ⭐ สำคัญ
   → Upload Evidence (6) - มีอยู่แล้ว

3. Evaluator Workflow
   → View Tasks (7)
   → Scoring (8) ⭐ สำคัญ
   → View Results (9)

4. View Reports
   → Admin Reports (10)
   → Evaluatee View Results (11) ✅
```

---

## 📝 หมายเหตุ

- **Admin Assignments (3)** ต้องทำก่อน Evaluatee และ Evaluator เริ่มทำงาน
- **Evaluatee Self-Assessment (5)** ควรทำก่อน Evaluator Scoring (8)
- **Evaluator Scoring (8)** ต้องทำก่อน View Reports (10, 11)
- **View Reports (10, 11)** ทำได้หลังจากทุกคนทำงานเสร็จแล้ว

---

**💡 เอกสารนี้บอกลำดับการสร้างที่ถูกต้องเท่านั้น**  
**ไฟล์ทั้งหมดสร้างเสร็จแล้วใน `v-test/frontend/pages/`**
