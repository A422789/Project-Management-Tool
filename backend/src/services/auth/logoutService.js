import Session from '../../models/Session.js';
import TokenBlacklist from '../../models/TokenBlacklist.js';
import jwt from 'jsonwebtoken';
import logger from '../../utils/logger.js';

/**
 * Removes the session from the database and blacklists the access token.
 * @param {string} refreshToken 
 * @param {string} accessToken
 */
export const logoutUser = async (refreshToken, accessToken) => {
  if (refreshToken) {
    // Delete the specific session matching the refresh token
    await Session.deleteOne({ refreshToken });
  }

  logger.info(`Session cleared and user logged out.`);

  if (accessToken) {
    try {
      // Decode access token to find out its exact expiration time
      const decoded = jwt.decode(accessToken);
      if (decoded && decoded.exp) {
        // exp is in seconds, convert to JavaScript Date object
        const expiresAt = new Date(decoded.exp * 1000);

        // Save token to blacklist (will be auto-removed by MongoDB when expired)
        // NOTE: For large-scale production, this should be stored in REDIS
        await TokenBlacklist.create({
          token: accessToken,
          expiresAt
        });
      }
    } catch (err) {
      // Ignore token parsing errors during logout
    }
  }
};
