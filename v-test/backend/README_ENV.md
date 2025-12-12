# ⚠️ ต้องสร้างไฟล์ .env ก่อนใช้งาน!

## ปัญหาที่พบ

Error: `Access denied for user 'root'@'172.20.0.1' (using password: NO)`

**สาเหตุ:** ไม่มีไฟล์ `.env` ใน `v-test/backend/`

---

## ✅ วิธีแก้ไข

### Step 1: สร้างไฟล์ `.env`

สร้างไฟล์ `v-test/backend/.env` ด้วยเนื้อหาดังนี้:

**สำหรับ Docker (docker-compose.yml):**
```env
PORT=7000
CORS_ORIGIN=http://localhost:3000

DB_HOST=db
DB_PORT=3306
DB_USER=root
DB_PASS=rootpassword
DB_NAME=skills_db

JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRES=1h
UPLOAD_MAX_MB=5
```

**สำหรับ Local (XAMPP/WAMP):**
```env
PORT=7000
CORS_ORIGIN=http://localhost:3000

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASS=
DB_NAME=skills_db

JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRES=1h
UPLOAD_MAX_MB=5
```

### Step 2: ตรวจสอบว่า Database รันอยู่

**Docker:**
```bash
cd v-test
docker-compose ps
# ถ้ายังไม่รัน
docker-compose up -d
```

**Local:**
- เริ่ม MySQL service (XAMPP/WAMP)

### Step 3: ทดสอบอีกครั้ง

```bash
cd v-test/backend
npm run test:register
```

---

## 📝 หมายเหตุสำคัญ

1. **ใช้ `DB_PASS` ไม่ใช่ `DB_PASSWORD`** - ดูจาก `knex.js` line 13
2. **สำหรับ Docker:** ใช้ `DB_HOST=db` (ชื่อ service)
3. **สำหรับ Local:** ใช้ `DB_HOST=127.0.0.1`
4. **Password จาก docker-compose.yml:** `rootpassword`

ดูรายละเอียดเพิ่มเติมใน `DATABASE_SETUP.md`

