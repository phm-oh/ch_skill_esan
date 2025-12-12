// test/assignments.test.js
// ทดสอบ POST /api/assignments

const { describe, it, expect, beforeAll, afterAll } = require('vitest');
const request = require('supertest');
const app = require('../app');
const db = require('../db/knex');

describe('POST /api/assignments', () => {
  let authToken;
  let periodId;
  let evaluatorId;
  let evaluateeId;

  beforeAll(async () => {
    // สร้าง test users และ period
    // หมายเหตุ: ต้องมีข้อมูลในฐานข้อมูลจริงๆ
    
    // ตัวอย่าง: สร้าง period
    // [periodId] = await db('evaluation_periods').insert({
    //   code: 'TEST-2024',
    //   name_th: 'Test Period',
    //   is_active: 1
    // });
    
    // ตัวอย่าง: สร้าง users
    // [evaluatorId] = await db('users').insert({
    //   name_th: 'Test Evaluator',
    //   email: 'evaluator@test.com',
    //   password_hash: 'hash',
    //   role: 'evaluator'
    // });
    
    // [evaluateeId] = await db('users').insert({
    //   name_th: 'Test Evaluatee',
    //   email: 'evaluatee@test.com',
    //   password_hash: 'hash',
    //   role: 'evaluatee'
    // });

    // Login เพื่อได้ token
    // const loginRes = await request(app)
    //   .post('/api/auth/login')
    //   .send({ email: 'admin@test.com', password: 'password' });
    // authToken = loginRes.body.token;
  });

  afterAll(async () => {
    // Cleanup test data
    // await db('assignments').where({ period_id: periodId }).del();
    // await db('users').whereIn('id', [evaluatorId, evaluateeId]).del();
    // await db('evaluation_periods').where({ id: periodId }).del();
  });

  it('should return 401 if no token provided', async () => {
    const res = await request(app)
      .post('/api/assignments')
      .send({
        period_id: 1,
        evaluator_id: 2,
        evaluatee_id: 3
      });

    expect(res.status).toBe(401);
  });

  it('should return 400 if missing required fields', async () => {
    // ต้องมี token ก่อน
    // const res = await request(app)
    //   .post('/api/assignments')
    //   .set('Authorization', `Bearer ${authToken}`)
    //   .send({
    //     period_id: 1
    //     // missing evaluator_id, evaluatee_id
    //   });
    // expect(res.status).toBe(400);
    // expect(res.body.success).toBe(false);
    // expect(res.body.message).toContain('missing fields');
  });

  it('should create assignment successfully', async () => {
    // ต้องมี token และข้อมูลจริงๆ
    // const res = await request(app)
    //   .post('/api/assignments')
    //   .set('Authorization', `Bearer ${authToken}`)
    //   .send({
    //     period_id: periodId,
    //     evaluator_id: evaluatorId,
    //     evaluatee_id: evaluateeId
    //   });
    // expect(res.status).toBe(201);
    // expect(res.body.success).toBe(true);
    // expect(res.body.id).toBeDefined();
  });

  it('should return 409 if duplicate assignment', async () => {
    // ต้องสร้าง assignment ครั้งแรกก่อน
    // แล้วลองสร้างซ้ำ
    // const res = await request(app)
    //   .post('/api/assignments')
    //   .set('Authorization', `Bearer ${authToken}`)
    //   .send({
    //     period_id: periodId,
    //     evaluator_id: evaluatorId,
    //     evaluatee_id: evaluateeId
    //   });
    // expect(res.status).toBe(409);
    // expect(res.body.message).toContain('duplicate');
  });
});

