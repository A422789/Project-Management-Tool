import { logoutUser } from '../../services/auth/logoutService.js';

export const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    let accessToken;

    // Extract access token from Authorization header if present
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      accessToken = req.headers.authorization.split(' ')[1];
    }

    // Remove the session and blacklist access token
    await logoutUser(refreshToken, accessToken);

    // Clear the HTTP-Only cookie
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/'
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};
