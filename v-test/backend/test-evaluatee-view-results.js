// test-evaluatee-view-results.js
// ทดสอบ Evaluatee View Results API

const axios = require('axios');

const BASE_URL = process.env.API_URL || 'http://localhost:7000';

const USERS = {
  evaluatee: { email: 'evaluatee@test.com', password: 'eval123', id: 9 }
};

async function testEvaluateeViewResults() {
  console.log('🧪 เริ่มทดสอบ Evaluatee View Results API...\n');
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
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      
      if (periodsRes.data && periodsRes.data.length > 0) {
        periodId = periodsRes.data[0].id;
        console.log(`✅ พบ period: ID=${periodId}\n`);
      } else {
        console.log('❌ ไม่พบ period');
        return;
      }
    } catch (error) {
      console.log('❌ Error:', error.response?.data || error.message);
      return;
    }

    // ==========================================
    // Step 3: ดูผลการประเมิน (GET /api/results/evaluatee/:id)
    // ==========================================
    console.log('📝 Step 3: ดูผลการประเมิน...');
    console.log(`   Evaluatee ID: ${USERS.evaluatee.id}`);
    console.log(`   Period ID: ${periodId}`);
    
    try {
      const resultsRes = await axios.get(
        `${BASE_URL}/api/results/evaluatee/${USERS.evaluatee.id}?period_id=${periodId}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      
      if (resultsRes.data.success) {
        const { self, evaluators } = resultsRes.data.data;
        console.log(`✅ ดึงข้อมูลสำเร็จ!`);
        console.log(`   - Self-Assessment: ${self.length} รายการ`);
        console.log(`   - Evaluator Results: ${evaluators.length} รายการ\n`);
        
        if (self.length > 0) {
          console.log('📊 Self-Assessment ตัวอย่าง:');
          console.log(`   - Indicator ID: ${self[0].indicator_id}`);
          console.log(`   - Score: ${self[0].score || 'N/A'}`);
          console.log(`   - Status: ${self[0].status}\n`);
        }
        
        if (evaluators.length > 0) {
          console.log('📊 Evaluator Results ตัวอย่าง:');
          console.log(`   - Indicator ID: ${evaluators[0].indicator_id}`);
          console.log(`   - Score: ${evaluators[0].score || 'N/A'}`);
          console.log(`   - Status: ${evaluators[0].status}`);
          console.log(`   - Evaluator ID: ${evaluators[0].evaluator_id}\n`);
        }
      } else {
        console.log('❌ ดึงข้อมูลไม่สำเร็จ:', resultsRes.data);
      }
    } catch (error) {
      console.log('❌ Error:', error.response?.data || error.message);
    }

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ การทดสอบเสร็จสิ้น!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  } catch (error) {
    console.error('❌ Unexpected Error:', error.message);
  }
}

testEvaluateeViewResults();

