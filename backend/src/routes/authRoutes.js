import { Router } from 'express';
import { register } from '../controllers/auth/registerController.js';
import { login } from '../controllers/auth/loginController.js';
import { logout } from '../controllers/auth/logoutController.js';
import { refresh } from '../controllers/auth/refreshController.js';

const router = Router();

// POST /auth/register
router.post('/register', register);

// POST /auth/login
router.post('/login', login);

// POST /auth/logout
router.post('/logout', logout);

// POST /auth/refresh
router.post('/refresh', refresh);

export default router;
