// test-system-analysis.js
// สคริปต์วิเคราะห์ระบบว่ามีอะไรบ้าง ใช้งานได้หรือไม่

const axios = require('axios');

const BASE_URL = process.env.API_URL || 'http://localhost:7000';

const USERS = {
  admin: { email: 'admin@test.com', password: 'admin123', id: 7 },
  evaluator: { email: 'evaluator@test.com', password: 'eval123', id: 8 },
  evaluatee: { email: 'evaluatee@test.com', password: 'eval123', id: 9 }
};

async function getToken(user) {
  try {
    const res = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: user.email,
      password: user.password
    });
    return res.data.accessToken;
  } catch (error) {
    return null;
  }
}

async function testEndpoint(method, url, token, data = null) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${url}`,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      },
      ...(data && { data })
    };
    const res = await axios(config);
    return { success: true, status: res.status, data: res.data };
  } catch (error) {
    return { 
      success: false, 
      status: error.response?.status, 
      message: error.response?.data?.message || error.message 
    };
  }
}

async function analyzeSystem() {
  console.log('🔍 เริ่มวิเคราะห์ระบบ...\n');
  console.log(`📍 Base URL: ${BASE_URL}\n`);

  const results = {
    available: [],
    missing: [],
    working: [],
    notWorking: []
  };

  // Login
  console.log('📝 Login...');
  const adminToken = await getToken(USERS.admin);
  const evaluatorToken = await getToken(USERS.evaluator);
  const evaluateeToken = await getToken(USERS.evaluatee);

  if (!adminToken || !evaluatorToken || !evaluateeToken) {
    console.log('❌ Login ไม่สำเร็จ - ตรวจสอบว่า server รันอยู่และ users มีอยู่');
    return;
  }
  console.log('✅ Login สำเร็จ\n');

  // Test Endpoints
  const endpoints = [
    // Auth
    { method: 'GET', url: '/health', token: null, name: 'Health Check' },
    { method: 'POST', url: '/api/auth/login', token: null, data: { email: USERS.admin.email, password: USERS.admin.password }, name: 'Login' },
    { method: 'POST', url: '/api/auth/register', token: null, data: { name_th: 'Test', email: 'test@test.com', password: 'test123' }, name: 'Register' },
    
    // Users
    { method: 'GET', url: '/api/users', token: adminToken, name: 'List Users' },
    { method: 'GET', url: '/api/users/8', token: adminToken, name: 'Get User' },
    
    // Periods & Indicators
    { method: 'GET', url: '/api/periods/active', token: evaluateeToken, name: 'Get Active Periods' },
    { method: 'GET', url: '/api/indicators', token: evaluateeToken, name: 'Get Indicators' },
    { method: 'GET', url: '/api/indicators/1/evidence-types', token: evaluateeToken, name: 'Get Evidence Types' },
    
    // Assignments
    { method: 'POST', url: '/api/assignments', token: adminToken, data: { period_id: 1, evaluator_id: 8, evaluatee_id: 9 }, name: 'Create Assignment' },
    
    // Upload/Attachments
    { method: 'GET', url: '/api/upload/mine', token: evaluateeToken, name: 'List My Attachments' },
    { method: 'POST', url: '/api/attachments', token: evaluateeToken, name: 'Upload Attachment (needs file)' },
    
    // Results - MISSING
    { method: 'GET', url: '/api/results', token: evaluatorToken, name: 'Get Results' },
    { method: 'POST', url: '/api/results', token: evaluatorToken, data: { period_id: 1, evaluatee_id: 9, topic_id: 1, indicator_id: 1, score: 3 }, name: 'Create Result' },
    { method: 'PUT', url: '/api/results/1', token: evaluatorToken, data: { score: 4 }, name: 'Update Result' },
    { method: 'PATCH', url: '/api/results/1/submit', token: evaluatorToken, name: 'Submit Result' },
    
    // Dashboard/Reports - MISSING
    { method: 'GET', url: '/api/reports/normalized', token: adminToken, name: 'Get Normalized Report' },
    { method: 'GET', url: '/api/dashboard/summary', token: adminToken, name: 'Get Dashboard Summary' },
    { method: 'GET', url: '/api/dashboard/evaluatee/9', token: evaluateeToken, name: 'Get Evaluatee Dashboard' },
    { method: 'GET', url: '/api/dashboard/evaluator/8', token: evaluatorToken, name: 'Get Evaluator Dashboard' }
  ];

  console.log('🧪 ทดสอบ Endpoints...\n');

  for (const endpoint of endpoints) {
    const result = await testEndpoint(endpoint.method, endpoint.url, endpoint.token, endpoint.data);
    
    if (result.status === 404) {
      results.missing.push(endpoint);
      console.log(`❌ ${endpoint.name}: ไม่พบ (404)`);
    } else if (result.success) {
      results.available.push(endpoint);
      results.working.push(endpoint);
      console.log(`✅ ${endpoint.name}: ใช้งานได้ (${result.status})`);
    } else {
      results.available.push(endpoint);
      results.notWorking.push(endpoint);
      console.log(`⚠️  ${endpoint.name}: มีแต่ไม่ทำงาน (${result.status}) - ${result.message}`);
    }
  }

  // Summary
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📊 สรุปผลการวิเคราะห์');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  console.log(`✅ Endpoints ที่ใช้งานได้: ${results.working.length}`);
  console.log(`⚠️  Endpoints ที่มีแต่ไม่ทำงาน: ${results.notWorking.length}`);
  console.log(`❌ Endpoints ที่ยังไม่มี: ${results.missing.length}\n`);

  if (results.missing.length > 0) {
    console.log('❌ Endpoints ที่ยังไม่มี:');
    results.missing.forEach(e => {
      console.log(`   - ${e.method} ${e.url} (${e.name})`);
    });
    console.log('');
  }

  if (results.notWorking.length > 0) {
    console.log('⚠️  Endpoints ที่มีแต่ไม่ทำงาน:');
    results.notWorking.forEach(e => {
      console.log(`   - ${e.method} ${e.url} (${e.name})`);
    });
    console.log('');
  }

  return results;
}

// รันการวิเคราะห์
analyzeSystem().catch(error => {
  console.error('❌ Error:', error.message);
  process.exit(1);
});

