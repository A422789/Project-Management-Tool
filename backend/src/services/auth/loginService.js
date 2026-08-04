import bcrypt from 'bcryptjs';
import User from '../../models/User.js';
import Session from '../../models/Session.js';
import { generateAccessToken, generateRefreshToken } from '../../utils/jwt.js';
import { AuthenticationError } from '../../utils/customErrors.js';
import logger from '../../utils/logger.js';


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
    throw new AuthenticationError('Invalid email or password');
  }

  // Compare passwords
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AuthenticationError('Invalid email or password');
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

  logger.info(`User login successful: ${user.email} (${user._id})`);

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
