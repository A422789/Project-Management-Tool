import { getUsers } from '../../services/auth/userService.js';

/**
 * GET /api/users
 * Returns all users except the currently logged-in user.
 * Protected route - requires valid JWT.
 */
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await getUsers(req.userId);

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
};
