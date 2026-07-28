import bcrypt from 'bcryptjs';
import User from '../../models/User.js';
import Session from '../../models/Session.js';
import { generateAccessToken, generateRefreshToken } from '../../utils/jwt.js';

/**
 * Logins a user by validating credentials, saving a session, and returning tokens.
 * @param {Object} credentials
 * @param {string} credentials.email
 * @param {string} credentials.password
 */
export const loginUser = async ({ email, password }) => {
  // Find user by email
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  // Compare passwords
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  // Generate tokens
  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  // Set refresh token expiration (7 days)
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  // Save session in database
  await Session.create({
    userId: user._id,
    refreshToken,
    expiresAt
  });

  return {
    user: {
      _id: user._id,
      username: user.username,
      email: user.email
    },
    accessToken,
    refreshToken
  };
};
