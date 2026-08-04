import { protect } from '../../src/middlewares/authMiddleware.js';
import { verifyAccessToken } from '../../src/utils/jwt.js';
import TokenBlacklist from '../../src/models/TokenBlacklist.js';

// Mock dependencies
jest.mock('../../src/utils/jwt.js');
jest.mock('../../src/models/TokenBlacklist.js');

describe('Auth Middleware - protect', () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = {
      headers: {}
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  test('should authorize and call next() if valid token is provided in headers', async () => {
    req.headers.authorization = 'Bearer validtoken123';
    TokenBlacklist.findOne.mockResolvedValue(null);
    verifyAccessToken.mockReturnValue({ userId: 'user-id-123' });

    await protect(req, res, next);

    expect(TokenBlacklist.findOne).toHaveBeenCalledWith({ token: 'validtoken123' });
    expect(verifyAccessToken).toHaveBeenCalledWith('validtoken123');
    expect(req.userId).toBe('user-id-123');
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  test('should return 401 if authorization header is missing', async () => {
    await protect(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      message: 'Not authorized, no token provided'
    }));
  });

  test('should return 401 if token is blacklisted', async () => {
    req.headers.authorization = 'Bearer blacklistedtoken';
    TokenBlacklist.findOne.mockResolvedValue({ token: 'blacklistedtoken' });

    await protect(req, res, next);

    expect(TokenBlacklist.findOne).toHaveBeenCalledWith({ token: 'blacklistedtoken' });
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      message: 'Not authorized, token is invalid/logged out'
    }));
  });

  test('should return 401 and code TOKEN_EXPIRED if token has expired', async () => {
    req.headers.authorization = 'Bearer expiredtoken';
    TokenBlacklist.findOne.mockResolvedValue(null);
    const expiredError = new Error('jwt expired');
    expiredError.name = 'TokenExpiredError';
    verifyAccessToken.mockImplementation(() => {
      throw expiredError;
    });

    await protect(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      code: 'TOKEN_EXPIRED',
      message: 'Token has expired'
    }));
  });

  test('should return 401 if token is invalid or verification throws another error', async () => {
    req.headers.authorization = 'Bearer invalidtoken';
    TokenBlacklist.findOne.mockResolvedValue(null);
    verifyAccessToken.mockImplementation(() => {
      throw new Error('invalid signature');
    });

    await protect(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      message: 'Not authorized, invalid token'
    }));
  });
});
