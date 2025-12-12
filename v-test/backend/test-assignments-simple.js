// test-assignments-simple.js
// สคริปต์ทดสอบ Assignments API แบบง่ายๆ

const axios = require('axios');

const BASE_URL = process.env.API_URL || 'http://localhost:7000';

// ข้อมูลทดสอบ - แก้ไขตามข้อมูลจริงใน database ของคุณ
const TEST_DATA = {
  // เปลี่ยนเป็น email/password ที่มีใน database
  login: {
    email: 'admin@example.com',  // แก้ไขตามจริง
    password: 'password'          // แก้ไขตามจริง
  },
  // เปลี่ยนเป็น ID ที่มีใน database
  assignment: {
    period_id: 1,      // ต้องมีในตาราง evaluation_periods
    evaluator_id: 2,   // ต้องมีในตาราง users (role = 'evaluator')
    evaluatee_id: 3   // ต้องมีในตาราง users (role = 'evaluatee')
  }
};

async function testAssignments() {
  console.log('🧪 เริ่มทดสอบ Assignments API...\n');
  console.log(`📍 Base URL: ${BASE_URL}\n`);

  try {
    // ==========================================
    // Test 1: Login เพื่อได้ Token
    // ==========================================
    console.log('📝 Test 1: Login...');
    let token;
    try {
      const loginRes = await axios.post(`${BASE_URL}/api/auth/login`, {
        email: TEST_DATA.login.email,
        password: TEST_DATA.login.password
      });
      
      if (loginRes.data.success && loginRes.data.token) {
        token = loginRes.data.token;
        console.log('✅ Login สำเร็จ!');
        console.log(`   Token: ${token.substring(0, 30)}...\n`);
      } else {
        console.log('❌ Login ไม่สำเร็จ:', loginRes.data);
        return;
      }
    } catch (error) {
      console.log('❌ Login Error:', error.response?.data || error.message);
      console.log('   💡 ตรวจสอบว่า email/password ถูกต้อง และ server รันอยู่\n');
      return;
    }

    // ==========================================
    // Test 2: สร้าง Assignment (Happy Path)
    // ==========================================
    console.log('📝 Test 2: สร้าง Assignment...');
    try {
      const createRes = await axios.post(
        `${BASE_URL}/api/assignments`,
        TEST_DATA.assignment,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (createRes.status === 201 && createRes.data.success) {
        console.log('✅ สร้าง Assignment สำเร็จ!');
        console.log(`   Assignment ID: ${createRes.data.id}`);
        console.log(`   Data:`, createRes.data);
        console.log('');
      }
    } catch (error) {
      if (error.response?.status === 409) {
        console.log('⚠️  Assignment มีอยู่แล้ว (duplicate)');
        console.log(`   Message: ${error.response.data.message}\n`);
      } else if (error.response?.status === 400) {
        console.log('❌ Validation Error:', error.response.data.message);
        console.log('   💡 ตรวจสอบว่า period_id, evaluator_id, evaluatee_id ถูกต้อง\n');
      } else {
        console.log('❌ Error:', error.response?.data || error.message);
        console.log('');
      }
    }

    // ==========================================
    // Test 3: ทดสอบ Duplicate (ควรได้ 409)
    // ==========================================
    console.log('📝 Test 3: ทดสอบ Duplicate Assignment...');
    try {
      await axios.post(
        `${BASE_URL}/api/assignments`,
        TEST_DATA.assignment,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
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
    // Test 4: ทดสอบ Missing Fields (ควรได้ 400)
    // ==========================================
    console.log('📝 Test 4: ทดสอบ Missing Fields...');
    try {
      await axios.post(
        `${BASE_URL}/api/assignments`,
        { period_id: 1 }, // ไม่มี evaluator_id, evaluatee_id
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      console.log('❌ ไม่ควรสำเร็จ (ควรได้ 400)');
    } catch (error) {
      if (error.response?.status === 400) {
        console.log('✅ Validation ทำงานถูกต้อง!');
        console.log(`   Message: ${error.response.data.message}\n`);
      } else {
        console.log('⚠️  ได้ status code อื่น:', error.response?.status);
        console.log(`   Message: ${error.response?.data?.message || error.message}\n`);
      }
    }

    // ==========================================
    // Test 5: ทดสอบ No Token (ควรได้ 401)
    // ==========================================
    console.log('📝 Test 5: ทดสอบ No Token...');
    try {
      await axios.post(
        `${BASE_URL}/api/assignments`,
        TEST_DATA.assignment
        // ไม่มี Authorization header
      );
      console.log('❌ ไม่ควรสำเร็จ (ควรได้ 401)');
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Authentication ทำงานถูกต้อง!');
        console.log(`   Message: ${error.response.data.message || 'Unauthorized'}\n`);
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

