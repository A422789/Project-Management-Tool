import bcrypt from 'bcryptjs';
import User from '../../models/User.js';

/**
 * Registers a new user
 * @param {Object} userData
 * @param {string} userData.username
 * @param {string} userData.email
 * @param {string} userData.password
 */
export const registerUser = async (userData) => {
  const { username, email, password } = userData;

  // Check if username already exists
  const existingUsername = await User.findOne({ username });
  if (existingUsername) {
    const error = new Error('Username is already taken');
    error.statusCode = 400;
    throw error;
  }

  // Check if email already exists
  const existingEmail = await User.findOne({ email });
  if (existingEmail) {
    const error = new Error('Email is already registered');
    error.statusCode = 400;
    throw error;
  }

  // Hash the password
  const saltRounds = parseInt(process.env.SALT_ROUNDS, 10) || 10;
  const salt = await bcrypt.genSalt(saltRounds);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Create user
  const newUser = await User.create({
    username,
    email,
    password: hashedPassword
  });

  // Return created user without password
  return {
    _id: newUser._id,
    username: newUser.username,
    email: newUser.email,
    createdAt: newUser.createdAt
  };
};
