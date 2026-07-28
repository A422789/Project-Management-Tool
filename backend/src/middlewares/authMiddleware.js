import { verifyAccessToken } from '../utils/jwt.js';
import TokenBlacklist from '../models/TokenBlacklist.js';

export const protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in Authorization header (Bearer <token>)
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
    }

    // Check if token is in blacklist (logged out token)
    // NOTE: In production/large-scale, this check should be migrated to REDIS for O(1) memory lookup speed
    const isBlacklisted = await TokenBlacklist.findOne({ token });
    if (isBlacklisted) {
      return res.status(401).json({ success: false, message: 'Not authorized, token is invalid/logged out' });
    }

    // Verify token
    try {
      const decoded = verifyAccessToken(token);
      
      // Inject the userId into the request object for use in protected routes
      req.userId = decoded.userId;
      next();
    } catch (jwtError) {
      // If token is expired, return a specific message so the frontend interceptor knows to refresh it
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({ success: false, code: 'TOKEN_EXPIRED', message: 'Token has expired' });
      }
      return res.status(401).json({ success: false, message: 'Not authorized, invalid token' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Auth middleware error' });
  }
};
