// test-evaluator-evaluation.js
// ทดสอบ Evaluator Evaluation API

const axios = require('axios');

const BASE_URL = process.env.API_URL || 'http://localhost:7000';

const USERS = {
  evaluator: { email: 'evaluator@test.com', password: 'eval123', id: 8 },
  evaluatee: { email: 'evaluatee@test.com', password: 'eval123', id: 9 }
};

async function testEvaluatorEvaluation() {
  console.log('🧪 เริ่มทดสอบ Evaluator Evaluation API...\n');
  console.log(`📍 Base URL: ${BASE_URL}\n`);

  try {
    // ==========================================
    // Step 1: Login เป็น evaluator
    // ==========================================
    console.log('📝 Step 1: Login เป็น evaluator...');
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
    // Step 2: ตรวจสอบ periods และ indicators
    // ==========================================
    console.log('📝 Step 2: ตรวจสอบ periods และ indicators...');
    let periodId, indicatorId;
    try {
      const periodsRes = await axios.get(
        `${BASE_URL}/api/periods/active`,
        { headers: { 'Authorization': `Bearer ${evaluatorToken}` } }
      );
      
      if (periodsRes.data && periodsRes.data.length > 0) {
        periodId = periodsRes.data[0].id;
        console.log(`✅ พบ period: ID=${periodId}`);
      } else {
        console.log('❌ ไม่พบ period');
        return;
      }

      const indicatorsRes = await axios.get(
        `${BASE_URL}/api/indicators`,
        { headers: { 'Authorization': `Bearer ${evaluatorToken}` } }
      );
      
      if (indicatorsRes.data && indicatorsRes.data.length > 0) {
        indicatorId = indicatorsRes.data[0].id;
        console.log(`✅ พบ indicators (ใช้ ID แรก: ${indicatorId})\n`);
      } else {
        console.log('❌ ไม่พบ indicators');
        return;
      }
    } catch (error) {
      console.log('❌ Error:', error.response?.data || error.message);
      return;
    }

    // ==========================================
    // Step 3: สร้าง Evaluation (POST /api/results)
    // ==========================================
    console.log('📝 Step 3: สร้าง Evaluation...');
    console.log(`   Period ID: ${periodId}`);
    console.log(`   Evaluatee ID: ${USERS.evaluatee.id}`);
    console.log(`   Indicator ID: ${indicatorId}`);
    
    let resultId;
    try {
      const createRes = await axios.post(
        `${BASE_URL}/api/results`,
        {
          period_id: periodId,
          evaluatee_id: USERS.evaluatee.id,
          indicator_id: indicatorId,
          score: 3,
          notes: 'ประเมินโดย evaluator: ดี'
        },
        { headers: { 'Authorization': `Bearer ${evaluatorToken}` } }
      );
      
      if (createRes.data.success) {
        resultId = createRes.data.data.id;
        console.log(`✅ สร้าง Evaluation สำเร็จ! Result ID: ${resultId}\n`);
      } else {
        console.log('❌ สร้างไม่สำเร็จ:', createRes.data);
        return;
      }
    } catch (error) {
      console.log('❌ Error:', error.response?.data || error.message);
      return;
    }

    // ==========================================
    // Step 4: ดูผลการประเมิน (GET /api/results)
    // ==========================================
    console.log('📝 Step 4: ดูผลการประเมิน...');
    try {
      const listRes = await axios.get(
        `${BASE_URL}/api/results?period_id=${periodId}`,
        { headers: { 'Authorization': `Bearer ${evaluatorToken}` } }
      );
      
      if (listRes.data.success) {
        console.log(`✅ ดึงข้อมูลสำเร็จ! จำนวน: ${listRes.data.data.length} รายการ\n`);
      } else {
        console.log('❌ ดึงข้อมูลไม่สำเร็จ:', listRes.data);
      }
    } catch (error) {
      console.log('❌ Error:', error.response?.data || error.message);
    }

    // ==========================================
    // Step 5: แก้ไขผลการประเมิน (PUT /api/results/:id)
    // ==========================================
    console.log('📝 Step 5: แก้ไขผลการประเมิน...');
    try {
      const updateRes = await axios.put(
        `${BASE_URL}/api/results/${resultId}`,
        {
          score: 4,
          notes: 'แก้ไข: ดีมาก'
        },
        { headers: { 'Authorization': `Bearer ${evaluatorToken}` } }
      );
      
      if (updateRes.data.success) {
        console.log(`✅ แก้ไขสำเร็จ! Score: ${updateRes.data.data.score}\n`);
      } else {
        console.log('❌ แก้ไขไม่สำเร็จ:', updateRes.data);
      }
    } catch (error) {
      console.log('❌ Error:', error.response?.data || error.message);
    }

    // ==========================================
    // Step 6: Submit ผลการประเมิน (PATCH /api/results/:id/submit)
    // ==========================================
    console.log('📝 Step 6: Submit ผลการประเมิน...');
    try {
      const submitRes = await axios.patch(
        `${BASE_URL}/api/results/${resultId}/submit`,
        {},
        { headers: { 'Authorization': `Bearer ${evaluatorToken}` } }
      );
      
      if (submitRes.data.success) {
        console.log(`✅ Submit สำเร็จ! Status: ${submitRes.data.data.status}\n`);
      } else {
        console.log('❌ Submit ไม่สำเร็จ:', submitRes.data);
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

testEvaluatorEvaluation();

