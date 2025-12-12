# create-env.ps1
# สคริปต์สำหรับสร้างไฟล์ .env อัตโนมัติ

$envFile = "backend\.env"

Write-Host "🚀 กำลังสร้างไฟล์ .env..." -ForegroundColor Green

$envContent = @"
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
"@

try {
    $envContent | Out-File -FilePath $envFile -Encoding utf8 -NoNewline
    Write-Host "✅ สร้างไฟล์ $envFile สำเร็จ!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📝 ไฟล์ที่สร้าง: $envFile" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "💡 ขั้นตอนถัดไป:" -ForegroundColor Yellow
    Write-Host "   1. รัน: docker-compose up -d" -ForegroundColor White
    Write-Host "   2. รอ database พร้อม (30 วินาที - 1 นาที)" -ForegroundColor White
    Write-Host "   3. รัน: cd backend && npm run test:register" -ForegroundColor White
} catch {
    Write-Host "❌ Error: $_" -ForegroundColor Red
    exit 1
}

