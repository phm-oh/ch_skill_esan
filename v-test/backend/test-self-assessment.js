// test-self-assessment.js
// ทดสอบ Self-Assessment API

const axios = require('axios');

const BASE_URL = process.env.API_URL || 'http://localhost:7000';

const USERS = {
  evaluatee: { email: 'evaluatee@test.com', password: 'eval123', id: 9 }
};

async function testSelfAssessment() {
  console.log('🧪 เริ่มทดสอบ Self-Assessment API...\n');
  console.log(`📍 Base URL: ${BASE_URL}\n`);

  try {
    // ==========================================
    // Step 1: Login เป็น evaluatee
    // ==========================================
    console.log('📝 Step 1: Login เป็น evaluatee...');
    let token;
    try {
      const loginRes = await axios.post(`${BASE_URL}/api/auth/login`, {
        email: USERS.evaluatee.email,
        password: USERS.evaluatee.password
      });
      
      if (loginRes.data.success && loginRes.data.accessToken) {
        token = loginRes.data.accessToken;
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
    // Step 2: ตรวจสอบ periods
    // ==========================================
    console.log('📝 Step 2: ตรวจสอบ periods...');
    let periodId;
    try {
      const periodsRes = await axios.get(
        `${BASE_URL}/api/periods/active`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (periodsRes.data && periodsRes.data.length > 0) {
        periodId = periodsRes.data[0].id;
        console.log(`✅ พบ period: ID=${periodId}\n`);
      } else {
        console.log('⚠️  ไม่พบ period ใน database\n');
        return;
      }
    } catch (error) {
      console.log('⚠️  ไม่สามารถดึง periods ได้:', error.response?.data?.message || error.message);
      return;
    }

    // ==========================================
    // Step 3: ตรวจสอบ indicators
    // ==========================================
    console.log('📝 Step 3: ตรวจสอบ indicators...');
    let indicatorId, topicId;
    try {
      const indicatorsRes = await axios.get(
        `${BASE_URL}/api/indicators`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (indicatorsRes.data && indicatorsRes.data.length > 0) {
        indicatorId = indicatorsRes.data[0].id;
        // ต้องดึง topic_id จาก indicator (อาจต้อง query ใหม่)
        console.log(`✅ พบ indicators (ใช้ ID แรก: ${indicatorId})\n`);
        // หมายเหตุ: ต้อง query indicator detail เพื่อได้ topic_id
      } else {
        console.log('⚠️  ไม่พบ indicators\n');
        return;
      }
    } catch (error) {
      console.log('⚠️  ไม่สามารถดึง indicators ได้:', error.response?.data?.message || error.message);
      return;
    }

    // ==========================================
    // Step 4: สร้าง Self-Assessment
    // ==========================================
    console.log('📝 Step 4: สร้าง Self-Assessment...');
    console.log(`   Period ID: ${periodId}`);
    console.log(`   Indicator ID: ${indicatorId || 1} (ตัวอย่าง)\n`);
    console.log('💡 หมายเหตุ: topic_id จะดึงจาก indicator อัตโนมัติ\n');
    
    try {
      const createRes = await axios.post(
        `${BASE_URL}/api/results/self`,
        {
          period_id: periodId,
          indicator_id: indicatorId || 1,
          score: 3,  // สำหรับ score_1_4 (1-4)
          notes: 'ประเมินตัวเอง: ดี'
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (createRes.status === 201 && createRes.data.success) {
        console.log('✅ สร้าง Self-Assessment สำเร็จ!');
        console.log(`   Result ID: ${createRes.data.data.id}`);
        console.log(`   Data:`, createRes.data.data);
        console.log('');
      }
    } catch (error) {
      if (error.response?.status === 400) {
        console.log('❌ Validation Error:', error.response.data.message);
      } else if (error.response?.status === 403) {
        console.log('❌ Forbidden:', error.response.data.message);
        console.log('💡 ตรวจสอบว่า evaluatee ถูก assign ใน period หรือไม่\n');
      } else {
        console.log('❌ Error:', error.response?.data || error.message);
        console.log('');
      }
    }

    // ==========================================
    // Step 5: ดึงข้อมูล Self-Assessment
    // ==========================================
    console.log('📝 Step 5: ดึงข้อมูล Self-Assessment...');
    try {
      const listRes = await axios.get(
        `${BASE_URL}/api/results/self?period_id=${periodId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (listRes.status === 200 && listRes.data.success) {
        console.log('✅ ดึงข้อมูลสำเร็จ!');
        console.log(`   จำนวน: ${listRes.data.data.length} รายการ`);
        if (listRes.data.data.length > 0) {
          console.log(`   ตัวอย่าง:`, listRes.data.data[0]);
        }
        console.log('');
      }
    } catch (error) {
      console.log('❌ Error:', error.response?.data || error.message);
      console.log('');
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
testSelfAssessment();

