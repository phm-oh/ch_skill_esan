// test-all-frontend-apis.js
// ทดสอบ API endpoints ที่ frontend ใช้

const axios = require('axios');

const BASE_URL = process.env.API_URL || 'http://localhost:7000';

const USERS = {
  admin: { email: 'admin@test.com', password: 'admin123', id: 7 },
  evaluator: { email: 'evaluator@test.com', password: 'eval123', id: 8 },
  evaluatee: { email: 'evaluatee@test.com', password: 'eval123', id: 9 }
};

let adminToken, evaluatorToken, evaluateeToken;
let periodId, indicatorId, evaluateeId;

async function testAll() {
  console.log('🧪 เริ่มทดสอบ API endpoints ที่ Frontend ใช้...\n');
  console.log(`📍 Base URL: ${BASE_URL}\n`);

  const results = {
    passed: [],
    failed: []
  };

  try {
    // ==========================================
    // Step 1: Login ทั้ง 3 roles
    // ==========================================
    console.log('📝 Step 1: Login...');
    
    try {
      const adminRes = await axios.post(`${BASE_URL}/api/auth/login`, {
        email: USERS.admin.email,
        password: USERS.admin.password
      });
      if (adminRes.data.success && adminRes.data.accessToken) {
        adminToken = adminRes.data.accessToken;
        console.log('✅ Admin login สำเร็จ');
      } else {
        throw new Error('No token in response');
      }
    } catch (e) {
      console.log('❌ Admin login ล้มเหลว:', e.response?.data?.message || e.message || e.code);
      results.failed.push('Admin Login');
    }

    try {
      const evaluatorRes = await axios.post(`${BASE_URL}/api/auth/login`, {
        email: USERS.evaluator.email,
        password: USERS.evaluator.password
      });
      if (evaluatorRes.data.success && evaluatorRes.data.accessToken) {
        evaluatorToken = evaluatorRes.data.accessToken;
        console.log('✅ Evaluator login สำเร็จ');
      } else {
        throw new Error('No token in response');
      }
    } catch (e) {
      console.log('❌ Evaluator login ล้มเหลว:', e.response?.data?.message || e.message || e.code);
      results.failed.push('Evaluator Login');
    }

    try {
      const evaluateeRes = await axios.post(`${BASE_URL}/api/auth/login`, {
        email: USERS.evaluatee.email,
        password: USERS.evaluatee.password
      });
      if (evaluateeRes.data.success && evaluateeRes.data.accessToken) {
        evaluateeToken = evaluateeRes.data.accessToken;
        console.log('✅ Evaluatee login สำเร็จ\n');
      } else {
        throw new Error('No token in response');
      }
    } catch (e) {
      console.log('❌ Evaluatee login ล้มเหลว:', e.response?.data?.message || e.message || e.code);
      results.failed.push('Evaluatee Login');
    }

    // ==========================================
    // Step 2: ทดสอบ API ที่ใช้ใน Frontend
    // ==========================================

    // 2.1 Periods API
    console.log('📝 Step 2.1: GET /api/periods/active...');
    try {
      const res = await axios.get(`${BASE_URL}/api/periods/active`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (res.data && res.data.length > 0) {
        periodId = res.data[0].id;
        console.log(`✅ สำเร็จ - พบ ${res.data.length} periods (ใช้ ID: ${periodId})`);
        results.passed.push('GET /api/periods/active');
      } else {
        console.log('⚠️ สำเร็จ แต่ไม่มี periods');
        results.passed.push('GET /api/periods/active (empty)');
      }
    } catch (e) {
      console.log('❌ ล้มเหลว:', e.response?.data?.message || e.message);
      results.failed.push('GET /api/periods/active');
    }

    // 2.2 Indicators API
    console.log('📝 Step 2.2: GET /api/indicators...');
    try {
      const res = await axios.get(`${BASE_URL}/api/indicators`, {
        headers: { Authorization: `Bearer ${adminToken}` },
        params: { period_id: periodId }
      });
      if (res.data && res.data.length > 0) {
        indicatorId = res.data[0].id;
        console.log(`✅ สำเร็จ - พบ ${res.data.length} indicators (ใช้ ID: ${indicatorId})`);
        results.passed.push('GET /api/indicators');
      } else {
        console.log('⚠️ สำเร็จ แต่ไม่มี indicators');
        results.passed.push('GET /api/indicators (empty)');
      }
    } catch (e) {
      console.log('❌ ล้มเหลว:', e.response?.data?.message || e.message);
      results.failed.push('GET /api/indicators');
    }

    // 2.3 Users API
    console.log('📝 Step 2.3: GET /api/users...');
    try {
      const res = await axios.get(`${BASE_URL}/api/users`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (res.data && res.data.items) {
        const evaluatees = res.data.items.filter(u => u.role === 'evaluatee');
        if (evaluatees.length > 0) {
          evaluateeId = evaluatees[0].id;
        }
        console.log(`✅ สำเร็จ - พบ ${res.data.items.length} users`);
        results.passed.push('GET /api/users');
      } else {
        console.log('⚠️ สำเร็จ แต่ไม่มี users');
        results.passed.push('GET /api/users (empty)');
      }
    } catch (e) {
      console.log('❌ ล้มเหลว:', e.response?.data?.message || e.message);
      results.failed.push('GET /api/users');
    }

    // 2.4 Assignments API (GET)
    console.log('📝 Step 2.4: GET /api/assignments...');
    try {
      const res = await axios.get(`${BASE_URL}/api/assignments`, {
        headers: { Authorization: `Bearer ${adminToken}` },
        params: { period_id: periodId }
      });
      console.log(`✅ สำเร็จ - พบ ${res.data.data?.length || 0} assignments`);
      results.passed.push('GET /api/assignments');
    } catch (e) {
      console.log('❌ ล้มเหลว:', e.response?.data?.message || e.message);
      results.failed.push('GET /api/assignments');
    }

    // 2.5 Assignments API (POST)
    console.log('📝 Step 2.5: POST /api/assignments...');
    try {
      const res = await axios.post(`${BASE_URL}/api/assignments`, {
        period_id: periodId,
        evaluator_id: USERS.evaluator.id,
        evaluatee_id: USERS.evaluatee.id
      }, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      console.log(`✅ สำเร็จ - Assignment ID: ${res.data.id}`);
      results.passed.push('POST /api/assignments');
    } catch (e) {
      if (e.response?.status === 409) {
        console.log('⚠️ Duplicate (ปกติ)');
        results.passed.push('POST /api/assignments (duplicate)');
      } else {
        console.log('❌ ล้มเหลว:', e.response?.data?.message || e.message);
        results.failed.push('POST /api/assignments');
      }
    }

    // 2.6 Self-Assessment API (POST)
    console.log('📝 Step 2.6: POST /api/results/self...');
    try {
      const res = await axios.post(`${BASE_URL}/api/results/self`, {
        period_id: periodId,
        indicator_id: indicatorId,
        score: 3,
        notes: 'ทดสอบ'
      }, {
        headers: { Authorization: `Bearer ${evaluateeToken}` }
      });
      console.log(`✅ สำเร็จ - Result ID: ${res.data.data?.id}`);
      results.passed.push('POST /api/results/self');
    } catch (e) {
      console.log('❌ ล้มเหลว:', e.response?.data?.message || e.message);
      results.failed.push('POST /api/results/self');
    }

    // 2.7 Self-Assessment API (GET)
    console.log('📝 Step 2.7: GET /api/results/self...');
    try {
      const res = await axios.get(`${BASE_URL}/api/results/self`, {
        headers: { Authorization: `Bearer ${evaluateeToken}` },
        params: { period_id: periodId }
      });
      console.log(`✅ สำเร็จ - พบ ${res.data.data?.length || 0} results`);
      results.passed.push('GET /api/results/self');
    } catch (e) {
      console.log('❌ ล้มเหลว:', e.response?.data?.message || e.message);
      results.failed.push('GET /api/results/self');
    }

    // 2.8 Evaluator Results API (POST)
    console.log('📝 Step 2.8: POST /api/results...');
    try {
      const res = await axios.post(`${BASE_URL}/api/results`, {
        period_id: periodId,
        evaluatee_id: USERS.evaluatee.id,
        indicator_id: indicatorId,
        score: 4,
        notes: 'ทดสอบโดย evaluator'
      }, {
        headers: { Authorization: `Bearer ${evaluatorToken}` }
      });
      console.log(`✅ สำเร็จ - Result ID: ${res.data.data?.id}`);
      results.passed.push('POST /api/results');
    } catch (e) {
      console.log('❌ ล้มเหลว:', e.response?.data?.message || e.message);
      results.failed.push('POST /api/results');
    }

    // 2.9 Evaluator Results API (GET)
    console.log('📝 Step 2.9: GET /api/results...');
    try {
      const res = await axios.get(`${BASE_URL}/api/results`, {
        headers: { Authorization: `Bearer ${evaluatorToken}` },
        params: { period_id: periodId }
      });
      console.log(`✅ สำเร็จ - พบ ${res.data.data?.length || 0} results`);
      results.passed.push('GET /api/results');
    } catch (e) {
      console.log('❌ ล้มเหลว:', e.response?.data?.message || e.message);
      results.failed.push('GET /api/results');
    }

    // 2.10 Reports Progress API
    console.log('📝 Step 2.10: GET /api/reports/progress...');
    try {
      const res = await axios.get(`${BASE_URL}/api/reports/progress`, {
        headers: { Authorization: `Bearer ${adminToken}` },
        params: { period_id: periodId }
      });
      console.log(`✅ สำเร็จ - Total: ${res.data.data?.total_evaluatees || 0}`);
      results.passed.push('GET /api/reports/progress');
    } catch (e) {
      console.log('❌ ล้มเหลว:', e.response?.data?.message || e.message);
      results.failed.push('GET /api/reports/progress');
    }

    // 2.11 Reports Normalized API
    console.log('📝 Step 2.11: GET /api/reports/normalized...');
    try {
      const res = await axios.get(`${BASE_URL}/api/reports/normalized`, {
        headers: { Authorization: `Bearer ${adminToken}` },
        params: { period_id: periodId, base: 60 }
      });
      console.log(`✅ สำเร็จ - Summary: ${res.data.data?.summary?.length || 0} evaluatees`);
      results.passed.push('GET /api/reports/normalized');
    } catch (e) {
      console.log('❌ ล้มเหลว:', e.response?.data?.message || e.message);
      results.failed.push('GET /api/reports/normalized');
    }

    // 2.12 Evaluatee View Results API
    console.log('📝 Step 2.12: GET /api/results/evaluatee/:id...');
    try {
      const res = await axios.get(`${BASE_URL}/api/results/evaluatee/${USERS.evaluatee.id}`, {
        headers: { Authorization: `Bearer ${evaluateeToken}` },
        params: { period_id: periodId }
      });
      console.log(`✅ สำเร็จ - Self: ${res.data.data?.self?.length || 0}, Evaluators: ${res.data.data?.evaluators?.length || 0}`);
      results.passed.push('GET /api/results/evaluatee/:id');
    } catch (e) {
      console.log('❌ ล้มเหลว:', e.response?.data?.message || e.message);
      results.failed.push('GET /api/results/evaluatee/:id');
    }

  } catch (error) {
    console.error('❌ Unexpected Error:', error.message);
  }

  // ==========================================
  // สรุปผล
  // ==========================================
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📊 สรุปผลการทดสอบ');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`✅ ผ่าน: ${results.passed.length} รายการ`);
  console.log(`❌ ล้มเหลว: ${results.failed.length} รายการ\n`);

  if (results.passed.length > 0) {
    console.log('✅ API ที่ผ่าน:');
    results.passed.forEach(p => console.log(`   - ${p}`));
  }

  if (results.failed.length > 0) {
    console.log('\n❌ API ที่ล้มเหลว:');
    results.failed.forEach(f => console.log(`   - ${f}`));
  }

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

testAll();

