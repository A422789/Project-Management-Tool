import Task from '../../models/Task.js';
import Project from '../../models/Project.js';
import { NotFoundError } from '../../utils/customErrors.js';
import logger from '../../utils/logger.js';

export const getTasksService = async (projectId, userId) => {
  const project = await Project.findOne({
    _id: projectId,
    $or: [{ owner: userId }, { members: userId }]
  });

  if (!project) {
    throw new NotFoundError('Project not found or access denied');
  }

  const tasks = await Task.find({ project: projectId })
    .populate('assignedTo', 'username email')
    .sort({ createdAt: -1 });

  logger.info(`Tasks list fetched for Project: ${projectId} by User: ${userId}`);

  return tasks;
};
