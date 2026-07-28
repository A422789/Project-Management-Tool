import { refreshUserSession } from '../../services/auth/refreshService.js';

export const refresh = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    const { accessToken, user } = await refreshUserSession(refreshToken);

    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      user,
      accessToken
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};
