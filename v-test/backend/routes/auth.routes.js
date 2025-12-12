const router = require('express').Router();
const ctrl = require('../controllers/auth.controller');

// POST /api/auth/login
// Login user
// Body: { email, password }
// Response: { success, accessToken, user: { id, name, email, role } }
// Roles: all
//http://localhost:7000/api/auth/login
router.post('/login', ctrl.login);

// POST /api/auth/register
// Register new user
// Body: { name_th, email, password, role? }
// Response: { success, message, user: { id, name, email, role } }
// Roles: public (ทุกคนสามารถ register ได้)
//http://localhost:7000/api/auth/register
router.post('/register', ctrl.register);

module.exports = router;
