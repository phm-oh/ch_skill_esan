# ⚠️ ปัญหา Upload ที่ยังแก้ไม่เสร็จ

## 📋 สถานะ
**Upload ยังใช้งานไม่ได้** - ต้องแก้ไขต่อ

## 🔍 สิ่งที่ทำไปแล้ว
1. ✅ แก้ไข `storage_path` ให้เป็น relative path แทน absolute path
2. ✅ เพิ่ม function `relFromUploads()` ใน `routes/attachments.js`
3. ✅ แก้ไข `ensureDir` function ใน `middlewares/upload.js`

## 🐛 ปัญหาที่อาจเกิดขึ้น
1. **Error 500** เมื่อ upload ไฟล์
2. **storage_path** อาจยังไม่ถูกต้อง
3. **File path** อาจไม่ตรงกับ static file serving

## 🔧 ไฟล์ที่เกี่ยวข้อง
- `backend/routes/attachments.js` - POST /api/attachments
- `backend/middlewares/upload.js` - Multer configuration
- `backend/app.js` - Static file serving: `/uploads`
- `frontend/pages/upload.vue` - Upload form

## 📝 สิ่งที่ต้องตรวจสอบ
1. ✅ `storage_path` ต้องเป็น relative path จาก `uploads/` folder
2. ✅ Format: `period_id/evaluatee_id/filename.ext`
3. ✅ Static file serving ต้องชี้ไปที่ `uploads/` folder
4. ✅ Directory structure: `backend/uploads/period_id/evaluatee_id/file.ext`

## 🧪 วิธีทดสอบ
```bash
# 1. Login เป็น evaluatee
# 2. ไปหน้า /upload
# 3. เลือก period, indicator, evidence_type
# 4. Upload ไฟล์
# 5. ตรวจสอบ error ใน console และ network tab
```

## 💡 ข้อเสนอแนะ
- ตรวจสอบ console.log ใน `upload.js` และ `attachments.js`
- ตรวจสอบว่า directory ถูกสร้างหรือไม่
- ตรวจสอบว่า file ถูกบันทึกในตำแหน่งที่ถูกต้องหรือไม่
- ตรวจสอบว่า static file serving ทำงานหรือไม่

---
**วันที่สร้าง:** $(date)
**สถานะ:** ยังไม่เสร็จ - ต้องแก้ไขต่อ

