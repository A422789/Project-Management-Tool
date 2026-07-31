import Project from '../../models/Project.js';
import { NotFoundError } from '../../utils/customErrors.js';
import logger from '../../utils/logger.js';

export const getProjectByIdService = async (projectId, userId) => {
  const project = await Project.findOne({
    _id: projectId,
    $or: [{ owner: userId }, { members: userId }]
  })
    .populate('owner', 'username email')
    .populate('members', 'username email');

  if (!project) {
    throw new NotFoundError('Project not found or access denied');
  }

  logger.info(`Project fetched: "${project.title}" (${project._id}) by User (${userId})`);

  return project;
};
