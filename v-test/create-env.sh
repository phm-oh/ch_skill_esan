#!/bin/bash
# create-env.sh
# สคริปต์สำหรับสร้างไฟล์ .env อัตโนมัติ (Linux/Mac)

ENV_FILE="backend/.env"

echo "🚀 กำลังสร้างไฟล์ .env..."

cat > "$ENV_FILE" << 'EOF'
PORT=7000
CORS_ORIGIN=http://localhost:3000

# Database Configuration (สำหรับ Docker)
DB_HOST=db
DB_PORT=3306
DB_USER=root
DB_PASS=rootpassword
DB_NAME=skills_db

# Security
JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRES=1h

# Upload
UPLOAD_MAX_MB=5
EOF

if [ $? -eq 0 ]; then
    echo "✅ สร้างไฟล์ $ENV_FILE สำเร็จ!"
    echo ""
    echo "💡 ขั้นตอนถัดไป:"
    echo "   1. รัน: docker-compose up -d"
    echo "   2. รอ database พร้อม (30 วินาที - 1 นาที)"
    echo "   3. รัน: cd backend && npm run test:register"
else
    echo "❌ Error: ไม่สามารถสร้างไฟล์ได้"
    exit 1
fi

