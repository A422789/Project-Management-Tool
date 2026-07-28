import Session from '../../models/Session.js';
import User from '../../models/User.js';
import { verifyRefreshToken, generateAccessToken } from '../../utils/jwt.js';

/**
 * Verifies the refresh token and issues a new access token if valid.
 * @param {string} refreshToken 
 */
export const refreshUserSession = async (refreshToken) => {
  if (!refreshToken) {
    const error = new Error('No refresh token provided');
    error.statusCode = 401;
    throw error;
  }

  // 1. Verify token signature and expiration (Refresh Secret Key)
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (jwtError) {
    const error = new Error('Invalid or expired refresh token');
    error.statusCode = 401;
    throw error;
  }

  // 2. Check if session exists in the database
  const session = await Session.findOne({ refreshToken });
  if (!session) {
    const error = new Error('Session not found/expired');
    error.statusCode = 401;
    throw error;
  }

  // 3. Verify that the user still exists in the database
  const user = await User.findById(session.userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 401;
    throw error;
  }

  // 4. Generate new Access Token
  const newAccessToken = generateAccessToken(user._id);

  return {
    accessToken: newAccessToken,
    user: {
      _id: user._id,
      username: user.username,
      email: user.email
    }
  };
};
