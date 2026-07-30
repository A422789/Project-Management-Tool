import { getUsers } from '../../services/auth/userService.js';

/**
 * GET /api/users
 * Returns all users except the currently logged-in user.
 * Protected route - requires valid JWT.
 */
export const getAllUsers = async (req, res) => {
  try {
    const users = await getUsers(req.userId);

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message
    });
  }
};
