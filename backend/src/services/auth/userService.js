import User from '../../models/User.js';

export const getUsers = async (currentUserId) => {
  const users = await User.find(
    { _id: { $ne: currentUserId } },
    { _id: 1, username: 1, email: 1 }
  ).sort({ username: 1 });

  return users;
};
