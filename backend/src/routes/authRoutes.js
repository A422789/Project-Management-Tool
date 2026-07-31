import { Router } from 'express';
import { register } from '../controllers/auth/registerController.js';
import { login } from '../controllers/auth/loginController.js';
import { logout } from '../controllers/auth/logoutController.js';
import { refresh } from '../controllers/auth/refreshController.js';
import { getAllUsers } from '../controllers/auth/userController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { authLimiter } from '../middlewares/rateLimiter.js';
import { validateRequest } from '../middlewares/validationMiddleware.js';
import { registerSchema, loginSchema } from '../utils/validationSchemas.js';

const router = Router();

// POST /auth/register
router.post('/register', validateRequest(registerSchema), register);

// POST /auth/login
router.post('/login', authLimiter, validateRequest(loginSchema), login);

// POST /auth/logout
router.post('/logout', logout);

// POST /auth/refresh
router.post('/refresh', refresh);

// GET /auth/users - Get all users except current user (for members dropdown)
router.get('/users', protect, getAllUsers);

export default router;
