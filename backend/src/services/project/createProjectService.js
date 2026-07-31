import Project from '../../models/Project.js';
import logger from '../../utils/logger.js';

export const createProjectService = async (userId, { title, description, members = [] }) => {
  const project = await Project.create({
    title,
    description,
    owner: userId,
    members
  });

  logger.info(`Project created: "${project.title}" (${project._id}) by Owner (${userId})`);

  return project.populate([
    { path: 'owner', select: 'username email' },
    { path: 'members', select: 'username email' }
  ]);
};
