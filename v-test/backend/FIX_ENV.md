# 🔧 แก้ไขปัญหา .env

## ⚠️ ปัญหาที่พบ

Error: `Access denied for user 'root'@'172.20.0.1' (using password: NO)`

**สาเหตุ:**
1. ✅ ใช้ `DB_PASSWORD` แทน `DB_PASS` - **แก้ไขแล้ว**
2. ⚠️ ใช้ `DB_HOST=db` แต่ backend รันจาก local (นอก Docker)

---

## ✅ วิธีแก้ไข

### ถ้า Backend รันจาก Local (นอก Docker):

แก้ไข `v-test/backend/.env`:

```env
# Database
DB_HOST=127.0.0.1    # ← เปลี่ยนจาก db เป็น 127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASS=rootpassword
DB_NAME=skills_db
```

**เหตุผล:** 
- `db` เป็นชื่อ service ที่ใช้ได้เฉพาะใน Docker network
- ถ้า backend รันจาก local ต้องใช้ `127.0.0.1` หรือ `localhost`

---

### ถ้า Backend รันใน Docker Container:

ใช้ `DB_HOST=db` (ชื่อ service)

---

## 🔍 วิธีตรวจสอบว่า Backend รันจากไหน

### Backend รันจาก Local:
- รัน `npm run dev` หรือ `npm start` จาก terminal
- ใช้ `DB_HOST=127.0.0.1`

### Backend รันใน Docker:
- รัน `docker-compose up` และ backend อยู่ใน container
- ใช้ `DB_HOST=db`

---

## 📝 Checklist

- [ ] ใช้ `DB_PASS` ไม่ใช่ `DB_PASSWORD` ✅
- [ ] ใช้ `DB_HOST=127.0.0.1` ถ้า backend รันจาก local
- [ ] ใช้ `DB_HOST=db` ถ้า backend รันใน Docker
- [ ] Password ถูกต้อง: `rootpassword`
- [ ] Database container รันอยู่: `docker ps`

---

## 🧪 ทดสอบ

```bash
cd v-test/backend
npm run test:register
```

ควรทำงานได้แล้ว! ✅

