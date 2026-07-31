import Task from '../../models/Task.js';
import Project from '../../models/Project.js';
import { NotFoundError } from '../../utils/customErrors.js';
import logger from '../../utils/logger.js';

export const getTaskByIdService = async (projectId, taskId, userId) => {
  const project = await Project.findOne({
    _id: projectId,
    $or: [{ owner: userId }, { members: userId }]
  });

  if (!project) {
    throw new NotFoundError('Project not found or access denied');
  }

  const task = await Task.findOne({ _id: taskId, project: projectId })
    .populate('assignedTo', 'username email');

  if (!task) {
    throw new NotFoundError('Task not found');
  }

  logger.info(`Task fetched: "${task.title}" (${task._id}) inside Project (${projectId}) by User (${userId})`);

  return task;
};
