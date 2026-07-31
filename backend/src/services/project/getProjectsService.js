import Project from '../../models/Project.js';
import logger from '../../utils/logger.js';

export const getProjectsService = async (userId) => {
  const projects = await Project.find({
    $or: [{ owner: userId }, { members: userId }]
  })
    .populate('owner', 'username email')
    .populate('members', 'username email')
    .sort({ createdAt: -1 });

  logger.info(`Projects list retrieved for User: ${userId}`);

  return projects;
};
