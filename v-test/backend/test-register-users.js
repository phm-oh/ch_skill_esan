// test-register-users.js
// สคริปต์สำหรับสร้าง test users เพื่อทดสอบ assignments API

const axios = require('axios');

const BASE_URL = process.env.API_URL || 'http://localhost:7000';

// ข้อมูล users ที่จะสร้าง
const TEST_USERS = [
  {
    name_th: 'Admin Test',
    email: 'admin@test.com',
    password: 'admin123',
    role: 'admin'
  },
  {
    name_th: 'Evaluator Test',
    email: 'evaluator@test.com',
    password: 'eval123',
    role: 'evaluator'
  },
  {
    name_th: 'Evaluatee Test',
    email: 'evaluatee@test.com',
    password: 'eval123',
    role: 'evaluatee'
  },
  {
    name_th: 'Evaluator 2',
    email: 'evaluator2@test.com',
    password: 'eval123',
    role: 'evaluator'
  },
  {
    name_th: 'Evaluatee 2',
    email: 'evaluatee2@test.com',
    password: 'eval123',
    role: 'evaluatee'
  }
];

async function registerUsers() {
  console.log('🚀 เริ่มสร้าง Test Users...\n');
  console.log(`📍 Base URL: ${BASE_URL}\n`);

  const results = {
    success: [],
    failed: []
  };

  for (const user of TEST_USERS) {
    try {
      console.log(`📝 กำลังสร้าง: ${user.name_th} (${user.email})...`);
      
      const res = await axios.post(`${BASE_URL}/api/auth/register`, {
        name_th: user.name_th,
        email: user.email,
        password: user.password,
        role: user.role
      });

      if (res.status === 201 && res.data.success) {
        console.log(`✅ สำเร็จ! ID: ${res.data.user.id}, Role: ${res.data.user.role}`);
        results.success.push({
          ...user,
          id: res.data.user.id
        });
      } else {
        console.log(`⚠️  Response:`, res.data);
        results.failed.push({ ...user, reason: 'Unexpected response' });
      }
    } catch (error) {
      if (error.response?.status === 409) {
        console.log(`⚠️  Email มีอยู่แล้ว: ${user.email}`);
        results.failed.push({ ...user, reason: 'Email already exists' });
      } else {
        console.log(`❌ Error:`, error.response?.data || error.message);
        results.failed.push({ ...user, reason: error.response?.data?.message || error.message });
      }
    }
    console.log('');
  }

  // สรุปผล
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📊 สรุปผลการสร้าง Users:');
  console.log(`✅ สำเร็จ: ${results.success.length} คน`);
  console.log(`❌ ล้มเหลว: ${results.failed.length} คน`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  if (results.success.length > 0) {
    console.log('✅ Users ที่สร้างสำเร็จ:');
    results.success.forEach(user => {
      console.log(`   - ${user.name_th} (ID: ${user.id}, Email: ${user.email}, Role: ${user.role})`);
    });
    console.log('');
  }

  if (results.failed.length > 0) {
    console.log('❌ Users ที่สร้างไม่สำเร็จ:');
    results.failed.forEach(user => {
      console.log(`   - ${user.name_th} (${user.email}): ${user.reason}`);
    });
    console.log('');
  }

  // แสดงข้อมูลสำหรับใช้ทดสอบ assignments
  const evaluators = results.success.filter(u => u.role === 'evaluator');
  const evaluatees = results.success.filter(u => u.role === 'evaluatee');

  if (evaluators.length > 0 && evaluatees.length > 0) {
    console.log('🎯 ข้อมูลสำหรับทดสอบ Assignments API:');
    console.log(`   Evaluator ID: ${evaluators[0].id} (${evaluators[0].email})`);
    console.log(`   Evaluatee ID: ${evaluatees[0].id} (${evaluatees[0].email})`);
    console.log('');
    console.log('💡 ตัวอย่าง cURL:');
    console.log(`   # Login เพื่อได้ token`);
    console.log(`   TOKEN=$(curl -s -X POST ${BASE_URL}/api/auth/login \\`);
    console.log(`     -H "Content-Type: application/json" \\`);
    console.log(`     -d '{"email":"${evaluators[0].email}","password":"${evaluators[0].password}"}' \\`);
    console.log(`     | jq -r '.accessToken')`);
    console.log('');
    console.log(`   # สร้าง Assignment (ต้องมี period_id ใน database)`);
    console.log(`   curl -X POST ${BASE_URL}/api/assignments \\`);
    console.log(`     -H "Content-Type: application/json" \\`);
    console.log(`     -H "Authorization: Bearer $TOKEN" \\`);
    console.log(`     -d '{"period_id":1,"evaluator_id":${evaluators[0].id},"evaluatee_id":${evaluatees[0].id}}'`);
    console.log('');
  }

  return results;
}

// รันการสร้าง users
registerUsers().catch(error => {
  console.error('❌ Unexpected Error:', error.message);
  process.exit(1);
});

