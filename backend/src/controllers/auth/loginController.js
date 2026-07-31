import { loginUser } from '../../services/auth/loginService.js';
import { BadRequestError } from '../../utils/customErrors.js';

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new BadRequestError('Email and password are required');
    }

    const { user, accessToken, refreshToken } = await loginUser({ email, password });

    // Send Refresh Token inside HTTP-Only Cookie (7 days max-age)
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
      path: '/'
    });

    // Send Access Token in normal JSON response
    res.status(200).json({
      success: true,
      message: 'Login successful',
      user,
      accessToken
    });
  } catch (error) {
    next(error);
  }
};
