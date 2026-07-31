import Session from '../../models/Session.js';
import User from '../../models/User.js';
import { verifyRefreshToken, generateAccessToken } from '../../utils/jwt.js';
import { BadRequestError, AuthenticationError } from '../../utils/customErrors.js';
import logger from '../../utils/logger.js';

/**
 * Verifies the refresh token and issues a new access token if valid.
 * @param {string} refreshToken 
 */
export const refreshUserSession = async (refreshToken) => {
  if (!refreshToken) {
    throw new BadRequestError('No refresh token provided');
  }

  // 1. Verify token signature and expiration (Refresh Secret Key)
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (jwtError) {
    throw new AuthenticationError('Invalid or expired refresh token');
  }

  // 2. Check if session exists in the database
  const session = await Session.findOne({ refreshToken });
  if (!session) {
    throw new AuthenticationError('Session not found/expired');
  }

  // 3. Verify that the user still exists in the database
  const user = await User.findById(session.userId);
  if (!user) {
    throw new AuthenticationError('User not found');
  }

  // 4. Generate new Access Token
  const newAccessToken = generateAccessToken(user._id);

  logger.info(`Access token refreshed for user: ${user.username} (${user._id})`);

  return {
    accessToken: newAccessToken,
    user: {
      _id: user._id,
      username: user.username,
      email: user.email
    }
  };
};
