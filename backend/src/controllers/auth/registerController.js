import { registerUser } from '../../services/auth/registerService.js';
import { BadRequestError } from '../../utils/customErrors.js';

export const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    // Simple validation
    if (!username || !email || !password) {
      throw new BadRequestError('All fields are required');
    }

    const user = await registerUser({ username, email, password });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user
    });
  } catch (error) {
    next(error);
  }
};
