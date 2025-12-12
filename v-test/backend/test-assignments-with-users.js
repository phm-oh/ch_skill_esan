// test-assignments-with-users.js
// สคริปต์ทดสอบ Assignments API พร้อมข้อมูล users ที่สร้างแล้ว

const axios = require('axios');

const BASE_URL = process.env.API_URL || 'http://localhost:7000';

// ข้อมูล users ที่สร้างสำเร็จ (จาก test:register output)
const USERS = {
  admin: {
    email: 'admin@test.com',
    password: 'admin123',
    id: 7
  },
  evaluator: {
    email: 'evaluator@test.com',
    password: 'eval123',
    id: 8
  },
  evaluatee: {
    email: 'evaluatee@test.com',
    password: 'eval123',
    id: 9
  },
  evaluator2: {
    email: 'evaluator2@test.com',
    password: 'eval123',
    id: 10
  },
  evaluatee2: {
    email: 'evaluatee2@test.com',
    password: 'eval123',
    id: 11
  }
};

async function testAssignments() {
  console.log('🧪 เริ่มทดสอบ Assignments API...\n');
  console.log(`📍 Base URL: ${BASE_URL}\n`);

  try {
    // ==========================================
    // Step 1: Login เป็น admin เพื่อสร้าง period (ถ้ายังไม่มี)
    // ==========================================
    console.log('📝 Step 1: Login เป็น admin...');
    let adminToken;
    try {
      const loginRes = await axios.post(`${BASE_URL}/api/auth/login`, {
        email: USERS.admin.email,
        password: USERS.admin.password
      });
      
      if (loginRes.data.success && loginRes.data.accessToken) {
        adminToken = loginRes.data.accessToken;
        console.log('✅ Login สำเร็จ!\n');
      } else {
        console.log('❌ Login ไม่สำเร็จ:', loginRes.data);
        return;
      }
    } catch (error) {
      console.log('❌ Login Error:', error.response?.data || error.message);
      return;
    }

    // ==========================================
    // Step 2: ตรวจสอบว่ามี period หรือไม่
    // ==========================================
    console.log('📝 Step 2: ตรวจสอบ periods...');
    let periodId;
    try {
      const periodsRes = await axios.get(
        `${BASE_URL}/api/periods/active`,
        {
          headers: {
            'Authorization': `Bearer ${adminToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (periodsRes.data && periodsRes.data.length > 0) {
        periodId = periodsRes.data[0].id;
        console.log(`✅ พบ period: ID=${periodId}, Name=${periodsRes.data[0].name_th || periodsRes.data[0].code}\n`);
      } else {
        console.log('⚠️  ไม่พบ period ใน database');
        console.log('💡 ต้องสร้าง period ก่อน (ผ่าน SQL หรือ API)\n');
        console.log('📝 ตัวอย่าง SQL:');
        console.log(`   INSERT INTO evaluation_periods (code, name_th, is_active) VALUES ('2024-Q1', 'ไตรมาส 1/2567', 1);\n`);
        return;
      }
    } catch (error) {
      console.log('⚠️  ไม่สามารถดึง periods ได้:', error.response?.data?.message || error.message);
      console.log('💡 ตรวจสอบว่า API endpoint /api/periods/active ทำงานได้\n');
      return;
    }

    // ==========================================
    // Step 3: Login เป็น evaluator
    // ==========================================
    console.log('📝 Step 3: Login เป็น evaluator...');
    let evaluatorToken;
    try {
      const loginRes = await axios.post(`${BASE_URL}/api/auth/login`, {
        email: USERS.evaluator.email,
        password: USERS.evaluator.password
      });
      
      if (loginRes.data.success && loginRes.data.accessToken) {
        evaluatorToken = loginRes.data.accessToken;
        console.log('✅ Login สำเร็จ!\n');
      } else {
        console.log('❌ Login ไม่สำเร็จ:', loginRes.data);
        return;
      }
    } catch (error) {
      console.log('❌ Login Error:', error.response?.data || error.message);
      return;
    }

    // ==========================================
    // Step 4: สร้าง Assignment
    // ==========================================
    console.log('📝 Step 4: สร้าง Assignment...');
    console.log(`   Period ID: ${periodId}`);
    console.log(`   Evaluator ID: ${USERS.evaluator.id}`);
    console.log(`   Evaluatee ID: ${USERS.evaluatee.id}\n`);
    
    try {
      const createRes = await axios.post(
        `${BASE_URL}/api/assignments`,
        {
          period_id: periodId,
          evaluator_id: USERS.evaluator.id,
          evaluatee_id: USERS.evaluatee.id
        },
        {
          headers: {
            'Authorization': `Bearer ${evaluatorToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (createRes.status === 201 && createRes.data.success) {
        console.log('✅ สร้าง Assignment สำเร็จ!');
        console.log(`   Assignment ID: ${createRes.data.id}\n`);
      }
    } catch (error) {
      if (error.response?.status === 409) {
        console.log('⚠️  Assignment มีอยู่แล้ว (duplicate)');
        console.log(`   Message: ${error.response.data.message}\n`);
      } else if (error.response?.status === 401) {
        console.log('❌ Authentication Error:', error.response.data.message);
        console.log('💡 ตรวจสอบว่า token ถูกต้อง\n');
      } else if (error.response?.status === 400) {
        console.log('❌ Validation Error:', error.response.data.message);
        console.log('💡 ตรวจสอบว่า period_id, evaluator_id, evaluatee_id ถูกต้อง\n');
      } else {
        console.log('❌ Error:', error.response?.data || error.message);
        console.log('');
      }
    }

    // ==========================================
    // Step 5: ทดสอบ Duplicate (ควรได้ 409)
    // ==========================================
    console.log('📝 Step 5: ทดสอบ Duplicate Assignment...');
    try {
      await axios.post(
        `${BASE_URL}/api/assignments`,
        {
          period_id: periodId,
          evaluator_id: USERS.evaluator.id,
          evaluatee_id: USERS.evaluatee.id
        },
        {
          headers: {
            'Authorization': `Bearer ${evaluatorToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
      console.log('❌ ไม่ควรสำเร็จ (ควรได้ 409)');
    } catch (error) {
      if (error.response?.status === 409) {
        console.log('✅ Duplicate check ทำงานถูกต้อง!');
        console.log(`   Message: ${error.response.data.message}\n`);
      } else {
        console.log('⚠️  ได้ status code อื่น:', error.response?.status);
        console.log(`   Message: ${error.response?.data?.message || error.message}\n`);
      }
    }

    // ==========================================
    // สรุปผลการทดสอบ
    // ==========================================
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ การทดสอบเสร็จสิ้น!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  } catch (error) {
    console.error('❌ Unexpected Error:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
}

// รันการทดสอบ
testAssignments();

