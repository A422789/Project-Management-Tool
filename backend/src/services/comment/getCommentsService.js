import Comment from '../../models/Comment.js';
import Project from '../../models/Project.js';
import Task from '../../models/Task.js';
import { NotFoundError, ForbiddenError } from '../../utils/customErrors.js';
import logger from '../../utils/logger.js';

export const getCommentsService = async (projectId, taskId, userId) => {
  // Verify project access
  const project = await Project.findOne({
    _id: projectId,
    $or: [{ owner: userId }, { members: userId }]
  });

  if (!project) {
    throw new ForbiddenError('Project not found or access denied');
  }

  // Verify task belongs to the project
  const task = await Task.findOne({ _id: taskId, project: projectId });

  if (!task) {
    throw new NotFoundError('Task not found');
  }

  const comments = await Comment.find({ task: taskId })
    .populate('author', 'username email')
    .sort({ createdAt: 1 });

  logger.info(`Comments list retrieved for Task: ${taskId} by User: ${userId}`);

  return comments;
};
