// test-admin-reports.js
// ทดสอบ Admin Reports API

const axios = require('axios');

const BASE_URL = process.env.API_URL || 'http://localhost:7000';

const USERS = {
  admin: { email: 'admin@test.com', password: 'admin123', id: 7 }
};

async function testAdminReports() {
  console.log('🧪 เริ่มทดสอบ Admin Reports API...\n');
  console.log(`📍 Base URL: ${BASE_URL}\n`);

  try {
    // ==========================================
    // Step 1: Login เป็น admin
    // ==========================================
    console.log('📝 Step 1: Login เป็น admin...');
    let token;
    try {
      const loginRes = await axios.post(`${BASE_URL}/api/auth/login`, {
        email: USERS.admin.email,
        password: USERS.admin.password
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
    // Step 3: รายงานความคืบหน้า (GET /api/reports/progress)
    // ==========================================
    console.log('📝 Step 3: รายงานความคืบหน้า...');
    try {
      const progressRes = await axios.get(
        `${BASE_URL}/api/reports/progress?period_id=${periodId}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      
      if (progressRes.data.success) {
        const data = progressRes.data.data;
        console.log(`✅ ดึงข้อมูลสำเร็จ!`);
        console.log(`   - Total Evaluatees: ${data.total_evaluatees}`);
        console.log(`   - Submitted: ${data.submitted_evaluatees}`);
        console.log(`   - Pending: ${data.pending_evaluatees}`);
        console.log(`   - Progress: ${data.progress_percentage}%\n`);
      } else {
        console.log('❌ ดึงข้อมูลไม่สำเร็จ:', progressRes.data);
      }
    } catch (error) {
      console.log('❌ Error:', error.response?.data || error.message);
    }

    // ==========================================
    // Step 4: รายงานคะแนน normalized (GET /api/reports/normalized)
    // ==========================================
    console.log('📝 Step 4: รายงานคะแนน normalized...');
    try {
      const normalizedRes = await axios.get(
        `${BASE_URL}/api/reports/normalized?period_id=${periodId}&base=60`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      
      if (normalizedRes.data.success) {
        const data = normalizedRes.data.data;
        console.log(`✅ ดึงข้อมูลสำเร็จ!`);
        console.log(`   - Base: ${data.base}`);
        console.log(`   - Summary: ${data.summary.length} evaluatees`);
        console.log(`   - Details: ${data.details.length} results\n`);
        
        if (data.summary.length > 0) {
          console.log('📊 Summary ตัวอย่าง:');
          const first = data.summary[0];
          console.log(`   - Evaluatee: ${first.evaluatee_name}`);
          console.log(`   - Average Normalized: ${first.average_normalized}`);
          console.log(`   - Results Count: ${first.count}\n`);
        }
      } else {
        console.log('❌ ดึงข้อมูลไม่สำเร็จ:', normalizedRes.data);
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

testAdminReports();

