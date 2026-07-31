import bcrypt from 'bcryptjs';
import User from '../../models/User.js';
import { BadRequestError } from '../../utils/customErrors.js';
import logger from '../../utils/logger.js';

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
    throw new BadRequestError('Username is already taken');
  }

  // Check if email already exists
  const existingEmail = await User.findOne({ email });
  if (existingEmail) {
    throw new BadRequestError('Email is already registered');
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

  logger.info(`User registration successful: ${newUser.username} (${newUser.email})`);

  // Return created user without password
  return {
    _id: newUser._id,
    username: newUser.username,
    email: newUser.email,
    createdAt: newUser.createdAt
  };
};
